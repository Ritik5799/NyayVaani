"""Automatic formal complaint generator and multilingual voice status script builder."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Dict, Optional

from app.config import SUPPORTED_LANGUAGES


def build_summary(transcript: str, max_len: int = 160) -> str:
    cleaned = " ".join((transcript or "").strip().split())
    if len(cleaned) <= max_len:
        return cleaned
    return cleaned[: max_len - 3].rstrip() + "..."


def generate_formal_complaint(
    ticket_id: str,
    transcript: str,
    language_code: str,
    category: str,
    priority: str,
    department: str,
    authority_title: str,
    sla_label: str,
    location: Optional[str] = None,
    citizen_name: Optional[str] = None,
) -> str:
    lang_info = SUPPORTED_LANGUAGES.get(language_code, SUPPORTED_LANGUAGES["en"])
    date_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    location_text = (location or "").strip() or "Not specified (to be confirmed during follow-up)"
    reporter_text = (citizen_name or "").strip() or "Anonymous Citizen (Voice Submission)"
    urgency_prefix = "Urgent " if priority == "High" else "Formal "

    return (
        f"Date: {date_str}\n"
        f"Ticket Reference: {ticket_id}\n\n"
        f"To,\n"
        f"{authority_title}\n"
        f"{department}\n\n"
        f"Subject: {urgency_prefix}Grievance Regarding {category} (Priority: {priority})\n\n"
        f"Respected Sir/Madam,\n\n"
        f"This structured complaint has been automatically prepared and submitted through "
        f"NyayVaani, a voice-first multilingual citizen grievance platform.\n\n"
        f"Complainant: {reporter_text}\n"
        f"Location / Ward: {location_text}\n"
        f"Language Spoken: {lang_info['native_name']} ({lang_info['name']})\n\n"
        f"Reported Issue (Transcript):\n"
        f"\"{transcript.strip()}\"\n\n"
        f"Classification Details:\n"
        f"- Category: {category}\n"
        f"- Assigned Department: {department}\n"
        f"- Priority Level: {priority}\n"
        f"- Target Response Timeline: {sla_label}\n\n"
        f"You are kindly requested to acknowledge this grievance, take appropriate action, "
        f"and update the ticket status so the citizen can receive a voice update.\n\n"
        f"Note: Original voice audio was discarded immediately after transcription to protect citizen privacy.\n"
        f"Submitted via NyayVaani Civic Assistance Platform"
    )


_CONFIRMATION_TEMPLATES: Dict[str, str] = {
    "en": (
        "Your complaint has been registered under ticket number {ticket_id}. "
        "It has been classified as {category} with {priority} priority and sent to {department}. "
        "Expected response time is {sla_label}."
    ),
    "hi": (
        "आपकी शिकायत दर्ज कर ली गई है। आपका टिकट नंबर {ticket_id} है। "
        "इसे {department} को {priority} प्राथमिकता के साथ भेजा गया है। "
        "अपेक्षित समाधान समय {sla_label} है।"
    ),
    "bn": (
        "আপনার অভিযোগ নথিভুক্ত হয়েছে। আপনার টিকিট নম্বর {ticket_id}। "
        "এটি {department}-এ পাঠানো হয়েছে। প্রত্যাশিত সময় {sla_label}।"
    ),
    "mr": (
        "तुमची तक्रार नोंदवली गेली आहे. तुमचा तिकीट क्रमांक {ticket_id} आहे. "
        "ती {department} कडे पाठवण्यात आली आहे. अपेक्षित वेळ {sla_label} आहे."
    ),
    "ta": (
        "உங்கள் புகார் பதிவு செய்யப்பட்டது. உங்கள் டிக்கெட் எண் {ticket_id}. "
        "இது {department} துறைக்கு அனுப்பப்பட்டுள்ளது. எதிர்பார்க்கப்படும் நேரம் {sla_label}."
    ),
    "te": (
        "మీ ఫిర్యాదు నమోదు చేయబడింది. మీ టికెట్ నంబర్ {ticket_id}. "
        "దీనిని {department} కు పంపడం జరిగింది. ఆశించిన సమయం {sla_label}."
    ),
}

_STATUS_TEMPLATES: Dict[str, Dict[str, str]] = {
    "en": {
        "Submitted": "Ticket {ticket_id} has been submitted and is awaiting officer review at {department}.",
        "Assigned": "Ticket {ticket_id} has been assigned to an officer in {department}.",
        "In Progress": "Work is currently in progress on ticket {ticket_id} at {department}.",
        "Resolved": "Good news! Ticket {ticket_id} has been marked as resolved by {department}.",
        "Rejected": "Ticket {ticket_id} could not be processed further and was closed by {department}.",
    },
    "hi": {
        "Submitted": "टिकट {ticket_id} दर्ज हो चुका है और {department} में समीक्षा की प्रतीक्षा कर रहा है।",
        "Assigned": "टिकट {ticket_id} को {department} के अधिकारी को सौंप दिया गया है।",
        "In Progress": "टिकट {ticket_id} पर {department} द्वारा कार्य प्रगति पर है।",
        "Resolved": "अच्छी खबर! टिकट {ticket_id} का समाधान {department} द्वारा कर दिया गया है।",
        "Rejected": "टिकट {ticket_id} को आगे नहीं बढ़ाया जा सका और {department} द्वारा बंद कर दिया गया है।",
    },
    "bn": {
        "Submitted": "টিকিট {ticket_id} জমা হয়েছে এবং {department}-এর পর্যালোচনার অপেক্ষায় আছে।",
        "Assigned": "টিকিট {ticket_id} {department}-এর একজন কর্মকর্তাকে দেওয়া হয়েছে।",
        "In Progress": "টিকিট {ticket_id} নিয়ে {department}-এ কাজ চলছে।",
        "Resolved": "টিকিট {ticket_id} {department} দ্বারা সমাধান করা হয়েছে।",
        "Rejected": "টিকিট {ticket_id} {department} দ্বারা বন্ধ করা হয়েছে।",
    },
    "mr": {
        "Submitted": "तिकीट {ticket_id} नोंदवले आहे आणि {department} कडून पुनरावलोकन बाकी आहे.",
        "Assigned": "तिकीट {ticket_id} {department} च्या अधिकाऱ्याकडे सोपवले आहे.",
        "In Progress": "तिकीट {ticket_id} वर {department} कडून काम सुरू आहे.",
        "Resolved": "तिकीट {ticket_id} चे निराकरण {department} कडून पूर्ण झाले आहे.",
        "Rejected": "तिकीट {ticket_id} {department} कडून बंद केले आहे.",
    },
    "ta": {
        "Submitted": "டிக்கெட் {ticket_id} சமர்ப்பிக்கப்பட்டுள்ளது; {department} ஆய்வில் உள்ளது.",
        "Assigned": "டிக்கெட் {ticket_id} {department} அதிகாரிக்கு ஒதுக்கப்பட்டுள்ளது.",
        "In Progress": "டிக்கெட் {ticket_id} மீது {department} நடவடிக்கை எடுத்து வருகிறது.",
        "Resolved": "டிக்கெட் {ticket_id} {department} மூலம் தீர்க்கப்பட்டுள்ளது.",
        "Rejected": "டிக்கெட் {ticket_id} {department} மூலம் மூடப்பட்டுள்ளது.",
    },
    "te": {
        "Submitted": "టికెట్ {ticket_id} నమోదైంది మరియు {department} సమీక్ష కోసం వేచి ఉంది.",
        "Assigned": "టికెట్ {ticket_id} {department} అధికారికి కేటాయించబడింది.",
        "In Progress": "టికెట్ {ticket_id} పై {department} పని చేస్తోంది.",
        "Resolved": "టికెట్ {ticket_id} {department} ద్వారా పరిష్కరించబడింది.",
        "Rejected": "టికెట్ {ticket_id} {department} ద్వారా మూసివేయబడింది.",
    },
}


def build_confirmation_voice_message(
    ticket_id: str,
    language_code: str,
    category: str,
    priority: str,
    department: str,
    sla_label: str,
) -> str:
    template = _CONFIRMATION_TEMPLATES.get(language_code, _CONFIRMATION_TEMPLATES["en"])
    return template.format(
        ticket_id=ticket_id,
        category=category,
        priority=priority,
        department=department,
        sla_label=sla_label,
    )


def build_status_voice_message(
    ticket_id: str,
    language_code: str,
    status: str,
    department: str,
    resolution_note: Optional[str] = None,
) -> str:
    lang_map = _STATUS_TEMPLATES.get(language_code, _STATUS_TEMPLATES["en"])
    base = lang_map.get(status, _STATUS_TEMPLATES["en"]["Submitted"]).format(
        ticket_id=ticket_id,
        department=department,
    )
    if resolution_note and resolution_note.strip():
        return f"{base} Update note: {resolution_note.strip()}"
    return base
