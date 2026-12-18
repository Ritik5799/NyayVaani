"""Main FastAPI entry point for the NyayVaani backend."""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import repository
from app.routes.grievances import router as grievances_router

logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title=settings.app_name,
    description=settings.app_description,
    version=settings.app_version,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(grievances_router)


@app.get("/")
def root():
    return {
        "message": "NyayVaani API is running",
        "version": settings.app_version,
        "status": "success",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "storage_backend": repository.backend_name,
        "audio_retention": "none",
    }
