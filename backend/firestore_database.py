"""Firestore persistence used by Cloud Run deployments."""

from __future__ import annotations

from copy import deepcopy
from hashlib import sha256
import uuid
from typing import Any, Callable, TypeVar

from google.api_core.exceptions import Aborted
from google.cloud.firestore_v1.base_query import FieldFilter
from firebase_admin import firestore

from firebase_config import db
from models import DEFAULT_STATE

StateT = TypeVar("StateT")
TRANSACTION_ATTEMPTS = 5


def _state_ref() -> Any:
    return db.collection("application_state").document("demo-state-v1")


def _initial_state() -> dict[str, Any]:
    state = deepcopy(DEFAULT_STATE)
    state.pop("victimProfile", None)
    state.pop("victimCheckIns", None)
    state.pop("supportRequests", None)
    return state


def _state_from_snapshot(snapshot: Any) -> dict[str, Any]:
    if not snapshot.exists:
        return _initial_state()
    payload = (snapshot.to_dict() or {}).get("payload")
    if not isinstance(payload, dict):
        raise RuntimeError("Firestore application state has an invalid payload.")
    return deepcopy(payload)


def _run_transaction(operation: Callable[[Any], StateT]) -> StateT:
    for attempt in range(TRANSACTION_ATTEMPTS):
        transaction = db.transaction()
        try:
            result = operation(transaction)
            transaction.commit()
            return result
        except Aborted:
            if attempt == TRANSACTION_ATTEMPTS - 1:
                raise
    raise RuntimeError("Firestore transaction did not complete.")


def _record_audit_in_transaction(
    transaction: Any,
    *,
    actor_id: str | None,
    actor_role: str | None,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
    details: dict[str, Any] | None = None,
) -> None:
    event_ref = db.collection("audit_logs").document()
    transaction.set(
        event_ref,
        {
            "occurredAt": firestore.SERVER_TIMESTAMP,
            "actorId": actor_id,
            "actorRole": actor_role,
            "action": action,
            "resourceType": resource_type,
            "resourceId": resource_id,
            "details": details or {},
        },
    )


def _username_ref(username: str) -> Any:
    normalized = username.casefold()
    document_id = sha256(normalized.encode("utf-8")).hexdigest()
    return db.collection("account_usernames").document(document_id)


def _account_ref(account_id: str) -> Any:
    return db.collection("accounts").document(account_id)


def _account_from_snapshot(snapshot: Any) -> dict[str, Any] | None:
    if not snapshot.exists:
        return None
    data = snapshot.to_dict() or {}
    return {
        "account_id": data["accountId"],
        "username": data["username"],
        "password_hash": data["passwordHash"],
        "role": data["role"],
        "anonymous_id": data.get("anonymousId"),
        "created_at": data["createdAt"],
    }


def _victim_ref(anonymous_id: str) -> Any:
    return db.collection("victims").document(anonymous_id)


def _assert_victim_owner(snapshot: Any, collection: str, anonymous_id: str) -> None:
    if snapshot.exists and (snapshot.to_dict() or {}).get("victimId") != anonymous_id:
        raise RuntimeError(
            f"Firestore {collection} document {snapshot.id!r} "
            "belongs to a different or unknown victim."
        )


def _private_record(snapshot: Any, excluded: set[str]) -> dict[str, Any]:
    return {
        key: value
        for key, value in (snapshot.to_dict() or {}).items()
        if key not in excluded
    }


def _owned_records(collection: str, anonymous_id: str) -> list[Any]:
    return list(
        db.collection(collection)
        .where(filter=FieldFilter("victimId", "==", anonymous_id))
        .stream()
    )


def _record_sort_key(snapshot: Any) -> tuple[float, str]:
    data = snapshot.to_dict() or {}
    created_at = data.get("createdAt")
    if hasattr(created_at, "timestamp"):
        timestamp = created_at.timestamp()
    elif hasattr(created_at, "to_datetime"):
        timestamp = created_at.to_datetime().timestamp()
    else:
        timestamp = 0.0
    return timestamp, snapshot.id


def _profile_document(profile: dict[str, Any]) -> dict[str, Any]:
    return {
        **profile,
        "victimId": profile["anonymousId"],
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }


def _checkin_document(anonymous_id: str, entry: dict[str, Any]) -> dict[str, Any]:
    return {
        **entry,
        "checkinId": entry["id"],
        "victimId": anonymous_id,
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }


def _analysis_document(
    anonymous_id: str, checkin_id: str, analysis: dict[str, Any]
) -> dict[str, Any]:
    return {
        **analysis,
        "checkinId": checkin_id,
        "victimId": anonymous_id,
        "modelVersion": "rules-v1",
        "contributingFactors": analysis.get("reasons", []),
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }


def _support_request_document(
    anonymous_id: str, request: dict[str, Any]
) -> dict[str, Any]:
    return {
        **request,
        "clientCreatedAt": request.get("createdAt"),
        "requestId": request["id"],
        "victimId": anonymous_id,
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }


def initialize_database() -> None:
    def initialize_state(transaction: Any) -> None:
        state_ref = _state_ref()
        snapshot = state_ref.get(transaction=transaction)
        if not snapshot.exists:
            transaction.set(
                state_ref,
                {
                    "payload": _initial_state(),
                    "updatedAt": firestore.SERVER_TIMESTAMP,
                },
            )

    _run_transaction(initialize_state)

    profile = DEFAULT_STATE["victimProfile"]
    profile_ref = _victim_ref(profile["anonymousId"])

    def seed_victim_workspace(transaction: Any) -> None:
        if profile_ref.get(transaction=transaction).exists:
            return
        seed_checkins = [
            (
                db.collection("checkins").document(entry["id"]),
                entry,
            )
            for entry in DEFAULT_STATE["victimCheckIns"]
        ]
        seed_requests = [
            (
                db.collection("support_requests").document(request["id"]),
                request,
            )
            for request in DEFAULT_STATE["supportRequests"]
        ]
        existing_checkins = [
            reference.get(transaction=transaction).exists
            for reference, _ in seed_checkins
        ]
        existing_requests = [
            reference.get(transaction=transaction).exists
            for reference, _ in seed_requests
        ]
        transaction.set(profile_ref, _profile_document(profile))
        for (reference, entry), exists in zip(seed_checkins, existing_checkins):
            if not exists:
                transaction.set(
                    reference, _checkin_document(profile["anonymousId"], entry)
                )
        for (reference, request), exists in zip(seed_requests, existing_requests):
            if not exists:
                transaction.set(
                    reference,
                    _support_request_document(profile["anonymousId"], request),
                )

    _run_transaction(seed_victim_workspace)


def read_state() -> dict[str, Any]:
    snapshot = _state_ref().get()
    return _state_from_snapshot(snapshot)


def update_state(
    mutator: Callable[[dict[str, Any]], StateT],
    *,
    actor_id: str,
    actor_role: str,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
) -> StateT:
    def update(transaction: Any) -> StateT:
        state_ref = _state_ref()
        state = _state_from_snapshot(state_ref.get(transaction=transaction))
        result = mutator(state)
        transaction.set(
            state_ref,
            {"payload": state, "updatedAt": firestore.SERVER_TIMESTAMP},
        )
        _record_audit_in_transaction(
            transaction,
            actor_id=actor_id,
            actor_role=actor_role,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
        )
        return result

    return _run_transaction(update)


def record_audit(
    *,
    actor_id: str | None,
    actor_role: str | None,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
) -> None:
    def record(transaction: Any) -> None:
        _record_audit_in_transaction(
            transaction,
            actor_id=actor_id,
            actor_role=actor_role,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
        )

    _run_transaction(record)


def list_audit_events(limit: int = 100) -> list[dict[str, Any]]:
    snapshots = (
        db.collection("audit_logs")
        .order_by("occurredAt", direction=firestore.Query.DESCENDING)
        .limit(limit)
        .stream()
    )
    return [
        {
            "occurred_at": item.get("occurredAt"),
            "actor_id": item.get("actorId"),
            "actor_role": item.get("actorRole"),
            "action": item["action"],
            "resource_type": item["resourceType"],
            "resource_id": item.get("resourceId"),
            "details": item.get("details", {}),
        }
        for item in (snapshot.to_dict() or {} for snapshot in snapshots)
    ]


def create_account(
    username: str,
    password_hash: str,
    role: str,
    anonymous_id: str | None = None,
) -> dict[str, Any]:
    account_id = uuid.uuid4().hex
    created_at = firestore.SERVER_TIMESTAMP
    account = {
        "accountId": account_id,
        "username": username,
        "passwordHash": password_hash,
        "role": role,
        "anonymousId": anonymous_id,
        "createdAt": created_at,
    }
    username_ref = _username_ref(username)
    account_ref = _account_ref(account_id)

    def create(transaction: Any) -> None:
        if username_ref.get(transaction=transaction).exists:
            raise ValueError(f"Account username {username!r} already exists.")
        transaction.set(username_ref, {"accountId": account_id})
        transaction.set(account_ref, account)

    _run_transaction(create)
    return {key: value for key, value in account.items() if key != "passwordHash"}


def get_account_by_username(username: str) -> dict[str, Any] | None:
    username_snapshot = _username_ref(username).get()
    if not username_snapshot.exists:
        return None
    account_id = (username_snapshot.to_dict() or {}).get("accountId")
    if not isinstance(account_id, str):
        raise RuntimeError("Firestore account index has an invalid account ID.")
    return _account_from_snapshot(_account_ref(account_id).get())


def get_account_by_id(account_id: str) -> dict[str, Any] | None:
    return _account_from_snapshot(_account_ref(account_id).get())


def bootstrap_account(
    username: str,
    password_hash: str,
    role: str,
    anonymous_id: str | None = None,
) -> None:
    existing = get_account_by_username(username)
    if existing is not None:
        if existing["role"] != role or existing["anonymous_id"] != anonymous_id:
            raise ValueError(
                f"Configured bootstrap account {username!r} has a conflicting role."
            )
        return
    try:
        create_account(username, password_hash, role, anonymous_id)
    except ValueError:
        existing = get_account_by_username(username)
        if (
            existing is None
            or existing["role"] != role
            or existing["anonymous_id"] != anonymous_id
        ):
            raise


def create_victim_registration(
    profile: dict[str, Any],
    case: dict[str, Any],
    password_hash: str,
) -> dict[str, Any]:
    anonymous_id = profile["anonymousId"]
    username_ref = _username_ref(anonymous_id)
    account_id = uuid.uuid4().hex
    account_ref = _account_ref(account_id)
    profile_ref = _victim_ref(anonymous_id)
    state_ref = _state_ref()

    def register(transaction: Any) -> None:
        if username_ref.get(transaction=transaction).exists:
            raise ValueError("An account already exists for this anonymous ID.")
        profile_snapshot = profile_ref.get(transaction=transaction)
        if profile_snapshot.exists:
            raise ValueError("A profile already exists for this anonymous ID.")
        state = _state_from_snapshot(state_ref.get(transaction=transaction))
        state["cases"].insert(0, case)
        zone_name = profile["districtZone"]
        state["registeredExtraCountByZone"][zone_name] = (
            state.get("registeredExtraCountByZone", {}).get(zone_name, 0) + 1
        )
        zone = next(
            (item for item in state["districtOverview"]["zones"]
             if item["zoneName"] == zone_name),
            None,
        )
        if zone is None:
            raise ValueError("The selected district zone is not configured.")
        zone["beneficiariesCount"] += 1
        transaction.set(
            state_ref,
            {"payload": state, "updatedAt": firestore.SERVER_TIMESTAMP},
        )
        transaction.set(profile_ref, _profile_document(profile))
        transaction.set(
            username_ref,
            {"accountId": account_id},
        )
        transaction.set(
            account_ref,
            {
                "accountId": account_id,
                "username": anonymous_id,
                "passwordHash": password_hash,
                "role": "victim",
                "anonymousId": anonymous_id,
                "createdAt": firestore.SERVER_TIMESTAMP,
            },
        )
        _record_audit_in_transaction(
            transaction,
            actor_id=anonymous_id,
            actor_role="victim",
            action="victim.register",
            resource_type="victim_profile",
            resource_id=anonymous_id,
        )

    _run_transaction(register)
    return {"profile": profile, "checkIns": [], "supportRequests": []}


def read_victim_workspace(anonymous_id: str) -> dict[str, Any] | None:
    profile_snapshot = _victim_ref(anonymous_id).get()
    if not profile_snapshot.exists:
        return None
    _assert_victim_owner(profile_snapshot, "victims", anonymous_id)
    profile = _private_record(
        profile_snapshot, {"victimId", "createdAt", "updatedAt"}
    )
    checkin_snapshots = sorted(
        _owned_records("checkins", anonymous_id), key=_record_sort_key
    )
    support_snapshots = sorted(
        _owned_records("support_requests", anonymous_id),
        key=_record_sort_key,
        reverse=True,
    )
    check_ins = []
    for snapshot in checkin_snapshots:
        _assert_victim_owner(snapshot, "checkins", anonymous_id)
        check_ins.append(
            _private_record(
                snapshot,
                {"victimId", "checkinId", "createdAt", "updatedAt"},
            )
        )
    support_requests = []
    for snapshot in support_snapshots:
        _assert_victim_owner(snapshot, "support_requests", anonymous_id)
        record = _private_record(
            snapshot,
            {
                "victimId",
                "requestId",
                "createdAt",
                "updatedAt",
                "clientCreatedAt",
            },
        )
        stored = snapshot.to_dict() or {}
        if "clientCreatedAt" in stored:
            record["createdAt"] = stored["clientCreatedAt"]
        support_requests.append(record)
    return {
        "profile": profile,
        "checkIns": check_ins,
        "supportRequests": support_requests,
    }


def update_victim_language(
    anonymous_id: str, language: str, actor_id: str
) -> dict[str, Any] | None:
    profile_ref = _victim_ref(anonymous_id)

    def update(transaction: Any) -> dict[str, Any] | None:
        snapshot = profile_ref.get(transaction=transaction)
        if not snapshot.exists:
            return None
        _assert_victim_owner(snapshot, "victims", anonymous_id)
        profile = _private_record(
            snapshot, {"victimId", "createdAt", "updatedAt"}
        )
        profile["preferredLanguage"] = language
        transaction.set(
            profile_ref,
            {
                **profile,
                "victimId": anonymous_id,
                "createdAt": (snapshot.to_dict() or {}).get(
                    "createdAt", firestore.SERVER_TIMESTAMP
                ),
                "updatedAt": firestore.SERVER_TIMESTAMP,
            },
        )
        _record_audit_in_transaction(
            transaction,
            actor_id=actor_id,
            actor_role="victim",
            action="victim.language.update",
            resource_type="victim_profile",
            resource_id=anonymous_id,
        )
        return profile

    return _run_transaction(update)


def create_victim_checkin(
    anonymous_id: str,
    entry: dict[str, Any],
    analysis: dict[str, Any],
    actor_id: str,
) -> dict[str, Any] | None:
    profile_ref = _victim_ref(anonymous_id)
    checkin_ref = db.collection("checkins").document(entry["id"])
    analysis_ref = db.collection("wellbeing_analyses").document(entry["id"])
    state_ref = _state_ref()

    def create(transaction: Any) -> bool:
        profile_snapshot = profile_ref.get(transaction=transaction)
        if not profile_snapshot.exists:
            return False
        _assert_victim_owner(profile_snapshot, "victims", anonymous_id)
        for reference, collection in (
            (checkin_ref, "checkins"),
            (analysis_ref, "wellbeing_analyses"),
        ):
            snapshot = reference.get(transaction=transaction)
            _assert_victim_owner(snapshot, collection, anonymous_id)
            if snapshot.exists:
                raise ValueError(f"Firestore {collection} record already exists.")
        state = _state_from_snapshot(state_ref.get(transaction=transaction))
        suffix = anonymous_id.removeprefix("MR-ANON-")
        matching_case = next(
            (
                item
                for item in state.get("cases", [])
                if item["anonymousCode"] == f"MR-CASE-{suffix}"
                or (anonymous_id == "MR-ANON-4821" and item["id"] == "case-104")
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
        transaction.set(
            state_ref,
            {"payload": state, "updatedAt": firestore.SERVER_TIMESTAMP},
        )
        transaction.set(checkin_ref, _checkin_document(anonymous_id, entry))
        transaction.set(
            analysis_ref, _analysis_document(anonymous_id, entry["id"], analysis)
        )
        _record_audit_in_transaction(
            transaction,
            actor_id=actor_id,
            actor_role="victim",
            action="victim.checkin.create",
            resource_type="checkin",
            resource_id=entry["id"],
            details={"supportRequested": entry["supportRequested"]},
        )
        return True

    if not _run_transaction(create):
        return None
    workspace = read_victim_workspace(anonymous_id)
    if workspace is not None:
        workspace["wellbeingIndicator"] = analysis
    return workspace


def create_support_request(
    anonymous_id: str, request: dict[str, Any], actor_id: str
) -> list[dict[str, Any]] | None:
    profile_ref = _victim_ref(anonymous_id)
    request_ref = db.collection("support_requests").document(request["id"])

    def create(transaction: Any) -> bool:
        profile_snapshot = profile_ref.get(transaction=transaction)
        if not profile_snapshot.exists:
            return False
        _assert_victim_owner(profile_snapshot, "victims", anonymous_id)
        request_snapshot = request_ref.get(transaction=transaction)
        _assert_victim_owner(request_snapshot, "support_requests", anonymous_id)
        if request_snapshot.exists:
            raise ValueError("Firestore support request already exists.")
        profile = profile_snapshot.to_dict() or {}
        transaction.set(
            profile_ref,
            {
                **profile,
                "updatedAt": firestore.SERVER_TIMESTAMP,
            },
        )
        transaction.set(
            request_ref, _support_request_document(anonymous_id, request)
        )
        _record_audit_in_transaction(
            transaction,
            actor_id=actor_id,
            actor_role="victim",
            action="victim.support_request.create",
            resource_type="support_request",
            resource_id=request["id"],
        )
        return True

    if not _run_transaction(create):
        return None
    workspace = read_victim_workspace(anonymous_id)
    return workspace["supportRequests"] if workspace is not None else None


def reset_victim_workspace(anonymous_id: str, actor_id: str) -> bool:
    def reset(transaction: Any) -> bool:
        profile_snapshot = _victim_ref(anonymous_id).get(transaction=transaction)
        if not profile_snapshot.exists:
            return False
        _assert_victim_owner(profile_snapshot, "victims", anonymous_id)
        state_ref = _state_ref()
        state = _state_from_snapshot(state_ref.get(transaction=transaction))
        references: dict[str, Any] = {}
        for collection in ("checkins", "wellbeing_analyses", "support_requests"):
            query = db.collection(collection).where(
                filter=FieldFilter("victimId", "==", anonymous_id)
            )
            for snapshot in transaction.get(query):
                _assert_victim_owner(snapshot, collection, anonymous_id)
                references[snapshot.reference.path] = snapshot.reference
        if len(references) > 498:
            raise RuntimeError(
                "The workspace contains too many records to reset atomically."
            )
        suffix = anonymous_id.removeprefix("MR-ANON-")
        matching_case = next(
            (
                item
                for item in state.get("cases", [])
                if item["anonymousCode"] == f"MR-CASE-{suffix}"
                or (anonymous_id == "MR-ANON-4821" and item["id"] == "case-104")
            ),
            None,
        )
        if matching_case is not None:
            matching_case["checkIns"] = []
            matching_case["lastCheckInLabel"] = "Awaiting first check-in"
        for reference in references.values():
            transaction.delete(reference)
        transaction.set(
            state_ref, {"payload": state, "updatedAt": firestore.SERVER_TIMESTAMP}
        )
        _record_audit_in_transaction(
            transaction,
            actor_id=actor_id,
            actor_role="victim",
            action="victim.workspace.reset",
            resource_type="victim_workspace",
            resource_id=anonymous_id,
        )
        return True

    return _run_transaction(reset)
