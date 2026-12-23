# NyayVaani 🎙️  
### A Voice-First AI Grievance Platform for Communities

NyayVaani is a multilingual, voice-enabled AI system designed to help citizens—especially
from underserved and low-literacy communities—raise, route, and track grievances without
needing to write, type, or navigate complex bureaucratic systems.

> **Speak your concern. NyayVaani ensures it reaches the right authority.**

---

## 🚨 Problem Statement

Citizens, particularly those from underserved and low-literacy communities, often struggle to access existing grievance redressal systems.

Common challenges include:

- Language and communication barriers.
- Difficulty typing or writing formal complaints.
- Lack of awareness about the appropriate government department.
- Complicated complaint registration procedures.
- Limited access to complaint tracking and status updates.

As a result, genuine civic issues may remain unreported or unresolved.

## 💡 Our Solution

NyayVaani simplifies grievance registration through a voice-first interface and an automated processing workflow.

A citizen can describe an issue in a supported language. The system processes the submitted transcript, identifies a likely grievance category, recommends the responsible department, and generates a structured complaint draft.

Each grievance receives a unique ticket ID that can be used to track its status.

**NyayVaani aims to make grievance reporting more accessible, understandable, and convenient.**

---

## ✨ Key Features

### 🎙️ Voice-First Grievance Submission

- Browser-based speech recognition.
- Audio recording using the browser MediaRecorder API.
- Live transcript display.
- Text-based submission fallback.
- Sample grievance phrases for demonstration.

### 🌐 Multilingual Interface

NyayVaani supports six languages:

| Language | Native Name | Code |
| -------- | ----------- | ---- |
| English  | English     | `en` |
| Hindi    | हिन्दी      | `hi` |
| Bengali  | বাংলা       | `bn` |
| Marathi  | मराठी       | `mr` |
| Tamil    | தமிழ்       | `ta` |
| Telugu   | తెలుగు      | `te` |

The language selector provides localized interface text, sample phrases, and speech locale configuration.

### 🧠 Multilingual Grievance Classification

- Weighted keyword-based classification.
- Nine predefined civic categories, including a general fallback category.
- Heuristic confidence score.
- Priority assignment: High, Medium, or Low.
- Department recommendation based on grievance category.

**Implementation note:** The current classifier is a locally executed, rule-based multilingual keyword system. It is not a trained machine-learning model.

### 📝 Automatic Complaint Generation

- Structured formal complaint drafts.
- Complaint reference and date.
- Citizen-provided location and name, when available.
- Identified category and priority.
- Recommended department and expected response timeline.
- Printable complaint format.

### 🎫 Complaint Tracking

- Unique grievance ticket IDs.
- Complaint status lookup.
- Status timeline and audit history.
- Voice-ready status messages.
- Recent ticket shortcuts in the interface.

### 🏛️ Administrative Dashboard

- Total grievance statistics.
- Category and priority breakdowns.
- Complaint search and filtering.
- Status management.
- Resolution notes.
- Audit history.
- Citizen feedback and satisfaction metrics.

### 🔒 Privacy-Aware Voice Processing

- Audio is handled in memory by the backend.
- Raw audio is not intentionally persisted in the database.
- The application returns an audio-discard confirmation.
- Text transcripts and complaint information are stored for grievance tracking.

### 📶 Offline Demo Mode

If the backend is unavailable, the frontend provides a local demonstration mode using browser localStorage.

Offline demo records are local to the browser and are not synchronized with the backend.

---

## 🏗️ System Architecture

NyayVaani follows a modular full-stack architecture with five major responsibilities:

1. **Presentation Layer:** React-based citizen and administrative interfaces.
2. **API Layer:** FastAPI endpoints and Pydantic request validation.
3. **Application Services:** Grievance processing, classification, complaint generation, routing, and tracking.
4. **Speech Processing:** Browser speech recognition and optional server-side Whisper transcription.
5. **Persistence Layer:** SQLite by default, with optional MongoDB support through a repository abstraction.

### Architecture Diagram

```mermaid

flowchart TB
    subgraph CLIENT["1. Presentation Layer"]
        UI["React Web Application"]
        CITIZEN["Citizen Interface"]
        ADMIN["Admin Dashboard"]
        UI --> CITIZEN
        UI --> ADMIN
    end

    subgraph API["2. API Layer — FastAPI"]
        REST["REST API"]
        AUTH["Authentication & Authorization"]
        VALID["Request Validation"]
        REST --> AUTH
        REST --> VALID
    end

    subgraph SERVICES["3. Application Services Layer"]
        GRIEVANCE["Grievance Management"]
        SPEECH["Speech Processing Service"]
        CLASSIFY["Grievance Classification"]
        GENERATE["Complaint Generation"]
        ROUTING["Authority Routing"]
        TRACK["Complaint Tracking"]
    end

    subgraph AI["4. AI Processing Layer"]
        STT["Speech-to-Text Engine"]
        NLP["Multilingual NLP"]
        MODEL["Classification Model"]
        LLM["AI Complaint Generation"]
    end

    subgraph DATA["5. Data Layer"]
        DB[("MongoDB")]
        USERS["User Records"]
        COMPLAINTS["Grievance Records"]
        AUDIT["Audit Logs"]
        DB --- USERS
        DB --- COMPLAINTS
        DB --- AUDIT
    end

    USER --> HOME
    USER --> STATUS
    USER --> ADMIN

    GRIEVANCE --> SPEECH
    GRIEVANCE --> CLASSIFY
    GRIEVANCE --> GENERATE
    GRIEVANCE --> ROUTING
    GRIEVANCE --> TRACK

    SPEECH --> STT
    CLASSIFY --> NLP
    NLP --> MODEL
    GENERATE --> LLM

    GRIEVANCE <--> DB
    TRACK <--> DB
    ROUTING --> DB

    classDef frontend fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef backend fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef ai fill:#f3e8ff,stroke:#9333ea,color:#581c87
    classDef database fill:#fef3c7,stroke:#d97706,color:#78350f

    class UI,CITIZEN,ADMIN frontend
    class REST,AUTH,VALID,GRIEVANCE,SPEECH,CLASSIFY,GENERATE,ROUTING,TRACK backend
    class STT,NLP,MODEL,LLM ai
    class DB,USERS,COMPLAINTS,AUDIT database
```

---

## 🔐 Privacy and Security

NyayVaani is designed with privacy-aware voice processing.

Current implementation:

- Uploaded audio is processed in memory.
- Raw audio is not intentionally stored in the application database.
- The backend applies a configured maximum audio size.
- The application stores grievance transcripts and related complaint information for tracking.
- Browser speech recognition and optional external transcription providers may involve processing outside the local device.

### Important Deployment Considerations

Before using real citizen data:

- Implement reliable administrator authentication.
- Apply role-based authorization.
- Restrict access to sensitive complaint information.
- Use HTTPS in production.
- Add rate limiting and request-size controls at the deployment layer.
- Review external speech-processing data policies.
- Establish data retention and deletion policies.
- Protect database backups and environment variables.
- Avoid exposing sensitive information through public ticket lookups.

NyayVaani is a project prototype and should not be considered a certified government grievance platform.

---

## 🛠️ Technology Stack
- **Frontend:** React / HTML / CSS
- **Backend:** FastAPI / Flask
- **AI/NLP:** Python, Speech & NLP APIs
- **Database:** Firebase / MongoDB (optional)

---

## 📊 Impact
- Empowers citizens with limited literacy or digital skills
- Reduces time and effort required to file grievances
- Improves access to justice and civic participation
- Strengthens communication between citizens and authorities

---

🏆 Hackathon Track
  -Student Track – AI for Communities, Access & Public Impact

Team
Built with ❤️ to ensure every citizen’s voice reaches justice.
