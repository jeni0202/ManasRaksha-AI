"""Cloud Run persistence coverage using an isolated in-memory Firestore double."""

from copy import deepcopy
from unittest import TestCase
from unittest.mock import patch

from fastapi.testclient import TestClient

import firestore_database
from main import app


class FakeSnapshot:
    def __init__(self, reference, data):
        self.reference = reference
        self.id = reference.id
        self._data = deepcopy(data)
        self.exists = data is not None

    def to_dict(self):
        return deepcopy(self._data) if self.exists else None


class FakeReference:
    def __init__(self, client, collection, document_id):
        self.client = client
        self.collection_name = collection
        self.id = document_id
        self.path = f"{collection}/{document_id}"

    def get(self, transaction=None):
        if transaction is not None:
            return transaction.get(self)
        return FakeSnapshot(
            self, self.client.documents.get(self.collection_name, {}).get(self.id)
        )

    def set(self, data):
        self.client._set(self, data)

    def update(self, data):
        current = self.client.documents[self.collection_name][self.id]
        self.client._set(self, {**current, **data})

    def delete(self):
        self.client.documents.get(self.collection_name, {}).pop(self.id, None)


class FakeQuery:
    def __init__(self, client, collection, filters=None, order=None, limit=None):
        self.client = client
        self.collection_name = collection
        self.filters = filters or []
        self.order = order
        self.max_results = limit

    def where(self, *, filter):
        return FakeQuery(
            self.client,
            self.collection_name,
            self.filters + [(filter.field_path, filter.op_string, filter.value)],
            self.order,
            self.max_results,
        )

    def order_by(self, field, direction=None):
        return FakeQuery(
            self.client,
            self.collection_name,
            self.filters,
            (field, direction),
            self.max_results,
        )

    def limit(self, count):
        return FakeQuery(
            self.client,
            self.collection_name,
            self.filters,
            self.order,
            count,
        )

    def stream(self):
        documents = self.client.documents.get(self.collection_name, {})
        matches = []
        for document_id, data in documents.items():
            if all(
                operator == "==" and data.get(field) == value
                for field, operator, value in self.filters
            ):
                matches.append((document_id, data))
        if self.order is not None:
            field, direction = self.order
            matches.sort(
                key=lambda item: (str(item[1].get(field, "")), item[0]),
                reverse=direction == "DESCENDING",
            )
        if self.max_results is not None:
            matches = matches[: self.max_results]
        return [
            FakeSnapshot(
                FakeReference(self.client, self.collection_name, document_id), data
            )
            for document_id, data in matches
        ]


class FakeCollection(FakeQuery):
    def document(self, document_id=None):
        from uuid import uuid4

        return FakeReference(
            self.client, self.collection_name, document_id or uuid4().hex
        )


class FakeWriteBatch:
    def __init__(self, client):
        self.client = client
        self.writes = []

    def set(self, reference, data):
        self.writes.append(("set", reference, deepcopy(data)))

    def delete(self, reference):
        self.writes.append(("delete", reference, None))

    def commit(self):
        for operation, reference, data in self.writes:
            if operation == "set":
                self.client._set(reference, data)
            else:
                reference.delete()


class FakeTransaction(FakeWriteBatch):
    def get(self, reference):
        if isinstance(reference, FakeQuery):
            return iter(reference.stream())
        return FakeSnapshot(
            reference,
            self.client.documents.get(reference.collection_name, {}).get(reference.id),
        )


class FakeFirestore:
    def __init__(self):
        self.documents = {}

    def collection(self, name):
        return FakeCollection(self, name)

    def transaction(self):
        return FakeTransaction(self)

    def batch(self):
        return FakeWriteBatch(self)

    def _set(self, reference, data):
        self.documents.setdefault(reference.collection_name, {})[
            reference.id
        ] = deepcopy(data)


class FirestoreCloudRunTests(TestCase):
    def test_api_persists_all_workflows_in_firestore_across_restart(self):
        firestore = FakeFirestore()
        environment = {
            "MANASRAKSHA_PERSISTENCE": "firestore",
            "MANASRAKSHA_SECRET_KEY": "firestore-test-signing-secret-over-32-chars",
            "MANASRAKSHA_COUNSELLOR_USERNAME": "CNSL-FIRESTORE-01",
            "MANASRAKSHA_COUNSELLOR_PASSWORD": "firestore-counsellor-password-01",
            "MANASRAKSHA_DISTRICT_USERNAME": "DIST-FIRESTORE-01",
            "MANASRAKSHA_DISTRICT_PASSWORD": "firestore-district-password-01",
            "MANASRAKSHA_DEMO_VICTIM_PASSWORD": "firestore-victim-password-01",
        }
        with patch.dict("os.environ", environment), patch.object(
            firestore_database, "db", firestore
        ):
            with TestClient(app) as client:
                self.assertEqual(client.get("/health").status_code, 200)
                registration = client.post(
                    "/api/v1/victim/register",
                    json={
                        "alias": "Private Firestore Alias",
                        "ageBand": "25-34",
                        "districtZone": "Central Ward",
                        "preferredLanguage": "English",
                        "contactPreference": "Confidential Chat",
                        "password": "registered-victim-password-01",
                    },
                )
                self.assertEqual(registration.status_code, 201, registration.text)
                anonymous_id = registration.json()["profile"]["anonymousId"]
                victim_headers = {
                    "Authorization": (
                        f"Bearer {registration.headers['x-access-token']}"
                    )
                }

                checkin = client.post(
                    "/api/v1/victim/checkins",
                    headers=victim_headers,
                    json={
                        "id": "firestore-checkin-1",
                        "dateLabel": "15 Dec",
                        "timestamp": "2026-12-15T10:30:00+05:30",
                        "mood": "calm",
                        "wellbeingScore": 7,
                        "sleepRested": 4,
                        "safetyComfort": 4,
                        "note": "Private check-in note",
                        "language": "English",
                        "supportRequested": False,
                        "entryMode": "mood",
                    },
                )
                self.assertEqual(checkin.status_code, 200, checkin.text)
                support = client.post(
                    "/api/v1/victim/support-requests",
                    headers=victim_headers,
                    json={
                        "id": "firestore-support-1",
                        "createdAt": "15 Dec 2026",
                        "channel": "Voice Callback",
                        "preferredWindow": "Afternoon (12 PM - 4 PM)",
                        "comfortNote": "",
                        "status": "Queued (Demo)",
                    },
                )
                self.assertEqual(support.status_code, 201, support.text)

                counsellor_login = client.post(
                    "/api/v1/auth/login",
                    json={
                        "username": "CNSL-FIRESTORE-01",
                        "password": "firestore-counsellor-password-01",
                        "role": "counsellor",
                    },
                )
                self.assertEqual(counsellor_login.status_code, 200)
                counsellor_headers = {
                    "Authorization": (
                        f"Bearer {counsellor_login.headers['x-access-token']}"
                    )
                }
                case_id = "case-" + anonymous_id.removeprefix("MR-ANON-")
                note = client.post(
                    f"/api/v1/counsellor/cases/{case_id}/notes",
                    headers=counsellor_headers,
                    json={
                        "id": "firestore-note-1",
                        "date": "15 Dec 2026",
                        "author": "Untrusted Author",
                        "contactMode": "Phone Check-in",
                        "summary": "Firestore follow-up note",
                        "nextAction": "Continue routine follow-up",
                    },
                )
                self.assertEqual(note.status_code, 200, note.text)

                district_login = client.post(
                    "/api/v1/auth/login",
                    json={
                        "username": "DIST-FIRESTORE-01",
                        "password": "firestore-district-password-01",
                        "role": "district",
                    },
                )
                self.assertEqual(district_login.status_code, 200)
                district_headers = {
                    "Authorization": (
                        f"Bearer {district_login.headers['x-access-token']}"
                    )
                }
                report = client.post(
                    "/api/v1/district/reports/snapshot",
                    headers=district_headers,
                    json={
                        "id": "firestore-report-1",
                        "title": "Synthetic aggregate report",
                        "period": "December 2026",
                        "generatedDate": "15 Dec 2026",
                        "scope": "Aggregate metrics only",
                        "summary": "Synthetic summary",
                        "status": "Ready (Synthetic)",
                    },
                )
                self.assertEqual(report.status_code, 201, report.text)

            with TestClient(app) as restarted_client:
                login = restarted_client.post(
                    "/api/v1/auth/login",
                    json={
                        "username": anonymous_id,
                        "password": "registered-victim-password-01",
                        "role": "victim",
                    },
                )
                self.assertEqual(login.status_code, 200, login.text)
                persisted_headers = {
                    "Authorization": f"Bearer {login.headers['x-access-token']}"
                }
                workspace = restarted_client.get(
                    "/api/v1/victim/workspace", headers=persisted_headers
                )
                self.assertEqual(workspace.status_code, 200, workspace.text)
                self.assertEqual(
                    workspace.json()["checkIns"][0]["id"],
                    "firestore-checkin-1",
                )
                self.assertEqual(
                    workspace.json()["supportRequests"][0]["id"],
                    "firestore-support-1",
                )
                state = firestore.documents["application_state"]["demo-state-v1"][
                    "payload"
                ]
                persisted_case = next(
                    case for case in state["cases"] if case["id"] == case_id
                )
                self.assertEqual(
                    persisted_case["followUpNotes"][0]["summary"],
                    "Firestore follow-up note",
                )
                self.assertEqual(state["reports"][0]["id"], "firestore-report-1")

                reset = restarted_client.post(
                    "/api/v1/victim/reset", headers=persisted_headers
                )
                self.assertEqual(reset.status_code, 204, reset.text)
                cleared = restarted_client.get(
                    "/api/v1/victim/workspace", headers=persisted_headers
                )
                self.assertEqual(cleared.json()["checkIns"], [])
                self.assertEqual(cleared.json()["supportRequests"], [])
