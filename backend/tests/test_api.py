"""Lightweight unit tests for NyayVaani classifier, generator, and grievance service."""

from __future__ import annotations

import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.complaint_generator import (
    build_confirmation_voice_message,
    build_status_voice_message,
    generate_formal_complaint,
)
from app.services.nlp_classifier import classify_grievance
from app.services.speech_service import AudioValidationError, process_voice_input


class TestNyayVaaniCore(unittest.TestCase):
    def test_classify_english_water_high_priority(self):
        result = classify_grievance("No drinking water supply for three days and pipeline is leaking urgently")
        self.assertEqual(result.category, "Water Supply & Sanitation")
        self.assertEqual(result.priority, "High")
        self.assertIn("Water", result.department)
        self.assertGreaterEqual(result.confidence, 0.6)

    def test_classify_hindi_electricity(self):
        result = classify_grievance("हमारे मोहल्ले में कल रात से बिजली नहीं है और ट्रांसफार्मर से चिंगारी निकल रही है")
        self.assertEqual(result.category, "Electricity & Power")
        self.assertEqual(result.priority, "High")

    def test_classify_tamil_waste(self):
        result = classify_grievance("எங்கள் தெருவில் குப்பை பல நாட்களாக அகற்றப்படாமல் உள்ளது")
        self.assertEqual(result.category, "Waste Management & Cleanliness")

    def test_classify_fallback_category(self):
        result = classify_grievance("I would like to share a general civic concern about timings")
        self.assertEqual(result.category, "General Civic Issue")

    def test_speech_service_discards_audio_and_keeps_transcript(self):
        transcript, discarded, source = process_voice_input(
            audio_bytes=b"fake-audio-bytes",
            client_transcript="Street light not working near park",
            language_code="en",
        )
        self.assertEqual(transcript, "Street light not working near park")
        self.assertTrue(discarded)
        self.assertEqual(source, "web_speech_api")

    def test_speech_service_rejects_empty_input(self):
        with self.assertRaises(AudioValidationError):
            process_voice_input(audio_bytes=None, client_transcript="", language_code="en")

    def test_formal_complaint_and_voice_messages(self):
        letter = generate_formal_complaint(
            ticket_id="NV-2026-9999",
            transcript="Broken road with deep potholes near school",
            language_code="en",
            category="Roads & Infrastructure",
            priority="High",
            department="Public Works Department (PWD)",
            authority_title="The Executive Engineer, Public Works Department",
            sla_label="5 days",
            location="Main Bazaar",
        )
        self.assertIn("NV-2026-9999", letter)
        self.assertIn("discarded immediately", letter)

        confirm = build_confirmation_voice_message(
            ticket_id="NV-2026-9999",
            language_code="hi",
            category="Roads & Infrastructure",
            priority="High",
            department="Public Works Department (PWD)",
            sla_label="5 days",
        )
        self.assertIn("NV-2026-9999", confirm)

        status_msg = build_status_voice_message(
            ticket_id="NV-2026-9999",
            language_code="en",
            status="Resolved",
            department="Public Works Department (PWD)",
            resolution_note="Potholes patched.",
        )
        self.assertIn("resolved", status_msg.lower())
        self.assertIn("Potholes patched.", status_msg)


if __name__ == "__main__":
    unittest.main()
