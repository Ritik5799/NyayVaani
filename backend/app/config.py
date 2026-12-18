"""Configuration, supported languages, categories, and authority routing metadata."""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Dict, List

from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    app_name: str = "NyayVaani API"
    app_version: str = "1.0.0"
    app_description: str = (
        "Voice-first, multilingual AI grievance platform designed for accessible "
        "civic complaint filing, automatic formal drafting, routing, and voice status tracking."
    )
    mongodb_uri: str = os.getenv("MONGODB_URI", "").strip()
    mongodb_db_name: str = os.getenv("MONGODB_DB_NAME", "nyayvaani").strip()
    sqlite_db_path: str = os.getenv("SQLITE_DB_PATH", "nyayvaani.db").strip()
    cors_origins_raw: str = os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    )
    stt_provider: str = os.getenv("STT_PROVIDER", "auto").strip().lower()
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "").strip()
    admin_token: str = os.getenv("ADMIN_TOKEN", "").strip()
    max_audio_bytes: int = 10 * 1024 * 1024  # 10 MB limit, processed in-memory only

    @property
    def cors_origins(self) -> List[str]:
        origins = [o.strip() for o in self.cors_origins_raw.split(",") if o.strip()]
        return origins or ["*"]


settings = Settings()

SUPPORTED_LANGUAGES: Dict[str, Dict[str, str]] = {
    "en": {
        "code": "en",
        "name": "English",
        "native_name": "English",
        "speech_locale": "en-IN",
    },
    "hi": {
        "code": "hi",
        "name": "Hindi",
        "native_name": "हिन्दी",
        "speech_locale": "hi-IN",
    },
    "bn": {
        "code": "bn",
        "name": "Bengali",
        "native_name": "বাংলা",
        "speech_locale": "bn-IN",
    },
    "mr": {
        "code": "mr",
        "name": "Marathi",
        "native_name": "मराठी",
        "speech_locale": "mr-IN",
    },
    "ta": {
        "code": "ta",
        "name": "Tamil",
        "native_name": "தமிழ்",
        "speech_locale": "ta-IN",
    },
    "te": {
        "code": "te",
        "name": "Telugu",
        "native_name": "తెలుగు",
        "speech_locale": "te-IN",
    },
}

VALID_STATUSES: List[str] = [
    "Submitted",
    "Assigned",
    "In Progress",
    "Resolved",
    "Rejected",
]

VALID_PRIORITIES: List[str] = ["High", "Medium", "Low"]

CATEGORY_DEFINITIONS: Dict[str, Dict[str, object]] = {
    "Water Supply & Sanitation": {
        "department": "Municipal Water Board (Jal Board)",
        "authority_title": "The Executive Engineer, Municipal Water Supply & Sanitation Department",
        "sla_hours": 48,
        "sla_label": "48 hours",
    },
    "Electricity & Power": {
        "department": "State Electricity Board (DISCOM)",
        "authority_title": "The Assistant Engineer, Local Electricity Distribution Office",
        "sla_hours": 24,
        "sla_label": "24 hours",
    },
    "Roads & Infrastructure": {
        "department": "Public Works Department (PWD)",
        "authority_title": "The Executive Engineer, Public Works Department",
        "sla_hours": 120,
        "sla_label": "5 days",
    },
    "Healthcare & Hospitals": {
        "department": "District Health Department",
        "authority_title": "The Chief Medical Officer, District Health & Family Welfare Office",
        "sla_hours": 24,
        "sla_label": "24 hours",
    },
    "Education & Schools": {
        "department": "District Education Office",
        "authority_title": "The District Education Officer, Department of School Education",
        "sla_hours": 96,
        "sla_label": "4 days",
    },
    "Public Safety & Police": {
        "department": "Local Police & District Administration",
        "authority_title": "The Station House Officer, Local Police Station",
        "sla_hours": 12,
        "sla_label": "12 hours",
    },
    "Ration & Welfare Schemes": {
        "department": "Food & Civil Supplies Department",
        "authority_title": "The District Supply Officer, Food & Civil Supplies Department",
        "sla_hours": 72,
        "sla_label": "3 days",
    },
    "Waste Management & Cleanliness": {
        "department": "Municipal Sanitation Department",
        "authority_title": "The Sanitary Inspector, Municipal Solid Waste Management Cell",
        "sla_hours": 48,
        "sla_label": "48 hours",
    },
    "General Civic Issue": {
        "department": "District Public Grievance Cell",
        "authority_title": "The Nodal Grievance Officer, District Administration",
        "sla_hours": 72,
        "sla_label": "3 days",
    },
}

DEFAULT_CATEGORY = "General Civic Issue"
