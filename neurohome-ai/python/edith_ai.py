import cv2
import mediapipe as mp
import speech_recognition as sr
import firebase_admin
from firebase_admin import credentials, firestore
import threading
import time

# 1. Firebase Setup
cred = credentials.Certificate("serviceAccountKey.json")
firebase_admin.initialize_app(cred)
db = firestore.client()

# 2. MediaPipe Setup
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(max_num_hands=1, min_detection_confidence=0.7)
mp_face = mp.solutions.face_mesh
face_mesh = mp_face.FaceMesh(max_num_faces=1)

# 3. Voice Logic
def voice_thread():
    recognizer = sr.Recognizer()
    with sr.Microphone() as source:
        print("EDITH Voice System Online...")
        while True:
            try:
                audio = recognizer.listen(source, timeout=5)
                text = recognizer.recognize_google(audio).lower()
                print(f"Heard: {text}")
                if "edith" in text:
                    process_command(text)
            except:
                pass

def process_command(text):
    # Intent extraction logic here (could call Gemini API)
    if "light" in text:
        status = "on" in text
        db.collection("devices").document("1").update({"status": status})

# 4. Vision Logic
def main():
    cap = cv2.VideoCapture(0)
    while cap.isOpened():
        success, image = cap.read()
        if not success: continue

        # Hand Detection
        results_hands = hands.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        if results_hands.multi_hand_landmarks:
             # Logic to count fingers and update Firestore
             pass

        # Face Detection
        results_face = face_mesh.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        
        cv2.imshow('EDITH Vision Feed', image)
        if cv2.waitKey(5) & 0xFF == 27: break

    cap.release()

if __name__ == "__main__":
    t = threading.Thread(target=voice_thread)
    t.daemon = True
    t.start()
    main()
