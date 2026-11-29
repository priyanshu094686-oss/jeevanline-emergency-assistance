# JeevanLine – YouTube Demo Video Script (Max 3 Minutes)

**Target Duration:** 2:50 – 3:00  
**Format:** Screen recording of the live JeevanLine web app (`http://localhost:3000`) + voiceover (no slide-only video).

---

## Shot List & Timing

### 0:00 – 0:25 | Introduce the Problem
- **Visual:** Show the JeevanLine Home Dashboard on mobile/desktop view.
- **Voiceover:**  
  "During a road accident, medical crisis, or safety threat, typing a long message in English is often impossible. People may be injured, panicked, or more comfortable speaking Hindi or Punjabi. That's why we built **JeevanLine**—a voice-first emergency assistance prototype for India."

### 0:25 – 0:45 | Introduce JeevanLine
- **Visual:** Highlight the large red **SOS EMERGENCY** button, **Speak for Help** button, Language Selector (English / हिन्दी / ਪੰਜਾਬੀ), and direct **Call 112** button.
- **Voiceover:**  
  "JeevanLine keeps official 112 calling one tap away, supports English, Hindi/Hinglish, and Punjabi, and turns spoken words into a structured emergency report in seconds—without needing any paid API keys."

### 0:45 – 1:15 | Demonstrate Speaking an Emergency Message
- **Visual:** Click **Speak for Help**, switch to Hindi/Hinglish, tap the microphone button, and speak (or use the Hinglish sample): `"Mera accident ho gaya hai, mujhe jaldi help chahiye."`
- **Voiceover:**  
  "Let's test it. When a user speaks in Hinglish—'Mera accident ho gaya hai, mujhe jaldi help chahiye'—JeevanLine transcribes it live and responds naturally, asking if anyone is injured."

### 1:15 – 1:40 | Show Emergency Classification & Follow-up
- **Visual:** Point to the **Local Keyword Classification** card showing `Road Accident` and `High` severity, then reply: `"Haan, mere haath mein chot lagi hai."`
- **Voiceover:**  
  "Our local keyword classifier identifies this as a Road Accident, flags missing injury details, and updates the severity once the user confirms they are hurt."

### 1:40 – 2:00 | Show GPS Location & Report Confirmation
- **Visual:** Click **Next: Add Location**, click **Get Current Location (GPS)** (or enter a manual landmark), show the coordinates/OpenStreetMap preview, then click **Continue to Emergency Report**. Briefly toggle **Edit Report** and show **Cancel Accidental Report**.
- **Voiceover:**  
  "Next, JeevanLine requests GPS permission—or lets the user type a landmark manually—and prepares a structured emergency report. Nothing is sent until the user reviews and confirms."

### 2:00 – 2:25 | Show Demo Alert & Responder Dashboard
- **Visual:** Click **Confirm & Send Demo Alert**, show the **Alert Status** screen (`Demo Alert Sent` with clear simulation notice), then click **View Responder Dashboard** and change the incident status from `Pending` to `Acknowledged` / `Responding`.
- **Voiceover:**  
  "Once confirmed, JeevanLine logs a clearly labelled Demo Alert for trusted contacts and pushes the incident to our simulated Responder Dashboard, where responders can update the status in real time."

### 2:25 – 2:50 | Impact & Future Scope
- **Visual:** Return to Home Dashboard, briefly toggle Offline Mode or show Contacts screen.
- **Voiceover:**  
  "Even if the internet drops, JeevanLine saves the report locally on the device. In the future, we plan to pilot this on college campuses, integrate regional Indic ASR models for noisy roads, and partner with verified emergency response networks."

### 2:50 – 3:00 | Final Message
- **Visual:** Home screen with JeevanLine logo.
- **Voiceover:**  
  "JeevanLine—making emergency help as easy as speaking. Thank you!"

---

## How to Record & Upload to YouTube
1. Start the app (`docker compose up --build` or `npm start` in `backend/`) and open `http://localhost:3000` in Chrome.
2. Record your screen and microphone using **OBS Studio**, **Windows Game Bar (`Win + G`)**, or **Loom** (keep it under 3 minutes).
3. Go to **YouTube Studio** (`studio.youtube.com`) → **Create** → **Upload videos**.
4. Set visibility to **Unlisted** or **Public** (as required by the hackathon), add title `JeevanLine – Voice-First Emergency Assistance | Scaler x Wispr Flow`, and paste the video link in your submission.
