import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from '@tanstack/react-router';
import { useMarkAttendanceByNfc, useMarkAttendanceByBiometric } from '../hooks/useQueries';
import CodeSnippet from '../components/CodeSnippet';
import SimulatorPanel from '../components/SimulatorPanel';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Wifi, Fingerprint, Cpu, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const ESP32_NFC_CODE = `// ESP32 NFC Attendance System
// Hardware: ESP32 + RC522 NFC Reader
// Library: MFRC522, WiFi, HTTPClient

#include <WiFi.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <MFRC522.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Backend endpoint
const char* serverUrl = "https://your-canister-id.ic0.app/api/nfc-scan";

// NFC Reader pins
#define SS_PIN  5
#define RST_PIN 22
MFRC522 mfrc522(SS_PIN, RST_PIN);

void setup() {
  Serial.begin(115200);
  SPI.begin();
  mfrc522.PCD_Init();

  // Connect to WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("WiFi connected!");
}

void loop() {
  // Wait for NFC card
  if (!mfrc522.PICC_IsNewCardPresent()) return;
  if (!mfrc522.PICC_ReadCardSerial()) return;

  // Read card UID
  String cardId = "";
  for (byte i = 0; i < mfrc522.uid.size; i++) {
    cardId += String(mfrc522.uid.uidByte[i], HEX);
  }
  cardId.toUpperCase();
  Serial.println("Card detected: " + cardId);

  // Send HTTP POST to backend
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String payload = "{\\"nfcCardId\\": \\"" + cardId + "\\"}";
    int httpCode = http.POST(payload);

    if (httpCode == 200) {
      String response = http.getString();
      Serial.println("Attendance marked: " + response);
    } else {
      Serial.println("Error: " + String(httpCode));
    }
    http.end();
  }

  delay(2000); // Debounce
  mfrc522.PICC_HaltA();
}`;

const BIOMETRIC_CODE = `// ESP32 Biometric Attendance System
// Hardware: ESP32 + R307 Fingerprint Sensor
// Library: Adafruit_Fingerprint, WiFi, HTTPClient

#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_Fingerprint.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Backend endpoint
const char* serverUrl = "https://your-canister-id.ic0.app/api/biometric-scan";

// Fingerprint sensor on UART2
HardwareSerial mySerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

void setup() {
  Serial.begin(115200);
  mySerial.begin(57600, SERIAL_8N1, 16, 17);
  finger.begin(57600);

  if (finger.verifyPassword()) {
    Serial.println("Fingerprint sensor found!");
  } else {
    Serial.println("Sensor not found. Check wiring.");
    while (1) delay(1);
  }

  // Connect to WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("WiFi connected!");
}

void loop() {
  int fingerId = getFingerprintID();

  if (fingerId > 0) {
    String biometricId = "BIO" + String(fingerId);
    Serial.println("Fingerprint matched: " + biometricId);

    // Send HTTP POST to backend
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(serverUrl);
      http.addHeader("Content-Type", "application/json");

      String payload = "{\\"biometricId\\": \\"" + biometricId + "\\"}";
      int httpCode = http.POST(payload);

      if (httpCode == 200) {
        String response = http.getString();
        Serial.println("Attendance marked: " + response);
      } else {
        Serial.println("Error: " + String(httpCode));
      }
      http.end();
    }
    delay(2000); // Debounce
  }
}

int getFingerprintID() {
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK) return -1;

  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) return -1;

  p = finger.fingerSearch();
  if (p != FINGERPRINT_OK) return -1;

  return finger.fingerID;
}`;

export default function HardwareSimulationPage() {
  const navigate = useNavigate();
  const { isAdmin, isAdminLoading } = useAuth();

  const markNfc = useMarkAttendanceByNfc();
  const markBio = useMarkAttendanceByBiometric();

  if (!isAdminLoading && !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="text-4xl">🔒</div>
          <h2 className="text-xl font-semibold">Access Denied</h2>
          <p className="text-muted-foreground">Admin access required.</p>
          <Button onClick={() => navigate({ to: '/profile' })}>Go to Profile</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
          <Cpu className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Hardware Integration Simulation</h1>
          <p className="text-muted-foreground mt-1">
            Test NFC and biometric scan endpoints, and view ESP32 integration code snippets
          </p>
        </div>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Simulation Mode</AlertTitle>
        <AlertDescription>
          Use the simulators below to manually trigger attendance scans. In production, these
          calls are made automatically by ESP32 hardware devices. Ensure the user ID is
          registered and has an NFC card or biometric ID assigned before simulating.
        </AlertDescription>
      </Alert>

      {/* Simulators */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Interactive Simulators</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SimulatorPanel
            title="NFC Card Simulator"
            description="Simulate an NFC card tap to mark attendance"
            inputLabel="NFC Card ID"
            inputPlaceholder="e.g. NFC123456"
            buttonLabel="Simulate NFC Scan"
            icon={<Wifi className="w-5 h-5" />}
            onSimulate={async (cardId) => {
              await markNfc.mutateAsync(cardId);
            }}
            accentColor="teal"
          />
          <SimulatorPanel
            title="Biometric Simulator"
            description="Simulate a fingerprint scan to mark attendance"
            inputLabel="Biometric ID"
            inputPlaceholder="e.g. BIO123456"
            buttonLabel="Simulate Biometric Scan"
            icon={<Fingerprint className="w-5 h-5" />}
            onSimulate={async (bioId) => {
              await markBio.mutateAsync(bioId);
            }}
            accentColor="green"
          />
        </div>
      </div>

      {/* Code snippets */}
      <div>
        <h2 className="text-lg font-semibold mb-4">ESP32 Integration Code</h2>
        <Tabs defaultValue="nfc">
          <TabsList className="mb-4">
            <TabsTrigger value="nfc" className="gap-2">
              <Wifi className="w-4 h-4" />
              NFC Reader (RC522)
            </TabsTrigger>
            <TabsTrigger value="biometric" className="gap-2">
              <Fingerprint className="w-4 h-4" />
              Biometric Sensor (R307)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="nfc" className="space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-primary" />
                  ESP32 + RC522 NFC Reader
                </CardTitle>
                <CardDescription>
                  Arduino sketch for ESP32 with RC522 NFC module. Reads card UID and sends HTTP
                  POST to the attendance endpoint.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CodeSnippet
                  code={ESP32_NFC_CODE}
                  language="cpp"
                  title="esp32_nfc_attendance.ino"
                />
                <div className="mt-4 p-4 rounded-lg bg-muted/50 border border-border">
                  <p className="text-sm font-medium mb-2">Required Libraries</p>
                  <div className="flex flex-wrap gap-2">
                    {['MFRC522', 'WiFi (built-in)', 'HTTPClient (built-in)'].map((lib) => (
                      <span
                        key={lib}
                        className="px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-mono"
                      >
                        {lib}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="biometric" className="space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Fingerprint className="w-4 h-4 text-success" />
                  ESP32 + R307 Fingerprint Sensor
                </CardTitle>
                <CardDescription>
                  Arduino sketch for ESP32 with R307 fingerprint sensor. Matches fingerprint ID
                  and sends HTTP POST to the attendance endpoint.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CodeSnippet
                  code={BIOMETRIC_CODE}
                  language="cpp"
                  title="esp32_biometric_attendance.ino"
                />
                <div className="mt-4 p-4 rounded-lg bg-muted/50 border border-border">
                  <p className="text-sm font-medium mb-2">Required Libraries</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Adafruit_Fingerprint',
                      'WiFi (built-in)',
                      'HTTPClient (built-in)'
                    ].map((lib) => (
                      <span
                        key={lib}
                        className="px-2 py-1 rounded-md bg-success/10 text-success text-xs font-mono"
                      >
                        {lib}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Wiring guide */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base">Hardware Wiring Reference</CardTitle>
          <CardDescription>Pin connections for ESP32 with NFC and biometric modules</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Wifi className="w-4 h-4 text-primary" /> RC522 NFC → ESP32
              </p>
              <div className="space-y-1.5">
                {[
                  { from: 'SDA', to: 'GPIO 5' },
                  { from: 'SCK', to: 'GPIO 18' },
                  { from: 'MOSI', to: 'GPIO 23' },
                  { from: 'MISO', to: 'GPIO 19' },
                  { from: 'RST', to: 'GPIO 22' },
                  { from: '3.3V', to: '3.3V' },
                  { from: 'GND', to: 'GND' }
                ].map((pin) => (
                  <div
                    key={pin.from}
                    className="flex items-center justify-between text-xs p-2 rounded-md bg-muted/50"
                  >
                    <span className="font-mono text-primary">{pin.from}</span>
                    <span className="text-muted-foreground">→</span>
                    <span className="font-mono">{pin.to}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-success" /> R307 Sensor → ESP32
              </p>
              <div className="space-y-1.5">
                {[
                  { from: 'VCC', to: '3.3V' },
                  { from: 'GND', to: 'GND' },
                  { from: 'TX', to: 'GPIO 16 (RX2)' },
                  { from: 'RX', to: 'GPIO 17 (TX2)' }
                ].map((pin) => (
                  <div
                    key={pin.from}
                    className="flex items-center justify-between text-xs p-2 rounded-md bg-muted/50"
                  >
                    <span className="font-mono text-success">{pin.from}</span>
                    <span className="text-muted-foreground">→</span>
                    <span className="font-mono">{pin.to}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
