"""SQLite persistence for accounts, private victim workspaces, and demo metrics."""

import json
import os
import sqlite3
import uuid
from collections.abc import Callable
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Generator, TypeVar

from models import DEFAULT_STATE, STATE_KEY

StateT = TypeVar("StateT")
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


def initialize_database() -> None:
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


def read_state() -> dict[str, Any]:
    """Read shared synthetic cases and aggregate/report data, never victim profiles."""
    with _connect() as connection:
        state = _state_row(connection)
    state.pop("victimProfile", None)
    state.pop("victimCheckIns", None)
    state.pop("supportRequests", None)
    return state


def update_state(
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


def record_audit(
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


def list_audit_events(limit: int = 100) -> list[dict[str, Any]]:
    with _connect() as connection:
        rows = connection.execute(
            "SELECT occurred_at, actor_id, actor_role, action, resource_type, "
            "resource_id, details FROM audit_logs ORDER BY event_id DESC LIMIT ?",
            (limit,),
        ).fetchall()
    return [dict(row) for row in rows]


def create_account(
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


def get_account_by_username(username: str) -> dict[str, Any] | None:
    with _connect() as connection:
        row = connection.execute(
            "SELECT account_id, username, password_hash, role, anonymous_id, created_at "
            "FROM accounts WHERE username = ? COLLATE NOCASE",
            (username,),
        ).fetchone()
    return dict(row) if row is not None else None


def get_account_by_id(account_id: str) -> dict[str, Any] | None:
    with _connect() as connection:
        row = connection.execute(
            "SELECT account_id, username, password_hash, role, anonymous_id, created_at "
            "FROM accounts WHERE account_id = ?",
            (account_id,),
        ).fetchone()
    return dict(row) if row is not None else None


def bootstrap_account(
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


def create_victim_registration(
    profile: dict[str, Any],
    case: dict[str, Any],
    password_hash: str,
) -> dict[str, Any]:
    anonymous_id = profile["anonymousId"]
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
    return {
        "profile": profile,
        "checkIns": [],
        "supportRequests": [],
    }


def read_victim_workspace(anonymous_id: str) -> dict[str, Any] | None:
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
        request_rows = connection.execute(
            "SELECT payload FROM support_requests WHERE anonymous_id = ? ORDER BY rowid DESC",
            (anonymous_id,),
        ).fetchall()
    return {
        "profile": json.loads(profile_row["payload"]),
        "checkIns": [json.loads(row["payload"]) for row in checkin_rows],
        "supportRequests": [json.loads(row["payload"]) for row in request_rows],
    }


def update_victim_language(anonymous_id: str, language: str, actor_id: str) -> dict[str, Any] | None:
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
    return profile


def create_victim_checkin(
    anonymous_id: str,
    entry: dict[str, Any],
    analysis: dict[str, Any],
    actor_id: str,
) -> dict[str, Any] | None:
    with _connect() as connection:
        connection.execute("BEGIN IMMEDIATE")
        if connection.execute(
            "SELECT 1 FROM victim_profiles WHERE anonymous_id = ?", (anonymous_id,)
        ).fetchone() is None:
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
    workspace = read_victim_workspace(anonymous_id)
    if workspace is not None:
        workspace["wellbeingIndicator"] = analysis
    return workspace


def create_support_request(
    anonymous_id: str, request: dict[str, Any], actor_id: str
) -> list[dict[str, Any]] | None:
    with _connect() as connection:
        connection.execute("BEGIN IMMEDIATE")
        if connection.execute(
            "SELECT 1 FROM victim_profiles WHERE anonymous_id = ?", (anonymous_id,)
        ).fetchone() is None:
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
    return [json.loads(row["payload"]) for row in rows]


def reset_victim_workspace(anonymous_id: str, actor_id: str) -> bool:
    with _connect() as connection:
        connection.execute("BEGIN IMMEDIATE")
        if connection.execute(
            "SELECT 1 FROM victim_profiles WHERE anonymous_id = ?", (anonymous_id,)
        ).fetchone() is None:
            return False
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
    return True
