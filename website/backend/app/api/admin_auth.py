"""Admin panel sign-in: the master secret key, or an email and password, both read from .env.

On success the panel receives the admin key it then sends as `x-admin-key`, which is what the admin
routes already accept (see mandir.require_admin). Nothing about the credentials lives in the frontend.
"""
import hmac
import secrets
import time
from collections import defaultdict, deque

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from packages.core.config import settings

router = APIRouter(prefix="/admin-auth", tags=["Admin sign-in"])

# A few wrong guesses are fine; a stream of them from one address is slowed down.
_WINDOW_SECONDS = 600
_MAX_FAILURES = 10
_failures: dict = defaultdict(deque)


# With no ADMIN_SECRET_KEY in .env, key sign-in is off and email sign-ins get a random key that lasts until restart.
_SESSION_KEY = secrets.token_urlsafe(32)


def effective_admin_key() -> str:
    return settings.ADMIN_SECRET_KEY or _SESSION_KEY


def _client(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def _check_rate(request: Request) -> None:
    q = _failures[_client(request)]
    now = time.time()
    while q and now - q[0] > _WINDOW_SECONDS:
        q.popleft()
    if len(q) >= _MAX_FAILURES:
        raise HTTPException(status_code=429, detail="Too many attempts. Please wait a few minutes and try again.")


def _fail(request: Request, detail: str) -> None:
    # 403, not 401: the site treats any 401 as "your login expired" and signs the visitor out.
    _failures[_client(request)].append(time.time())
    raise HTTPException(status_code=403, detail=detail)


def _same(a: str, b: str) -> bool:
    return bool(a) and bool(b) and hmac.compare_digest(a.encode(), b.encode())


class KeyIn(BaseModel):
    key: str = Field(..., min_length=1, max_length=256)


class LoginIn(BaseModel):
    email: str = Field(..., min_length=3, max_length=254)
    password: str = Field(..., min_length=1, max_length=256)


@router.get("/options")
def sign_in_options():
    """Which sign-in methods are switched on, so the panel only shows the ones that can work."""
    return {"key": bool(settings.ADMIN_SECRET_KEY), "email": bool(settings.ADMIN_EMAIL and settings.ADMIN_PASSWORD)}


@router.post("/key")
def sign_in_with_key(req: KeyIn, request: Request):
    _check_rate(request)
    if not settings.ADMIN_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Secret-key sign-in is not set up. Add ADMIN_SECRET_KEY to .env.")
    if not _same(req.key.strip(), settings.ADMIN_SECRET_KEY):
        _fail(request, "That secret key is not correct.")
    return {"ok": True, "admin_key": settings.ADMIN_SECRET_KEY}


@router.post("/login")
def sign_in_with_email(req: LoginIn, request: Request):
    if not (settings.ADMIN_EMAIL and settings.ADMIN_PASSWORD):
        raise HTTPException(status_code=503, detail="Email sign-in is not set up. Add ADMIN_EMAIL and ADMIN_PASSWORD to .env.")
    _check_rate(request)
    email_ok = _same(req.email.strip().lower(), settings.ADMIN_EMAIL.strip().lower())
    password_ok = _same(req.password, settings.ADMIN_PASSWORD)
    if not (email_ok and password_ok):
        _fail(request, "Email or password is not correct.")
    return {"ok": True, "admin_key": effective_admin_key()}
