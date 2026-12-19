# 🏥 Ayushman Hospital Visit Readiness

A bilingual (**English / Hindi**) web application designed to help patients prepare for hospital visits—from identifying the right department and finding hospitals on a map to generating visit checklists, reading prescriptions via OCR, and getting quick AI-powered answers.

Workable Website Prototype - https://protocolthecodex-production.up.railway.app/

---

## ✨ Features

* **Bilingual Support (EN / HI):** Full interface and keyword matching available in both English and Hindi.
* **Smart Department Matching:** Matches patient needs to the appropriate hospital department using keyword matching, complete with emergency warning prompts.
* **Hospital Finder & Map:** Interactive map powered by **Leaflet & OpenStreetMap (OSM)** displaying hospitals and their dataset status.
* **Dynamic Visit Checklists:** Rule-based preparation checklists tailored to the type of hospital visit.
* **Visit Guide with Read-Aloud:** Step-by-step visit guidance featuring audio read-aloud support for better accessibility.
* **Printable Reports:** Exportable, print-ready summaries for bringing along to the hospital.
* **Prescription OCR:** Extract text from documents and prescriptions using **Tesseract.js**.
* **AI Q&A & FAQ:** Interactive question-answering powered by **Groq**.
* **Medicines & Jan Aushadhi Finder:** Lookup tools for medicines and nearby Jan Aushadhi Kendra options.
* **Reminders:** Built-in reminders to help users stay on track before and after their visit.

---

## 🔄 User Flow

```text
Need
 └──▶ Department (keyword match, EN/HI, emergency warning)
       └──▶ Hospitals (dataset status, interactive map)
             └──▶ Checklist (rules by visit type)
                   └──▶ Visit Guide (with read-aloud)
                         └──▶ Printable Report

Plus: Medicines • Jan Aushadhi Finder • FAQ / Q&A • Reminders
```

---

## 🛠️ Tech Stack

* **Backend:** Node.js, Express
* **Authentication & Database:**
  * *With Firebase keys:* Firebase Auth (Email, Google, Guest) & Cloud Firestore
  * *Without Firebase keys (Demo mode):* Local demo accounts (`bcrypt` + `JWT`) & `localStorage`
* **Mapping:** Leaflet + OpenStreetMap (OSM)
* **OCR:** Tesseract.js
* **AI Q&A:** Groq API

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd <your-repo-folder>
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy the example environment file and configure your keys:
```bash
cp .env.example .env
```

Inside `.env`:
* `JWT_SECRET` *(Required)* — Secret key for local demo authentication.
* Firebase web keys *(Optional)* — Enables Firebase Auth and Firestore.
* `GROQ_API_KEY` *(Optional)* — Enables Groq-powered Q&A.

> **Demo Mode:** If you run the app without Firebase keys, it automatically falls back to local demo accounts (secured with `bcrypt` + `JWT`) and stores data in `localStorage`.

### 4. Start the server
```bash
npm start
```
Open your browser and navigate to **`http://localhost:3000`**.

---

## 🔥 Firebase Setup (Optional)

If you are connecting your own Firebase project, deploy the Firestore security rules and indexes:

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

You can also optionally seed the `catalog_*` collections by loading the JSON files in `data/*.json` using the **Firebase Admin SDK**.

---

## ⚠️ Safety & Disclaimer

* **Sample Data Only:** This application uses sample/demo data for informational and demonstration purposes.
* **No Medical Advice:** Does **not** provide medical diagnosis, prescribing, medication substitution, or dosage advice.
* **No Coverage Guarantee:** Does not guarantee insurance or Ayushman Bharat scheme coverage at any listed facility.
* **Not for Emergencies:** Do not rely on this application in a medical emergency—contact local emergency services immediately.
