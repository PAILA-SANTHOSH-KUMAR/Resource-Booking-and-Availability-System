"""
Auth routes.

- /login and /signup are public and simply proxied to Spring Boot.
- /me requires a valid JWT (checked here at the gateway *before* the
  request is forwarded), giving the frontend a fast, gateway-level
  401 if the token is missing/expired/invalid.
"""

from fastapi import APIRouter, Body, Depends, Request

from ..proxy import forward_request
from ..security import get_current_user

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/signup")
async def signup(
    request: Request,
    payload: dict = Body(
        example={"name": "Test User", "email": "test@example.com", "password": "test123"}
    ),
):
    return await forward_request(request, "/api/auth/signup")


@router.post("/login")
async def login(
    request: Request,
    payload: dict = Body(
        example={"email": "test@example.com", "password": "test123"}
    ),
):
    return await forward_request(request, "/api/auth/login")


@router.get("/me")
async def me(request: Request, _user: dict = Depends(get_current_user)):
    return await forward_request(request, "/api/auth/me")