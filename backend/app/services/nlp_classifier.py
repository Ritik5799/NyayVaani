"""Multilingual NLP grievance classifier and priority/authority router.

Supports fast local inference (<5ms) across English, Hindi, Bengali, Marathi,
Tamil, and Telugu with zero external API keys required.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Tuple

from app.config import CATEGORY_DEFINITIONS, DEFAULT_CATEGORY

# Weighted keyword dictionary covering civic grievances in multiple Indian languages
CATEGORY_KEYWORDS: Dict[str, List[Tuple[str, float]]] = {
    "Water Supply & Sanitation": [
        ("water", 2.0), ("drinking water", 3.0), ("tap", 1.8), ("pipeline", 2.2),
        ("handpump", 2.5), ("sewage", 2.5), ("drain", 2.0), ("drainage", 2.2),
        ("leak", 1.8), ("leakage", 2.0), ("contaminated", 2.5), ("dirty water", 3.0),
        ("पानी", 2.5), ("जल", 2.0), ("नल", 2.2), ("पाइपलाइन", 2.5), ("हैंडपंप", 2.8),
        ("नाली", 2.2), ("सीवर", 2.5), ("पेयजल", 3.0),
        ("জল", 2.5), ("পানি", 2.5), ("নলকূপ", 2.8), ("ড্রেন", 2.2), ("নর্দমা", 2.5),
        ("पाणी", 2.5), ("नळ", 2.2), ("सांडपाणी", 2.5), ("गटार", 2.2),
        ("தண்ணீர்", 2.5), ("குடிநீர்", 3.0), ("குழாய்", 2.2), ("சாக்கடை", 2.5),
        ("నీరు", 2.5), ("తాగునీరు", 3.0), ("కుళాయి", 2.2), ("డ్రైనేజీ", 2.5),
    ],
    "Electricity & Power": [
        ("electricity", 2.5), ("power", 2.0), ("power cut", 3.0), ("blackout", 2.8),
        ("transformer", 3.0), ("voltage", 2.4), ("meter", 1.8), ("streetlight", 2.5),
        ("street light", 2.5), ("electric pole", 2.8), ("wire", 1.8), ("spark", 2.4),
        ("बिजली", 2.8), ("ट्रांसफार्मर", 3.0), ("लाइट", 1.8), ("मीटर", 1.8),
        ("करंट", 2.4), ("वोल्टेज", 2.4), ("खंभा", 2.0), ("अंधेरा", 1.8),
        ("বিদ্যুৎ", 2.8), ("কারেন্ট", 2.5), ("ট্রান্সফরমার", 3.0), ("আলো", 1.8),
        ("वीज", 2.8), ("ट्रान्सफॉर्मर", 3.0), ("बत्ती", 1.8), ("अंधार", 1.8),
        ("மின்சாரம்", 2.8), ("மின்வெட்டு", 3.0), ("விளக்கு", 2.0), ("கம்பம்", 2.0),
        ("విద్యుత్", 2.8), ("కరెంట్", 2.8), ("ట్రాన్స్ఫార్మర్", 3.0), ("దీపాలు", 2.0),
    ],
    "Roads & Infrastructure": [
        ("road", 2.4), ("pothole", 3.0), ("potholes", 3.0), ("bridge", 2.5),
        ("footpath", 2.2), ("broken road", 3.0), ("construction", 1.8), ("highway", 2.0),
        ("culvert", 2.2), ("traffic signal", 2.2), ("accident", 1.8), ("street", 1.5),
        ("सड़क", 2.8), ("गड्ढा", 3.0), ("गड्ढे", 3.0), ("पुल", 2.5), ("रास्ता", 2.2),
        ("मार्ग", 2.0), ("खराब सड़क", 3.0),
        ("রাস্তা", 2.8), ("গর্ত", 3.0), ("সেতু", 2.5), ("পুল", 2.2),
        ("रस्ता", 2.8), ("खड्डा", 3.0), ("खड्डे", 3.0), ("पूल", 2.5),
        ("சாலை", 2.8), ("குழி", 3.0), ("பாலம்", 2.5), ("பாதை", 2.0),
        ("రోడ్డు", 2.8), ("గుంత", 3.0), ("వంతెన", 2.5), ("దారి", 2.0),
    ],
    "Healthcare & Hospitals": [
        ("hospital", 2.8), ("doctor", 2.5), ("clinic", 2.5), ("medicine", 2.4),
        ("ambulance", 3.0), ("health", 2.0), ("nurse", 2.0), ("phc", 2.5),
        ("emergency", 2.0), ("patient", 2.2), ("vaccine", 2.4), ("fever", 1.8),
        ("अस्पताल", 2.8), ("डॉक्टर", 2.5), ("दवाई", 2.5), ("दवा", 2.5),
        ("एम्बुलेंस", 3.0), ("स्वास्थ्य", 2.4), ("मरीज", 2.2), ("टीका", 2.2),
        ("হাসপাতাল", 2.8), ("ডাক্তার", 2.5), ("ওষুধ", 2.5), ("অ্যাম্বুলেন্স", 3.0),
        ("रुग्णालय", 2.8), ("डॉक्टर", 2.5), ("औषध", 2.5), ("दवाखाना", 2.8),
        ("மருத்துவமனை", 2.8), ("மருத்துவர்", 2.5), ("மருந்து", 2.5), ("ஆம்புலன்ஸ்", 3.0),
        ("ఆసుపత్రి", 2.8), ("డాక్టర్", 2.5), ("మందులు", 2.5), ("అంబులెన్స్", 3.0),
    ],
    "Education & Schools": [
        ("school", 2.8), ("teacher", 2.5), ("classroom", 2.4), ("mid-day meal", 3.0),
        ("midday meal", 3.0), ("scholarship", 2.6), ("student", 2.2), ("books", 2.0),
        ("toilet in school", 3.0), ("college", 2.4), ("education", 2.2),
        ("स्कूल", 2.8), ("विद्यालय", 2.8), ("शिक्षक", 2.5), ("अध्यापक", 2.5),
        ("छात्रवृत्ति", 2.8), ("किताब", 2.0), ("बच्चे", 1.4), ("मध्याह्न भोजन", 3.0),
        ("স্কুল", 2.8), ("শিক্ষক", 2.5), ("বই", 2.0), ("বৃত্তি", 2.6),
        ("शाळा", 2.8), ("शिक्षक", 2.5), ("पुस्तके", 2.0), ("शिष्यवृत्ती", 2.8),
        ("பள்ளி", 2.8), ("ஆசிரியர்", 2.5), ("மாணவர்", 2.2), ("புத்தகம்", 2.0),
        ("పాఠశాల", 2.8), ("ఉపాధ్యాయుడు", 2.5), ("విద్యార్థి", 2.2), ("పుస్తకాలు", 2.0),
    ],
    "Public Safety & Police": [
        ("police", 2.8), ("theft", 2.8), ("robbery", 3.0), ("harassment", 3.0),
        ("crime", 2.6), ("violence", 3.0), ("threat", 2.6), ("safety", 2.2),
        ("fir", 2.8), ("missing", 2.5), ("attack", 2.8), ("unsafe", 2.4),
        ("पुलिस", 2.8), ("चोरी", 2.8), ("मारपीट", 3.0), ("धमकी", 2.8),
        ("सुरक्षा", 2.4), ("अपराध", 2.8), ("एफआईआर", 2.8), ("छेड़छाड़", 3.0),
        ("পুলিশ", 2.8), ("চুরি", 2.8), ("নিরাপত্তা", 2.4), ("হামলা", 2.8),
        ("पोलिस", 2.8), ("चोरी", 2.8), ("मारहाण", 3.0), ("धमकी", 2.8), ("सुरक्षा", 2.4),
        ("காவல்துறை", 2.8), ("போலீஸ்", 2.8), ("திருட்டு", 2.8), ("பாதுகாப்பு", 2.4),
        ("పోలీసు", 2.8), ("దొంగతనం", 2.8), ("భద్రత", 2.4), ("దాడి", 2.8),
    ],
    "Ration & Welfare Schemes": [
        ("ration", 3.0), ("pds", 2.8), ("pension", 2.8), ("subsidy", 2.4),
        ("card", 1.5), ("ration card", 3.2), ("aadhaar", 2.0), ("welfare", 2.4),
        ("rice", 1.6), ("wheat", 1.6), ("grain", 2.0), ("allowance", 2.2),
        ("राशन", 3.0), ("पेंशन", 2.8), ("योजना", 2.2), ("सब्सिडी", 2.4),
        ("कोटा", 2.5), ("गेहूं", 1.8), ("चावल", 1.8), ("राशन कार्ड", 3.2),
        ("রেশন", 3.0), ("পেনশন", 2.8), ("প্রকল্প", 2.0), ("চাল", 1.8),
        ("रेशन", 3.0), ("पेन्शन", 2.8), ("योजना", 2.2), ("धान्य", 2.2),
        ("ரேஷன்", 3.0), ("ஓய்வூதியம்", 2.8), ("திட்டம்", 2.0), ("அரிசி", 1.8),
        ("రేషన్", 3.0), ("పెన్షన్", 2.8), ("పథకం", 2.2), ("బియ్యం", 1.8),
    ],
    "Waste Management & Cleanliness": [
        ("garbage", 3.0), ("trash", 2.8), ("waste", 2.5), ("dump", 2.5),
        ("smell", 2.2), ("foul smell", 2.8), ("cleaning", 2.2), ("sweeper", 2.6),
        ("cleanliness", 2.6), ("mosquito", 2.4), ("dustbin", 2.8), ("plastic", 1.8),
        ("कचरा", 3.0), ("कूड़ा", 3.0), ("सफाई", 2.5), ("गंदगी", 2.8),
        ("दुर्गंध", 2.5), ("बदबू", 2.5), ("मच्छर", 2.4), ("झाड़ू", 2.2),
        ("আবর্জনা", 3.0), ("ময়লা", 2.8), ("দুর্গন্ধ", 2.6), ("মশা", 2.4),
        ("कचरा", 3.0), ("घाण", 2.8), ("स्वच्छता", 2.5), ("दुर्गंधी", 2.6),
        ("குப்பை", 3.0), ("துர்நாற்றம்", 2.8), ("சுகாதாரம்", 2.4), ("கொசு", 2.4),
        ("చెత్త", 3.0), ("దుర్వాసన", 2.8), ("శుభ్రత", 2.4), ("దోమలు", 2.4),
    ],
}

HIGH_PRIORITY_TERMS: List[str] = [
    "urgent", "emergency", "danger", "dangerous", "spark", "sparking", "fire",
    "accident", "no water", "days", "dead", "sick", "hospital", "ambulance",
    "crime", "violence", "threat", "theft", "robbery", "harassment", "contaminated",
    "disease", "collapse", "flood", "child", "children", "elderly",
    "तुरंत", "आपात", "खतरा", "खतरनाक", "आग", "चिंगारी", "बीमार", "नहीं आ रहा",
    "तीन दिन", "चोरी", "मारपीट", "धमकी", "गंदा पानी", "दुर्घटना",
    "জরুরি", "বিপদ", "আগুন", "অসুস্থ", "চুরি", "দুর্ঘটনা",
    "तातडीचे", "धोका", "आग", "आजारी", "चोरी", "अपघात",
    "அவசரம்", "ஆபத்து", "தீ", "திருட்டு", "விபத்து", "நோய்",
    "అత్యవసరం", "ప్రమాదం", "మంట", "దొంగతనం", "జ్వరం",
]

LOW_PRIORITY_TERMS: List[str] = [
    "suggestion", "request", "minor", "small", "park", "paint", "bench",
    "trim", "tree branch", "noise", "parking", "later", "future",
    "सुझाव", "छोटी", "निवेदन", "पार्क", "बेंच",
]


@dataclass(frozen=True)
class ClassificationResult:
    category: str
    confidence: float
    priority: str
    department: str
    authority_title: str
    sla_label: str
    matched_terms: List[str]


def _detect_priority(text_lower: str, category: str) -> str:
    if category == "Public Safety & Police":
        return "High"
    if any(term in text_lower for term in HIGH_PRIORITY_TERMS):
        return "High"
    if any(term in text_lower for term in LOW_PRIORITY_TERMS):
        return "Low"
    if category in {"Electricity & Power", "Water Supply & Sanitation", "Healthcare & Hospitals"}:
        return "Medium"
    return "Medium"


def classify_grievance(text: str) -> ClassificationResult:
    """Classify grievance text into a civic category, priority, and routed department."""
    text_lower = (text or "").lower()
    best_category = DEFAULT_CATEGORY
    best_score = 0.0
    best_matches: List[str] = []
    total_score = 0.0

    for category, terms in CATEGORY_KEYWORDS.items():
        score = 0.0
        matches: List[str] = []
        for keyword, weight in terms:
            if keyword.lower() in text_lower:
                score += weight
                matches.append(keyword)
        total_score += score
        if score > best_score:
            best_score = score
            best_category = category
            best_matches = matches

    if best_score <= 0.0:
        confidence = 0.52
    else:
        ratio = best_score / total_score if total_score > 0 else 1.0
        confidence = min(0.97, max(0.62, 0.55 + ratio * 0.30 + min(best_score, 6.0) * 0.02))
        confidence = round(confidence, 2)

    meta = CATEGORY_DEFINITIONS[best_category]
    priority = _detect_priority(text_lower, best_category)

    return ClassificationResult(
        category=best_category,
        confidence=confidence,
        priority=priority,
        department=str(meta["department"]),
        authority_title=str(meta["authority_title"]),
        sla_label=str(meta["sla_label"]),
        matched_terms=best_matches[:5],
    )
