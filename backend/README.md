# NyayVaani Backend (FastAPI)

Voice-first, multilingual AI grievance platform backend.

> **Note on existing files:** The original placeholder file at `backend/venv/app/main.py` was left untouched; the complete application now lives cleanly under `backend/app/`.

## Features
- **Ephemeral Voice Processing (Privacy NFR):** Audio uploaded via `POST /api/grievances/voice` is processed strictly in memory and immediately discarded (`audio_discarded: true`). Zero audio files are stored on disk or in the database.
- **Multilingual Support (FR2):** English, Hindi (`हिन्दी`), Bengali (`বাংলা`), Marathi (`मराठी`), Tamil (`தமிழ்`), and Telugu (`తెలుగు`).
- **Fast Local Classifier (FR3):** Weighted multilingual keyword rules route grievances to 8 civic categories (+ General fallback), with a heuristic confidence score and priority (`High`/`Medium`/`Low`). It runs locally in < 5ms without API keys; it is not a trained machine-learning model.
- **Formal Complaint Generator (FR4):** Produces structured complaint letters addressed to the appropriate authority, complete with SLA timelines.
- **Voice-Ready Status Scripts (FR5):** Returns localized spoken status messages for every ticket state.
- **Zero-Setup Persistence:** Uses SQLite (`nyayvaani.db`) automatically out of the box, and switches to MongoDB seamlessly when `MONGODB_URI` is set in `.env`.
- **Success Metrics:** `/api/stats` exposes total submissions, category/priority/language breakdown, average processing time, resolution rate, and citizen satisfaction ratings.

## Setup & Run
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
copy .env.example .env      # optional
uvicorn app.main:app --reload --port 8000
```

API docs will be available at `http://localhost:8000/docs`.

## Run Unit Tests
```bash
cd backend
python -m unittest tests/test_api.py
```

## Evaluate the Classifier
```bash
cd backend
python -m evaluation.evaluate_classifier
python -m evaluation.evaluate_classifier --json
```

The report includes accuracy, macro/per-category precision, recall and F1,
per-language accuracy, and expected calibration error for the classifier's
confidence scores. `evaluation/classifier_cases.json` contains 36 curated
development examples, balanced across the nine categories and six supported
languages. This small, hand-authored corpus is a regression benchmark, not an
independently reviewed or representative validation set; its scores must not be
presented as real-world accuracy. Confidence is a heuristic score, and the
calibration metric is diagnostic rather than proof that it is a probability.
Language labels are used only to break down metrics; the classifier itself
receives text and does not receive a language code.
