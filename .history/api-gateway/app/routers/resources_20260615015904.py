"""
Resource routes.

Read access (list / recommendations / availability) is allowed for any
authenticated user (USER or ADMIN). Create / update / delete are
restricted to ADMIN, mirroring the Spring Boot SecurityConfig so the
gateway enforces the same RBAC rules before the request ever reaches
the backend.
"""

from fastapi import APIRouter, Body, Depends, Request

from ..proxy import forward_request
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/api/resources", tags=["Resources"])


@router.get("")
async def list_resources(request: Request, _user: dict = Depends(get_current_user)):
    return await forward_request(request, "/api/resources")


@router.get("/recommendations")
async def get_recommendations(request: Request, _user: dict = Depends(get_current_user)):
    return await forward_request(request, "/api/resources/recommendations")


@router.get("/{resource_id}/availability")
async def check_resource_availability(
    resource_id: str, request: Request, _user: dict = Depends(get_current_user)
):
    return await forward_request(request, f"/api/resources/{resource_id}/availability")


@router.post("")
async def add_resource(
    request: Request,
    payload: dict = Body(
        example={
            "name": "Conference Room A",
            "category": "Room",
            "capacity": 10,
            "location": "Floor 2",
            "description": "Projector and whiteboard available",
        }
    ),
    _user: dict = Depends(require_roles("ADMIN")),
):
    return await forward_request(request, "/api/resources")


@router.put("/{resource_id}")
async def update_resource(
    resource_id: str,
    request: Request,
    payload: dict = Body(
        example={
            "name": "Conference Room A",
            "category": "Room",
            "capacity": 12,
            "location": "Floor 2",
            "description": "Updated description",
            "active": True,
        }
    ),
    _user: dict = Depends(require_roles("ADMIN")),
):
    return await forward_request(request, f"/api/resources/{resource_id}")


@router.delete("/{resource_id}")
async def delete_resource(
    resource_id: str, request: Request, _user: dict = Depends(require_roles("ADMIN"))
):
    return await forward_request(request, f"/api/resources/{resource_id}")