#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <DHT.h>

// WiFi Credentials
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// Firebase Credentials
#define API_KEY "YOUR_FIREBASE_API_KEY"
#define DATABASE_URL "YOUR_FIREBASE_DATABASE_URL"

// Pin Definitions
#define RELAY1_PIN 4
#define RELAY2_PIN 5
#define RELAY3_PIN 6
#define RELAY4_PIN 7
#define PIR_PIN 15
#define DHT_PIN 16
#define LED_PIN 17

#define DHTTYPE DHT11
DHT dht(DHT_PIN, DHTTYPE);

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

unsigned long sendDataPrevMillis = 0;
bool signupOK = false;

void setup() {
  Serial.begin(115200);
  
  pinMode(RELAY1_PIN, OUTPUT);
  pinMode(RELAY2_PIN, OUTPUT);
  pinMode(RELAY3_PIN, OUTPUT);
  pinMode(RELAY4_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(PIR_PIN, INPUT);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  if (Firebase.signUp(&config, &auth, "", "")) {
    signupOK = true;
  }

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  dht.begin();
}

void loop() {
  if (Firebase.ready() && signupOK) {
    // 1. Read Commands from Firestore / RTDB
    // For simplicity, we use RTDB paths matching our devices
    if (Firebase.RTDB.getBool(&fbdo, "/devices/1/status")) {
      digitalWrite(RELAY1_PIN, fbdo.boolData() ? HIGH : LOW);
    }
    if (Firebase.RTDB.getBool(&fbdo, "/devices/2/status")) {
      digitalWrite(RELAY2_PIN, fbdo.boolData() ? HIGH : LOW);
    }
    // ... repeat for others

    // 2. Update Sensor Data every 10 mins (simulated here with delay logic)
    if (millis() - sendDataPrevMillis > 600000 || sendDataPrevMillis == 0) {
      sendDataPrevMillis = millis();
      float h = dht.readHumidity();
      float t = dht.readTemperature();
      bool motion = digitalRead(PIR_PIN);

      Firebase.RTDB.setFloat(&fbdo, "/rooms/livingroom/temperature", t);
      Firebase.RTDB.setFloat(&fbdo, "/rooms/livingroom/humidity", h);
      Firebase.RTDB.setBool(&fbdo, "/rooms/livingroom/motionDetected", motion);
    }
  }
}
