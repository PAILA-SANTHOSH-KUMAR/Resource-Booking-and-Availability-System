"""
Reverse-proxy helper used by every router to forward a request to the
Spring Boot backend and relay its response back to the client unchanged.
"""

import logging

import httpx
from fastapi import Request, Response, status

from .config import settings
from .security import GatewayHTTPException

logger = logging.getLogger("gateway.proxy")

# Headers that must never be copied straight through, either because they
# are connection-specific (hop-by-hop) or because httpx/Starlette will
# recompute them based on the new request/response body.
_EXCLUDED_REQUEST_HEADERS = {"host", "content-length", "connection"}
_EXCLUDED_RESPONSE_HEADERS = {"content-encoding", "transfer-encoding", "connection", "content-length"}


async def forward_request(request: Request, backend_path: str) -> Response:
    """Forward the incoming request to `BACKEND_URL + backend_path`,
    preserving method, query string, headers (incl. Authorization) and body,
    then return the backend's response as-is."""

    url = f"{settings.BACKEND_URL}{backend_path}"

    headers = {
        key: value
        for key, value in request.headers.items()
        if key.lower() not in _EXCLUDED_REQUEST_HEADERS
    }

    body = await request.body()

    try:
        async with httpx.AsyncClient(timeout=settings.BACKEND_TIMEOUT) as client:
            backend_response = await client.request(
                method=request.method,
                url=url,
                headers=headers,
                params=request.query_params,
                content=body if body else None,
            )
    except httpx.ConnectError:
        logger.error("Could not reach backend at %s", url)
        raise GatewayHTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "The booking service is currently unavailable. Please try again later.",
        )
    except httpx.TimeoutException:
        logger.error("Backend timed out for %s", url)
        raise GatewayHTTPException(
            status.HTTP_504_GATEWAY_TIMEOUT,
            "The booking service took too long to respond.",
        )

    response_headers = {
        key: value
        for key, value in backend_response.headers.items()
        if key.lower() not in _EXCLUDED_RESPONSE_HEADERS
    }

    return Response(
        content=backend_response.content,
        status_code=backend_response.status_code,
        headers=response_headers,
        media_type=backend_response.headers.get("content-type"),
    )
