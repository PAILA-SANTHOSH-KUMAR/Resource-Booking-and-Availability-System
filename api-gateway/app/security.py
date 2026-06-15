"""
JWT validation and role-based access control (RBAC) for the API Gateway.

The gateway performs its own validation of the JWT issued by the Spring
Boot backend (same HS256 secret) BEFORE forwarding any request. This gives
the gateway a second, independent enforcement point for authentication and
role checks, in addition to the checks already performed by Spring Security:

    Browser -> [FastAPI Gateway: verifies JWT + role] -> [Spring Boot: verifies JWT + role] -> PostgreSQL

If the gateway rejects a request, it never reaches the backend at all.
"""

from typing import Iterable

import jwt
from fastapi import HTTPException, Request, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import settings

# Registering this as a dependency is what makes Swagger UI show the
# green "Authorize" button with a Bearer token field.
bearer_scheme = HTTPBearer(auto_error=False)


class GatewayHTTPException(HTTPException):
    """HTTPException whose body matches the `{"message": "..."}` shape
    already returned by the Spring Boot backend, so the React frontend's
    existing `err.response.data.message` handling works for gateway-level
    errors too."""

    def __init__(self, status_code: int, message: str):
        super().__init__(status_code=status_code, detail={"message": message})


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise GatewayHTTPException(status.HTTP_401_UNAUTHORIZED, "Token has expired")
    except jwt.InvalidTokenError:
        raise GatewayHTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid authentication token")


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Security(bearer_scheme),
) -> dict:
    """FastAPI dependency that ensures the request carries a valid JWT and
    returns its claims (email, name, role, ...)."""

    if credentials is None or not credentials.credentials:
        raise GatewayHTTPException(status.HTTP_401_UNAUTHORIZED, "Missing or invalid Authorization header")

    claims = decode_token(credentials.credentials)
    request.state.user = claims
    return claims


def require_roles(*allowed_roles: Iterable[str]):
    """FastAPI dependency factory that ensures the authenticated user's role
    is one of `allowed_roles` (case-insensitive)."""

    normalized = {role.upper().replace("ROLE_", "") for role in allowed_roles}

    def _checker(claims: dict = Security(get_current_user)) -> dict:
        role = str(claims.get("role", "")).upper().replace("ROLE_", "")

        if role not in normalized:
            raise GatewayHTTPException(status.HTTP_403_FORBIDDEN, "You do not have permission to perform this action")

        return claims

    return _checker