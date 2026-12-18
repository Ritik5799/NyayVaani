"""High-level orchestration service for grievance submission, tracking, updates, and metrics."""

from __future__ import annotations

import time
from collections import Counter
from typing import Any, Dict, List, Optional

from app.config import SUPPORTED_LANGUAGES
from app.database import repository, utc_now_iso
from app.services.complaint_generator import (
    build_confirmation_voice_message,
    build_status_voice_message,
    build_summary,
    generate_formal_complaint,
)
from app.services.nlp_classifier import classify_grievance
from app.services.speech_service import process_voice_input


def normalize_language(language: Optional[str]) -> str:
    if not language:
        return "en"
    code = language.strip().lower().split("-")[0]
    return code if code in SUPPORTED_LANGUAGES else "en"


def submit_grievance(
    audio_bytes: Optional[bytes] = None,
    client_transcript: Optional[str] = None,
    language: str = "en",
    location: Optional[str] = None,
    citizen_name: Optional[str] = None,
    filename: str = "recording.webm",
    content_type: str = "audio/webm",
    input_mode: str = "voice",
) -> Dict[str, Any]:
    start = time.perf_counter()
    lang_code = normalize_language(language)
    lang_info = SUPPORTED_LANGUAGES[lang_code]

    # Step 1: Process speech strictly in-memory (audio immediately discarded)
    transcript, audio_discarded, stt_source = process_voice_input(
        audio_bytes=audio_bytes,
        client_transcript=client_transcript,
        language_code=lang_code,
        filename=filename,
        content_type=content_type,
    )

    # Step 2: Classify grievance and determine priority & authority routing
    classification = classify_grievance(transcript)

    # Step 3: Allocate ticket ID & generate formal complaint + voice confirmation script
    ticket_id = repository.next_ticket_id()
    summary = build_summary(transcript)
    formal_complaint = generate_formal_complaint(
        ticket_id=ticket_id,
        transcript=transcript,
        language_code=lang_code,
        category=classification.category,
        priority=classification.priority,
        department=classification.department,
        authority_title=classification.authority_title,
        sla_label=classification.sla_label,
        location=location,
        citizen_name=citizen_name,
    )
    voice_message = build_confirmation_voice_message(
        ticket_id=ticket_id,
        language_code=lang_code,
        category=classification.category,
        priority=classification.priority,
        department=classification.department,
        sla_label=classification.sla_label,
    )

    now = utc_now_iso()
    processing_ms = max(1, int((time.perf_counter() - start) * 1000))

    record: Dict[str, Any] = {
        "ticket_id": ticket_id,
        "status": "Submitted",
        "language": lang_code,
        "language_name": lang_info["native_name"],
        "transcript": transcript,
        "category": classification.category,
        "confidence": classification.confidence,
        "priority": classification.priority,
        "department": classification.department,
        "authority_title": classification.authority_title,
        "sla_label": classification.sla_label,
        "summary": summary,
        "formal_complaint": formal_complaint,
        "voice_message": voice_message,
        "location": (location or "").strip() or None,
        "citizen_name": (citizen_name or "").strip() or None,
        "created_at": now,
        "updated_at": now,
        "processing_ms": processing_ms,
        "audio_discarded": audio_discarded,
        "input_mode": input_mode or stt_source,
        "resolution_note": None,
        "audit_log": [
            {
                "timestamp": now,
                "status": "Submitted",
                "note": (
                    f"Grievance received ({stt_source}), classified as {classification.category} "
                    f"({int(classification.confidence * 100)}% confidence), routed to {classification.department}. "
                    f"Audio discarded immediately."
                ),
                "actor": "NyayVaani AI",
            }
        ],
        "feedback": None,
    }

    repository.create(record)
    return record


def get_grievance_status(ticket_id: str) -> Optional[Dict[str, Any]]:
    record = repository.get(ticket_id)
    if not record:
        return None
    voice_status_text = build_status_voice_message(
        ticket_id=record["ticket_id"],
        language_code=record.get("language", "en"),
        status=record["status"],
        department=record["department"],
        resolution_note=record.get("resolution_note"),
    )
    return {
        "ticket_id": record["ticket_id"],
        "status": record["status"],
        "category": record["category"],
        "priority": record["priority"],
        "department": record["department"],
        "summary": record["summary"],
        "formal_complaint": record["formal_complaint"],
        "language": record.get("language", "en"),
        "voice_status_text": voice_status_text,
        "location": record.get("location"),
        "created_at": record["created_at"],
        "updated_at": record["updated_at"],
        "sla_label": record["sla_label"],
        "resolution_note": record.get("resolution_note"),
        "audit_log": record.get("audit_log", []),
        "feedback": record.get("feedback"),
    }


def list_grievances(
    status: Optional[str] = None,
    category: Optional[str] = None,
    priority: Optional[str] = None,
    search: Optional[str] = None,
) -> List[Dict[str, Any]]:
    return repository.list_all(
        status=status,
        category=category,
        priority=priority,
        search=search,
    )


def update_grievance_status(
    ticket_id: str,
    new_status: str,
    note: Optional[str] = None,
    actor: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    record = repository.get(ticket_id)
    if not record:
        return None
    now = utc_now_iso()
    record["status"] = new_status
    record["updated_at"] = now
    clean_note = (note or "").strip() or f"Status updated to {new_status}."
    record["resolution_note"] = clean_note
    audit = list(record.get("audit_log", []))
    audit.append(
        {
            "timestamp": now,
            "status": new_status,
            "note": clean_note,
            "actor": (actor or "").strip() or "Authority Admin",
        }
    )
    record["audit_log"] = audit
    record["voice_message"] = build_status_voice_message(
        ticket_id=record["ticket_id"],
        language_code=record.get("language", "en"),
        status=new_status,
        department=record["department"],
        resolution_note=clean_note,
    )
    return repository.update(record)


def add_feedback(
    ticket_id: str,
    rating: int,
    comment: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    record = repository.get(ticket_id)
    if not record:
        return None
    now = utc_now_iso()
    record["feedback"] = {
        "rating": rating,
        "comment": (comment or "").strip() or None,
        "submitted_at": now,
    }
    record["updated_at"] = now
    return repository.update(record)


def compute_stats() -> Dict[str, Any]:
    records = repository.list_all()
    total = len(records)
    by_status = Counter(r.get("status", "Submitted") for r in records)
    by_category = Counter(r.get("category", "General Civic Issue") for r in records)
    by_priority = Counter(r.get("priority", "Medium") for r in records)
    by_language = Counter(r.get("language_name", r.get("language", "en")) for r in records)

    processing_times = [float(r.get("processing_ms", 0)) for r in records if r.get("processing_ms")]
    avg_processing_ms = round(sum(processing_times) / len(processing_times), 1) if processing_times else 0.0

    resolved_count = by_status.get("Resolved", 0)
    resolution_rate = round((resolved_count / total) * 100, 1) if total > 0 else 0.0

    ratings = [
        int(r["feedback"]["rating"])
        for r in records
        if r.get("feedback") and isinstance(r["feedback"].get("rating"), (int, float))
    ]
    avg_satisfaction = round(sum(ratings) / len(ratings), 2) if ratings else None

    return {
        "total_grievances": total,
        "by_status": dict(by_status),
        "by_category": dict(by_category),
        "by_priority": dict(by_priority),
        "by_language": dict(by_language),
        "avg_processing_ms": avg_processing_ms,
        "resolution_rate": resolution_rate,
        "avg_satisfaction": avg_satisfaction,
        "feedback_count": len(ratings),
        "storage_backend": repository.backend_name,
    }
