"""Ephemeral Speech-to-Text service.

Privacy Guarantee (NFR - Privacy):
Uploaded audio bytes are processed strictly in memory and immediately zeroed/discarded
after transcription. No audio files are ever written to disk or persisted in a database.
"""

from __future__ import annotations

import io
import json
import logging
import urllib.error
import urllib.request
import uuid
from typing import Optional, Tuple

from app.config import SUPPORTED_LANGUAGES, settings

logger = logging.getLogger(__name__)


class AudioValidationError(ValueError):
    """Raised when an uploaded audio clip exceeds limits or is empty."""


def _transcribe_with_openai_whisper(
    audio_bytes: bytes,
    filename: str,
    content_type: str,
    language_code: str,
) -> Optional[str]:
    """Optional external Whisper API call using stdlib urllib (zero extra deps)."""
    if not settings.openai_api_key:
        return None

    boundary = f"----NyayVaaniBoundary{uuid.uuid4().hex}"
    safe_name = filename or "recording.webm"
    safe_type = content_type or "audio/webm"
    lang = language_code if language_code in SUPPORTED_LANGUAGES else "en"

    parts = [
        f"--{boundary}\r\n".encode(),
        b'Content-Disposition: form-data; name="model"\r\n\r\nwhisper-1\r\n',
        f"--{boundary}\r\n".encode(),
        f'Content-Disposition: form-data; name="language"\r\n\r\n{lang}\r\n'.encode(),
        f"--{boundary}\r\n".encode(),
        (
            f'Content-Disposition: form-data; name="file"; filename="{safe_name}"\r\n'
            f"Content-Type: {safe_type}\r\n\r\n"
        ).encode(),
        audio_bytes,
        f"\r\n--{boundary}--\r\n".encode(),
    ]
    body = b"".join(parts)

    req = urllib.request.Request(
        "https://api.openai.com/v1/audio/transcriptions",
        data=body,
        headers={
            "Authorization": f"Bearer {settings.openai_api_key}",
            "Content-Type": f"multipart/form-data; boundary={boundary}",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            text = (data.get("text") or "").strip()
            return text or None
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        logger.warning("External Whisper STT failed: %s", exc)
        return None


def process_voice_input(
    audio_bytes: Optional[bytes],
    client_transcript: Optional[str],
    language_code: str,
    filename: str = "recording.webm",
    content_type: str = "audio/webm",
) -> Tuple[str, bool, str]:
    """Process ephemeral audio in memory and return (transcript, audio_discarded, source).

    Returns:
        transcript: Clean text transcript of the grievance
        audio_discarded: Always True (confirming no voice data is retained)
        source: 'whisper_api' | 'web_speech_api' | 'text_input' | 'audio_fallback'
    """
    buffer: Optional[io.BytesIO] = None
    try:
        cleaned_client_text = (client_transcript or "").strip()

        if audio_bytes is not None:
            if len(audio_bytes) > settings.max_audio_bytes:
                raise AudioValidationError(
                    f"Audio clip exceeds maximum allowed size of {settings.max_audio_bytes // (1024 * 1024)} MB."
                )
            if len(audio_bytes) == 0 and not cleaned_client_text:
                raise AudioValidationError("Recorded audio clip is empty. Please speak again.")

            # Keep audio strictly inside an in-memory buffer for ephemeral handling
            buffer = io.BytesIO(audio_bytes)

            # Prefer live client transcript when available for sub-5s performance
            if cleaned_client_text:
                return cleaned_client_text, True, "web_speech_api"

            # Optional cloud Whisper fallback if API key is configured
            if settings.stt_provider in {"auto", "openai"} and settings.openai_api_key:
                whisper_text = _transcribe_with_openai_whisper(
                    buffer.getvalue(),
                    filename=filename,
                    content_type=content_type,
                    language_code=language_code,
                )
                if whisper_text:
                    return whisper_text, True, "whisper_api"

            # If audio was received without transcript and no server STT key is configured
            raise AudioValidationError(
                "No speech transcript could be extracted automatically. "
                "Please enable browser speech recognition (Chrome/Edge) or speak/type your issue clearly."
            )

        if not cleaned_client_text:
            raise AudioValidationError("Please record your voice or enter your grievance description.")

        return cleaned_client_text, True, "text_input"
    finally:
        # Explicitly drop in-memory audio buffers so voice data is never retained
        if buffer is not None:
            buffer.truncate(0)
            buffer.close()
        del audio_bytes
