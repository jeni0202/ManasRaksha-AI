"""Transparent rule-based wellbeing indicator for decision support only."""

from schemas import AlertLevel, CheckInEntry, WellbeingIndicator


def assess_checkin(entry: CheckInEntry) -> WellbeingIndicator:
    """Return an explainable indicator using only explicit check-in fields.

    No text/sentiment/voice analysis is performed. A missed check-in is not
    evidence of distress, and this result cannot trigger an automatic decision.
    """
    reasons: list[str] = []
    mood = entry.mood

    if entry.support_requested:
        reasons.append("The person explicitly requested human support.")
    if entry.safety_comfort <= 2:
        reasons.append(f"Self-reported safety comfort was {entry.safety_comfort}/5.")
    if entry.sleep_rested <= 2:
        reasons.append(f"Self-reported rest was {entry.sleep_rested}/5.")
    if mood in {"anxious", "overwhelmed", "distressed"}:
        reasons.append(f"The selected self-reported mood was {mood.value}.")
    if entry.wellbeing_score <= 4:
        reasons.append(f"The self-reported wellbeing index was {entry.wellbeing_score:g}/10.")

    if entry.wellbeing_score <= 2 or (
        entry.safety_comfort <= 2 and mood in {"overwhelmed", "distressed"}
    ):
        level = AlertLevel.PRIORITY
    elif entry.wellbeing_score <= 4 or (
        entry.sleep_rested <= 2 and mood in {"anxious", "overwhelmed", "distressed"}
    ):
        level = AlertLevel.ELEVATED
    elif (
        entry.wellbeing_score < 6
        or entry.sleep_rested <= 3
        or mood in {"tired", "anxious"}
        or entry.support_requested
    ):
        level = AlertLevel.WATCH
    else:
        level = AlertLevel.STABLE

    if not reasons:
        reasons.append("No rule threshold was met by the submitted check-in fields.")
    return WellbeingIndicator(level=level, reasons=reasons)