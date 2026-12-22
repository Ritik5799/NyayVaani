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

    CLIENT --> REST
    VALID --> GRIEVANCE
    AUTH --> GRIEVANCE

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

