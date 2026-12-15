"""Counsellor workspace and case-management endpoints for synthetic records."""

from typing import Any

from fastapi import APIRouter, Body, HTTPException

from authentication import Principal, require_role
from database import read_state, record_audit, update_state
from schemas import FollowUpNote, FollowUpStatus, FollowUpStatusRequest, InterventionUpdateRequest

router = APIRouter(prefix="/api/v1/counsellor", tags=["Counsellor"])


@router.get("/workspace")
def get_counsellor_workspace(
    principal: Principal = require_role("counsellor"),
) -> dict[str, Any]:
    state = read_state()
    record_audit(
        actor_id=principal.account_id,
        actor_role=principal.role,
        action="counsellor.workspace.read",
        resource_type="counsellor_workspace",
    )
    return {"cases": state["cases"], "alerts": state["alerts"]}


@router.post("/alerts/{alert_id}/acknowledge")
def acknowledge_alert(
    alert_id: str,
    principal: Principal = require_role("counsellor"),
) -> list[dict[str, Any]]:
    def acknowledge(state: dict[str, Any]) -> tuple[bool, list[dict[str, Any]]]:
        alert = next((item for item in state["alerts"] if item["id"] == alert_id), None)
        if alert is None:
            return False, state["alerts"]
        alert["acknowledged"] = True
        alert["acknowledgedBy"] = "Demo Counsellor"
        alert["acknowledgedAt"] = "Just now"
        return True, state["alerts"]

    found, alerts = update_state(
        acknowledge,
        actor_id=principal.account_id,
        actor_role=principal.role,
        action="counsellor.alert.acknowledge",
        resource_type="alert",
        resource_id=alert_id,
    )
    if not found:
        raise HTTPException(status_code=404, detail="Alert not found.")
    return alerts


@router.patch("/cases/{case_id}/followup-status")
def update_followup_status(
    case_id: str,
    payload: FollowUpStatusRequest | FollowUpStatus = Body(...),
    principal: Principal = require_role("counsellor"),
) -> list[dict[str, Any]]:
    follow_up_status = (
        payload.follow_up_status
        if isinstance(payload, FollowUpStatusRequest)
        else payload
    )

    def update(state: dict[str, Any]) -> tuple[bool, list[dict[str, Any]]]:
        case = next((item for item in state["cases"] if item["id"] == case_id), None)
        if case is None:
            return False, state["cases"]
        case["followUpStatus"] = follow_up_status.value
        case["pendingReview"] = follow_up_status.value == "Pending Follow-up"
        return True, state["cases"]

    found, cases = update_state(
        update,
        actor_id=principal.account_id,
        actor_role=principal.role,
        action="counsellor.followup_status.update",
        resource_type="case",
        resource_id=case_id,
    )
    if not found:
        raise HTTPException(status_code=404, detail="Case not found.")
    return cases


@router.post("/cases/{case_id}/notes")
def add_followup_note(
    case_id: str,
    note: FollowUpNote,
    principal: Principal = require_role("counsellor"),
) -> list[dict[str, Any]]:
    note = note.model_copy(update={"author": principal.username})
    serialized = note.model_dump(mode="json", by_alias=True)

    def add_note(state: dict[str, Any]) -> tuple[bool, list[dict[str, Any]]]:
        case = next((item for item in state["cases"] if item["id"] == case_id), None)
        if case is None:
            return False, state["cases"]
        case["followUpNotes"].insert(0, serialized)
        case["pendingReview"] = False
        if case["followUpStatus"] == "Pending Follow-up":
            case["followUpStatus"] = "Outreach Scheduled"
        return True, state["cases"]

    found, cases = update_state(
        add_note,
        actor_id=principal.account_id,
        actor_role=principal.role,
        action="counsellor.followup_note.create",
        resource_type="case",
        resource_id=case_id,
    )
    if not found:
        raise HTTPException(status_code=404, detail="Case not found.")
    return cases


@router.patch("/cases/{case_id}/interventions/{intervention_id}")
def update_intervention(
    case_id: str,
    intervention_id: str,
    payload: InterventionUpdateRequest | None = None,
    principal: Principal = require_role("counsellor"),
) -> list[dict[str, Any]]:
    """Set a status, or cycle status when called without a request body."""
    next_status = {"Scheduled": "In Progress", "In Progress": "Completed", "Completed": "Scheduled"}

    def update(state: dict[str, Any]) -> tuple[bool, list[dict[str, Any]]]:
        case = next((item for item in state["cases"] if item["id"] == case_id), None)
        if case is None:
            return False, state["cases"]
        intervention = next(
            (item for item in case["interventions"] if item["id"] == intervention_id), None
        )
        if intervention is None:
            return False, state["cases"]
        intervention["status"] = (
            payload.status if payload is not None else next_status[intervention["status"]]
        )
        if payload is not None and payload.outcome_note is not None:
            intervention["outcomeNote"] = payload.outcome_note
        return True, state["cases"]

    found, cases = update_state(
        update,
        actor_id=principal.account_id,
        actor_role=principal.role,
        action="counsellor.intervention.update",
        resource_type="intervention",
        resource_id=intervention_id,
    )
    if not found:
        raise HTTPException(status_code=404, detail="Case or intervention not found.")
    return cases