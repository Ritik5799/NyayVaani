# 🎙️ NyayVaani
### A Voice-First, Multilingual Citizen Grievance Redressal Platform
<p align="center">
  <strong>Speak your concern. Make your voice heard.</strong>
</p>
<p align="center">
  A multilingual, voice-enabled grievance platform designed to make civic complaint registration simpler, more accessible, and inclusive for everyone.
</p>
<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/MongoDB-Optional-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Multilingual-6%20Languages-orange" alt="Multilingual" />
</p>

---

## 🌐 Live Demo

🚀 **Experience NyayVaani Live!**

Try the voice-first, multilingual citizen grievance
redressal platform directly in your browser.

🔗 **Live Application:** [Launch NyayVaani](https://nyay-vaani-sigma.vercel.app/)

> Note: This is a prototype developed for demonstration
> purposes and is not an official government grievance portal.

---

## 📌 Overview

NyayVaani is a voice-first, multilingual citizen grievance redressal platform that helps people report civic and institutional problems using their preferred language.

Many citizens face difficulties reporting grievances because of language barriers, limited literacy, complicated complaint procedures, and a lack of awareness about the appropriate authorities.

NyayVaani addresses these challenges through an accessible web application that allows citizens to:

- Submit grievances through voice or text.
- Interact using six supported Indian languages.
- Automatically classify grievances into civic categories.
- Generate structured formal complaint drafts.
- Identify the appropriate department.
- Receive a unique complaint tracking ID.
- Track complaint progress through text and voice-based updates.

The platform also provides an administrative dashboard for reviewing grievances, updating complaint statuses, and monitoring platform statistics.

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

    USER["Citizen / Administrator"]

    subgraph FRONTEND["Presentation Layer — React 19 + Vite"]
        HOME["Grievance Submission"]
        LANG["Language Selector"]
        VOICE["Voice Recorder"]
        STATUS["Complaint Tracking"]
        ADMIN["Admin Dashboard"]
        APICLIENT["Frontend API Service"]
        WEBSTT["Browser Speech Recognition"]
        TTS["Browser Speech Synthesis"]

        HOME --> LANG
        HOME --> VOICE
        VOICE --> WEBSTT
        HOME --> APICLIENT
        STATUS --> APICLIENT
        STATUS --> TTS
        ADMIN --> APICLIENT
    end

    subgraph BACKEND["Backend Layer — FastAPI"]
        ROUTES["REST API Routes"]
        VALIDATION["Pydantic Validation"]
        SERVICE["Grievance Service"]
        CLASSIFIER["Multilingual Keyword Classifier"]
        GENERATOR["Template-Based Complaint Generator"]
        SPEECH["Speech Processing Service"]
        ROUTING["Department Recommendation"]
        METRICS["Statistics and Feedback"]

        ROUTES --> VALIDATION
        VALIDATION --> SERVICE
        SERVICE --> SPEECH
        SERVICE --> CLASSIFIER
        SERVICE --> GENERATOR
        CLASSIFIER --> ROUTING
        ROUTES --> METRICS
    end

    subgraph SPEECH_LAYER["Speech Processing"]
        AUDIO["Audio Upload"]
        WHISPER["Optional OpenAI Whisper API"]
        TRANSCRIPT["Processed Transcript"]

        AUDIO --> WHISPER
        WHISPER --> TRANSCRIPT
    end

    subgraph STORAGE["Persistence Layer"]
        REPOSITORY["Grievance Repository"]
        SQLITE[("SQLite — Default")]
        MONGO[("MongoDB — Optional")]

        REPOSITORY --> SQLITE
        REPOSITORY --> MONGO
    end

    USER --> HOME
    USER --> STATUS
    USER --> ADMIN

    APICLIENT --> ROUTES
    WEBSTT --> SERVICE
    SPEECH --> AUDIO
    WHISPER --> TRANSCRIPT
    TRANSCRIPT --> SERVICE

    SERVICE --> REPOSITORY
    METRICS --> REPOSITORY

    classDef frontend fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef backend fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef speech fill:#f3e8ff,stroke:#9333ea,color:#581c87
    classDef storage fill:#fef3c7,stroke:#d97706,color:#78350f

    class HOME,LANG,VOICE,STATUS,ADMIN,APICLIENT,WEBSTT,TTS frontend
    class ROUTES,VALIDATION,SERVICE,CLASSIFIER,GENERATOR,SPEECH,ROUTING,METRICS backend
    class AUDIO,WHISPER,TRANSCRIPT speech
    class REPOSITORY,SQLITE,MONGO storage
```

### Grievance Processing Workflow

```mermaid
flowchart TD
    A["Citizen opens NyayVaani"] --> B["Select preferred language"]
    B --> C["Speak or type grievance"]
    C --> D{"Voice input?"}
    D -->|Yes| E["Speech recognition / transcription"]
    D -->|No| F["Use text transcript"]
    E --> G["Validate grievance text"]
    F --> G
    G --> H["Classify grievance"]
    H --> I["Determine priority and department"]
    I --> J["Generate formal complaint draft"]
    J --> K["Create unique ticket ID"]
    K --> L["Store grievance"]
    L --> M["Return confirmation and ticket details"]
    M --> N["Citizen tracks complaint"]
    N --> O["Authorized administrator updates status"]
    O --> P["Citizen receives status information"]
```

### Important Architectural Notes

- Grievance classification uses weighted multilingual keyword rules.
- Complaint generation uses predefined Python templates.
- Department routing is based on configured category-to-department mappings.
- Browser speech recognition can provide the transcript directly.
- Optional Whisper integration can process uploaded audio when configured.
- SQLite is the default persistence backend.
- MongoDB is selected when a MongoDB connection is configured.

The architecture is modular so that classification, speech processing, and storage implementations can be improved independently.

---

## 🛠️ Technology Stack

| Layer                   | Technologies                                 |
| ----------------------- | -------------------------------------------- |
| Frontend                | React 19, JavaScript, CSS                    |
| Frontend Tooling        | Vite 8                                       |
| Backend                 | Python, FastAPI                              |
| API Validation          | Pydantic                                     |
| Database                | SQLite                                       |
| Optional Database       | MongoDB, PyMongo                             |
| Speech Recognition      | Web Speech API                               |
| Audio Capture           | MediaRecorder API                            |
| Optional Speech-to-Text | OpenAI Whisper API                           |
| Voice Output            | Browser Speech Synthesis                     |
| NLP                     | Weighted multilingual keyword classification |
| Complaint Generation    | Python templates                             |
| Version Control         | Git and GitHub                               |

---

## 📂 Project Structure

```text
NyayVaani/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   └── grievances.py
│   │   │
│   │   ├── services/
│   │   │   ├── grievance_service.py
│   │   │   ├── nlp_classifier.py
│   │   │   ├── speech_service.py
│   │   │   └── complaint_generator.py
│   │   │
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   └── main.py
│   │
│   ├── evaluation/
│   │   ├── classifier_cases.json
│   │   └── evaluate_classifier.py
│   │
│   ├── tests/
│   │   └── test_api.py
│   │
│   ├── .env.example
│   ├── requirements.txt
│   └── README.md
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── BottomNav.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── LanguagePicker.jsx
│   │   │   ├── TicketCard.jsx
│   │   │   └── VoiceRecorder.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Status.jsx
│   │   │   └── AdminDashboard.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── speech.js
│   │   │
│   │   ├── data/
│   │   │   └── languages.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── design.md
├── requirements.md
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.10 or later.
- Node.js and npm.
- Git.
- A modern browser such as Chrome or Edge for browser speech recognition.

### 1. Clone the Repository

```bash
git clone https://github.com/Ritik5799/NyayVaani.git
cd NyayVaani
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

**Windows PowerShell**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**Linux / macOS**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your environment file:

**Windows**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS**

```bash
cp .env.example .env
```

SQLite works by default. MongoDB and external speech transcription are optional.

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend URL:

```text
http://localhost:8000
```

Interactive API documentation:

```text
http://localhost:8000/docs
```

Health endpoint:

```text
http://localhost:8000/health
```

### 3. Configure the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

The Vite development server proxies `/api` and `/health` requests to the FastAPI backend at `http://127.0.0.1:8000`.

### 4. Run the Complete Application

Start both servers:

| Application | Command                                     | Port |
| ----------- | ------------------------------------------- | ---- |
| Backend     | `uvicorn app.main:app --reload --port 8000` | 8000 |
| Frontend    | `npm run dev`                               | 5173 |

Open the frontend in your browser and start submitting grievances.

---

## 🔌 API Documentation

The backend exposes REST APIs under the `/api` prefix.

| Method | Endpoint                               | Description                                   |
| ------ | -------------------------------------- | --------------------------------------------- |
| GET    | `/`                                    | API welcome endpoint                          |
| GET    | `/health`                              | Backend health and storage information        |
| GET    | `/api/languages`                       | Retrieve supported languages                  |
| GET    | `/api/categories`                      | Retrieve grievance categories and departments |
| POST   | `/api/grievances/voice`                | Submit voice audio and/or transcript          |
| POST   | `/api/grievances/text`                 | Submit a text grievance                       |
| GET    | `/api/grievances`                      | List grievances with filters                  |
| GET    | `/api/grievances/{ticket_id}`          | Retrieve grievance status                     |
| PATCH  | `/api/grievances/{ticket_id}/status`   | Update grievance status                       |
| POST   | `/api/grievances/{ticket_id}/feedback` | Submit citizen feedback                       |
| GET    | `/api/stats`                           | Retrieve platform statistics                  |

### Example: Submit a Text Grievance

**Request**

```http
POST /api/grievances/text
Content-Type: application/json
```

```json
{
  "transcript": "There is no drinking water supply in our area for three days.",
  "language": "en",
  "location": "Ward 12, Main Market",
  "citizen_name": "Example Citizen",
  "input_mode": "text"
}
```

**Response fields include:**

```json
{
  "ticket_id": "NV-2026-XXXX",
  "status": "Submitted",
  "language": "en",
  "category": "Water Supply & Sanitation",
  "priority": "High",
  "department": "Municipal Water Board (Jal Board)",
  "sla_label": "48 hours",
  "audio_discarded": true
}
```

The ticket ID and timestamps are generated by the application; the response above illustrates the structure.

### Example: Track a Grievance

```http
GET /api/grievances/{ticket_id}
```

Returns complaint status, category, priority, department, timeline, and a voice-ready status message.

### Example: Submit Feedback

```http
POST /api/grievances/{ticket_id}/feedback
Content-Type: application/json
```

```json
{
  "rating": 5,
  "comment": "The complaint registration process was easy."
}
```

### Example: Update Grievance Status

```http
PATCH /api/grievances/{ticket_id}/status
Content-Type: application/json
```

```json
{
  "status": "In Progress",
  "note": "The issue has been assigned for inspection.",
  "actor": "Authority Admin"
}
```

**Administrative API note:** The backend supports an optional `ADMIN_TOKEN` check through the `X-Admin-Token` header. In the current implementation, an empty token disables this check. The frontend's administrative requests must also be updated to send the token before enabling this protection. Do not expose the administrative dashboard to an untrusted network as a production service until proper authentication and authorization are implemented.

For complete request and response schemas, use the interactive Swagger documentation at `/docs`.

---

## 🧠 Grievance Classification

NyayVaani uses a weighted keyword-based classification engine.

The classifier evaluates grievance text against multilingual keyword sets and calculates a category score.

The highest-scoring category is selected, followed by priority assignment and department recommendation.

### Supported Categories

1. Water Supply & Sanitation
2. Electricity & Power
3. Roads & Infrastructure
4. Healthcare & Hospitals
5. Education & Schools
6. Public Safety & Police
7. Ration & Welfare Schemes
8. Waste Management & Cleanliness
9. General Civic Issue

### Classification Output

Each classification returns:

- Category.
- Heuristic confidence score.
- Priority level.
- Recommended department.
- Authority title.
- Expected response timeline.
- Matched keywords.

**Important:** The confidence score is a heuristic generated by the rule-based classifier. It should not be interpreted as a statistically calibrated probability.

---

## 📊 Classifier Evaluation

NyayVaani includes a small development evaluation framework.

The evaluation corpus contains 36 hand-authored examples distributed across nine categories and six supported languages.

### Run the Evaluation

From the backend directory:

```bash
python -m evaluation.evaluate_classifier
```

Generate JSON output:

```bash
python -m evaluation.evaluate_classifier --json
```

### Evaluation Metrics

The evaluation report includes:

- Overall accuracy.
- Macro precision.
- Macro recall.
- Macro F1 score.
- Per-category precision, recall, and F1.
- Per-language accuracy.
- Confusion matrix.
- Expected calibration error.

### Evaluation Limitations

The evaluation examples are a small, curated development benchmark.

They are useful for regression testing and checking expected classifier behavior, but they are not an independently reviewed or representative real-world dataset.

The reported metrics must not be presented as validated real-world classification accuracy.

The classifier receives grievance text without a separate language-code input; language labels are used for evaluation breakdowns.

---

## 🧪 Testing

Run the backend unit tests:

```bash
cd backend
python -m unittest tests/test_api.py
```

The test suite covers selected behavior involving:

- Multilingual grievance classification.
- General-category fallback.
- Speech input validation.
- Complaint generation.
- Voice confirmation and status messages.

Run the frontend lint command:

```bash
cd frontend
npm run lint
```

Create a production frontend build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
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

## 🚀 Future Improvements

Potential areas for further development include:

- Advanced multilingual NLP using evaluated language models.
- Context-aware classification and negation handling.
- Citizen authentication and secure administrator roles.
- Stronger ticket ID generation and concurrent request handling.
- Better complaint privacy and access controls.
- Automated frontend and backend integration testing.
- Background processing for larger audio workloads.
- Real government department integrations.
- SMS, WhatsApp, and IVR notifications.
- Accessibility improvements for users with disabilities.
- Real-world evaluation with reviewed and consented multilingual datasets.
- Monitoring, logging, and production deployment automation.

---

## 🤝 Contributing

Contributions, suggestions, bug reports, and improvements are welcome.

To contribute:

1. Fork this repository.
2. Clone your fork.
3. Create a feature branch.
4. Make your changes.
5. Run relevant tests.
6. Commit your changes.
7. Open a Pull Request with a clear description.

### Development Guidelines

- Keep frontend components modular.
- Separate API routes from backend business logic.
- Add tests for new functionality.
- Avoid committing secrets, virtual environments, databases, or build artifacts.
- Document API and configuration changes.
- Explain the purpose and impact of each pull request.

For significant changes, open an issue first to discuss the proposed approach.

---

## 👨‍💻 Author

**Ritik Kumar**

Computer Science Undergraduate | Full-Stack Developer

- GitHub: [@Ritik5799](https://github.com/Ritik5799)
- LinkedIn: [Ritik Kumar](https://linkedin.com/in/ritik-kumar-053246223)
- Portfolio: [ritik5799.github.io/Portfolio](https://ritik5799.github.io/Portfolio/)

---

## 📄 License

This project is licensed under the terms specified in the [LICENSE](./LICENSE) file.

Please refer to the LICENSE file for detailed information about permissions, conditions, and limitations.

---

<p align="center">
   <strong>NyayVaani — Every voice deserves to be heard.
   </strong> 
</p>

<p align="center">
   Built to make civic grievance reporting more accessible, inclusive, and understandable. </p>
