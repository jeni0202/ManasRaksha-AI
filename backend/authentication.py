"""Password verification and short-lived role-scoped bearer tokens."""

import base64
import hashlib
import hmac
import json
import os
import secrets
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from fastapi import Depends, Header, HTTPException, status

import database

TOKEN_LIFETIME_SECONDS = 8 * 60 * 60
PASSWORD_HASH_ITERATIONS = 310_000
TOKEN_ISSUER = "manasraksha-demo"


@dataclass(frozen=True)
class Principal:
    account_id: str
    username: str
    role: str
    anonymous_id: str | None


def _secret_key() -> bytes:
    key = os.getenv("MANASRAKSHA_SECRET_KEY", "").encode("utf-8")
    if len(key) < 32:
        raise RuntimeError("MANASRAKSHA_SECRET_KEY must contain at least 32 characters.")
    return key


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_HASH_ITERATIONS
    )
    return "$".join(
        (
            "pbkdf2_sha256",
            str(PASSWORD_HASH_ITERATIONS),
            base64.urlsafe_b64encode(salt).decode("ascii"),
            base64.urlsafe_b64encode(digest).decode("ascii"),
        )
    )


def verify_password(password: str, encoded_hash: str) -> bool:
    try:
        algorithm, rounds, salt_text, digest_text = encoded_hash.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        expected = base64.urlsafe_b64decode(digest_text.encode("ascii"))
        salt = base64.urlsafe_b64decode(salt_text.encode("ascii"))
        actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, int(rounds))
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def initialize_security() -> None:
    _secret_key()
    bootstrap_accounts = (
        (
            os.getenv("MANASRAKSHA_COUNSELLOR_USERNAME", "CNSL-DEMO-09"),
            os.getenv("MANASRAKSHA_COUNSELLOR_PASSWORD", ""),
            "counsellor",
            None,
        ),
        (
            os.getenv("MANASRAKSHA_DISTRICT_USERNAME", "DIST-DEMO-04"),
            os.getenv("MANASRAKSHA_DISTRICT_PASSWORD", ""),
            "district",
            None,
        ),
        (
            "MR-ANON-4821",
            os.getenv("MANASRAKSHA_DEMO_VICTIM_PASSWORD", ""),
            "victim",
            "MR-ANON-4821",
        ),
    )
    for username, password, role, anonymous_id in bootstrap_accounts:
        if len(password) < 12:
            raise RuntimeError(
                f"Set the {role} bootstrap password environment variable to at least 12 characters."
            )
        database.bootstrap_account(
            username,
            hash_password(password),
            role,
            anonymous_id,
        )


def _encode_segment(value: dict[str, Any]) -> str:
    encoded = base64.urlsafe_b64encode(
        json.dumps(value, separators=(",", ":"), sort_keys=True).encode("utf-8")
    )
    return encoded.rstrip(b"=").decode("ascii")


def issue_token(account: dict[str, Any]) -> str:
    now = int(datetime.now(timezone.utc).timestamp())
    payload = _encode_segment(
        {
            "iss": TOKEN_ISSUER,
            "iat": now,
            "exp": now + TOKEN_LIFETIME_SECONDS,
            "uid": account["account_id"],
            "role": account["role"],
            "anon": account["anonymous_id"],
        }
    )
    signature = hmac.new(_secret_key(), payload.encode("ascii"), hashlib.sha256).digest()
    encoded_signature = base64.urlsafe_b64encode(signature).rstrip(b"=").decode("ascii")
    return f"{payload}.{encoded_signature}"


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication is required.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def authenticate_token(authorization: str | None) -> Principal:
    if not authorization or not authorization.startswith("Bearer "):
        raise _unauthorized()
    token = authorization[7:].strip()
    try:
        payload_segment, signature_segment = token.split(".", 1)
        expected = hmac.new(
            _secret_key(), payload_segment.encode("ascii"), hashlib.sha256
        ).digest()
        provided = base64.urlsafe_b64decode(
            signature_segment.encode("ascii")
            + b"=" * (-len(signature_segment) % 4)
        )
        if not hmac.compare_digest(expected, provided):
            raise _unauthorized()
        payload = json.loads(
            base64.urlsafe_b64decode(
                payload_segment.encode("ascii") + b"=" * (-len(payload_segment) % 4)
            )
        )
        now = int(datetime.now(timezone.utc).timestamp())
        if (
            payload.get("iss") != TOKEN_ISSUER
            or not isinstance(payload.get("exp"), int)
            or payload["exp"] <= now
            or not isinstance(payload.get("uid"), str)
        ):
            raise _unauthorized()
        account = database.get_account_by_id(payload["uid"])
        if (
            account is None
            or payload.get("role") != account["role"]
            or payload.get("anon") != account["anonymous_id"]
        ):
            raise _unauthorized()
        return Principal(
            account_id=account["account_id"],
            username=account["username"],
            role=account["role"],
            anonymous_id=account["anonymous_id"],
        )
    except HTTPException:
        raise
    except (ValueError, TypeError, KeyError, json.JSONDecodeError):
        raise _unauthorized() from None


def require_role(role: str):
    def dependency(
        authorization: str | None = Header(default=None, alias="Authorization"),
    ) -> Principal:
        principal = authenticate_token(authorization)
        if principal.role != role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This account does not have access to this resource.",
            )
        return principal

    return Depends(dependency)
