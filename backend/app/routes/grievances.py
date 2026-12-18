"""REST API endpoints for NyayVaani grievance submission, tracking, and administration."""

from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, File, Form, Header, HTTPException, Query, UploadFile, status

from app.config import CATEGORY_DEFINITIONS, SUPPORTED_LANGUAGES, settings
from app.models import (
    FeedbackRequest,
    GrievanceStatusResponse,
    GrievanceSubmissionResponse,
    GrievanceTextRequest,
    StatsResponse,
    StatusUpdateRequest,
)
from app.services.grievance_service import (
    add_feedback,
    compute_stats,
    get_grievance_status,
    list_grievances,
    submit_grievance,
    update_grievance_status,
)
from app.services.speech_service import AudioValidationError

router = APIRouter(prefix="/api", tags=["Grievances"])


def _verify_admin_token(x_admin_token: Optional[str]) -> None:
    if settings.admin_token and x_admin_token != settings.admin_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing admin token.",
        )


@router.get("/languages")
def get_languages():
    """Return supported native languages and speech locale metadata (FR2)."""
    return {"languages": list(SUPPORTED_LANGUAGES.values())}


@router.get("/categories")
def get_categories():
    """Return predefined civic grievance categories and routed departments (FR3)."""
    return {
        "categories": [
            {
                "name": name,
                "department": meta["department"],
                "sla_label": meta["sla_label"],
            }
            for name, meta in CATEGORY_DEFINITIONS.items()
        ]
    }


@router.post(
    "/grievances/voice",
    response_model=GrievanceSubmissionResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_voice_grievance(
    language: str = Form(default="en"),
    transcript: Optional[str] = Form(default=None),
    location: Optional[str] = Form(default=None),
    citizen_name: Optional[str] = Form(default=None),
    input_mode: str = Form(default="voice"),
    audio: Optional[UploadFile] = File(default=None),
):
    """Submit a grievance using voice audio (multipart FormData) and/or transcript (FR1–FR4).

    Audio bytes are read into memory, processed ephemerally, and discarded immediately.
    """
    audio_bytes: Optional[bytes] = None
    filename = "recording.webm"
    content_type = "audio/webm"
    try:
        if audio is not None:
            filename = audio.filename or filename
            content_type = audio.content_type or content_type
            audio_bytes = await audio.read()
            await audio.close()

        record = submit_grievance(
            audio_bytes=audio_bytes,
            client_transcript=transcript,
            language=language,
            location=location,
            citizen_name=citizen_name,
            filename=filename,
            content_type=content_type,
            input_mode=input_mode,
        )
        return record
    except AudioValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    finally:
        # Ensure reference to audio bytes is cleared right after handling
        audio_bytes = None


@router.post(
    "/grievances/text",
    response_model=GrievanceSubmissionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_text_grievance(payload: GrievanceTextRequest):
    """Submit a grievance directly from text transcript (accessibility/offline fallback)."""
    try:
        return submit_grievance(
            audio_bytes=None,
            client_transcript=payload.transcript,
            language=payload.language,
            location=payload.location,
            citizen_name=payload.citizen_name,
            input_mode=payload.input_mode,
        )
    except AudioValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.get("/grievances", response_model=List[GrievanceSubmissionResponse])
def get_all_grievances(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    category: Optional[str] = Query(default=None),
    priority: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    x_admin_token: Optional[str] = Header(default=None),
):
    """List submitted grievances for NGOs and local authority dashboard."""
    _verify_admin_token(x_admin_token)
    return list_grievances(
        status=status_filter,
        category=category,
        priority=priority,
        search=search,
    )


@router.get("/grievances/{ticket_id}", response_model=GrievanceStatusResponse)
def get_ticket_status(ticket_id: str):
    """Fetch structured status and voice-ready readout script for a ticket ID (FR5)."""
    result = get_grievance_status(ticket_id)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket '{ticket_id.upper()}' was not found. Please check the number and try again.",
        )
    return result


@router.patch("/grievances/{ticket_id}/status", response_model=GrievanceSubmissionResponse)
def patch_ticket_status(
    ticket_id: str,
    payload: StatusUpdateRequest,
    x_admin_token: Optional[str] = Header(default=None),
):
    """Update a grievance status and append an audit log entry (for authorities/NGOs)."""
    _verify_admin_token(x_admin_token)
    updated = update_grievance_status(
        ticket_id=ticket_id,
        new_status=payload.status,
        note=payload.note,
        actor=payload.actor,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket '{ticket_id.upper()}' was not found.",
        )
    return updated


@router.post("/grievances/{ticket_id}/feedback", response_model=GrievanceSubmissionResponse)
def submit_ticket_feedback(ticket_id: str, payload: FeedbackRequest):
    """Capture citizen satisfaction rating and feedback for success metrics."""
    updated = add_feedback(
        ticket_id=ticket_id,
        rating=payload.rating,
        comment=payload.comment,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket '{ticket_id.upper()}' was not found.",
        )
    return updated


@router.get("/stats", response_model=StatsResponse)
def get_platform_stats(x_admin_token: Optional[str] = Header(default=None)):
    """Return live platform success metrics for the admin dashboard."""
    _verify_admin_token(x_admin_token)
    return compute_stats()
