"""Synthetic integration coverage for persistence and role boundaries."""

import json
import os
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

_test_directory = tempfile.TemporaryDirectory(prefix="manasraksha-tests-")
_database_path = Path(_test_directory.name) / "integration.db"
os.environ["MANASRAKSHA_DB_PATH"] = str(_database_path)
os.environ["MANASRAKSHA_SECRET_KEY"] = "test-only-signing-secret-with-more-than-32-characters"
os.environ["MANASRAKSHA_COUNSELLOR_USERNAME"] = "CNSL-TEST-01"
os.environ["MANASRAKSHA_COUNSELLOR_PASSWORD"] = "test-counsellor-password-01"
os.environ["MANASRAKSHA_DISTRICT_USERNAME"] = "DIST-TEST-01"
os.environ["MANASRAKSHA_DISTRICT_PASSWORD"] = "test-district-password-01"
os.environ["MANASRAKSHA_DEMO_VICTIM_PASSWORD"] = "test-victim-password-01"

from fastapi.testclient import TestClient

import database as database_module
import firestore_database
from main import _cors_origins, app
from test_firestore_database import FakeFirestore


class ProtectedApiWorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        fake_firestore = FakeFirestore()
        cls.firestore_patches = (
            patch.object(database_module, "db", fake_firestore),
            patch.object(firestore_database, "db", fake_firestore),
        )
        for firestore_patch in cls.firestore_patches:
            firestore_patch.start()
        cls.client = TestClient(app)
        cls.client.__enter__()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.client.__exit__(None, None, None)
        for firestore_patch in reversed(cls.firestore_patches):
            firestore_patch.stop()
        _test_directory.cleanup()

    def login(self, username: str, password: str, role: str) -> dict[str, str]:
        response = self.client.post(
            "/api/v1/auth/login",
            json={"username": username, "password": password, "role": role},
        )
        self.assertEqual(response.status_code, 200, response.text)
        return {"Authorization": f"Bearer {response.headers['x-access-token']}"}

    def test_cors_origins_are_configurable_and_explicit(self) -> None:
        previous = os.environ.get("MANASRAKSHA_CORS_ORIGINS")
        try:
            os.environ.pop("MANASRAKSHA_CORS_ORIGINS", None)
            self.assertEqual(
                _cors_origins(),
                ["http://localhost:3000", "http://127.0.0.1:3000"],
            )
            os.environ["MANASRAKSHA_CORS_ORIGINS"] = (
                " https://frontend.example.com/ , https://admin.example.com "
            )
            self.assertEqual(
                _cors_origins(),
                ["https://frontend.example.com", "https://admin.example.com"],
            )
            os.environ["MANASRAKSHA_CORS_ORIGINS"] = "*"
            with self.assertRaises(RuntimeError):
                _cors_origins()
        finally:
            if previous is None:
                os.environ.pop("MANASRAKSHA_CORS_ORIGINS", None)
            else:
                os.environ["MANASRAKSHA_CORS_ORIGINS"] = previous

    def test_role_isolation_persistence_and_existing_workflows(self) -> None:
        self.assertEqual(self.client.get("/health").status_code, 200)
        self.assertEqual(self.client.get("/").status_code, 200)
        self.assertEqual(
            self.client.get("/api/v1/victim/workspace").status_code, 401
        )

        counsellor_headers = self.login(
            "CNSL-TEST-01", "test-counsellor-password-01", "counsellor"
        )
        district_headers = self.login(
            "DIST-TEST-01", "test-district-password-01", "district"
        )
        baseline_victim_headers = self.login(
            "MR-ANON-4821", "test-victim-password-01", "victim"
        )

        self.assertEqual(
            self.client.get(
                "/api/v1/counsellor/workspace", headers=baseline_victim_headers
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.get(
                "/api/v1/district/overview", headers=counsellor_headers
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.get(
                "/api/v1/victim/workspace", headers=district_headers
            ).status_code,
            403,
        )

        registration = self.client.post(
            "/api/v1/victim/register",
            json={
                "alias": "Private Alias Must Not Persist",
                "ageBand": "25-34",
                "districtZone": "Central Ward",
                "preferredLanguage": "English",
                "contactPreference": "Confidential Chat",
                "password": "new-victim-password-01",
            },
        )
        self.assertEqual(registration.status_code, 201, registration.text)
        victim_headers = {
            "Authorization": f"Bearer {registration.headers['x-access-token']}"
        }
        workspace = registration.json()
        anonymous_id = workspace["profile"]["anonymousId"]
        self.assertNotEqual(workspace["profile"]["alias"], "Private Alias Must Not Persist")
        self.assertTrue(anonymous_id.startswith("MR-ANON-"))
        self.assertEqual(workspace["checkIns"], [])

        second_registration = self.client.post(
            "/api/v1/victim/register",
            json={
                "alias": "Second Private Alias",
                "ageBand": "18-24",
                "districtZone": "North Ward",
                "preferredLanguage": "Hindi",
                "contactPreference": "Voice Callback",
                "password": "another-victim-password-01",
            },
        )
        self.assertEqual(second_registration.status_code, 201)
        second_victim_headers = {
            "Authorization": f"Bearer {second_registration.headers['x-access-token']}"
        }
        self.assertNotEqual(
            second_registration.json()["profile"]["anonymousId"], anonymous_id
        )

        checkin = {
            "id": "test-checkin-1",
            "dateLabel": "Dec 13",
            "timestamp": "13 Dec 2026, 12:00 PM",
            "mood": "hopeful",
            "wellbeingScore": 7.2,
            "sleepRested": 4,
            "safetyComfort": 4,
            "note": "Private synthetic check-in note",
            "language": "English",
            "supportRequested": True,
            "entryMode": "mood",
        }
        saved_checkin = self.client.post(
            "/api/v1/victim/checkins", json=checkin, headers=victim_headers
        )
        self.assertEqual(saved_checkin.status_code, 200, saved_checkin.text)
        self.assertEqual(
            saved_checkin.json()["wellbeingIndicator"]["level"], "watch"
        )

        support = {
            "id": "test-support-1",
            "createdAt": "13 Dec 2026, 12:01 PM",
            "channel": "Voice Callback",
            "preferredWindow": "Evening (4 PM - 8 PM)",
            "comfortNote": "Private synthetic support note",
            "status": "Queued (Demo)",
        }
        saved_support = self.client.post(
            "/api/v1/victim/support-requests",
            json=support,
            headers=victim_headers,
        )
        self.assertEqual(saved_support.status_code, 201, saved_support.text)
        self.assertEqual(saved_support.json()[0]["id"], support["id"])
        language = self.client.patch(
            "/api/v1/victim/language",
            json={"language": "Hindi"},
            headers=victim_headers,
        )
        self.assertEqual(language.json()["preferredLanguage"], "Hindi")

        counsellor_workspace = self.client.get(
            "/api/v1/counsellor/workspace", headers=counsellor_headers
        ).json()
        case_id = "case-" + anonymous_id.removeprefix("MR-ANON-")
        self.assertIn(case_id, [item["id"] for item in counsellor_workspace["cases"]])

        acknowledged = self.client.post(
            "/api/v1/counsellor/alerts/alt-01/acknowledge",
            headers=counsellor_headers,
        )
        self.assertEqual(acknowledged.status_code, 200)
        self.assertTrue(next(item for item in acknowledged.json() if item["id"] == "alt-01")["acknowledged"])

        followup = self.client.patch(
            f"/api/v1/counsellor/cases/{case_id}/followup-status",
            json={"followUpStatus": "Outreach Scheduled"},
            headers=counsellor_headers,
        )
        self.assertEqual(followup.status_code, 200, followup.text)
        note = self.client.post(
            f"/api/v1/counsellor/cases/{case_id}/notes",
            json={
                "id": "test-note-1",
                "date": "13 Dec 2026",
                "author": "Untrusted Client Author",
                "contactMode": "Phone Check-in",
                "summary": "Synthetic follow-up note",
                "nextAction": "Continue routine follow-up",
            },
            headers=counsellor_headers,
        )
        self.assertEqual(note.status_code, 200, note.text)
        case = next(item for item in note.json() if item["id"] == case_id)
        self.assertEqual(case["followUpNotes"][0]["author"], "CNSL-TEST-01")
        intervention = self.client.patch(
            "/api/v1/counsellor/cases/case-104/interventions/int-104-1",
            headers=counsellor_headers,
        )
        self.assertEqual(intervention.status_code, 200, intervention.text)
        self.assertEqual(
            next(item for item in intervention.json() if item["id"] == "case-104")[
                "interventions"
            ][0]["status"],
            "Completed",
        )

        overview_response = self.client.get(
            "/api/v1/district/overview", headers=district_headers
        )
        self.assertEqual(overview_response.status_code, 200)
        overview = overview_response.json()
        self.assertEqual(
            set(overview), {"trends", "zones", "services", "reports"}
        )
        self.assertNotIn(anonymous_id, json.dumps(overview))
        report = self.client.post(
            "/api/v1/district/reports/snapshot",
            json={
                "id": "test-report-1",
                "title": "Synthetic aggregate test",
                "period": "December 2026",
                "generatedDate": "13 Dec 2026",
                "scope": "Aggregate metrics only",
                "summary": "Synthetic report content without personal data",
                "status": "Ready (Synthetic)",
            },
            headers=district_headers,
        )
        self.assertEqual(report.status_code, 201, report.text)
        private_report = self.client.post(
            "/api/v1/district/reports/snapshot",
            json={
                "id": "test-report-private",
                "title": "Private report",
                "period": "December 2026",
                "generatedDate": "13 Dec 2026",
                "scope": "Aggregate only",
                "summary": f"Contains {anonymous_id}",
                "status": "Ready (Synthetic)",
            },
            headers=district_headers,
        )
        self.assertEqual(private_report.status_code, 422)

        connection = sqlite3.connect(_database_path)
        try:
            stored_profile = connection.execute(
                "SELECT payload FROM victim_profiles WHERE anonymous_id = ?",
                (anonymous_id,),
            ).fetchone()
            self.assertNotIn("Private Alias Must Not Persist", stored_profile[0])
            self.assertEqual(
                connection.execute(
                    "SELECT COUNT(*) FROM wellbeing_analyses WHERE checkin_id = ?",
                    (checkin["id"],),
                ).fetchone()[0],
                1,
            )
            audit_details = connection.execute(
                "SELECT details FROM audit_logs"
            ).fetchall()
            self.assertNotIn(
                "Private synthetic check-in note",
                json.dumps([row[0] for row in audit_details]),
            )
            audit_actions = {
                row[0]
                for row in connection.execute("SELECT action FROM audit_logs").fetchall()
            }
            self.assertIn("victim.checkin.create", audit_actions)
            self.assertIn("counsellor.followup_note.create", audit_actions)
            self.assertIn("district.overview.read", audit_actions)
            stored_note = connection.execute(
                "SELECT payload FROM counsellor_notes WHERE case_id = ? AND note_id = ?",
                (case_id, "test-note-1"),
            ).fetchone()
            self.assertEqual(json.loads(stored_note[0])["summary"], "Synthetic follow-up note")
            stored_intervention = connection.execute(
                "SELECT payload FROM interventions "
                "WHERE case_id = ? AND intervention_id = ?",
                ("case-104", "int-104-1"),
            ).fetchone()
            self.assertEqual(json.loads(stored_intervention[0])["status"], "Completed")
            stored_state = connection.execute(
                "SELECT payload FROM demo_state WHERE state_key = 'demo-state-v1'"
            ).fetchone()
            self.assertNotIn("Synthetic follow-up note", stored_state[0])
            self.assertNotIn("Synthetic demo service record.", stored_state[0])
        finally:
            connection.close()

        self.client.__exit__(None, None, None)
        self.client = TestClient(app)
        self.client.__enter__()
        self.__class__.client = self.client
        persisted = self.client.get(
            "/api/v1/victim/workspace", headers=victim_headers
        )
        self.assertEqual(persisted.status_code, 200, persisted.text)
        self.assertEqual(persisted.json()["checkIns"][0]["id"], checkin["id"])
        self.assertEqual(persisted.json()["supportRequests"][0]["id"], support["id"])
        self.assertEqual(persisted.json()["profile"]["preferredLanguage"], "Hindi")
        persisted_counsellor = self.client.get(
            "/api/v1/counsellor/workspace", headers=counsellor_headers
        ).json()
        persisted_case = next(
            item for item in persisted_counsellor["cases"] if item["id"] == case_id
        )
        self.assertEqual(
            persisted_case["followUpNotes"][0]["summary"],
            "Synthetic follow-up note",
        )
        self.assertEqual(
            next(
                item
                for item in persisted_counsellor["cases"]
                if item["id"] == "case-104"
            )["interventions"][0]["status"],
            "Completed",
        )
        persisted_district = self.client.get(
            "/api/v1/district/overview", headers=district_headers
        ).json()
        self.assertEqual(persisted_district["reports"][0]["id"], "test-report-1")

        reset = self.client.post(
            "/api/v1/victim/reset", headers=victim_headers
        )
        self.assertEqual(reset.status_code, 204)
        cleared = self.client.get(
            "/api/v1/victim/workspace", headers=victim_headers
        ).json()
        self.assertEqual(cleared["checkIns"], [])
        self.assertEqual(cleared["supportRequests"], [])
        baseline = self.client.get(
            "/api/v1/victim/workspace", headers=baseline_victim_headers
        ).json()
        self.assertGreater(len(baseline["checkIns"]), 0)
        second_workspace = self.client.get(
            "/api/v1/victim/workspace", headers=second_victim_headers
        ).json()
        self.assertEqual(second_workspace["checkIns"], [])

    def test_login_rejects_wrong_role_and_weak_registration_password(self) -> None:
        wrong_role = self.client.post(
            "/api/v1/auth/login",
            json={
                "username": "CNSL-TEST-01",
                "password": "test-counsellor-password-01",
                "role": "district",
            },
        )
        self.assertEqual(wrong_role.status_code, 401)
        weak_password = self.client.post(
            "/api/v1/victim/register",
            json={
                "alias": "Willow",
                "ageBand": "25-34",
                "districtZone": "Central Ward",
                "preferredLanguage": "English",
                "contactPreference": "Confidential Chat",
                "password": "short",
            },
        )
        self.assertEqual(weak_password.status_code, 422)
        self.assertNotIn('"password":"short"', weak_password.text)


if __name__ == "__main__":
    unittest.main()
