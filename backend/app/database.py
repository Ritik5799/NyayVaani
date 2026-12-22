"""Database abstraction supporting MongoDB (optional) with zero-setup SQLite fallback.

Privacy invariant: raw audio bytes are NEVER persisted in either backend.
"""

from __future__ import annotations

import json
import logging
import sqlite3
import threading
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.config import settings

logger = logging.getLogger(__name__)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _seed_sample_records() -> List[Dict[str, Any]]:
    """Initial realistic civic tickets so the Admin Dashboard & Status Lookup work immediately."""
    return [
        {
            "ticket_id": "NV-2026-1001",
            "status": "In Progress",
            "language": "hi",
            "language_name": "हिन्दी",
            "transcript": "हमारे वार्ड 12 में पिछले तीन दिन से पीने का पानी नहीं आ रहा है और हैंडपंप भी खराब है।",
            "category": "Water Supply & Sanitation",
            "confidence": 0.91,
            "priority": "High",
            "department": "Municipal Water Board (Jal Board)",
            "authority_title": "The Executive Engineer, Municipal Water Supply & Sanitation Department",
            "sla_label": "48 hours",
            "summary": "No drinking water supply for 3 days and non-functional handpump reported in Ward 12.",
            "formal_complaint": (
                "Date: 2026-12-18\n"
                "Ticket Reference: NV-2026-1001\n\n"
                "To,\n"
                "The Executive Engineer, Municipal Water Supply & Sanitation Department\n"
                "Municipal Water Board (Jal Board)\n\n"
                "Subject: Urgent Grievance Regarding Water Supply & Sanitation (Priority: High)\n\n"
                "Respected Sir/Madam,\n\n"
                "This formal complaint has been submitted through the NyayVaani voice-first citizen grievance platform "
                "on behalf of a resident of Ward 12, Rampur.\n\n"
                "Reported Issue (Original Statement - हिन्दी):\n"
                "\"हमारे वार्ड 12 में पिछले तीन दिन से पीने का पानी नहीं आ रहा है और हैंडपंप भी खराब है।\"\n\n"
                "Category: Water Supply & Sanitation\n"
                "Priority Level: High\n"
                "Expected Response Timeline: 48 hours\n\n"
                "You are kindly requested to inspect the matter promptly and provide a resolution update.\n\n"
                "Submitted via NyayVaani Civic Assistance Platform"
            ),
            "voice_message": (
                "आपकी शिकायत दर्ज कर ली गई है। आपका टिकट नंबर NV-2026-1001 है। "
                "इसे जल बोर्ड विभाग को भेजा गया है।"
            ),
            "location": "Ward 12, Rampur",
            "citizen_name": "Ramesh Kumar",
            "created_at": "2026-12-18T08:30:00+00:00",
            "updated_at": "2026-12-18T11:15:00+00:00",
            "processing_ms": 142,
            "audio_discarded": True,
            "input_mode": "voice",
            "resolution_note": "Junior Engineer assigned for pipeline inspection.",
            "audit_log": [
                {
                    "timestamp": "2026-12-18T08:30:00+00:00",
                    "status": "Submitted",
                    "note": "Grievance submitted via voice and routed to Municipal Water Board (Jal Board).",
                    "actor": "NyayVaani AI",
                },
                {
                    "timestamp": "2026-12-18T11:15:00+00:00",
                    "status": "In Progress",
                    "note": "Junior Engineer assigned for pipeline inspection.",
                    "actor": "Jal Board Officer",
                },
            ],
            "feedback": {"rating": 5, "comment": "Very easy to speak in Hindi.", "submitted_at": "2026-12-18T08:32:00+00:00"},
        },
        {
            "ticket_id": "NV-2026-1002",
            "status": "Assigned",
            "language": "en",
            "language_name": "English",
            "transcript": "There has been no electricity on Station Road since last night after the transformer sparked.",
            "category": "Electricity & Power",
            "confidence": 0.94,
            "priority": "High",
            "department": "State Electricity Board (DISCOM)",
            "authority_title": "The Assistant Engineer, Local Electricity Distribution Office",
            "sla_label": "24 hours",
            "summary": "Power outage on Station Road following a sparking transformer.",
            "formal_complaint": (
                "Date: 2026-12-18\n"
                "Ticket Reference: NV-2026-1002\n\n"
                "To,\n"
                "The Assistant Engineer, Local Electricity Distribution Office\n"
                "State Electricity Board (DISCOM)\n\n"
                "Subject: Urgent Grievance Regarding Electricity & Power (Priority: High)\n\n"
                "Respected Sir/Madam,\n\n"
                "This formal complaint has been submitted through the NyayVaani voice-first citizen grievance platform "
                "regarding Station Road, Sector 4.\n\n"
                "Reported Issue:\n"
                "\"There has been no electricity on Station Road since last night after the transformer sparked.\"\n\n"
                "Category: Electricity & Power\n"
                "Priority Level: High\n"
                "Expected Response Timeline: 24 hours\n\n"
                "You are kindly requested to inspect the matter promptly and provide a resolution update.\n\n"
                "Submitted via NyayVaani Civic Assistance Platform"
            ),
            "voice_message": (
                "Your complaint has been registered under ticket number NV-2026-1002. "
                "It has been routed to the State Electricity Board."
            ),
            "location": "Station Road, Sector 4",
            "citizen_name": "Anita Verma",
            "created_at": "2026-12-18T13:10:00+00:00",
            "updated_at": "2026-12-18T14:00:00+00:00",
            "processing_ms": 98,
            "audio_discarded": True,
            "input_mode": "voice",
            "resolution_note": "Forwarded to local electrical maintenance crew.",
            "audit_log": [
                {
                    "timestamp": "2026-12-18T13:10:00+00:00",
                    "status": "Submitted",
                    "note": "Grievance submitted via voice and routed to State Electricity Board (DISCOM).",
                    "actor": "NyayVaani AI",
                },
                {
                    "timestamp": "2026-12-18T14:00:00+00:00",
                    "status": "Assigned",
                    "note": "Forwarded to local electrical maintenance crew.",
                    "actor": "Control Room",
                },
            ],
            "feedback": None,
        },
        {
            "ticket_id": "NV-2026-1003",
            "status": "Resolved",
            "language": "ta",
            "language_name": "தமிழ்",
            "transcript": "எங்கள் தெருவில் குப்பை பல நாட்களாக அகற்றப்படாமல் உள்ளது, துர்நாற்றம் வீசுகிறது.",
            "category": "Waste Management & Cleanliness",
            "confidence": 0.87,
            "priority": "Medium",
            "department": "Municipal Sanitation Department",
            "authority_title": "The Sanitary Inspector, Municipal Solid Waste Management Cell",
            "sla_label": "48 hours",
            "summary": "Garbage not collected for several days causing foul smell on the street.",
            "formal_complaint": (
                "Date: 2026-12-16\n"
                "Ticket Reference: NV-2026-1003\n\n"
                "To,\n"
                "The Sanitary Inspector, Municipal Solid Waste Management Cell\n"
                "Municipal Sanitation Department\n\n"
                "Subject: Formal Grievance Regarding Waste Management & Cleanliness (Priority: Medium)\n\n"
                "Respected Sir/Madam,\n\n"
                "Reported Issue (Original Statement - தமிழ்):\n"
                "\"எங்கள் தெருவில் குப்பை பல நாட்களாக அகற்றப்படாமல் உள்ளது, துர்நாற்றம் வீசுகிறது.\"\n\n"
                "Category: Waste Management & Cleanliness\n"
                "Priority Level: Medium\n"
                "Expected Response Timeline: 48 hours\n\n"
                "Submitted via NyayVaani Civic Assistance Platform"
            ),
            "voice_message": (
                "உங்கள் புகார் பதிவு செய்யப்பட்டது. டிக்கெட் எண் NV-2026-1003. "
                "இது நகராட்சி சுகாதாரத் துறைக்கு அனுப்பப்பட்டுள்ளது."
            ),
            "location": "Gandhi Nagar, 2nd Cross",
            "citizen_name": "Karthik S",
            "created_at": "2026-12-16T06:45:00+00:00",
            "updated_at": "2026-12-17T10:20:00+00:00",
            "processing_ms": 118,
            "audio_discarded": True,
            "input_mode": "voice",
            "resolution_note": "Sanitation truck cleared accumulated waste and disinfected the lane.",
            "audit_log": [
                {
                    "timestamp": "2026-12-16T06:45:00+00:00",
                    "status": "Submitted",
                    "note": "Grievance submitted via voice and routed to Municipal Sanitation Department.",
                    "actor": "NyayVaani AI",
                },
                {
                    "timestamp": "2026-12-17T10:20:00+00:00",
                    "status": "Resolved",
                    "note": "Sanitation truck cleared accumulated waste and disinfected the lane.",
                    "actor": "Sanitary Inspector",
                },
            ],
            "feedback": {"rating": 4, "comment": "Cleaned the next morning.", "submitted_at": "2026-12-17T15:00:00+00:00"},
        },
    ]


class GrievanceRepository:
    """Thread-safe repository using MongoDB when configured, otherwise SQLite."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self.backend_name = "sqlite"
        self._mongo_collection = None
        self._sqlite_path = settings.sqlite_db_path
        self._init_storage()

    def _init_storage(self) -> None:
        if settings.mongodb_uri:
            try:
                from pymongo import MongoClient

                client = MongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=15000,connectTimeoutMS=10000)
                client.admin.command("ping")
                db = client[settings.mongodb_db_name]
                self._mongo_collection = db["grievances"]
                self._mongo_collection.create_index("ticket_id", unique=True)
                self.backend_name = "mongodb"
                if self._mongo_collection.count_documents({}) == 0:
                    self._mongo_collection.insert_many(_seed_sample_records())
                logger.info("Connected to MongoDB database '%s'", settings.mongodb_db_name)
                return
            except Exception as exc:
                logger.warning("MongoDB unavailable (%s); falling back to local SQLite.", exc)

        self.backend_name = "sqlite"
        with self._sqlite_conn() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS grievances (
                    ticket_id TEXT PRIMARY KEY,
                    status TEXT NOT NULL,
                    category TEXT NOT NULL,
                    priority TEXT NOT NULL,
                    language TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    processing_ms INTEGER NOT NULL,
                    payload TEXT NOT NULL
                )
                """
            )
            count = conn.execute("SELECT COUNT(*) FROM grievances").fetchone()[0]
            if count == 0:
                for record in _seed_sample_records():
                    conn.execute(
                        """
                        INSERT INTO grievances
                        (ticket_id, status, category, priority, language, created_at, updated_at, processing_ms, payload)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            record["ticket_id"],
                            record["status"],
                            record["category"],
                            record["priority"],
                            record["language"],
                            record["created_at"],
                            record["updated_at"],
                            record["processing_ms"],
                            json.dumps(record, ensure_ascii=False),
                        ),
                    )
            conn.commit()
        logger.info("Using local SQLite storage at '%s'", self._sqlite_path)

    def _sqlite_conn(self) -> sqlite3.Connection:
        return sqlite3.connect(self._sqlite_path, check_same_thread=False)

    def next_ticket_id(self) -> str:
        year = datetime.now(timezone.utc).year
        prefix = f"NV-{year}-"
        existing = self.list_all()
        max_num = 1000
        for rec in existing:
            tid = rec.get("ticket_id", "")
            if tid.startswith(prefix):
                suffix = tid[len(prefix):]
                if suffix.isdigit():
                    max_num = max(max_num, int(suffix))
        return f"{prefix}{max_num + 1}"

    def create(self, record: Dict[str, Any]) -> Dict[str, Any]:
        with self._lock:
            if self._mongo_collection is not None:
                self._mongo_collection.insert_one(dict(record))
                return record

            with self._sqlite_conn() as conn:
                conn.execute(
                    """
                    INSERT INTO grievances
                    (ticket_id, status, category, priority, language, created_at, updated_at, processing_ms, payload)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        record["ticket_id"],
                        record["status"],
                        record["category"],
                        record["priority"],
                        record["language"],
                        record["created_at"],
                        record["updated_at"],
                        record["processing_ms"],
                        json.dumps(record, ensure_ascii=False),
                    ),
                )
                conn.commit()
            return record

    def get(self, ticket_id: str) -> Optional[Dict[str, Any]]:
        normalized = ticket_id.strip().upper()
        if self._mongo_collection is not None:
            doc = self._mongo_collection.find_one({"ticket_id": normalized}, {"_id": 0})
            return doc

        with self._sqlite_conn() as conn:
            row = conn.execute(
                "SELECT payload FROM grievances WHERE ticket_id = ?",
                (normalized,),
            ).fetchone()
            if not row:
                return None
            return json.loads(row[0])

    def update(self, record: Dict[str, Any]) -> Dict[str, Any]:
        with self._lock:
            if self._mongo_collection is not None:
                self._mongo_collection.replace_one(
                    {"ticket_id": record["ticket_id"]},
                    dict(record),
                )
                return record

            with self._sqlite_conn() as conn:
                conn.execute(
                    """
                    UPDATE grievances
                    SET status = ?, category = ?, priority = ?, language = ?,
                        updated_at = ?, processing_ms = ?, payload = ?
                    WHERE ticket_id = ?
                    """,
                    (
                        record["status"],
                        record["category"],
                        record["priority"],
                        record["language"],
                        record["updated_at"],
                        record["processing_ms"],
                        json.dumps(record, ensure_ascii=False),
                        record["ticket_id"],
                    ),
                )
                conn.commit()
            return record

    def list_all(
        self,
        status: Optional[str] = None,
        category: Optional[str] = None,
        priority: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        if self._mongo_collection is not None:
            docs = list(
                self._mongo_collection.find({}, {"_id": 0}).sort("created_at", -1)
            )
        else:
            with self._sqlite_conn() as conn:
                rows = conn.execute(
                    "SELECT payload FROM grievances ORDER BY created_at DESC"
                ).fetchall()
                docs = [json.loads(r[0]) for r in rows]

        results = []
        search_lower = search.strip().lower() if search else ""
        for doc in docs:
            if status and doc.get("status", "").lower() != status.strip().lower():
                continue
            if category and doc.get("category", "").lower() != category.strip().lower():
                continue
            if priority and doc.get("priority", "").lower() != priority.strip().lower():
                continue
            if search_lower:
                haystack = " ".join(
                    [
                        str(doc.get("ticket_id", "")),
                        str(doc.get("summary", "")),
                        str(doc.get("transcript", "")),
                        str(doc.get("category", "")),
                        str(doc.get("location", "")),
                        str(doc.get("department", "")),
                    ]
                ).lower()
                if search_lower not in haystack:
                    continue
            results.append(doc)
        return results


repository = GrievanceRepository()

print("================================")
print("NYAYVAANI DATABASE STATUS")
print("Database Backend:", repository.backend_name)
print("================================")
