"""
Booking routes.

All booking endpoints require an authenticated user (USER or ADMIN),
matching `/api/bookings/**` in the Spring Boot SecurityConfig.
"""

from fastapi import APIRouter, Body, Depends, Request

from ..proxy import forward_request
from ..security import get_current_user

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


@router.get("")
async def list_bookings(request: Request, _user: dict = Depends(get_current_user)):
    return await forward_request(request, "/api/bookings")


@router.get("/recent")
async def recent_bookings(request: Request, _user: dict = Depends(get_current_user)):
    return await forward_request(request, "/api/bookings/recent")


@router.get("/availability")
async def booking_availability(request: Request, _user: dict = Depends(get_current_user)):
    return await forward_request(request, "/api/bookings/availability")


@router.post("")
async def add_booking(
    request: Request,
    payload: dict = Body(
        example={
            "resourceId": "1",
            "date": "2026-06-20",
            "startTime": "10:00",
            "endTime": "11:00",
        }
    ),
    _user: dict = Depends(get_current_user),
):
    return await forward_request(request, "/api/bookings")


@router.delete("/{booking_id}")
async def delete_booking(booking_id: str, request: Request, _user: dict = Depends(get_current_user)):
    return await forward_request(request, f"/api/bookings/{booking_id}")