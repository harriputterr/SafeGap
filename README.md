# SafeGap

SafeGap is a React Native (Expo) app that mounts on your dashboard and continuously monitors the road ahead. It uses your phone's camera and GPS speed to calculate whether you're maintaining a safe following distance from the vehicle in front.

## Features

- **No sign-in** — open the app and start driving
- **Live camera feed** — rear-facing camera scans the road continuously
- **Speed-aware gap calculation** — required distance adjusts with your speed (2-second rule + braking margin)
- **Clear safety feedback** — green / amber / red status with gap metrics

## Getting started

```bash
npm install
npm start
```

Scan the QR code with **Expo Go** on your phone, or run:

```bash
npm run android   # Android emulator or device
npm run ios       # iOS simulator (macOS only)
```

Grant **camera** and **location** permissions when prompted — both are required for the driving screen.

## How it works

1. **Welcome screen** — tap **Start Driving**
2. **Drive screen** — camera runs full-screen with an overlay showing:
   - Your current speed (GPS)
   - Required safe gap (meters)
   - Estimated gap to the lead vehicle (when detected)
   - Safety status badge and gap bars (matching the logo)

The safe distance formula combines reaction time, a 2-second following gap, closing-speed margin, and emergency braking distance.

## Vehicle detection (next step)

Distance to the lead vehicle is estimated via a pluggable detector in `src/lib/vehicleDetection.ts`. The current build captures camera frames on a timer and is ready for a TFLite / ONNX vehicle-detection model. Wire your model into `detectLeadVehicle()` to enable live gap estimates.

## Project structure

```
app/
  index.tsx      # Welcome screen
  drive.tsx      # Main driving / camera screen
src/
  lib/safeDistance.ts       # Gap math
  lib/vehicleDetection.ts   # Camera → distance (ML hook)
  hooks/useVehicleSpeed.ts  # GPS speed
  components/               # Camera + safety UI
assets/
  logo.png                  # App logo & icon
```

## Brand colors

| Token   | Hex       |
|---------|-----------|
| Navy    | `#1C252E` |
| Mint    | `#26D07C` |
| White   | `#FFFFFF` |
