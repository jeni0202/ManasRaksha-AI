"""Victim-facing account and self-service endpoints."""

from datetime import datetime
import secrets
from typing import Any

from fastapi import APIRouter, Body, HTTPException, Response, status

import database
from authentication import Principal, hash_password, issue_token, require_role
from schemas import (
    CheckInEntry,
    LanguageUpdateRequest,
    PreferredLanguage,
    SupportRequest,
    VictimRegistrationRequest,
)
from services.wellbeing_service import assess_checkin

router = APIRouter(prefix="/api/v1/victim", tags=["Victim"])

ZONE_CODES = {
    "Central Ward": "Zone-03",
    "North Ward": "Zone-01",
    "Riverbend Block": "Zone-02",
    "East Sub-Division": "Zone-04",
    "South Rural Cluster": "Zone-05",
}


def _anonymous_id(principal: Principal) -> str:
    if principal.anonymous_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is not associated with a victim profile.",
        )
    return principal.anonymous_id


@router.get("/workspace")
def get_victim_workspace(
    principal: Principal = require_role("victim"),
) -> dict[str, Any]:
    workspace = database.read_victim_workspace(_anonymous_id(principal))
    if workspace is None:
        raise HTTPException(status_code=404, detail="Victim workspace not found.")
    database.record_audit(
        actor_id=principal.account_id,
        actor_role=principal.role,
        action="victim.workspace.read",
        resource_type="victim_workspace",
        resource_id=principal.anonymous_id,
    )
    return workspace


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_victim(
    payload: VictimRegistrationRequest,
    response: Response,
) -> dict[str, Any]:
    """Create a pseudonymous profile; the supplied alias is never persisted."""
    if payload.district_zone not in ZONE_CODES:
        raise HTTPException(
            status_code=422, detail="Choose one of the configured demo zones."
        )

    suffix = f"{secrets.randbelow(90_000_000) + 10_000_000}"
    anonymous_id = f"MR-ANON-{suffix}"
    enrolled = datetime.now().strftime("%d %b %Y")
    profile = {
        "anonymousId": anonymous_id,
        "alias": f"Lotus-{suffix}",
        "districtCode": f"{ZONE_CODES[payload.district_zone]} ({payload.district_zone})",
        "districtZone": payload.district_zone,
        "ageBand": payload.age_band.value,
        "contactPreference": payload.contact_preference,
        "preferredLanguage": payload.preferred_language.value,
        "enrolledSince": enrolled,
        "supportTeamLabel": "Care Circle Intake Desk (Demo)",
    }
    case = {
        "id": f"case-{suffix}",
        "anonymousCode": f"MR-CASE-{suffix}",
        "districtZone": payload.district_zone,
        "ageBand": payload.age_band.value,
        "preferredLanguage": payload.preferred_language.value,
        "enrolledDate": enrolled,
        "lastCheckInLabel": "Awaiting first check-in",
        "wellbeingScore": 6.5,
        "trendDelta": 0,
        "alertLevel": "watch",
        "followUpStatus": "Pending Follow-up",
        "pendingReview": True,
        "assignedCounsellor": "Demo Intake Counsellor",
        "decisionSupportSummary": (
            "Decision-Support Signal (Non-Diagnostic): Newly registered synthetic "
            "profile awaiting its first voluntary check-in."
        ),
        "checkIns": [],
        "followUpNotes": [],
        "interventions": [],
    }

    workspace = database.create_victim_registration(
        profile,
        case,
        hash_password(payload.password.get_secret_value()),
    )
    account = database.get_account_by_username(anonymous_id)
    if account is None:
        raise RuntimeError("Registered victim account was not persisted.")
    response.headers["X-Access-Token"] = issue_token(account)
    response.headers["Cache-Control"] = "no-store"
    return workspace


@router.patch("/language")
def update_language(
    payload: LanguageUpdateRequest | PreferredLanguage = Body(...),
    principal: Principal = require_role("victim"),
) -> dict[str, Any]:
    language = payload.language if isinstance(payload, LanguageUpdateRequest) else payload
    profile = database.update_victim_language(
        _anonymous_id(principal),
        language.value,
        principal.account_id,
    )
    if profile is None:
        raise HTTPException(status_code=404, detail="Victim profile not found.")
    return profile


@router.post("/checkins")
def create_checkin(
    entry: CheckInEntry,
    principal: Principal = require_role("victim"),
) -> dict[str, Any]:
    indicator = assess_checkin(entry).model_dump(mode="json", by_alias=True)
    workspace = database.create_victim_checkin(
        _anonymous_id(principal),
        entry.model_dump(mode="json", by_alias=True),
        indicator,
        principal.account_id,
    )
    if workspace is None:
        raise HTTPException(status_code=404, detail="Victim workspace not found.")
    return workspace


@router.post("/support-requests", status_code=status.HTTP_201_CREATED)
def create_support_request(
    request: SupportRequest,
    principal: Principal = require_role("victim"),
) -> list[dict[str, Any]]:
    requests = database.create_support_request(
        _anonymous_id(principal),
        request.model_dump(mode="json", by_alias=True),
        principal.account_id,
    )
    if requests is None:
        raise HTTPException(status_code=404, detail="Victim workspace not found.")
    return requests


@router.post("/reset", status_code=status.HTTP_204_NO_CONTENT)
def reset_victim_workspace(
    principal: Principal = require_role("victim"),
) -> None:
    if not database.reset_victim_workspace(
        _anonymous_id(principal), principal.account_id
    ):
        raise HTTPException(status_code=404, detail="Victim workspace not found.")
