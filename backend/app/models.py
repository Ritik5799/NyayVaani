"""Pydantic schemas for request validation and API responses."""

from __future__ import annotations

from typing import Dict, List, Literal, Optional

from pydantic import BaseModel, Field

StatusType = Literal["Submitted", "Assigned", "In Progress", "Resolved", "Rejected"]
PriorityType = Literal["High", "Medium", "Low"]


class AuditEntry(BaseModel):
    timestamp: str
    status: str
    note: str
    actor: str = "System"


class FeedbackRecord(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = Field(default=None, max_length=500)
    submitted_at: str


class GrievanceSubmissionResponse(BaseModel):
    ticket_id: str
    status: StatusType
    language: str
    language_name: str
    transcript: str
    category: str
    confidence: float
    priority: PriorityType
    department: str
    authority_title: str
    sla_label: str
    summary: str
    formal_complaint: str
    voice_message: str
    location: Optional[str] = None
    citizen_name: Optional[str] = None
    created_at: str
    updated_at: str
    processing_ms: int
    audio_discarded: bool = True
    input_mode: str = "voice"
    audit_log: List[AuditEntry] = Field(default_factory=list)
    feedback: Optional[FeedbackRecord] = None


class GrievanceTextRequest(BaseModel):
    transcript: str = Field(..., min_length=5, max_length=3000)
    language: str = Field(default="en")
    location: Optional[str] = Field(default=None, max_length=200)
    citizen_name: Optional[str] = Field(default=None, max_length=120)
    input_mode: str = Field(default="voice_transcript")


class GrievanceStatusResponse(BaseModel):
    ticket_id: str
    status: StatusType
    category: str
    priority: PriorityType
    department: str
    summary: str
    formal_complaint: str
    language: str
    voice_status_text: str
    location: Optional[str] = None
    created_at: str
    updated_at: str
    sla_label: str
    resolution_note: Optional[str] = None
    audit_log: List[AuditEntry] = Field(default_factory=list)
    feedback: Optional[FeedbackRecord] = None


class StatusUpdateRequest(BaseModel):
    status: StatusType
    note: Optional[str] = Field(default=None, max_length=500)
    actor: Optional[str] = Field(default="Authority Admin", max_length=100)


class FeedbackRequest(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = Field(default=None, max_length=500)


class StatsResponse(BaseModel):
    total_grievances: int
    by_status: Dict[str, int]
    by_category: Dict[str, int]
    by_priority: Dict[str, int]
    by_language: Dict[str, int]
    avg_processing_ms: float
    resolution_rate: float
    avg_satisfaction: Optional[float]
    feedback_count: int
    storage_backend: str
    audio_retention_policy: str = "Zero long-term storage — audio discarded immediately after transcription"
