"""SQLite state model and synthetic-only starter data.

This demo stores one JSON document in SQLite to keep the initial persistence
layer easy to inspect. Replace it with normalized tables before production use.
All included records are fictional and contain no real beneficiary identities.
"""

STATE_KEY = "demo-state-v1"

DEFAULT_STATE = {
    "victimProfile": {
        "anonymousId": "MR-ANON-4821",
        "alias": "Lotus-4821",
        "districtCode": "Zone-03 (Central)",
        "districtZone": "Central Ward",
        "ageBand": "25-34",
        "contactPreference": "Confidential Chat",
        "preferredLanguage": "English",
        "enrolledSince": "18 Oct 2026",
        "supportTeamLabel": "Care Circle Team B (Demo)",
    },
    "victimCheckIns": [
        {
            "id": "chk-101", "dateLabel": "Dec 09", "timestamp": "09 Dec 2026, 11:10 AM",
            "mood": "tired", "wellbeingScore": 6.1, "sleepRested": 3, "safetyComfort": 4,
            "note": "Energy is slightly lower today; taking things slowly.",
            "language": "English", "supportRequested": False, "entryMode": "mood",
        },
        {
            "id": "chk-102", "dateLabel": "Dec 10", "timestamp": "10 Dec 2026, 06:45 PM",
            "mood": "hopeful", "wellbeingScore": 7.4, "sleepRested": 4, "safetyComfort": 4,
            "note": "Looking forward to tomorrow's routine; feeling steady overall.",
            "language": "English", "supportRequested": False, "entryMode": "mood",
        },
    ],
    "supportRequests": [
        {
            "id": "sup-201", "createdAt": "04 Dec 2026, 02:20 PM",
            "channel": "Voice Callback", "preferredWindow": "Afternoon (12 PM - 4 PM)",
            "comfortNote": "Synthetic demo request for a routine check-in.",
            "status": "Counsellor Assigned (Demo)",
        }
    ],
    "cases": [
        {
            "id": "case-104", "anonymousCode": "MR-CASE-104", "districtZone": "Central Ward",
            "ageBand": "25-34", "preferredLanguage": "Hindi", "enrolledDate": "12 Oct 2026",
            "lastCheckInLabel": "2 hours ago", "wellbeingScore": 3.4, "trendDelta": -2.1,
            "alertLevel": "priority", "followUpStatus": "Pending Follow-up", "pendingReview": True,
            "assignedCounsellor": "Demo Counsellor A",
            "decisionSupportSummary": "Decision-Support Signal (Non-Diagnostic): A synthetic record shows lower self-reported wellbeing and requests human follow-up.",
            "checkIns": [
                {"id": "c104-1", "dateLabel": "Dec 08", "timestamp": "08 Dec 2026, 08:20 PM", "mood": "anxious", "wellbeingScore": 4.2, "sleepRested": 2, "safetyComfort": 3, "note": "Synthetic check-in entry.", "language": "Hindi", "supportRequested": False, "entryMode": "mood"},
                {"id": "c104-2", "dateLabel": "Dec 10", "timestamp": "10 Dec 2026, 09:40 PM", "mood": "overwhelmed", "wellbeingScore": 3.4, "sleepRested": 2, "safetyComfort": 3, "note": "Synthetic check-in; a calm call would be welcome.", "language": "Hindi", "supportRequested": True, "entryMode": "mood"},
            ],
            "followUpNotes": [],
            "interventions": [{"id": "int-104-1", "date": "02 Dec 2026", "serviceType": "Trauma-Informed Counselling", "partnerAgency": "Sahayog District Wellness Unit", "status": "In Progress", "outcomeNote": "Synthetic demo service record."}],
        },
        {
            "id": "case-118", "anonymousCode": "MR-CASE-118", "districtZone": "Riverbend Block",
            "ageBand": "18-24", "preferredLanguage": "Marathi", "enrolledDate": "28 Oct 2026",
            "lastCheckInLabel": "5 hours ago", "wellbeingScore": 4.3, "trendDelta": -1.3,
            "alertLevel": "elevated", "followUpStatus": "Outreach Scheduled", "pendingReview": True,
            "assignedCounsellor": "Demo Counsellor B",
            "decisionSupportSummary": "Decision-Support Signal (Non-Diagnostic): Synthetic self-reported sleep scores suggest a gentle human check-in may be useful.",
            "checkIns": [{"id": "c118-1", "dateLabel": "Dec 11", "timestamp": "11 Dec 2026, 08:30 AM", "mood": "anxious", "wellbeingScore": 4.3, "sleepRested": 2, "safetyComfort": 3, "note": "Synthetic check-in entry.", "language": "Marathi", "supportRequested": True, "entryMode": "mood"}],
            "followUpNotes": [], "interventions": [],
        },
        {
            "id": "case-129", "anonymousCode": "MR-CASE-129", "districtZone": "North Ward",
            "ageBand": "35-44", "preferredLanguage": "English", "enrolledDate": "04 Nov 2026",
            "lastCheckInLabel": "Yesterday", "wellbeingScore": 5.9, "trendDelta": -0.6,
            "alertLevel": "watch", "followUpStatus": "Routine Monitoring", "pendingReview": False,
            "assignedCounsellor": "Demo Counsellor A",
            "decisionSupportSummary": "Decision-Support Signal (Non-Diagnostic): A small synthetic wellbeing-index change is shown for demonstration only.",
            "checkIns": [{"id": "c129-1", "dateLabel": "Dec 10", "timestamp": "10 Dec 2026, 11:20 AM", "mood": "tired", "wellbeingScore": 5.9, "sleepRested": 3, "safetyComfort": 4, "note": "Synthetic check-in entry.", "language": "English", "supportRequested": False, "entryMode": "mood"}],
            "followUpNotes": [], "interventions": [],
        },
    ],
    "alerts": [
        {"id": "alt-01", "caseId": "case-104", "anonymousCode": "MR-CASE-104", "level": "priority", "headline": "Voluntary outreach requested in synthetic demo", "decisionSupportSignal": "Decision-Support Only: Synthetic self-reported check-in values indicate that a human review may be useful.", "generatedAt": "10 Dec 2026, 09:42 PM", "acknowledged": False},
        {"id": "alt-02", "caseId": "case-118", "anonymousCode": "MR-CASE-118", "level": "elevated", "headline": "Sleep comfort check-in signal", "decisionSupportSignal": "Decision-Support Only: Synthetic check-in values only; no diagnosis or automatic action.", "generatedAt": "11 Dec 2026, 08:35 AM", "acknowledged": False},
    ],
    "districtOverview": {
        "trends": [
            {"month": "Jul", "checkInsCompleted": 1120, "avgWellbeingIndex": 5.8, "interventionsCompleted": 148, "followUpsPending": 42},
            {"month": "Aug", "checkInsCompleted": 1290, "avgWellbeingIndex": 6.1, "interventionsCompleted": 176, "followUpsPending": 38},
            {"month": "Sep", "checkInsCompleted": 1410, "avgWellbeingIndex": 6.3, "interventionsCompleted": 194, "followUpsPending": 34},
            {"month": "Oct", "checkInsCompleted": 1580, "avgWellbeingIndex": 6.6, "interventionsCompleted": 218, "followUpsPending": 29},
            {"month": "Nov", "checkInsCompleted": 1740, "avgWellbeingIndex": 6.8, "interventionsCompleted": 245, "followUpsPending": 24},
            {"month": "Dec", "checkInsCompleted": 1860, "avgWellbeingIndex": 7.0, "interventionsCompleted": 262, "followUpsPending": 19},
        ],
        "zones": [
            {"zoneId": "zn-central", "zoneName": "Central Ward", "beneficiariesCount": 312, "activeCheckInRate": 84, "pendingFollowUps": 6, "interventionsCompleted": 94, "avgWellbeingScore": 6.8},
            {"zoneId": "zn-north", "zoneName": "North Ward", "beneficiariesCount": 248, "activeCheckInRate": 88, "pendingFollowUps": 3, "interventionsCompleted": 78, "avgWellbeingScore": 7.3},
            {"zoneId": "zn-riverbend", "zoneName": "Riverbend Block", "beneficiariesCount": 215, "activeCheckInRate": 79, "pendingFollowUps": 5, "interventionsCompleted": 64, "avgWellbeingScore": 6.5},
            {"zoneId": "zn-east", "zoneName": "East Sub-Division", "beneficiariesCount": 276, "activeCheckInRate": 86, "pendingFollowUps": 2, "interventionsCompleted": 89, "avgWellbeingScore": 7.4},
            {"zoneId": "zn-south", "zoneName": "South Rural Cluster", "beneficiariesCount": 197, "activeCheckInRate": 76, "pendingFollowUps": 3, "interventionsCompleted": 57, "avgWellbeingScore": 6.7},
        ],
        "services": [
            {"id": "srv-1", "unitName": "Sahayog District Wellness Unit", "category": "Counselling", "zoneName": "Central Ward", "activeReferrals": 18, "completedThisMonth": 54, "avgResponseHours": 3.2, "capacityStatus": "Available"},
            {"id": "srv-2", "unitName": "District Legal Services Cell", "category": "Legal Aid", "zoneName": "North Ward", "activeReferrals": 14, "completedThisMonth": 31, "avgResponseHours": 6.5, "capacityStatus": "Moderate Load"},
            {"id": "srv-3", "unitName": "Aashray Transitional Shelter Network", "category": "Shelter & Safety", "zoneName": "Riverbend Block", "activeReferrals": 9, "completedThisMonth": 22, "avgResponseHours": 2.1, "capacityStatus": "High Load"},
            {"id": "srv-4", "unitName": "Primary Health & Trauma Clinic", "category": "Medical Support", "zoneName": "East Sub-Division", "activeReferrals": 11, "completedThisMonth": 47, "avgResponseHours": 4.0, "capacityStatus": "Available"},
            {"id": "srv-5", "unitName": "24x7 Multilingual Care Desk", "category": "Helpline Desk", "zoneName": "South Rural Cluster", "activeReferrals": 12, "completedThisMonth": 68, "avgResponseHours": 1.4, "capacityStatus": "Available"},
        ],
    },
    "reports": [
        {"id": "rep-dec-2026", "title": "Monthly District Well-being & Service Capacity Brief", "period": "December 2026 (MTD)", "generatedDate": "11 Dec 2026", "scope": "All 5 Zones • 1,248 Anonymized Beneficiaries", "summary": "Synthetic aggregate check-in and service-capacity metrics for demonstration. No individual records are included.", "status": "Ready (Synthetic)"},
        {"id": "rep-nov-2026", "title": "Inter-Agency Response Time & Intervention Audit", "period": "November 2026", "generatedDate": "01 Dec 2026", "scope": "5 Partner Agencies • Aggregate Metrics Only", "summary": "Synthetic aggregate service metrics; no individual case or beneficiary data is included.", "status": "Ready (Synthetic)"},
        {"id": "rep-q4-2026", "title": "Q4 Multilingual Accessibility & Inclusion Summary", "period": "Q4 2026", "generatedDate": "Scheduled for 31 Dec 2026", "scope": "6 Regional Languages • Zero PII Export", "summary": "Synthetic language-access metrics for staffing demonstration only.", "status": "Scheduled"},
    ],
    "registeredExtraCountByZone": {},
}