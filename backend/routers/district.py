"""District-level endpoints exposing aggregate, de-identified demo metrics."""

from typing import Any

from fastapi import APIRouter, status

from authentication import Principal, require_role
from database import read_state, record_audit, update_state
from schemas import DistrictReportRecord

router = APIRouter(prefix="/api/v1/district", tags=["District"])


@router.get("/overview")
def get_district_overview(
    principal: Principal = require_role("district"),
) -> dict[str, Any]:
    state = read_state()
    overview = state["districtOverview"]
    record_audit(
        actor_id=principal.account_id,
        actor_role=principal.role,
        action="district.overview.read",
        resource_type="district_aggregate",
    )
    return {
        "trends": overview["trends"],
        "zones": overview["zones"],
        "services": overview["services"],
        "reports": state["reports"],
    }


@router.post("/reports/snapshot", status_code=status.HTTP_201_CREATED)
def create_report_snapshot(
    report: DistrictReportRecord,
    principal: Principal = require_role("district"),
) -> list[dict[str, Any]]:
    serialized = report.model_dump(mode="json", by_alias=True)

    def save_report(state: dict[str, Any]) -> list[dict[str, Any]]:
        state["reports"].insert(0, serialized)
        return state["reports"]

    return update_state(
        save_report,
        actor_id=principal.account_id,
        actor_role=principal.role,
        action="district.report.snapshot.create",
        resource_type="district_report",
        resource_id=report.id,
    )