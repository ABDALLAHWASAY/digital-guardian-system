# Digital Guardian — Tourist Safety Command Center

## Original Problem Statement
User had built a Flask backend and Expo React Native mobile app for tourist safety, then wanted a fully-connected admin web system. After analyzing all 9 backend files (dg_main, dg_routes, dg_db, dg_geo, dg_ai, dg_socket, dg_units, dg_database.db, dg_requirements.txt) plus the Expo PRD, the admin was upgraded to use the EXACT zone coordinates and anomaly logic from the Flask backend.

## Architecture
- **Backend**: FastAPI + MongoDB at `/app/backend/server.py`
  - Mirrors the Flask API 1:1 (`/api/register`, `/api/location`, `/api/sos`, `/api/users`, `/api/events`, `/api/locations`, `/api/units`, `/api/zones`)
  - **Zones EXACTLY match `dg_geo.py`** (Hyderabad: 17.371, 78.493 — 3 zones, 25-50m radii)
  - **Anomaly engine ported from `dg_ai.py`** (rule-based: high speed, erratic, no movement)
  - Auto-creates anomalies on zone breach + AI status != NORMAL
  - Live broadcasts every `/api/location` ping via WebSocket → admin map updates instantly
  - Admin endpoints: stats, SOS, anomalies, history, reports, **`/api/admin/tourists/{digital_id}`** (full live profile + trail + events)
  - JWT login (`admin@digitalguardian.com`/`admin123`) + Emergent Google OAuth
- **Frontend**: React (CRA) at `/app/frontend`
  - 9 admin pages matching screenshots
  - **Map View is now an authority live-tracking console**:
    - Map centered on Hyderabad zones (matches dg_geo.py)
    - Search by Digital ID / name / phone → flies to live position + opens detail drawer
    - Detail drawer shows passport-style ID card, location trail polyline, recent SOS/anomalies, Call/Dispatch buttons
    - WebSocket subscription updates the focused tourist's marker AND trail in real-time

## Test Credentials
- Admin: `admin@digitalguardian.com` / `admin123`

## What's been implemented
- Jan 2026 — Initial MVP with Delhi-based seed data
- Jan 2026 — Reseeded with **Hyderabad coordinates from `dg_geo.py`**, ported anomaly engine, added tourist-detail endpoint, real-time location broadcasting, live tracking drawer with trail polyline

## How to use the live tracking flow
1. **Mobile app** points its base URL to `https://omni-connect-15.preview.emergentagent.com` (in the in-app Settings/ngrok screen)
2. Tourist registers → admin's Tourist List shows them
3. Mobile app sends location pings → admin's Map View shows them moving in real time
4. If tourist enters a RED/YELLOW zone (Hyderabad zones at 17.371, 78.493) → anomaly auto-creates → admin's Anomalies page lights up via WebSocket
5. Tourist hits SOS → admin's SOS Alerts page shows red entry within 1s

## Backlog
- P1: Add Socket.IO server alongside the WebSocket so any future Socket.IO mobile clients connect (using event names from `dg_socket.py`: `location_update`, `sos_alert`, `zone_alert`, `ai_alert`)
- P2: Add Isolation Forest to the anomaly engine (currently rule-based only)
- P2: Real PDF/Excel report generation
- P3: Unit-picker modal when dispatching from SOS
- P3: Heat-map overlay of SOS density on the tactical map
