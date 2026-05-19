# Digital Guardian — Mobile App PRD

## Overview
Safety + tourism mobile app that connects to the user's existing **Flask backend** (`digital_guardian_backend`) via a runtime-configurable URL (ngrok from PyCharm). The app gives tourists a Digital ID, real-time zone/AI safety analysis, an SOS panic button, an event log, and a list of nearby patrol units. Backend is **not modified**.

## Architecture
- **Frontend**: Expo SDK 54 (TypeScript, expo-router). Theme tokens in `/app/frontend/src/theme.ts`. API client in `/app/frontend/src/api.ts`.
- **Backend (untouched, runs locally on user's machine)**: Flask + SQLite, port 5000. Endpoints: `POST /api/register`, `POST /api/location`, `POST /api/sos`, `GET /api/users`, `GET /api/events`, `GET /api/locations`, `GET /api/units`.
- **Connectivity**: User runs `ngrok http 5000`, pastes the https URL into the in-app **Backend Settings** screen. URL is persisted in AsyncStorage. The `ngrok-skip-browser-warning` header is sent so ngrok-free pages don't intercept JSON.

## Screens
1. **Backend Settings** (`/settings`) — paste & test the ngrok URL, save and continue. Auto-shown on first launch.
2. **Register** (`/register`) — Name + Phone → calls `POST /api/register` → stores Digital ID locally.
3. **Home** (Zomato-inspired layout) — location header, status card (zone + AI activity), big SOS hero card, horizontal category chips, hero tip cards, "Start Live Tracking" CTA.
4. **Tracking** — requests `Location.getCurrentPositionAsync`, posts to `POST /api/location`, renders zone/severity pills, optional auto-stream every 15s.
5. **Alerts** — `GET /api/events`, severity-coded cards (HIGH/MEDIUM/LOW).
6. **Units** — `GET /api/units`, AVAILABLE/BUSY status badges with officer & location.
7. **Profile** — Digital ID card (passport-style navy gradient), backend settings shortcut, logout.

## Design
- Trust palette: navy `#0B1B3D` primary, trust-blue `#2563EB`, emergency red `#DE3B40`, safety green `#16A34A`, alert amber `#D97706`. (No purple/violet gradients.)
- 8pt spacing scale, rounded radii (12/16/20), soft layered shadows.
- Bottom tabs (Home / Tracking / Alerts / Units / Profile) with `Ionicons`.

## How the user runs it
1. Open the project in PyCharm and run `dg_main.py` → Flask server on `:5000`.
2. In a separate terminal: `ngrok http 5000` → copy the `https://xxxx.ngrok-free.app` URL.
3. Open the mobile app → Backend Settings → paste URL → Test → Save.
4. Register with name + phone → use the app.

## Dependencies added
`expo-linear-gradient`, `expo-location`, `@react-native-async-storage/async-storage`.

## Smart enhancement
Auto-stream tracking toggle (15s interval) — increases shareability/value: tourists keep the app running while exploring, generating continuous safety analytics that drive higher retention and word-of-mouth growth among traveler groups.
