# EDITH AI - Intelligent Smart Home System

EDITH AI is a production-ready, full-stack smart home system integrating Computer Vision, Voice AI, and IoT hardware.

## Features
- **Web Dashboard**: Premium Apple/Tesla-inspired minimal UI.
- **Voice AI**: Wake word detection ("EDITH") with intent extraction via Gemini.
- **Vision AI**: MediaPipe-powered Face Recognition and Gesture Control.
- **IoT Core**: ESP32 integration for controlling Relays, DHT11 Sensors, and Motion.
- **Cross-Platform**: Web, Python, and ESP32 all synced via Firebase.

## Setup Instructions

### 1. Firebase Configuration
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Firestore** and **Google Authentication**.
3. Download your `google-services.json` (for ESP32/Android) or just copy the Web Config.
4. Add your Gemini API Key to the environment variables.

### 2. ESP32 Setup
1. Open `esp32/main.ino` in Arduino IDE.
2. Install `Firebase ESP Client` and `DHT sensor library`.
3. Update WiFi and Firebase credentials in the code.
4. Upload to your **ESP32-S3**.

### 3. Python AI Core (Optional Local Processing)
1. Install dependencies: `pip install opencv-python mediapipe SpeechRecognition firebase-admin`.
2. Place your `serviceAccountKey.json` in the `/python` folder.
3. Run: `python python/edith_ai.py`.

### 4. Web App
1. The app is ready to run in the AI Studio environment.
2. Use "Get Started" to enter the dashboard.
3. Grant Camera and Microphone permissions when prompted.

## Hardware Pins (ESP32)
- Relay 1 (Light): GPIO 4
- Relay 2 (Fan): GPIO 5
- Relay 3 (Bulb): GPIO 6
- Relay 4 (Socket): GPIO 7
- PIR Sensor: GPIO 15
- DHT11: GPIO 16
- Status LED: GPIO 17

---
*Built with ❤️ for the future of living.*
