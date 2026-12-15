"""Lazy Firebase Admin configuration for local development and Cloud Run."""

import json
import os
from pathlib import Path
from threading import Lock
from typing import Any

import firebase_admin
from firebase_admin import credentials, firestore

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_KEY_PATH = BASE_DIR / "secrets" / "firebase-service-account.json"


def _create_firestore_client() -> Any:
    service_account_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON")
    if service_account_json is not None:
        try:
            service_account_info = json.loads(service_account_json)
        except json.JSONDecodeError as exc:
            raise RuntimeError(
                "FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON."
            ) from exc
        if not isinstance(service_account_info, dict):
            raise RuntimeError(
                "FIREBASE_SERVICE_ACCOUNT_JSON must contain a JSON object."
            )
        credential = credentials.Certificate(service_account_info)
    elif os.getenv("GOOGLE_APPLICATION_CREDENTIALS"):
        key_path = Path(os.environ["GOOGLE_APPLICATION_CREDENTIALS"])
        if not key_path.is_file():
            raise FileNotFoundError(
                "GOOGLE_APPLICATION_CREDENTIALS must point to a service-account JSON file."
            )
        credential = credentials.Certificate(str(key_path))
    elif os.getenv("K_SERVICE"):
        credential = credentials.ApplicationDefault()
    else:
        if not DEFAULT_KEY_PATH.is_file():
            raise FileNotFoundError(
                "Firebase credentials are required. Set FIREBASE_SERVICE_ACCOUNT_JSON "
                "or GOOGLE_APPLICATION_CREDENTIALS to a service-account JSON file."
            )
        credential = credentials.Certificate(str(DEFAULT_KEY_PATH))

    if not firebase_admin._apps:
        project_id = os.getenv("FIREBASE_PROJECT_ID")
        if os.getenv("K_SERVICE") and not project_id:
            raise RuntimeError(
                "FIREBASE_PROJECT_ID is required when running on Cloud Run."
            )
        options = {"projectId": project_id} if project_id else None
        firebase_admin.initialize_app(credential, options)
    return firestore.client()


class LazyFirestoreClient:
    def __init__(self) -> None:
        self._client: Any | None = None
        self._lock = Lock()

    def __getattr__(self, name: str) -> Any:
        if self._client is None:
            with self._lock:
                if self._client is None:
                    self._client = _create_firestore_client()
        return getattr(self._client, name)


db = LazyFirestoreClient()
