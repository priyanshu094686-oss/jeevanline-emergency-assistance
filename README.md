# JeevanLine – AI-Powered Voice Emergency Assistance

> **Scaler × Wispr Flow Hackathon ("India Runs on Voice")**  
> A voice-first emergency assistance web application built for people across India who need urgent help without struggling to type in English.

---

## 1. Project Introduction
**JeevanLine** makes asking for emergency help as simple as speaking to another person. During a road accident, medical crisis, fire, or personal safety threat, people are often injured, panicked, or uncomfortable typing in English. JeevanLine lets users speak in **English, Hindi, Hinglish, or Punjabi**, classifies the emergency locally, gathers GPS or manual location with explicit permission, prepares a structured report for confirmation, and demonstrates notifying trusted contacts and a simulated responder dashboard.

## 2. Problem Statement
- Typing an emergency message while injured, driving, or panicked is slow and error-prone.
- Many citizens in India—especially elderly users, drivers, bikers, and rural communities—are more comfortable speaking regional or mixed languages (Hindi/Hinglish/Punjabi) than typing in English.
- Existing forms often bury critical actions or fail when internet connectivity is weak.

## 3. Proposed Solution
JeevanLine provides a **voice-first, mobile-first emergency workflow**:
1. Large **SOS Emergency** and **Speak for Help** buttons on the Home Dashboard.
2. Live speech-to-text (Web Speech API) + spoken voice replies (Text-to-Speech) + always-available manual text fallback.
3. Local keyword-based classification (Road Accident, Medical Emergency, Fire, Personal Safety, Other Emergency).
4. Explicit GPS permission request with manual landmark fallback and OpenStreetMap preview (no API key needed).
5. Report review, editing, accidental-report cancellation, and explicit user confirmation before triggering a **Demo Alert**.
6. A **Simulated Responder Dashboard** to demonstrate incident triage (`Pending` → `Acknowledged` → `Responding` → `Resolved`).

## 4. Main Features
- **8 Complete Screens**: Home Dashboard, Voice Assistant, Emergency Classification, Location Detection, Emergency Report, Emergency Contacts, Alert Status, and Simulated Responder Dashboard.
- **Zero Secret Keys Required**: Starts immediately without OpenAI, Google, or paid SMS/WhatsApp API keys.
- **Offline-Ready**: Saves contacts, drafts, and incidents in `localStorage` and clearly marks offline reports as `"Saved on this device – not sent"`.
- **Direct 112 Access**: Keeps India's national emergency helpline (`112`) one tap away at all times.

## 5. Technology Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express.js, JSON file persistence (`backend/data/db.json`)
- **Voice**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition` + `speechSynthesis`) with manual text fallback
- **Location**: Browser Geolocation API + OpenStreetMap embed (no key required)
- **Containerization**: Docker & Docker Compose

## 6. Project Structure
```text
jeevanline-emergency-assistance/
├── backend/
│   ├── data/                # Local JSON storage (created at runtime)
│   ├── package.json
│   └── server.js            # Express API + static frontend server on port 3000
├── frontend/
│   ├── src/
│   │   ├── components/      # 8 UI screens + Navbar
│   │   ├── data/            # English, Hindi, Punjabi translations & sample phrases
│   │   ├── utils/           # Local classifier, storage, and API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── public/
├── submission/
│   ├── pitch-deck.pdf
│   ├── youtube-demo-script.md
│   └── SUBMISSION-CHECKLIST.md
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 7. Requirements for Installation
- **With Docker**: Docker Desktop / Docker Engine + Docker Compose
- **Without Docker**: Node.js 18+ (or Bun 1.1+) and npm
- **Browser**: Google Chrome or Microsoft Edge (recommended for Web Speech API voice recognition)

## 8. How to Run Without Docker
1. **Clone the repository**:
   ```bash
   git clone https://github.com/<your-username>/jeevanline-emergency-assistance.git
   cd jeevanline-emergency-assistance
   ```
2. **Build the frontend**:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
3. **Start the backend (serves both API and built UI on port 3000)**:
   ```bash
   cd ../backend
   npm install
   npm start
   ```
4. Open **http://localhost:3000** in your browser.

*(Optional for frontend hot-reload during development: run `npm run dev` inside `frontend/` on port `5173` while `backend/` runs on port `3000`.)*

## 9. How to Run Using Docker
Run a single command from the project root:
```bash
docker compose up --build
```
Then open **http://localhost:3000**.  
No `.env` file or secret API keys are required.

## 10. Application URL and Port
- **Live Vercel Demo**: https://jeevanline-emergency-assistance-git-165609-priyanshu094686-4720.vercel.app/
- **Local URL**: `http://localhost:3000`
- **Port**: `3000` (bound to `0.0.0.0` inside Docker)
- **Health Check**: `http://localhost:3000/api/health`

## 11. How to Test Voice Input
1. Open `http://localhost:3000` in **Chrome** or **Edge**.
2. Select **English**, **Hindi (हिन्दी)**, or **Punjabi (ਪੰਜਾਬੀ)**.
3. Click **Speak for Help** (or **SOS EMERGENCY**).
4. Allow microphone permission when prompted.
5. Speak a phrase such as:
   - `"Mera accident ho gaya hai, mujhe jaldi help chahiye."`
   - `"My grandfather has severe chest pain."`
   - `"Mera road te accident ho gaya hai, jaldi madad bhejo."`

## 12. How to Test Manual Input
If microphone permission is denied or your browser does not support Web Speech API:
1. Type any emergency message in the text box at the bottom of the **Voice** screen and click **Send**, **or**
2. Tap one of the **Quick Test Phrases** chips (e.g., *Hinglish Accident*, *English Medical*, *Punjabi / Mixed*) to simulate spoken input immediately.

## 13. Demo Mode Explanation
To remain 100% free, transparent, and runnable without private API keys:
- **Emergency Classification** uses a local multilingual keyword engine (no paid LLM API).
- **Emergency Contact Alerts** are **simulated** and clearly labelled `"Demo Alert Sent"` (no real SMS or WhatsApp messages are sent).
- **Responder Dashboard** is a **simulated local dispatch view** (not connected to official 112/ambulance/police networks).

## 14. Known Limitations
- Browser `SpeechRecognition` support varies by browser (best in Chromium-based browsers; Firefox/Safari may require manual text fallback).
- Local keyword classification can misclassify rare or ambiguous phrasing and will ask the user to clarify.
- No live telecom SMS/WhatsApp delivery or real emergency dispatch integration in this prototype.

## 15. Future Improvements
- Integrate Whisper / regional Indic ASR models for noisy roadside environments and broader Indian dialects.
- Connect verified SMS/WhatsApp Business APIs and official 112/ERSS dispatch webhooks with proper authentication.
- Add offline Progressive Web App (PWA) service worker caching for rural low-connectivity zones.
