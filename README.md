# Ayushman Hospital Visit Readiness
Express + Firebase (Auth, Firestore) + Leaflet/OSM + Tesseract.js OCR + Groq Q&A. Bilingual EN/HI.

## Run
    npm install
    cp .env.example .env     # set JWT_SECRET; optionally Firebase web keys and GROQ_API_KEY
    npm start                # http://localhost:3000

Without Firebase keys the app uses local demo accounts (bcrypt + JWT) and localStorage. With keys it uses Firebase Auth (email, Google, guest) and Firestore.

## Firebase
    firebase deploy --only firestore:rules,firestore:indexes
Optional: load `data/*.json` into `catalog_*` collections with the Admin SDK.

## Flow
Need -> Department (keyword match, EN/HI, emergency warning) -> Hospitals (dataset status, map) -> Checklist (rules by visit type) -> Visit guide (read-aloud) -> Printable report, plus Medicines, Jan Aushadhi finder, FAQ/Q&A, reminders.

Safety: sample data only; no diagnosis, prescribing, substitution or dosage advice; no coverage guarantee; not for emergencies.
