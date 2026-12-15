"""FastAPI application entry point for ManasRaksha AI's synthetic demo."""

from contextlib import asynccontextmanager
import logging
import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from authentication import initialize_security
from database import initialize_database
from routers import auth, counsellor, district, victim

logger = logging.getLogger("manasraksha.api")

DEFAULT_CORS_ORIGINS = ("http://localhost:3000", "http://127.0.0.1:3000")


def _cors_origins() -> list[str]:
    configured_origins = os.getenv("MANASRAKSHA_CORS_ORIGINS")
    if configured_origins is None:
        return list(DEFAULT_CORS_ORIGINS)

    origins = [
        origin.strip().rstrip("/")
        for origin in configured_origins.split(",")
        if origin.strip()
    ]
    if not origins or "*" in origins:
        raise RuntimeError(
            "MANASRAKSHA_CORS_ORIGINS must contain one or more explicit origins."
        )
    return origins


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    initialize_security()
    yield


app = FastAPI(
    title="ManasRaksha AI API",
    description=(
        "Synthetic demo API for victim wellbeing and early distress decision support. "
        "Indicators are non-diagnostic and never make automatic protection, legal, or treatment decisions."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Access-Token"],
)

app.include_router(auth.router)
app.include_router(victim.router)
app.include_router(counsellor.router)
app.include_router(district.router)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    _: Request, exc: RequestValidationError
) -> JSONResponse:
    errors = [
        {
            "loc": error.get("loc", ()),
            "msg": error.get("msg", "Invalid input."),
            "type": error.get("type", "value_error"),
        }
        for error in exc.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": errors})


@app.exception_handler(Exception)
async def unexpected_error_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception(
        "Unhandled request failure for %s %s",
        request.method,
        request.url.path,
        exc_info=exc,
    )
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred."},
    )


@app.get("/")
def home() -> dict[str, str]:
    return {"message": "Welcome to ManasRaksha AI Backend", "mode": "synthetic-demo"}


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "healthy", "backend": "running", "project": "ManasRaksha AI"}