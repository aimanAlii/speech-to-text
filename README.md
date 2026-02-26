# 🎙 Voice Converter App

A modern Voice-to-Text and Text-to-Speech web application built with **Vite + TypeScript** using the browser's Web Speech API.

This app allows users to:

* 🎤 Convert speech to text
* 🔊 Convert text back to speech
* 🌍 Select different languages
* 🎛 Choose voice type (Male / Female / Child-like)
* 🎚 Select specific available system voices

---

## 🚀 Tech Stack

* ⚡ Vite
* 📘 TypeScript
* 🌐 Web Speech API (SpeechRecognition + SpeechSynthesis)
* 🎨 Vanilla CSS

No backend required.

---

## 📦 Features

### 🎤 Speech to Text

* Uses browser microphone
* Displays transcribed speech in textarea
* Start / Stop recording controls
* Live status indicator

### 🔊 Text to Speech

* Reads text aloud
* Dynamic voice selection
* Language-based voice filtering
* Voice type filtering (heuristic-based)

### 🌍 Multi-Language Support

Supports:

* English (US)
* English (UK)
* Urdu (Pakistan)
* Hindi (India)

(Available languages depend on browser & OS support.)

---

## 🛠 Installation

Clone the repository:

```bash
git clone <your-repo-url>
cd voice-converter
```

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Open in browser:

```
http://localhost:5173
```

---

## ⚠ Browser Compatibility

Best supported in:

* ✅ Google Chrome
* ✅ Microsoft Edge (Chromium)

Limited or no support in:

* ❌ Safari (partial)
* ❌ Firefox (SpeechRecognition not supported)

---

## 🎯 How It Works

### Speech Recognition

Uses:

```
window.SpeechRecognition || window.webkitSpeechRecognition
```

### Speech Synthesis

Uses:

```
window.speechSynthesis
```

Voices are dynamically loaded using:

```
speechSynthesis.getVoices()
```

---

## 🎛 Voice Filtering Logic

Voice type selection (Male / Female / Child) works using name-based heuristics.

Note:
Voice availability depends on:

* Operating system voice packs
* Installed system voices
* Browser implementation

There is no universal gender labeling standard in browser voices.

---

## 📁 Project Structure

```
├── index.html
├── main.ts
├── style.css
├── package.json
└── README.md
```

---

## 🔮 Future Improvements

* 🎚 Pitch and rate controls
* 💾 Download speech as MP3
* 🌙 Dark mode
* 🎨 UI redesign with Tailwind
* ☁ Integration with cloud TTS services
* 📱 Convert to React or PWA

---

## 📜 License

This project is open-source and free to use for learning and personal projects.

---
