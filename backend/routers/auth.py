"""Account sign-in for the three demo roles."""

from fastapi import APIRouter, HTTPException, Response, status

import database
from authentication import issue_token, verify_password
from schemas import LoginRequest, LoginResponse

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, response: Response) -> LoginResponse:
    account = database.get_account_by_username(payload.username)
    if (
        account is None
        or account["role"] != payload.role
        or not verify_password(
            payload.password.get_secret_value(),
            account["password_hash"] if account else "",
        )
    ):
        database.record_audit(
            actor_id=None,
            actor_role=None,
            action="auth.login.failed",
            resource_type="account",
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password for the selected role.",
        )

    response.headers["X-Access-Token"] = issue_token(account)
    response.headers["Cache-Control"] = "no-store"
    database.record_audit(
        actor_id=account["account_id"],
        actor_role=account["role"],
        action="auth.login.succeeded",
        resource_type="account",
    )
    return LoginResponse(
        role=account["role"],
        username=account["username"],
        anonymous_id=account["anonymous_id"],
    )
