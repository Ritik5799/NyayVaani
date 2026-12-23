# NyayVaani 🎙️  
### A Voice-First AI Grievance Platform for Communities

NyayVaani is a multilingual, voice-enabled AI system designed to help citizens—especially
from underserved and low-literacy communities—raise, route, and track grievances without
needing to write, type, or navigate complex bureaucratic systems.

> **Speak your concern. NyayVaani ensures it reaches the right authority.**

---
## 🚀 Live Demo
🔗 **[Try NyayVaani Live](https://nyay-vaani-sigma.vercel.app/)**

---

## 🚨 Problem Statement
A large number of citizens struggle to report civic and institutional issues due to:
- Low literacy levels
- Language barriers
- Lack of awareness about correct grievance channels
- Complicated and intimidating complaint procedures

As a result, many genuine grievances remain unheard or unresolved.

---

## 💡 Our Solution
NyayVaani provides a **voice-first interface** where users can simply speak their grievance
in their native language. Using AI, the system:
- Converts speech to text
- Understands and classifies the grievance
- Generates a formal, structured complaint
- Routes it to the appropriate authority
- Provides voice-based status updates

---

## 🎯 Key Features
- 🎙️ **Voice-Based Grievance Submission**
- 🌐 **Multilingual & Local Language Support**
- 🧠 **Multilingual Grievance Classification**
- 📝 **Automatic Formal Complaint Generation**
- 🔔 **Voice/Text-Based Status Updates**
- 📱 **Accessible on Low-End Devices**

---

## 🏗️ System Architecture
```mermaid

flowchart TB
    USER["Citizen / Administrator"]

    subgraph FRONTEND["Presentation Layer — React 19 + Vite"]
        HOME["Home / Grievance Submission"]
        VOICE["VoiceRecorder"]
        LANG["LanguagePicker"]
        STATUS["Complaint Status"]
        ADMIN["Admin Dashboard"]
        API_CLIENT["API Service"]
        BROWSER_STT["Browser Speech Recognition"]
        BROWSER_TTS["Browser Speech Synthesis"]

        HOME --> VOICE
        HOME --> LANG
        STATUS --> BROWSER_TTS
        VOICE --> BROWSER_STT
        HOME --> API_CLIENT
        STATUS --> API_CLIENT
        ADMIN --> API_CLIENT
    end

    subgraph BACKEND["Backend Layer — FastAPI"]
        ROUTES["Grievance API Routes"]
        MODELS["Pydantic Schemas"]
        GRIEVANCE["Grievance Service"]
        SPEECH["Speech Service"]
        CLASSIFIER["Multilingual Rule-Based Classifier"]
        GENERATOR["Template-Based Complaint Generator"]
        STATS["Statistics & Feedback"]

        ROUTES --> MODELS
        MODELS --> GRIEVANCE
        GRIEVANCE --> SPEECH
        GRIEVANCE --> CLASSIFIER
        GRIEVANCE --> GENERATOR
        ROUTES --> STATS
    end

    subgraph SPEECH_LAYER["Speech Processing"]
        AUDIO["Audio Upload"]
        WHISPER["Optional OpenAI Whisper API"]
        TRANSCRIPT["Transcribed Text"]
        AUDIO --> WHISPER
        WHISPER --> TRANSCRIPT
    end

    subgraph DATA["Persistence Layer"]
        REPOSITORY["GrievanceRepository"]
        SQLITE[("SQLite — Default")]
        MONGO[("MongoDB — Optional")]
        REPOSITORY --> SQLITE
        REPOSITORY --> MONGO
    end

    USER --> HOME
    USER --> STATUS
    USER --> ADMIN

    API_CLIENT --> ROUTES
    BROWSER_STT --> GRIEVANCE
    SPEECH --> AUDIO
    TRANSCRIPT --> GRIEVANCE

    GRIEVANCE --> REPOSITORY
    STATS --> REPOSITORY

    classDef frontend fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef backend fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef speech fill:#f3e8ff,stroke:#9333ea,color:#581c87
    classDef database fill:#fef3c7,stroke:#d97706,color:#78350f

    class HOME,VOICE,LANG,STATUS,ADMIN,API_CLIENT,BROWSER_STT,BROWSER_TTS frontend
    class ROUTES,MODELS,GRIEVANCE,SPEECH,CLASSIFIER,GENERATOR,STATS backend
    class AUDIO,WHISPER,TRANSCRIPT speech
    class REPOSITORY,SQLITE,MONGO database
```

---

## 🤖 AI Components Used
- Speech-to-Text for voice input processing
- Weighted multilingual keyword rules for category and department routing; this is a rule-based classifier, not a trained model
- Template-based formal complaint generation from the transcript and routing details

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

## 📄 License
This project is licensed under the **MIT License** — feel free to use, modify, and build upon it for educational and non-commercial purposes.

