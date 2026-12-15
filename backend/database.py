"""Local SQLite persistence and Firestore persistence dispatch for Cloud Run."""

import json
import os
import sqlite3
import uuid
from collections.abc import Callable
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Generator, TypeVar

from firebase_admin import firestore
from google.cloud.firestore_v1.base_query import FieldFilter
import firestore_database
from firebase_config import db
from models import DEFAULT_STATE, STATE_KEY

StateT = TypeVar("StateT")
FIRESTORE_BATCH_LIMIT = 450
DB_PATH = Path(
    os.getenv("MANASRAKSHA_DB_PATH", Path(__file__).with_name("manasraksha_demo.db"))
)


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def _connect() -> Generator[sqlite3.Connection, None, None]:
    connection = sqlite3.connect(DB_PATH, timeout=15)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA busy_timeout = 15000")
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def _json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def _restore_firestore_documents(
    snapshots: list[tuple[Any, dict[str, Any] | None]],
) -> None:
    for offset in range(0, len(snapshots), FIRESTORE_BATCH_LIMIT):
        batch = db.batch()
        for reference, data in snapshots[offset : offset + FIRESTORE_BATCH_LIMIT]:
            if data is None:
                batch.delete(reference)
            else:
                batch.set(reference, data)
        batch.commit()


def _apply_firestore_changes(
    changes: list[tuple[str, Any, dict[str, Any] | None]],
) -> list[tuple[Any, dict[str, Any] | None]]:
    snapshots: list[tuple[Any, dict[str, Any] | None]] = []
    for _, reference, _ in changes:
        snapshot = reference.get()
        snapshots.append((reference, snapshot.to_dict() if snapshot.exists else None))

    committed_snapshots: list[tuple[Any, dict[str, Any] | None]] = []
    for offset in range(0, len(changes), FIRESTORE_BATCH_LIMIT):
        chunk = changes[offset : offset + FIRESTORE_BATCH_LIMIT]
        try:
            batch = db.batch()
            for operation, reference, data in chunk:
                if operation == "delete":
                    batch.delete(reference)
                elif operation == "set" and data is not None:
                    batch.set(reference, data)
                else:
                    raise ValueError(f"Unsupported Firestore operation: {operation}")
            batch.commit()
        except Exception:
            try:
                _restore_firestore_documents(
                    committed_snapshots
                    + snapshots[offset : offset + FIRESTORE_BATCH_LIMIT]
                )
            except Exception as cleanup_error:
                raise RuntimeError(
                    "Firestore write failed and compensating rollback also failed."
                ) from cleanup_error
            raise
        committed_snapshots.extend(
            snapshots[offset : offset + FIRESTORE_BATCH_LIMIT]
        )
    return snapshots


def _compensate_firestore_changes(
    snapshots: list[tuple[Any, dict[str, Any] | None]],
) -> None:
    if not snapshots:
        return
    try:
        _restore_firestore_documents(snapshots)
    except Exception as cleanup_error:
        raise RuntimeError(
            "SQLite transaction failed and Firestore compensation also failed."
        ) from cleanup_error


def _victim_document(profile: dict[str, Any]) -> dict[str, Any]:
    return {
        **profile,
        "victimId": profile["anonymousId"],
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }


def _checkin_document(
    victim_id: str, entry: dict[str, Any]
) -> dict[str, Any]:
    return {
        **entry,
        "checkinId": entry["id"],
        "victimId": victim_id,
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }


def _analysis_document(
    victim_id: str, checkin_id: str, analysis: dict[str, Any]
) -> dict[str, Any]:
    return {
        **analysis,
        "checkinId": checkin_id,
        "victimId": victim_id,
        "modelVersion": "rules-v1",
        "contributingFactors": analysis.get("reasons", []),
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }


def _support_request_document(
    victim_id: str, request: dict[str, Any]
) -> dict[str, Any]:
    return {
        **request,
        **(
            {"clientCreatedAt": request["createdAt"]}
            if "createdAt" in request
            else {}
        ),
        "requestId": request["id"],
        "victimId": victim_id,
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }


def _firestore_victim_records(
    collection_name: str, victim_id: str
) -> list[Any]:
    return list(
        db.collection(collection_name)
        .where(filter=FieldFilter("victimId", "==", victim_id))
        .stream()
    )


def _assert_firestore_victim_owner(
    reference: Any, collection_name: str, victim_id: str
) -> None:
    snapshot = reference.get()
    if snapshot.exists:
        stored_victim_id = (snapshot.to_dict() or {}).get("victimId")
        if stored_victim_id != victim_id:
            raise RuntimeError(
                f"Firestore {collection_name} document {reference.id!r} "
                "belongs to a different or unknown victim."
            )


def _ensure_firestore_victim_workspace(
    profile: dict[str, Any],
    check_ins: list[dict[str, Any]],
    analyses: dict[str, dict[str, Any]],
    support_requests: list[dict[str, Any]],
) -> None:
    victim_id = profile["anonymousId"]
    profile_ref = db.collection("victims").document(victim_id)
    profile_snapshot = profile_ref.get()
    changes: list[tuple[str, Any, dict[str, Any] | None]] = []
    if not profile_snapshot.exists:
        changes.append(("set", profile_ref, _victim_document(profile)))
    else:
        stored_profile = profile_snapshot.to_dict() or {}
        if stored_profile.get("victimId") != victim_id:
            raise RuntimeError(
                f"Firestore victim document {victim_id!r} has a mismatched victimId."
            )

    for collection_name, records, id_key, document_builder in (
        ("checkins", check_ins, "id", lambda record: _checkin_document(victim_id, record)),
        (
            "support_requests",
            support_requests,
            "id",
            lambda record: _support_request_document(victim_id, record),
        ),
    ):
        existing_records = {
            snapshot.id: snapshot.to_dict() or {}
            for snapshot in _firestore_victim_records(collection_name, victim_id)
        }
        collection = db.collection(collection_name)
        for record in records:
            record_id = record[id_key]
            reference = collection.document(record_id)
            existing_data = existing_records.get(record_id)
            if existing_data is not None:
                if existing_data.get("victimId") != victim_id:
                    raise RuntimeError(
                        f"Firestore {collection_name} document {record_id!r} "
                        "belongs to a different victim."
                    )
                if collection_name == "support_requests":
                    has_matching_client_created_at = (
                        (
                            "createdAt" not in record
                            and "clientCreatedAt" not in existing_data
                        )
                        or existing_data.get("clientCreatedAt")
                        == record.get("createdAt")
                    )
                    if (
                        not hasattr(existing_data.get("createdAt"), "timestamp")
                        or existing_data.get("updatedAt") is None
                        or not has_matching_client_created_at
                    ):
                        changes.append(
                            ("set", reference, document_builder(record))
                        )
                continue
            else:
                existing = reference.get()
                existing_data = existing.to_dict() if existing.exists else None
                if existing_data is not None and existing_data.get("victimId") != victim_id:
                    raise RuntimeError(
                        f"Firestore {collection_name} document {record_id!r} "
                        "belongs to a different victim."
                    )
                changes.append(("set", reference, document_builder(record)))

    existing_analysis_ids = {
        snapshot.id
        for snapshot in _firestore_victim_records("wellbeing_analyses", victim_id)
    }
    analysis_collection = db.collection("wellbeing_analyses")
    for entry in check_ins:
        checkin_id = entry["id"]
        if checkin_id in existing_analysis_ids:
            continue
        reference = analysis_collection.document(checkin_id)
        existing = reference.get()
        existing_data = existing.to_dict() if existing.exists else None
        if existing_data is not None and existing_data.get("victimId") != victim_id:
            raise RuntimeError(
                f"Firestore wellbeing analysis {checkin_id!r} "
                "belongs to a different victim."
            )
        analysis = analyses.get(checkin_id)
        if analysis is not None:
            changes.append(
                (
                    "set",
                    reference,
                    _analysis_document(victim_id, checkin_id, analysis),
                )
            )

    _apply_firestore_changes(changes)


def _public_firestore_record(
    snapshot: Any, metadata_fields: set[str]
) -> dict[str, Any]:
    record = snapshot.to_dict() or {}
    for field in metadata_fields:
        record.pop(field, None)
    return record


def _firestore_record_order(snapshot: Any) -> tuple[float, str]:
    data = snapshot.to_dict() or {}
    created_at = data.get("createdAt")
    if not hasattr(created_at, "timestamp"):
        created_at = data.get("firestoreCreatedAt")
    timestamp = created_at.timestamp() if hasattr(created_at, "timestamp") else 0.0
    return timestamp, snapshot.id


def _record_audit(
    connection: sqlite3.Connection,
    *,
    actor_id: str | None,
    actor_role: str | None,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
    details: dict[str, Any] | None = None,
) -> None:
    connection.execute(
        "INSERT INTO audit_logs "
        "(occurred_at, actor_id, actor_role, action, resource_type, resource_id, details) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (
            _utc_now(),
            actor_id,
            actor_role,
            action,
            resource_type,
            resource_id,
            _json(details or {}),
        ),
    )


def _raw_state_row(connection: sqlite3.Connection) -> dict[str, Any]:
    row = connection.execute(
        "SELECT payload FROM demo_state WHERE state_key = ?", (STATE_KEY,)
    ).fetchone()
    return json.loads(row["payload"]) if row is not None else {}


def _state_row(connection: sqlite3.Connection) -> dict[str, Any]:
    state = _raw_state_row(connection)
    notes_by_case: dict[str, list[dict[str, Any]]] = {}
    for record in connection.execute(
        "SELECT case_id, payload FROM counsellor_notes ORDER BY case_id, ordinal"
    ):
        notes_by_case.setdefault(record["case_id"], []).append(
            json.loads(record["payload"])
        )

    interventions_by_case: dict[str, list[dict[str, Any]]] = {}
    for record in connection.execute(
        "SELECT case_id, payload FROM interventions ORDER BY case_id, ordinal"
    ):
        interventions_by_case.setdefault(record["case_id"], []).append(
            json.loads(record["payload"])
        )

    for case in state.get("cases", []):
        case["followUpNotes"] = notes_by_case.get(case["id"], [])
        case["interventions"] = interventions_by_case.get(case["id"], [])
    return state


def _save_state(connection: sqlite3.Connection, state: dict[str, Any]) -> None:
    connection.execute("DELETE FROM counsellor_notes")
    connection.execute("DELETE FROM interventions")
    persisted_state = json.loads(_json(state))
    for case in persisted_state.get("cases", []):
        for ordinal, note in enumerate(case.pop("followUpNotes", [])):
            connection.execute(
                "INSERT INTO counsellor_notes (case_id, note_id, ordinal, payload) "
                "VALUES (?, ?, ?, ?)",
                (case["id"], note["id"], ordinal, _json(note)),
            )
        for ordinal, intervention in enumerate(case.pop("interventions", [])):
            connection.execute(
                "INSERT INTO interventions "
                "(case_id, intervention_id, ordinal, payload) VALUES (?, ?, ?, ?)",
                (case["id"], intervention["id"], ordinal, _json(intervention)),
            )
    connection.execute(
        "INSERT INTO demo_state (state_key, payload) VALUES (?, ?) "
        "ON CONFLICT(state_key) DO UPDATE SET payload = excluded.payload",
        (STATE_KEY, _json(persisted_state)),
    )


def _migrate_case_records(connection: sqlite3.Connection, state: dict[str, Any]) -> None:
    """Move legacy embedded counsellor records into their dedicated tables."""
    for case in state.get("cases", []):
        for ordinal, note in enumerate(case.get("followUpNotes", [])):
            connection.execute(
                "INSERT OR IGNORE INTO counsellor_notes "
                "(case_id, note_id, ordinal, payload) VALUES (?, ?, ?, ?)",
                (case["id"], note["id"], ordinal, _json(note)),
            )
        for ordinal, intervention in enumerate(case.get("interventions", [])):
            connection.execute(
                "INSERT OR IGNORE INTO interventions "
                "(case_id, intervention_id, ordinal, payload) VALUES (?, ?, ?, ?)",
                (case["id"], intervention["id"], ordinal, _json(intervention)),
            )


def _remove_embedded_case_records(state: dict[str, Any]) -> dict[str, Any]:
    persisted_state = json.loads(_json(state))
    for case in persisted_state.get("cases", []):
        case.pop("followUpNotes", None)
        case.pop("interventions", None)
    return persisted_state


def _store_victim_data(
    connection: sqlite3.Connection,
    profile: dict[str, Any],
    check_ins: list[dict[str, Any]],
    support_requests: list[dict[str, Any]],
) -> None:
    anonymous_id = profile["anonymousId"]
    connection.execute(
        "INSERT OR IGNORE INTO victim_profiles (anonymous_id, payload) VALUES (?, ?)",
        (anonymous_id, _json(profile)),
    )
    for entry in check_ins:
        connection.execute(
            "INSERT OR IGNORE INTO victim_checkins "
            "(checkin_id, anonymous_id, payload) VALUES (?, ?, ?)",
            (entry["id"], anonymous_id, _json(entry)),
        )
    for request in support_requests:
        connection.execute(
            "INSERT OR IGNORE INTO support_requests "
            "(request_id, anonymous_id, payload) VALUES (?, ?, ?)",
            (request["id"], anonymous_id, _json(request)),
        )


def _sqlite_initialize_database() -> None:
    """Create relational tables and migrate victim rows from the legacy state blob."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with _connect() as connection:
        connection.execute("PRAGMA journal_mode = WAL")
        connection.execute(
            "CREATE TABLE IF NOT EXISTS demo_state "
            "(state_key TEXT PRIMARY KEY, payload TEXT NOT NULL)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS accounts ("
            "account_id TEXT PRIMARY KEY, "
            "username TEXT NOT NULL COLLATE NOCASE UNIQUE, "
            "password_hash TEXT NOT NULL, "
            "role TEXT NOT NULL CHECK (role IN ('victim', 'counsellor', 'district')), "
            "anonymous_id TEXT UNIQUE, "
            "created_at TEXT NOT NULL, "
            "CHECK ((role = 'victim' AND anonymous_id IS NOT NULL) OR "
            "(role != 'victim' AND anonymous_id IS NULL)))"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS victim_profiles ("
            "anonymous_id TEXT PRIMARY KEY, payload TEXT NOT NULL)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS victim_checkins ("
            "checkin_id TEXT PRIMARY KEY, "
            "anonymous_id TEXT NOT NULL REFERENCES victim_profiles(anonymous_id) ON DELETE CASCADE, "
            "payload TEXT NOT NULL)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_victim_checkins_owner "
            "ON victim_checkins(anonymous_id)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS wellbeing_analyses ("
            "checkin_id TEXT PRIMARY KEY REFERENCES victim_checkins(checkin_id) ON DELETE CASCADE, "
            "payload TEXT NOT NULL)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS counsellor_notes ("
            "case_id TEXT NOT NULL, "
            "note_id TEXT NOT NULL, "
            "ordinal INTEGER NOT NULL, "
            "payload TEXT NOT NULL, "
            "PRIMARY KEY (case_id, note_id))"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_counsellor_notes_case "
            "ON counsellor_notes(case_id, ordinal)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS interventions ("
            "case_id TEXT NOT NULL, "
            "intervention_id TEXT NOT NULL, "
            "ordinal INTEGER NOT NULL, "
            "payload TEXT NOT NULL, "
            "PRIMARY KEY (case_id, intervention_id))"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_interventions_case "
            "ON interventions(case_id, ordinal)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS support_requests ("
            "request_id TEXT PRIMARY KEY, "
            "anonymous_id TEXT NOT NULL REFERENCES victim_profiles(anonymous_id) ON DELETE CASCADE, "
            "payload TEXT NOT NULL)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_support_requests_owner "
            "ON support_requests(anonymous_id)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS audit_logs ("
            "event_id INTEGER PRIMARY KEY AUTOINCREMENT, "
            "occurred_at TEXT NOT NULL, "
            "actor_id TEXT, "
            "actor_role TEXT, "
            "action TEXT NOT NULL, "
            "resource_type TEXT NOT NULL, "
            "resource_id TEXT, "
            "details TEXT NOT NULL)"
        )
        connection.execute(
            "INSERT OR IGNORE INTO demo_state (state_key, payload) VALUES (?, ?)",
            (STATE_KEY, _json(DEFAULT_STATE)),
        )

        state = _raw_state_row(connection)
        _migrate_case_records(connection, state)
        persisted_state = _remove_embedded_case_records(state)
        if persisted_state != state:
            connection.execute(
                "UPDATE demo_state SET payload = ? WHERE state_key = ?",
                (_json(persisted_state), STATE_KEY),
            )
        if "victimProfile" in state:
            _store_victim_data(
                connection,
                state["victimProfile"],
                state.get("victimCheckIns", []),
                state.get("supportRequests", []),
            )
            state.pop("victimProfile", None)
            state.pop("victimCheckIns", None)
            state.pop("supportRequests", None)
            _save_state(connection, state)


def _sqlite_read_state() -> dict[str, Any]:
    """Read shared synthetic cases and aggregate/report data, never victim profiles."""
    with _connect() as connection:
        state = _state_row(connection)
    state.pop("victimProfile", None)
    state.pop("victimCheckIns", None)
    state.pop("supportRequests", None)
    return state


def _sqlite_update_state(
    mutator: Callable[[dict[str, Any]], StateT],
    *,
    actor_id: str,
    actor_role: str,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
) -> StateT:
    """Apply a shared-state change and its audit event in one SQLite transaction."""
    with _connect() as connection:
        connection.execute("BEGIN IMMEDIATE")
        state = _state_row(connection)
        result = mutator(state)
        _save_state(connection, state)
        _record_audit(
            connection,
            actor_id=actor_id,
            actor_role=actor_role,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
        )
        return result


def _sqlite_record_audit(
    *,
    actor_id: str | None,
    actor_role: str | None,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
) -> None:
    with _connect() as connection:
        _record_audit(
            connection,
            actor_id=actor_id,
            actor_role=actor_role,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
        )


def _sqlite_list_audit_events(limit: int = 100) -> list[dict[str, Any]]:
    with _connect() as connection:
        rows = connection.execute(
            "SELECT occurred_at, actor_id, actor_role, action, resource_type, "
            "resource_id, details FROM audit_logs ORDER BY event_id DESC LIMIT ?",
            (limit,),
        ).fetchall()
    return [dict(row) for row in rows]


def _sqlite_create_account(
    username: str,
    password_hash: str,
    role: str,
    anonymous_id: str | None = None,
) -> dict[str, Any]:
    account = {
        "accountId": uuid.uuid4().hex,
        "username": username,
        "passwordHash": password_hash,
        "role": role,
        "anonymousId": anonymous_id,
        "createdAt": _utc_now(),
    }
    with _connect() as connection:
        connection.execute(
            "INSERT INTO accounts "
            "(account_id, username, password_hash, role, anonymous_id, created_at) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (
                account["accountId"],
                username,
                password_hash,
                role,
                anonymous_id,
                account["createdAt"],
            ),
        )
    return {key: value for key, value in account.items() if key != "passwordHash"}


def _sqlite_get_account_by_username(username: str) -> dict[str, Any] | None:
    with _connect() as connection:
        row = connection.execute(
            "SELECT account_id, username, password_hash, role, anonymous_id, created_at "
            "FROM accounts WHERE username = ? COLLATE NOCASE",
            (username,),
        ).fetchone()
    return dict(row) if row is not None else None


def _sqlite_get_account_by_id(account_id: str) -> dict[str, Any] | None:
    with _connect() as connection:
        row = connection.execute(
            "SELECT account_id, username, password_hash, role, anonymous_id, created_at "
            "FROM accounts WHERE account_id = ?",
            (account_id,),
        ).fetchone()
    return dict(row) if row is not None else None


def _sqlite_bootstrap_account(
    username: str,
    password_hash: str,
    role: str,
    anonymous_id: str | None = None,
) -> None:
    """Provision configured staff/demo users once; never silently rotate credentials."""
    existing = get_account_by_username(username)
    if existing is not None:
        if existing["role"] != role or existing["anonymous_id"] != anonymous_id:
            raise ValueError(f"Configured bootstrap account {username!r} has a conflicting role.")
        return
    create_account(username, password_hash, role, anonymous_id)


def _sqlite_create_victim_registration(
    profile: dict[str, Any],
    case: dict[str, Any],
    password_hash: str,
) -> dict[str, Any]:
    anonymous_id = profile["anonymousId"]
    victim_document_ref = db.collection("victims").document(anonymous_id)
    firestore_snapshots: list[tuple[Any, dict[str, Any] | None]] = []
    try:
        with _connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            connection.execute(
                "INSERT INTO victim_profiles (anonymous_id, payload) VALUES (?, ?)",
                (anonymous_id, _json(profile)),
            )
            connection.execute(
                "INSERT INTO accounts "
                "(account_id, username, password_hash, role, anonymous_id, created_at) "
                "VALUES (?, ?, ?, 'victim', ?, ?)",
                (uuid.uuid4().hex, anonymous_id, password_hash, anonymous_id, _utc_now()),
            )
            state = _state_row(connection)
            state["cases"].insert(0, case)
            state["registeredExtraCountByZone"][profile["districtZone"]] = (
                state.get("registeredExtraCountByZone", {}).get(profile["districtZone"], 0) + 1
            )
            zone = next(
                (
                    item
                    for item in state["districtOverview"]["zones"]
                    if item["zoneName"] == profile["districtZone"]
                ),
                None,
            )
            if zone is None:
                raise ValueError("The selected district zone is not configured.")
            zone["beneficiariesCount"] += 1
            _save_state(connection, state)
            _record_audit(
                connection,
                actor_id=anonymous_id,
                actor_role="victim",
                action="victim.register",
                resource_type="victim_profile",
                resource_id=anonymous_id,
            )
            _assert_firestore_victim_owner(
                victim_document_ref, "victims", anonymous_id
            )
            firestore_snapshots = _apply_firestore_changes(
                [("set", victim_document_ref, _victim_document(profile))]
            )
    except Exception:
        _compensate_firestore_changes(firestore_snapshots)
        raise
    return {
        "profile": profile,
        "checkIns": [],
        "supportRequests": [],
    }


def _sqlite_read_victim_workspace(anonymous_id: str) -> dict[str, Any] | None:
    with _connect() as connection:
        profile_row = connection.execute(
            "SELECT payload FROM victim_profiles WHERE anonymous_id = ?",
            (anonymous_id,),
        ).fetchone()
        if profile_row is None:
            return None
        checkin_rows = connection.execute(
            "SELECT payload FROM victim_checkins WHERE anonymous_id = ? ORDER BY rowid",
            (anonymous_id,),
        ).fetchall()
        analysis_rows = connection.execute(
            "SELECT a.checkin_id, a.payload FROM wellbeing_analyses a "
            "JOIN victim_checkins c ON c.checkin_id = a.checkin_id "
            "WHERE c.anonymous_id = ?",
            (anonymous_id,),
        ).fetchall()
        request_rows = connection.execute(
            "SELECT payload FROM support_requests WHERE anonymous_id = ? ORDER BY rowid DESC",
            (anonymous_id,),
        ).fetchall()
    if profile_row is None:
        return None

    profile = json.loads(profile_row["payload"])
    check_ins = [json.loads(row["payload"]) for row in checkin_rows]
    analyses = {
        row["checkin_id"]: json.loads(row["payload"]) for row in analysis_rows
    }
    support_requests = [json.loads(row["payload"]) for row in request_rows]
    _ensure_firestore_victim_workspace(
        profile, check_ins, analyses, support_requests
    )

    profile_snapshot = db.collection("victims").document(anonymous_id).get()
    if not profile_snapshot.exists:
        raise RuntimeError(f"Firestore victim profile {anonymous_id!r} is missing.")
    stored_profile = _public_firestore_record(
        profile_snapshot, {"victimId", "createdAt", "updatedAt"}
    )
    public_profile = {
        field: stored_profile.get(field, value)
        for field, value in profile.items()
    }

    checkin_snapshots = sorted(
        _firestore_victim_records("checkins", anonymous_id),
        key=_firestore_record_order,
    )
    firestore_check_ins = []
    for snapshot in checkin_snapshots:
        record = _public_firestore_record(
            snapshot,
            {"victimId", "checkinId", "createdAt", "updatedAt"},
        )
        record.setdefault("id", snapshot.id)
        firestore_check_ins.append(record)

    support_snapshots = sorted(
        _firestore_victim_records("support_requests", anonymous_id),
        key=_firestore_record_order,
        reverse=True,
    )
    local_requests_by_id = {
        request["id"]: request for request in support_requests
    }
    firestore_support_requests = []
    for snapshot in support_snapshots:
        stored_request = snapshot.to_dict() or {}
        record = _public_firestore_record(
            snapshot,
            {
                "victimId",
                "requestId",
                "createdAt",
                "updatedAt",
                "clientCreatedAt",
            },
        )
        if "clientCreatedAt" in stored_request:
            record["createdAt"] = stored_request["clientCreatedAt"]
        elif snapshot.id in local_requests_by_id:
            local_request = local_requests_by_id[snapshot.id]
            if "createdAt" in local_request:
                record["createdAt"] = local_request["createdAt"]
        elif "createdAt" in stored_request:
            created_at = stored_request["createdAt"]
            record["createdAt"] = (
                created_at.isoformat()
                if hasattr(created_at, "isoformat")
                else created_at
            )
        record.setdefault("id", snapshot.id)
        firestore_support_requests.append(record)

    return {
        "profile": public_profile,
        "checkIns": firestore_check_ins,
        "supportRequests": firestore_support_requests,
    }


def _sqlite_update_victim_language(anonymous_id: str, language: str, actor_id: str) -> dict[str, Any] | None:
    firestore_snapshots: list[tuple[Any, dict[str, Any] | None]] = []
    try:
        with _connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            row = connection.execute(
                "SELECT payload FROM victim_profiles WHERE anonymous_id = ?",
                (anonymous_id,),
            ).fetchone()
            if row is None:
                return None
            profile = json.loads(row["payload"])
            profile["preferredLanguage"] = language
            connection.execute(
                "UPDATE victim_profiles SET payload = ? WHERE anonymous_id = ?",
                (_json(profile), anonymous_id),
            )
            _record_audit(
                connection,
                actor_id=actor_id,
                actor_role="victim",
                action="victim.language.update",
                resource_type="victim_profile",
                resource_id=anonymous_id,
            )
            victim_ref = db.collection("victims").document(anonymous_id)
            existing_snapshot = victim_ref.get()
            existing_profile = (
                existing_snapshot.to_dict() if existing_snapshot.exists else {}
            )
            if (
                existing_snapshot.exists
                and (existing_profile or {}).get("victimId") != anonymous_id
            ):
                raise RuntimeError(
                    f"Firestore victim document {anonymous_id!r} "
                    "belongs to a different or unknown victim."
                )
            firestore_profile = {
                **existing_profile,
                **profile,
                "victimId": anonymous_id,
                "createdAt": existing_profile.get(
                    "createdAt", firestore.SERVER_TIMESTAMP
                ),
                "updatedAt": firestore.SERVER_TIMESTAMP,
            }
            firestore_snapshots = _apply_firestore_changes(
                [("set", victim_ref, firestore_profile)]
            )
    except Exception:
        _compensate_firestore_changes(firestore_snapshots)
        raise
    return profile


def _sqlite_create_victim_checkin(
    anonymous_id: str,
    entry: dict[str, Any],
    analysis: dict[str, Any],
    actor_id: str,
) -> dict[str, Any] | None:
    firestore_snapshots: list[tuple[Any, dict[str, Any] | None]] = []
    try:
        with _connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            profile_row = connection.execute(
                "SELECT payload FROM victim_profiles WHERE anonymous_id = ?",
                (anonymous_id,),
            ).fetchone()
            if profile_row is None:
                return None
            connection.execute(
                "INSERT INTO victim_checkins (checkin_id, anonymous_id, payload) VALUES (?, ?, ?)",
                (entry["id"], anonymous_id, _json(entry)),
            )
            connection.execute(
                "INSERT INTO wellbeing_analyses (checkin_id, payload) VALUES (?, ?)",
                (entry["id"], _json(analysis)),
            )

            state = _state_row(connection)
            suffix = anonymous_id.removeprefix("MR-ANON-")
            matching_case = next(
                (
                    case
                    for case in state.get("cases", [])
                    if case["anonymousCode"] == f"MR-CASE-{suffix}"
                    or (anonymous_id == "MR-ANON-4821" and case["id"] == "case-104")
                ),
                None,
            )
            if matching_case is not None:
                matching_case["checkIns"].append(entry)
                matching_case["wellbeingScore"] = entry["wellbeingScore"]
                matching_case["lastCheckInLabel"] = "Just now"
                matching_case["alertLevel"] = analysis["level"]
                matching_case["pendingReview"] = (
                    matching_case["pendingReview"]
                    or entry["supportRequested"]
                    or entry["wellbeingScore"] < 5
                )
                if entry["supportRequested"]:
                    matching_case["followUpStatus"] = "Pending Follow-up"
                matching_case["decisionSupportSummary"] = (
                    "Decision-Support Signal (Non-Diagnostic): "
                    + " ".join(analysis["reasons"])
                )
            _save_state(connection, state)
            _record_audit(
                connection,
                actor_id=actor_id,
                actor_role="victim",
                action="victim.checkin.create",
                resource_type="checkin",
                resource_id=entry["id"],
                details={"supportRequested": entry["supportRequested"]},
            )

            profile = json.loads(profile_row["payload"])
            victim_ref = db.collection("victims").document(anonymous_id)
            existing_victim = victim_ref.get()
            victim_document = (
                existing_victim.to_dict() if existing_victim.exists else {}
            )
            if (
                existing_victim.exists
                and (victim_document or {}).get("victimId") != anonymous_id
            ):
                raise RuntimeError(
                    f"Firestore victim document {anonymous_id!r} "
                    "belongs to a different or unknown victim."
                )
            firestore_profile = {
                **victim_document,
                **profile,
                "victimId": anonymous_id,
                "createdAt": victim_document.get(
                    "createdAt", firestore.SERVER_TIMESTAMP
                ),
                "updatedAt": firestore.SERVER_TIMESTAMP,
            }
            checkin_ref = db.collection("checkins").document(entry["id"])
            analysis_ref = db.collection("wellbeing_analyses").document(entry["id"])
            _assert_firestore_victim_owner(
                checkin_ref, "checkins", anonymous_id
            )
            _assert_firestore_victim_owner(
                analysis_ref, "wellbeing_analyses", anonymous_id
            )
            firestore_snapshots = _apply_firestore_changes(
                [
                    ("set", victim_ref, firestore_profile),
                    ("set", checkin_ref, _checkin_document(anonymous_id, entry)),
                    (
                        "set",
                        analysis_ref,
                        _analysis_document(anonymous_id, entry["id"], analysis),
                    ),
                ]
            )
    except Exception:
        _compensate_firestore_changes(firestore_snapshots)
        raise
    workspace = read_victim_workspace(anonymous_id)
    if workspace is not None:
        workspace["wellbeingIndicator"] = analysis
    return workspace


def _sqlite_create_support_request(
    anonymous_id: str, request: dict[str, Any], actor_id: str
) -> list[dict[str, Any]] | None:
    firestore_snapshots: list[tuple[Any, dict[str, Any] | None]] = []
    try:
        with _connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            profile_row = connection.execute(
                "SELECT payload FROM victim_profiles WHERE anonymous_id = ?",
                (anonymous_id,),
            ).fetchone()
            if profile_row is None:
                return None
            connection.execute(
                "INSERT INTO support_requests (request_id, anonymous_id, payload) VALUES (?, ?, ?)",
                (request["id"], anonymous_id, _json(request)),
            )
            _record_audit(
                connection,
                actor_id=actor_id,
                actor_role="victim",
                action="victim.support_request.create",
                resource_type="support_request",
                resource_id=request["id"],
            )
            rows = connection.execute(
                "SELECT payload FROM support_requests WHERE anonymous_id = ? ORDER BY rowid DESC",
                (anonymous_id,),
            ).fetchall()

            victim_profile = json.loads(profile_row["payload"])
            victim_ref = db.collection("victims").document(anonymous_id)
            existing_victim = victim_ref.get()
            victim_document = (
                existing_victim.to_dict() if existing_victim.exists else {}
            )
            if (
                existing_victim.exists
                and (victim_document or {}).get("victimId") != anonymous_id
            ):
                raise RuntimeError(
                    f"Firestore victim document {anonymous_id!r} "
                    "belongs to a different or unknown victim."
                )
            firestore_profile = {
                **victim_document,
                **victim_profile,
                "victimId": anonymous_id,
                "createdAt": victim_document.get(
                    "createdAt", firestore.SERVER_TIMESTAMP
                ),
                "updatedAt": firestore.SERVER_TIMESTAMP,
            }
            request_ref = db.collection("support_requests").document(request["id"])
            _assert_firestore_victim_owner(
                request_ref, "support_requests", anonymous_id
            )
            firestore_snapshots = _apply_firestore_changes(
                [
                    ("set", victim_ref, firestore_profile),
                    (
                        "set",
                        request_ref,
                        _support_request_document(anonymous_id, request),
                    ),
                ]
            )
    except Exception:
        _compensate_firestore_changes(firestore_snapshots)
        raise
    return [json.loads(row["payload"]) for row in rows]


def _sqlite_reset_victim_workspace(anonymous_id: str, actor_id: str) -> bool:
    firestore_snapshots: list[tuple[Any, dict[str, Any] | None]] = []
    try:
        with _connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            if connection.execute(
                "SELECT 1 FROM victim_profiles WHERE anonymous_id = ?", (anonymous_id,)
            ).fetchone() is None:
                return False
            checkin_ids = [
                row["checkin_id"]
                for row in connection.execute(
                    "SELECT checkin_id FROM victim_checkins WHERE anonymous_id = ?",
                    (anonymous_id,),
                )
            ]
            support_request_ids = [
                row["request_id"]
                for row in connection.execute(
                    "SELECT request_id FROM support_requests WHERE anonymous_id = ?",
                    (anonymous_id,),
                )
            ]
            connection.execute(
                "DELETE FROM victim_checkins WHERE anonymous_id = ?", (anonymous_id,)
            )
            connection.execute(
                "DELETE FROM support_requests WHERE anonymous_id = ?", (anonymous_id,)
            )
            state = _state_row(connection)
            suffix = anonymous_id.removeprefix("MR-ANON-")
            matching_case = next(
                (
                    case
                    for case in state.get("cases", [])
                    if case["anonymousCode"] == f"MR-CASE-{suffix}"
                    or (anonymous_id == "MR-ANON-4821" and case["id"] == "case-104")
                ),
                None,
            )
            if matching_case is not None:
                matching_case["checkIns"] = []
                matching_case["lastCheckInLabel"] = "Awaiting first check-in"
                _save_state(connection, state)
            _record_audit(
                connection,
                actor_id=actor_id,
                actor_role="victim",
                action="victim.workspace.reset",
                resource_type="victim_workspace",
                resource_id=anonymous_id,
            )

            references: dict[str, Any] = {}
            for collection_name in (
                "checkins",
                "wellbeing_analyses",
                "support_requests",
            ):
                for snapshot in _firestore_victim_records(
                    collection_name, anonymous_id
                ):
                    references[snapshot.reference.path] = snapshot.reference
            for checkin_id in checkin_ids:
                for collection_name in ("checkins", "wellbeing_analyses"):
                    reference = db.collection(collection_name).document(checkin_id)
                    if reference.path not in references:
                        _assert_firestore_victim_owner(
                            reference, collection_name, anonymous_id
                        )
                        references[reference.path] = reference
            for request_id in support_request_ids:
                reference = db.collection("support_requests").document(request_id)
                if reference.path not in references:
                    _assert_firestore_victim_owner(
                        reference, "support_requests", anonymous_id
                    )
                    references[reference.path] = reference
            firestore_snapshots = _apply_firestore_changes(
                [("delete", reference, None) for reference in references.values()]
            )
    except Exception:
        _compensate_firestore_changes(firestore_snapshots)
        raise
    return True


def _uses_firestore() -> bool:
    return (
        os.getenv("MANASRAKSHA_PERSISTENCE", "").strip().casefold() == "firestore"
        or bool(os.getenv("K_SERVICE"))
    )


def _dispatch(name: str, *args: Any, **kwargs: Any) -> Any:
    if _uses_firestore():
        return getattr(firestore_database, name)(*args, **kwargs)
    return globals()[f"_sqlite_{name}"](*args, **kwargs)


def initialize_database() -> None:
    _dispatch("initialize_database")


def read_state() -> dict[str, Any]:
    return _dispatch("read_state")


def update_state(
    mutator: Callable[[dict[str, Any]], StateT],
    *,
    actor_id: str,
    actor_role: str,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
) -> StateT:
    return _dispatch(
        "update_state",
        mutator,
        actor_id=actor_id,
        actor_role=actor_role,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
    )


def record_audit(
    *,
    actor_id: str | None,
    actor_role: str | None,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
) -> None:
    _dispatch(
        "record_audit",
        actor_id=actor_id,
        actor_role=actor_role,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
    )


def list_audit_events(limit: int = 100) -> list[dict[str, Any]]:
    return _dispatch("list_audit_events", limit)


def create_account(
    username: str,
    password_hash: str,
    role: str,
    anonymous_id: str | None = None,
) -> dict[str, Any]:
    return _dispatch("create_account", username, password_hash, role, anonymous_id)


def get_account_by_username(username: str) -> dict[str, Any] | None:
    return _dispatch("get_account_by_username", username)


def get_account_by_id(account_id: str) -> dict[str, Any] | None:
    return _dispatch("get_account_by_id", account_id)


def bootstrap_account(
    username: str,
    password_hash: str,
    role: str,
    anonymous_id: str | None = None,
) -> None:
    _dispatch(
        "bootstrap_account", username, password_hash, role, anonymous_id
    )


def create_victim_registration(
    profile: dict[str, Any],
    case: dict[str, Any],
    password_hash: str,
) -> dict[str, Any]:
    return _dispatch("create_victim_registration", profile, case, password_hash)


def read_victim_workspace(anonymous_id: str) -> dict[str, Any] | None:
    return _dispatch("read_victim_workspace", anonymous_id)


def update_victim_language(
    anonymous_id: str, language: str, actor_id: str
) -> dict[str, Any] | None:
    return _dispatch(
        "update_victim_language", anonymous_id, language, actor_id
    )


def create_victim_checkin(
    anonymous_id: str,
    entry: dict[str, Any],
    analysis: dict[str, Any],
    actor_id: str,
) -> dict[str, Any] | None:
    return _dispatch(
        "create_victim_checkin", anonymous_id, entry, analysis, actor_id
    )


def create_support_request(
    anonymous_id: str, request: dict[str, Any], actor_id: str
) -> list[dict[str, Any]] | None:
    return _dispatch("create_support_request", anonymous_id, request, actor_id)


def reset_victim_workspace(anonymous_id: str, actor_id: str) -> bool:
    return _dispatch("reset_victim_workspace", anonymous_id, actor_id)
