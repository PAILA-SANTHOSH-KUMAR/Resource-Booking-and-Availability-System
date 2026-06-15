"""
Resource Booking System - API Gateway
======================================

A FastAPI service that sits between the React frontend and the Spring
Boot backend:

    React (Vite, :5173) --> FastAPI Gateway (:8000) --> Spring Boot (:7500) --> PostgreSQL

Responsibilities of this gateway:
  * Single entry point / base URL for the frontend.
  * CORS handling for the frontend dev server.
  * JWT authentication check on every protected route (defense in depth,
    in addition to Spring Security on the backend).
  * Role-based access control (RBAC) for admin-only routes.
  * Request logging.
  * Reverse-proxying of all `/api/**` traffic to the Spring Boot backend,
    preserving method, headers, query params and body.

Run with:
    uvicorn app.main:app --reload --port 8000
"""

import logging
import time

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import settings
from .routers import auth, bookings, resources

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("gateway")

app = FastAPI(
    title="Resource Booking - API Gateway",
    description="FastAPI gateway that authenticates, authorizes and routes "
    "requests from the React frontend to the Spring Boot backend.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.perf_counter()
    response = await call_next(request)
    duration_ms = (time.perf_counter() - start_time) * 1000

    logger.info(
        "%s %s -> %s (%.1f ms)",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
    )

    return response


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    """Make gateway-raised errors look like `{"message": "..."}`, the same
    shape the Spring Boot backend already returns, so the frontend's
    `err.response.data.message` handling works for both."""

    detail = exc.detail
    if isinstance(detail, dict):
        body = detail
    else:
        body = {"message": detail}

    return JSONResponse(status_code=exc.status_code, content=body)


@app.get("/")
async def root():
    return {
        "service": "resource-booking-api-gateway",
        "status": "running",
        "backend_url": settings.BACKEND_URL,
    }


@app.get("/health")
async def health():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(resources.router)
app.include_router(bookings.router)
