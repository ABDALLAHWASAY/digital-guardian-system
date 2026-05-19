import os
from dotenv import load_dotenv

load_dotenv()

import uuid
import json
import bcrypt
import jwt
import asyncio
import logging
import time as _time

from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any

import numpy as np
from sklearn.ensemble import IsolationForest

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, WebSocket, WebSocketDisconnect, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field

# ---------- DB ----------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALG = "HS256"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("dg")

app = FastAPI(title="Digital Guardian API")
@app.get("/")
async def root():
    return {
        "status": "ok",
        "message": "Digital Guardian Backend Running"
    }
api = APIRouter(prefix="/api")


ZONES = [
    {
        "name": "RED ZONE",
        "level": "RED",
        "coordinates": [
            [17.3720, 78.4925],
            [17.3720, 78.4932],
            [17.3715, 78.4932],
            [17.3715, 78.4925],
        ],
    },

    {
        "name": "YELLOW ZONE",
        "level": "YELLOW",
        "coordinates": [
            [17.3720, 78.4933],
            [17.3720, 78.4940],
            [17.3715, 78.4940],
            [17.3715, 78.4933],
        ],
    },

    {
        "name": "NEW RED ZONE",
        "level": "RED",
        "coordinates": [
            [17.377183645871085, 78.49193829142123],
            [17.37709232219224, 78.49228277923115],
            [17.3768366156491, 78.49234019386614],
            [17.37685488041404, 78.49198932665234],
        ],
    },
]
def point_in_polygon(lat: float, lng: float, polygon: List[List[float]]) -> bool:
    """Ray-casting point-in-polygon. polygon = [[lat,lng], ...]"""
    n = len(polygon)
    inside = False
    j = n - 1
    for i in range(n):
        lat_i, lng_i = polygon[i]
        lat_j, lng_j = polygon[j]
        if ((lng_i > lng) != (lng_j > lng)) and (lat < (lat_j - lat_i) * (lng - lng_i) / ((lng_j - lng_i) or 1e-12) + lat_i):
            inside = not inside
        j = i
    return inside

def get_zone(lat: float, lng: float) -> str:
    """Polygon containment check. Returns RED, YELLOW, or SAFE. Logs the result."""
    for z in ZONES:
        logger.info(f"[zones] checking ({lat}, {lng}) against {z['name']} polygon: {z['coordinates']}")
        if point_in_polygon(lat, lng, z["coordinates"]):
            logger.info(f"[zones] → MATCH: {z['name']}")
            return z["level"]
    logger.info(f"[zones] → SAFE")
    return "SAFE"

# ---------- Anomaly Detection (ported from dg_ai.py — rules + IsolationForest) ----------
import time as _time
import numpy as np
from sklearn.ensemble import IsolationForest

USER_HISTORY: Dict[int, List[List[float]]] = {}
_iforest = IsolationForest(contamination=0.2, random_state=42)

def detect_anomaly(user_id: int, lat: float, lng: float) -> dict:
    """Full port of dg_ai.detect_anomaly — rules + Isolation Forest pattern detection"""
    now = _time.time()
    hist = USER_HISTORY.setdefault(user_id, [])
    hist.append([lat, lng, now])
    if len(hist) > 12:
        hist.pop(0)
    if len(hist) < 5:
        return {"status": "NORMAL", "description": "Collecting data", "severity": "LOW", "risk": 10}

    speeds, distances = [], []
    for i in range(1, len(hist)):
        lat1, lng1, t1 = hist[i-1]
        lat2, lng2, t2 = hist[i]
        d = ((lat2-lat1)**2 + (lng2-lng1)**2) ** 0.5
        dt = max(t2 - t1, 0.001)
        speeds.append(d / dt); distances.append(d)
    avg = float(np.mean(speeds))
    std = float(np.std(speeds))

    risk = 0
    desc = "Normal movement"
    # 🚀 HIGH SPEED
    if avg > 0.0005:
        risk += 40; desc = "Unusually fast movement"
    # 🔄 ERRATIC MOVEMENT
    if std > 0.0003:
        risk += 30; desc = "Erratic movement detected"
    # 🧍 NO MOVEMENT
    last, prev = hist[-1], hist[-2]
    if abs(last[0]-prev[0]) < 0.00005 and abs(last[1]-prev[1]) < 0.00005 and (last[2]-prev[2]) > 20:
        risk += 35; desc = "No movement detected"
    # 🤖 Isolation Forest (pattern anomaly)
    try:
        X = np.array(list(zip(distances, speeds)))
        if X.shape[0] >= 4:
            _iforest.fit(X)
            preds = _iforest.predict(X)
            if -1 in preds:
                risk += 30; desc = "AI detected unusual pattern"
    except Exception:
        pass

    if risk >= 70:
        return {"status": "ANOMALY", "description": desc, "severity": "HIGH", "risk": risk}
    if risk >= 40:
        return {"status": "WARNING", "description": desc, "severity": "MEDIUM", "risk": risk}
    return {"status": "NORMAL", "description": "Movement normal", "severity": "LOW", "risk": risk}

# ---------- Helpers ----------
def now_utc() -> datetime:
    return datetime.now(timezone.utc)

def iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat()

def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def make_token(user_id: str, email: str, hours: int = 168) -> str:
    payload = {
        "sub": user_id, "email": email,
        "exp": now_utc() + timedelta(hours=hours),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)

async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        ah = request.headers.get("Authorization", "")
        if ah.startswith("Bearer "):
            token = ah[7:]
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        u = await db.admins.find_one({"user_id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not u:
            raise HTTPException(401, "User not found")
        return u
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")

# ---------- WebSocket Manager ----------
class WSManager:
    def __init__(self):
        self.conns: List[WebSocket] = []
    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.conns.append(ws)
    def disconnect(self, ws: WebSocket):
        if ws in self.conns:
            self.conns.remove(ws)
    async def broadcast(self, msg: dict):
        dead = []
        for c in self.conns:
            try:
                await c.send_json(msg)
            except Exception:
                dead.append(c)
        for d in dead:
            self.disconnect(d)

ws_mgr = WSManager()

# ---------- Models ----------
class LoginIn(BaseModel):
    email: str
    password: str

class RegisterTouristIn(BaseModel):
    name: str
    phone: str

class LocationIn(BaseModel):
    user_id: int
    lat: float
    lng: float

class SOSIn(BaseModel):
    user_id: int

class ResolveIn(BaseModel):
    resolved_by: Optional[str] = "Officer Admin"
    note: Optional[str] = ""

class UnitCreateIn(BaseModel):
    name: str
    type: str
    team_leader: str
    location: str
    status: str = "Available"

# ---------- Auth Endpoints ----------
@api.post("/auth/login")
async def auth_login(body: LoginIn, response: Response):
    email = body.email.strip().lower()
    user = await db.admins.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    token = make_token(user["user_id"], email)
    response.set_cookie("access_token", token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    return {"user_id": user["user_id"], "email": email, "name": user.get("name", "Admin"), "role": user.get("role", "admin"), "token": token}

@api.post("/auth/google")
async def auth_google(payload: Dict[str, Any], response: Response):
    """Process session_id from Emergent Google Auth"""
    import requests as rq
    session_id = payload.get("session_id")
    if not session_id:
        raise HTTPException(400, "Missing session_id")
    try:
        r = rq.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}, timeout=10
        )
        if r.status_code != 200:
            raise HTTPException(401, "Invalid session")
        data = r.json()
    except Exception as e:
        raise HTTPException(401, f"Auth failed: {e}")
    email = data["email"].lower()
    existing = await db.admins.find_one({"email": email})
    if existing:
        user_id = existing["user_id"]
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.admins.insert_one({
            "user_id": user_id, "email": email, "name": data.get("name", email),
            "picture": data.get("picture"), "role": "admin", "auth": "google",
            "created_at": iso(now_utc()),
        })
    token = make_token(user_id, email)
    response.set_cookie("access_token", token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    return {"user_id": user_id, "email": email, "name": data.get("name", email), "picture": data.get("picture"), "token": token}

@api.get("/auth/me")
async def auth_me(user=Depends(get_current_admin)):
    return user

@api.post("/auth/logout")
async def auth_logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}

# ---------- Tourist app endpoints (mirrors original Flask API) ----------
@api.get("/")
async def root():
    return {"status": "ok", "message": "Digital Guardian Running"}

@api.post("/register")
async def register_tourist(body: RegisterTouristIn):
    # Find next user_id
    last = await db.tourists.find_one(sort=[("user_id", -1)])
    user_id = (last["user_id"] + 1) if last else 1001
    digital_id = f"CITY-{1000 + user_id}"
    doc = {
        "user_id": user_id, "digital_id": digital_id, "name": body.name, "phone": body.phone,
        "status": "Active", "location": "Unknown", "image": f"https://i.pravatar.cc/150?u={user_id}",
        "last_seen": iso(now_utc()), "created_at": iso(now_utc()),
    }
    await db.tourists.insert_one(doc.copy())
    await ws_mgr.broadcast({"type": "tourist_added", "data": {k: v for k, v in doc.items() if k != "_id"}})
    return {"user_id": user_id, "digital_id": digital_id, "name": body.name, "phone": body.phone}

@api.post("/location")
async def post_location(body: LocationIn):
    user = await db.tourists.find_one({"user_id": body.user_id}, {"_id": 0})
    if not user:
        raise HTTPException(404, "User not found")
    zone = get_zone(body.lat, body.lng)
    ai = detect_anomaly(body.user_id, body.lat, body.lng)
    loc = {"user_id": body.user_id, "digital_id": user["digital_id"], "name": user["name"],
           "lat": body.lat, "lng": body.lng, "zone": zone, "time": iso(now_utc())}
    await db.locations.insert_one(loc.copy())
    await db.tourists.update_one(
        {"user_id": body.user_id},
        {"$set": {"last_seen": iso(now_utc()), "lat": body.lat, "lng": body.lng, "zone": zone, "ai_status": ai["status"]}}
    )
    # Auto-create alerts for non-safe states (deduped: skip if same-zone anomaly created in last 5 min for this user)
    if zone != "SAFE":
        recent = await db.anomalies.find_one({
            "user_id": body.user_id,
            "type": f"Zone Breach ({zone} Zone)",
            "status": "Active",
            "created_at": {"$gte": iso(now_utc() - timedelta(minutes=5))},
        })
        if not recent:
            await create_anomaly(user, f"Zone Breach ({zone} Zone)", f"Entered {zone} restricted area.",
                                 "High" if zone == "RED" else "Low", user.get("location", "Unknown"))
    if ai["status"] != "NORMAL":
        recent_ai = await db.anomalies.find_one({
            "user_id": body.user_id,
            "type": ai["description"],
            "status": "Active",
            "created_at": {"$gte": iso(now_utc() - timedelta(minutes=5))},
        })
        if not recent_ai:
            await create_anomaly(user, ai["description"], ai["description"],
                                 ai["severity"].title(), user.get("location", "Unknown"))
    # Live broadcast for admin
    await ws_mgr.broadcast({"type": "location_update", "data": {**loc, "ai_status": ai["status"], "ai_description": ai["description"]}})
    return {"zone": zone, "activity": ai["status"], "description": ai["description"], "severity": ai["severity"]}

@api.post("/sos")
async def post_sos(body: SOSIn):
    user = await db.tourists.find_one({"user_id": body.user_id}, {"_id": 0})
    if not user:
        raise HTTPException(404, "User not found")
    await create_sos(user, "Manual SOS", "Manual SOS Triggered", "High")
    return {"status": "SOS Triggered"}

@api.get("/users")
async def list_tourists():
    docs = await db.tourists.find({}, {"_id": 0}).to_list(2000)
    return docs

@api.get("/events")
async def list_events():
    """Flat list of events (mirrors Flask /api/events shape)"""
    sos = await db.sos_alerts.find({}, {"_id": 0}).to_list(500)
    anom = await db.anomalies.find({}, {"_id": 0}).to_list(500)
    out = []
    for s in sos:
        out.append({"user_id": s.get("user_id"), "digital_id": s["digital_id"], "name": s["name"],
                    "type": "SOS", "description": s.get("description", "SOS"),
                    "zone": "UNKNOWN", "severity": s.get("priority", "High"),
                    "time": s.get("created_at"), "lat": s.get("lat"), "lng": s.get("lng")})
    for a in anom:
        out.append({"user_id": a.get("user_id"), "digital_id": a["digital_id"], "name": a["name"],
                    "type": "ANOMALY", "description": a.get("description", a.get("type")),
                    "zone": a.get("location", "UNKNOWN"), "severity": a.get("severity", "Medium"),
                    "time": a.get("created_at"), "lat": a.get("lat"), "lng": a.get("lng")})
    out.sort(key=lambda x: x.get("time") or "", reverse=True)
    return out

@api.get("/locations")
async def list_locations():
    return await db.locations.find({}, {"_id": 0}).sort("time", -1).to_list(500)

@api.get("/locations/{user_id}")
async def list_user_locations(user_id: int):
    """Trail of recent locations for a single tourist - used by admin for live tracking"""
    return await db.locations.find({"user_id": user_id}, {"_id": 0}).sort("time", -1).to_list(50)

@api.get("/units")
async def list_units():
    return await db.units.find({}, {"_id": 0}).to_list(200)

@api.get("/zones")
async def list_zones():
    """Returns rectangle zones EXACTLY matching dg_geo.py"""
    return ZONES

@api.get("/check-zone")
async def check_zone(lat: float, lng: float):
    """Mirrors Flask /api/check-zone — returns the zone for a given point"""
    return {"zone": get_zone(lat, lng)}

# ---------- Helpers for events ----------
async def create_sos(user: dict, alert_type: str, description: str, priority: str):
    last = await db.sos_alerts.find_one(sort=[("seq", -1)])
    seq = (last["seq"] + 1) if last else 1
    doc = {
        "alert_id": f"SOS-2025-{seq:04d}", "seq": seq,
        "user_id": user["user_id"], "digital_id": user["digital_id"], "name": user["name"],
        "image": user.get("image"), "location": user.get("location", "Unknown"),
        "alert_type": alert_type, "description": description, "priority": priority,
        "status": "Active", "created_at": iso(now_utc()),
        "lat": user.get("lat", 17.3717), "lng": user.get("lng", 78.4931),
    }
    await db.sos_alerts.insert_one(doc.copy())
    await ws_mgr.broadcast({"type": "sos_new", "data": {k: v for k, v in doc.items() if k != "_id"}})
    return doc

async def create_anomaly(user: dict, atype: str, description: str, severity: str, location: str):
    last = await db.anomalies.find_one(sort=[("seq", -1)])
    seq = (last["seq"] + 1) if last else 1
    doc = {
        "alert_id": f"ANM-2025-{seq:04d}", "seq": seq,
        "user_id": user["user_id"], "digital_id": user["digital_id"], "name": user["name"],
        "type": atype, "description": description, "location": location, "severity": severity,
        "status": "Active", "created_at": iso(now_utc()),
        "lat": user.get("lat", 17.3717), "lng": user.get("lng", 78.4931),
    }
    await db.anomalies.insert_one(doc.copy())
    await ws_mgr.broadcast({"type": "anomaly_new", "data": {k: v for k, v in doc.items() if k != "_id"}})
    return doc

# ---------- Admin Endpoints ----------
@api.get("/admin/stats/dashboard")
async def admin_stats():
    total_tourists = await db.tourists.count_documents({})
    active_sos = await db.sos_alerts.count_documents({"status": "Active"})
    active_anom = await db.anomalies.count_documents({"status": "Active"})
    units_total = await db.units.count_documents({})
    units_avail = await db.units.count_documents({"status": "Available"})
    units_busy = await db.units.count_documents({"status": "Busy"})
    return {
        "total_tourists": total_tourists, "active_sos": active_sos, "active_anomalies": active_anom,
        "units_total": units_total, "units_available": units_avail, "units_busy": units_busy,
        "units_on_duty": units_total - units_busy,
    }

@api.get("/admin/tourists/{digital_id}")
async def admin_tourist_detail(digital_id: str):
    """Full live profile of a tourist for the authorities page: profile + trail + recent events"""
    t = await db.tourists.find_one({"digital_id": digital_id.upper()}, {"_id": 0})
    if not t:
        raise HTTPException(404, "Tourist not found")
    trail = await db.locations.find({"user_id": t["user_id"]}, {"_id": 0}).sort("time", -1).to_list(50)
    sos = await db.sos_alerts.find({"digital_id": digital_id.upper()}, {"_id": 0}).sort("seq", -1).to_list(20)
    anom = await db.anomalies.find({"digital_id": digital_id.upper()}, {"_id": 0}).sort("seq", -1).to_list(20)
    return {"tourist": t, "trail": trail, "sos": sos, "anomalies": anom}

@api.get("/admin/sos")
async def admin_sos(status: str = "Active"):
    q = {} if status == "all" else {"status": status}
    return await db.sos_alerts.find(q, {"_id": 0}).sort("seq", -1).to_list(500)

@api.patch("/admin/sos/{alert_id}/resolve")
async def resolve_sos(alert_id: str, body: ResolveIn):
    res = await db.sos_alerts.update_one(
        {"alert_id": alert_id},
        {"$set": {"status": "Resolved", "resolved_by": body.resolved_by, "resolved_at": iso(now_utc()), "note": body.note}},
    )
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    doc = await db.sos_alerts.find_one({"alert_id": alert_id}, {"_id": 0})
    await db.history.insert_one({
        "log_id": f"LOG-2025-{uuid.uuid4().hex[:8]}",
        "type": "SOS Alert", "ref_id": alert_id,
        "digital_id": doc["digital_id"], "name": doc["name"], "location": doc["location"],
        "time": doc["created_at"], "status": "Resolved",
        "resolved_by": body.resolved_by, "resolution_time": iso(now_utc()),
    })
    await ws_mgr.broadcast({"type": "sos_resolved", "data": doc})
    return doc

@api.get("/admin/anomalies")
async def admin_anomalies(status: str = "Active"):
    q = {} if status == "all" else {"status": status}
    return await db.anomalies.find(q, {"_id": 0}).sort("seq", -1).to_list(500)

@api.patch("/admin/anomalies/{alert_id}/resolve")
async def resolve_anomaly(alert_id: str, body: ResolveIn):
    res = await db.anomalies.update_one(
        {"alert_id": alert_id},
        {"$set": {"status": "Resolved", "resolved_by": body.resolved_by, "resolved_at": iso(now_utc())}},
    )
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    doc = await db.anomalies.find_one({"alert_id": alert_id}, {"_id": 0})
    await db.history.insert_one({
        "log_id": f"LOG-2025-{uuid.uuid4().hex[:8]}",
        "type": "Anomaly", "subtype": doc.get("type"), "ref_id": alert_id,
        "digital_id": doc["digital_id"], "name": doc["name"], "location": doc["location"],
        "time": doc["created_at"], "status": "Resolved",
        "resolved_by": body.resolved_by, "resolution_time": iso(now_utc()),
    })
    await ws_mgr.broadcast({"type": "anomaly_resolved", "data": doc})
    return doc

@api.get("/admin/history")
async def admin_history():
    return await db.history.find({}, {"_id": 0}).sort("resolution_time", -1).to_list(500)

@api.get("/admin/reports")
async def admin_reports():
    reports = [
        {"name": "Daily Safety Summary", "type": "Summary Report", "date_range": "20 May 2025", "generated_on": "20 May 2025 09:00 AM", "generated_by": "Officer Vikram", "format": "PDF"},
        {"name": "SOS Alerts Report", "type": "Incident Report", "date_range": "13 May 2025 - 20 May 2025", "generated_on": "20 May 2025 08:45 AM", "generated_by": "Officer Neha", "format": "PDF"},
        {"name": "Anomalies Report", "type": "Anomaly Report", "date_range": "13 May 2025 - 20 May 2025", "generated_on": "20 May 2025 08:30 AM", "generated_by": "Officer Arjun", "format": "PDF"},
        {"name": "Unit Activity Report", "type": "Activity Report", "date_range": "13 May 2025 - 20 May 2025", "generated_on": "20 May 2025 08:15 AM", "generated_by": "Officer Pooja", "format": "Excel"},
        {"name": "Weekly Overview Report", "type": "Summary Report", "date_range": "06 May 2025 - 12 May 2025", "generated_on": "12 May 2025 09:10 AM", "generated_by": "Officer Vikram", "format": "PDF"},
    ]
    # Daily timeline (mock 8-day series matching the screenshot pattern)
    timeline = []
    base = now_utc().replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=7)
    sos_pattern = [22, 29, 38, 26, 35, 31, 37, 31]
    anom_pattern = [14, 16, 23, 18, 21, 19, 22, 18]
    res_pattern = [7, 8, 9, 6, 10, 9, 11, 7]
    for i in range(8):
        d = base + timedelta(days=i)
        timeline.append({"date": d.strftime("%d %b"), "sos": sos_pattern[i], "anomalies": anom_pattern[i], "resolved": res_pattern[i]})
    return {
        "reports": reports,
        "stats": {"total_reports": 28, "sos_reported": 42, "anomalies_detected": 31, "unit_activities": 152},
        "trends": {"reports": 12, "sos": 8, "anomalies": -5, "units": 15},
        "timeline": timeline,
        "by_type": {"sos": 42, "anomalies": 31},
    }

@api.post("/admin/units")
async def add_unit(body: UnitCreateIn):
    last = await db.units.find_one(sort=[("seq", -1)])
    seq = (last["seq"] + 1) if last else 1
    doc = {
        "unit_id": f"UNIT-{seq:03d}", "seq": seq,
        "name": body.name, "type": body.type, "team_leader": body.team_leader,
        "status": body.status, "location": body.location,
        "image": f"https://i.pravatar.cc/150?u=officer{seq}",
        "last_updated": iso(now_utc()),
    }
    await db.units.insert_one(doc.copy())
    return {k: v for k, v in doc.items() if k != "_id"}

# ---------- WebSocket ----------
@app.websocket("/api/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws_mgr.connect(ws)
    try:
        await ws.send_json({"type": "hello", "data": {"connected": True}})
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        ws_mgr.disconnect(ws)
    except Exception:
        ws_mgr.disconnect(ws)

# ---------- Seed ----------
async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@digitalguardian.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.admins.find_one({"email": admin_email})
    if not existing:
        await db.admins.insert_one({
            "user_id": f"user_{uuid.uuid4().hex[:12]}",
            "email": admin_email, "password_hash": hash_password(admin_password),
            "name": "Officer Admin", "role": "admin",
            "picture": "https://i.pravatar.cc/150?u=officeradmin",
            "created_at": iso(now_utc()),
        })
    else:
        if not verify_password(admin_password, existing["password_hash"]):
            await db.admins.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})

async def seed_data():
    # Skip if already seeded
    if await db.tourists.count_documents({}) > 0:
        return

    # Seeds with HYDERABAD coordinates (matching dg_geo.py rectangle zones at ~17.3717, 78.4930)
    tourists_seed = [
        ("Rahul Sharma",  "9876543210", "Banjara Hills",   17.4126,  78.4400),
        ("Priya Mehta",   "9123456780", "Hitech City",     17.4435,  78.3772),
        ("Aman Verma",    "9988776655", "Charminar Area",  17.3616,  78.4747),
        ("Neha Singh",    "9012345678", "Gachibowli",      17.4400,  78.3489),
        ("Vikram Patel",  "9871234567", "Jubilee Hills",   17.4239,  78.4738),
        ("Ishita Roy",    "9090909090", "Secunderabad",    17.4399,  78.4983),
        ("Arjun Sen",     "8623344556", "Kondapur",        17.4640,  78.3640),
        ("Simran Kaur",   "9345678901", "Madhapur",        17.4485,  78.3908),
        # Tourists right at / near the new dg_geo polygon zones (non-overlapping)
        ("Karan Verma",   "9001112223", "Inside Red Zone",     17.37175, 78.49285),  # inside RED
        ("Pooja Sharma",  "9445567890", "Inside Yellow Zone",  17.37175, 78.49370),  # inside YELLOW
        ("Sameer Khan",   "9776655443", "Between Zones (SAFE)",17.37175, 78.49325),  # SAFE between zones
        ("Rohan Singh",   "9332211009", "Begumpet",            17.4429,  78.4646),
    ]
    for i, (name, phone, loc, lat, lng) in enumerate(tourists_seed):
        uid = 1001 + i
        zone = get_zone(lat, lng)
        await db.tourists.insert_one({
            "user_id": uid, "digital_id": f"CITY-{1000+uid}",
            "name": name, "phone": phone, "location": loc,
            "lat": lat, "lng": lng, "zone": zone,
            "status": "Active", "image": f"https://i.pravatar.cc/150?u={uid}",
            "last_seen": iso(now_utc() - timedelta(minutes=i)),
            "created_at": iso(now_utc()),
        })
        # Seed a small trail too so live tracking has data
        for k in range(3):
            await db.locations.insert_one({
                "user_id": uid, "digital_id": f"CITY-{1000+uid}", "name": name,
                "lat": lat + (k * 0.0002), "lng": lng + (k * 0.0002),
                "zone": get_zone(lat + (k * 0.0002), lng + (k * 0.0002)),
                "time": iso(now_utc() - timedelta(minutes=10 - k * 3)),
            })

    # Units
    units_seed = [
        ("Alpha Patrol", "Patrol Vehicle", "Vikram Patel", "Available", "Near Hill Resort"),
        ("Bravo Response", "Response Vehicle", "Arjun Sen", "Busy", "River Side Area"),
        ("Charlie Bike Unit", "Bike Patrol", "Neha Singh", "Available", "Old Trail Area"),
        ("Delta Patrol", "Patrol Vehicle", "Karan Verma", "Busy", "Mountain Pass"),
        ("Echo Response", "Response Vehicle", "Pooja Sharma", "Available", "Forest Area"),
        ("Foxtrot Drone", "Drone Unit", "Sameer Khan", "Available", "Sunset Point Area"),
        ("Golf Patrol", "Patrol Vehicle", "Rahul Sharma", "Busy", "Lake View Point"),
        ("Hotel Zone Patrol", "Bike Patrol", "Ishita Roy", "Available", "Hotel Zone"),
    ]
    for i, (n, t, lead, st, loc) in enumerate(units_seed):
        await db.units.insert_one({
            "unit_id": f"UNIT-{i+1:03d}", "seq": i+1, "name": n, "type": t,
            "team_leader": lead, "status": st, "location": loc,
            "image": f"https://i.pravatar.cc/150?u=officer{i+1}",
            "last_updated": iso(now_utc() - timedelta(minutes=i+1)),
        })

    # NOTE: SOS alerts and Anomalies are NOT seeded — they only appear from real
    # mobile app activity (POST /api/sos and POST /api/location → zone breach / AI detection).
    # Tourists, units and history are seeded so the dashboard looks alive in demos.

    # History (resolved) — kept as demo data so the History page isn't empty
    hist_seed = [
        ("LOG-2025-0421", "SOS Alert", None, "CITY-0456", "Neha Singh", "Old Trail Area", "10:18 AM", "Officer Vikram", "10:32 AM"),
        ("LOG-2025-0420", "Anomaly", "No Movement", "CITY-0712", "Rahul Sharma", "Near Hill Resort", "09:45 AM", "Officer Arjun", "10:05 AM"),
        ("LOG-2025-0419", "Anomaly", "Zone Breach", "CITY-0934", "Priya Mehta", "River Side Area", "09:20 AM", "Officer Neha", "09:35 AM"),
        ("LOG-2025-0418", "SOS Alert", None, "CITY-0334", "Vikram Patel", "Lake View Point", "08:55 AM", "Officer Karan", "09:12 AM"),
        ("LOG-2025-0417", "Anomaly", "No Movement", "CITY-0561", "Aman Verma", "Mountain Pass Road", "08:10 AM", "Officer Pooja", "08:28 AM"),
        ("LOG-2025-0416", "Anomaly", "Stagnant 6+ Hrs", "CITY-0821", "Ishita Roy", "Forest Area", "07:50 AM", "Officer Vikram", "08:05 AM"),
        ("LOG-2025-0415", "SOS Alert", None, "CITY-0678", "Arjun Sen", "Sunset Point Area", "07:15 AM", "Officer Neha", "07:32 AM"),
        ("LOG-2025-0414", "Anomaly", "Zone Breach", "CITY-1002", "Priya Mehta", "Restricted Zone", "11:40 PM (19 May)", "Officer Arjun", "11:58 PM (19 May)"),
    ]
    for log_id, t, st, did, name, loc, time, by, rt in hist_seed:
        await db.history.insert_one({
            "log_id": log_id, "type": t, "subtype": st,
            "digital_id": did, "name": name, "location": loc,
            "time": time, "date": "20 May 2025",
            "status": "Resolved", "resolved_by": by, "resolution_time": rt,
        })

@app.on_event("startup")
async def startup():
    await db.admins.create_index("email", unique=True)
    await db.tourists.create_index("user_id", unique=True)
    await db.tourists.create_index("digital_id")
    await db.sos_alerts.create_index("alert_id", unique=True)
    await db.anomalies.create_index("alert_id", unique=True)
    await db.units.create_index("unit_id", unique=True)
    await seed_admin()
    await seed_data()
    logger.info("Digital Guardian backend ready")

@app.on_event("shutdown")
async def shutdown():
    client.close()

# Mount
app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
