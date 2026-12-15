"""Pydantic schemas matching the existing TypeScript frontend contracts."""

from enum import Enum
import re

from pydantic import BaseModel, ConfigDict, Field, SecretStr, field_validator


def to_camel(value: str) -> str:
    """Convert Python snake_case names to the frontend's camelCase JSON keys."""
    first, *rest = value.split("_")
    return first + "".join(part.capitalize() for part in rest)


class ApiSchema(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        str_strip_whitespace=True,
        extra="forbid",
    )


class PreferredLanguage(str, Enum):
    ENGLISH = "English"
    HINDI = "Hindi"
    MARATHI = "Marathi"
    TAMIL = "Tamil"
    BENGALI = "Bengali"
    TELUGU = "Telugu"


class MoodOption(str, Enum):
    CALM = "calm"
    HOPEFUL = "hopeful"
    TIRED = "tired"
    ANXIOUS = "anxious"
    OVERWHELMED = "overwhelmed"
    DISTRESSED = "distressed"


class AlertLevel(str, Enum):
    STABLE = "stable"
    WATCH = "watch"
    ELEVATED = "elevated"
    PRIORITY = "priority"


class FollowUpStatus(str, Enum):
    PENDING = "Pending Follow-up"
    OUTREACH = "Outreach Scheduled"
    COMPLETED = "Follow-up Completed"
    ROUTINE = "Routine Monitoring"


class AgeBand(str, Enum):
    AGE_18_24 = "18-24"
    AGE_25_34 = "25-34"
    AGE_35_44 = "35-44"
    AGE_45_PLUS = "45+"


class CheckInMode(str, Enum):
    MOOD = "mood"
    TEXT = "text"


class CheckInEntry(ApiSchema):
    id: str = Field(min_length=1, max_length=80)
    date_label: str = Field(min_length=1, max_length=40)
    timestamp: str = Field(min_length=1, max_length=80)
    mood: MoodOption
    wellbeing_score: float = Field(ge=1, le=10)
    sleep_rested: int = Field(ge=1, le=5)
    safety_comfort: int = Field(ge=1, le=5)
    note: str = Field(default="", max_length=500)
    language: PreferredLanguage
    support_requested: bool
    entry_mode: CheckInMode | None = None


class SupportRequest(ApiSchema):
    id: str = Field(min_length=1, max_length=80)
    created_at: str = Field(min_length=1, max_length=80)
    channel: str = Field(pattern=r"^(Confidential Chat|Voice Callback|Support Centre Visit)$")
    preferred_window: str = Field(
        pattern=r"^(Morning \(9 AM - 12 PM\)|Afternoon \(12 PM - 4 PM\)|Evening \(4 PM - 8 PM\)|As soon as possible)$"
    )
    comfort_note: str = Field(default="", max_length=300)
    status: str = Field(
        pattern=r"^(Queued \(Demo\)|Counsellor Assigned \(Demo\)|Scheduled \(Demo\))$"
    )


class VictimRegistrationRequest(ApiSchema):
    # The provided alias is validated for the frontend form but never persisted;
    # the backend generates a pseudonymous alias instead.
    alias: str = Field(min_length=3, max_length=32)
    age_band: AgeBand
    district_zone: str = Field(min_length=1, max_length=100)
    preferred_language: PreferredLanguage
    contact_preference: str = Field(
        pattern=r"^(Confidential Chat|Voice Callback|Support Centre Visit)$"
    )
    password: SecretStr = Field(min_length=12, max_length=128)


class LoginRequest(ApiSchema):
    username: str = Field(min_length=3, max_length=80, pattern=r"^[A-Za-z0-9._-]+$")
    password: SecretStr = Field(min_length=1, max_length=128)
    role: str = Field(pattern=r"^(victim|counsellor|district)$")


class LoginResponse(ApiSchema):
    role: str
    username: str
    anonymous_id: str | None = None


class LanguageUpdateRequest(ApiSchema):
    language: PreferredLanguage


class FollowUpStatusRequest(ApiSchema):
    follow_up_status: FollowUpStatus


class FollowUpNote(ApiSchema):
    id: str = Field(min_length=1, max_length=80)
    date: str = Field(min_length=1, max_length=40)
    author: str = Field(min_length=1, max_length=100)
    contact_mode: str = Field(
        pattern=r"^(Phone Check-in|In-Person Session|Secure Message|Care Plan Review)$"
    )
    summary: str = Field(min_length=1, max_length=500)
    next_action: str = Field(min_length=1, max_length=200)


class InterventionUpdateRequest(ApiSchema):
    status: str = Field(pattern=r"^(Completed|In Progress|Scheduled)$")
    outcome_note: str | None = Field(default=None, max_length=500)


class DistrictReportRecord(ApiSchema):
    id: str = Field(min_length=1, max_length=80)
    title: str = Field(min_length=1, max_length=160)
    period: str = Field(min_length=1, max_length=80)
    generated_date: str = Field(min_length=1, max_length=80)
    scope: str = Field(min_length=1, max_length=200)
    summary: str = Field(min_length=1, max_length=1000)
    status: str = Field(pattern=r"^(Ready \(Synthetic\)|Scheduled)$")

    @field_validator("title", "period", "scope", "summary")
    @classmethod
    def reject_personal_identifiers(cls, value: str) -> str:
        patterns = (
            r"\bMR-(?:ANON|CASE)-[A-Z0-9-]+\b",
            r"\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b",
            r"(?<!\d)(?:\+?\d[\d\s().-]{8,}\d)(?!\d)",
        )
        if any(re.search(pattern, value, re.IGNORECASE) for pattern in patterns):
            raise ValueError(
                "Aggregate report fields cannot contain personal identifiers or contact details."
            )
        return value


class WellbeingIndicator(ApiSchema):
    level: AlertLevel
    reasons: list[str]
    disclaimer: str = (
        "Decision support only; not a medical diagnosis. A trained human must "
        "review context. This indicator never makes protection, legal, or treatment decisions."
    )