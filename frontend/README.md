# NyayVaani Frontend (React + Vite)

Accessible, mobile-first, voice-first UI for citizens, NGOs, and local authorities.

## Features
- **Multilingual Native-Script Picker (FR2):** Large accessible buttons for English, Hindi (`हिन्दी`), Bengali (`বাংলা`), Marathi (`मराठी`), Tamil (`தமிழ்`), and Telugu (`తెలుగు`) with spoken audio guidance.
- **Voice-First Recorder (FR1):** Big pulsing mic button, live recording timer, real-time Web Speech API transcription, in-memory `MediaRecorder` audio capture, text fallback, and quick demo phrases.
- **Privacy by Design:** Explicit badge confirming audio is discarded immediately after processing; client also clears its in-memory `Blob` right after submission.
- **Structured Ticket Confirmation (FR4 & FR5):** Displays ticket ID, category, assigned department, priority, SLA, confidence, formal printable complaint letter, native-language voice readout (`speechSynthesis`), and 1–5 star citizen satisfaction feedback.
- **Check Status Page (FR5):** Ticket ID lookup with recent ticket chips, voice status reader, and full status timeline.
- **Authority & NGO Dashboard:** Live KPI metrics, category breakdown bars, search & multi-filter table, ticket management modal with status update workflow, audit log, and citizen voice update preview.
- **Offline Preview Fallback:** If the FastAPI backend is temporarily unreachable, the UI continues working in local demo mode backed by `localStorage`.

## Setup & Run
```bash
cd frontend
npm install
npm run dev
```

By default Vite proxies `/api` and `/health` requests to `http://127.0.0.1:8000`.

## Notes on Pre-existing Empty Stubs
The repo originally contained an empty `src/LanguagePicker.jsx` file and an empty `src/componenets/` typo directory; all active components live cleanly under `src/components/`.
