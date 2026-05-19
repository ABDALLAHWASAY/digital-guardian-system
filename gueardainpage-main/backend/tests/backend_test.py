"""Digital Guardian backend tests"""
import os
import pytest
import requests
import websockets
import asyncio
import json

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://omni-connect-15.preview.emergentagent.com').rstrip('/')
ADMIN_EMAIL = "admin@digitalguardian.com"
ADMIN_PASSWORD = "admin123"


@pytest.fixture(scope="session")
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def auth_token(api_client):
    r = api_client.post(f"{BASE_URL}/api/auth/login",
                        json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    if r.status_code != 200:
        pytest.skip(f"Auth failed: {r.status_code} {r.text}")
    return r.json()["token"]


@pytest.fixture(scope="session")
def auth_client(api_client, auth_token):
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json", "Authorization": f"Bearer {auth_token}"})
    return s


# ----------- Auth -----------
class TestAuth:
    def test_login_success(self, api_client):
        r = api_client.post(f"{BASE_URL}/api/auth/login",
                            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert "token" in d and len(d["token"]) > 20
        assert d.get("role") == "admin"

    def test_login_invalid(self, api_client):
        r = api_client.post(f"{BASE_URL}/api/auth/login",
                            json={"email": ADMIN_EMAIL, "password": "wrongpw"})
        assert r.status_code == 401

    def test_auth_me_with_bearer(self, auth_client):
        r = auth_client.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert "password_hash" not in d
        assert "_id" not in d

    def test_auth_me_no_token(self, api_client):
        r = requests.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 401


# ----------- Public endpoints -----------
class TestPublic:
    def test_users_list(self, api_client):
        r = api_client.get(f"{BASE_URL}/api/users")
        assert r.status_code == 200
        d = r.json()
        assert isinstance(d, list)
        assert len(d) >= 12
        # Verify _id excluded and digital_id present
        first = d[0]
        assert "_id" not in first
        assert "digital_id" in first
        assert first["digital_id"].startswith("CITY-")

    def test_units_list(self, api_client):
        r = api_client.get(f"{BASE_URL}/api/units")
        assert r.status_code == 200
        d = r.json()
        assert len(d) == 8
        assert all("unit_id" in u for u in d)

    def test_zones_list(self, api_client):
        r = api_client.get(f"{BASE_URL}/api/zones")
        assert r.status_code == 200
        d = r.json()
        assert len(d) == 4
        assert all(z["type"] in ("red", "yellow") for z in d)

    def test_events(self, api_client):
        r = api_client.get(f"{BASE_URL}/api/events")
        assert r.status_code == 200
        d = r.json()
        assert "sos" in d and "anomalies" in d

    def test_locations(self, api_client):
        r = api_client.get(f"{BASE_URL}/api/locations")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ----------- Admin endpoints -----------
class TestAdmin:
    def test_admin_sos_requires_auth(self):
        # Use bare requests (no shared session) to ensure no cookie is sent
        r = requests.get(f"{BASE_URL}/api/admin/sos")
        assert r.status_code == 401

    def test_admin_sos_active(self, auth_client):
        r = auth_client.get(f"{BASE_URL}/api/admin/sos")
        assert r.status_code == 200
        d = r.json()
        assert isinstance(d, list)
        assert len(d) >= 5
        for s in d:
            assert s["status"] == "Active"
            assert s["alert_id"].startswith("SOS-2025-")

    def test_admin_anomalies(self, auth_client):
        r = auth_client.get(f"{BASE_URL}/api/admin/anomalies")
        assert r.status_code == 200
        d = r.json()
        assert len(d) >= 7

    def test_admin_history(self, auth_client):
        r = auth_client.get(f"{BASE_URL}/api/admin/history")
        assert r.status_code == 200
        d = r.json()
        assert len(d) >= 8

    def test_admin_reports(self, auth_client):
        r = auth_client.get(f"{BASE_URL}/api/admin/reports")
        assert r.status_code == 200
        d = r.json()
        assert "reports" in d and "stats" in d and "timeline" in d
        assert len(d["timeline"]) == 8
        assert d["by_type"]["sos"] == 42

    def test_admin_dashboard_stats(self, auth_client):
        r = auth_client.get(f"{BASE_URL}/api/admin/stats/dashboard")
        assert r.status_code == 200
        d = r.json()
        for k in ("total_tourists", "active_sos", "active_anomalies", "units_total", "units_available", "units_busy"):
            assert k in d
        assert d["units_total"] == 8


# ----------- Tourist app endpoints (mirroring Flask) -----------
class TestTouristApp:
    def test_register_tourist(self, api_client):
        r = api_client.post(f"{BASE_URL}/api/register",
                            json={"name": "TEST_Tourist_X", "phone": "9000000001"})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["name"] == "TEST_Tourist_X"
        assert d["digital_id"].startswith("CITY-")
        assert isinstance(d["user_id"], int)
        # Verify persisted via GET /api/users
        users = api_client.get(f"{BASE_URL}/api/users").json()
        ids = [u["digital_id"] for u in users]
        assert d["digital_id"] in ids

    def test_post_location_safe_zone(self, api_client):
        r = api_client.post(f"{BASE_URL}/api/location",
                            json={"user_id": 1001, "lat": 28.55, "lng": 77.10})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["zone"] == "SAFE"

    def test_post_location_red_zone(self, api_client):
        r = api_client.post(f"{BASE_URL}/api/location",
                            json={"user_id": 1001, "lat": 28.75, "lng": 77.35})
        assert r.status_code == 200
        assert r.json()["zone"] == "RED"

    def test_post_location_invalid_user(self, api_client):
        r = api_client.post(f"{BASE_URL}/api/location",
                            json={"user_id": 999999, "lat": 28.6, "lng": 77.2})
        assert r.status_code == 404

    def test_post_sos_creates_alert(self, api_client, auth_client):
        before = auth_client.get(f"{BASE_URL}/api/admin/sos").json()
        r = api_client.post(f"{BASE_URL}/api/sos", json={"user_id": 1002})
        assert r.status_code == 200
        assert r.json()["status"] == "SOS Triggered"
        after = auth_client.get(f"{BASE_URL}/api/admin/sos").json()
        assert len(after) > len(before)


# ----------- Resolve flows (state-mutating) -----------
class TestResolveFlows:
    def test_resolve_sos_moves_to_history(self, auth_client):
        active = auth_client.get(f"{BASE_URL}/api/admin/sos").json()
        assert len(active) > 0
        target = active[0]["alert_id"]
        # Resolve
        r = auth_client.patch(f"{BASE_URL}/api/admin/sos/{target}/resolve",
                              json={"resolved_by": "TEST_Officer", "note": "test"})
        assert r.status_code == 200, r.text
        assert r.json()["status"] == "Resolved"
        # Confirm removed from active
        active_after = auth_client.get(f"{BASE_URL}/api/admin/sos").json()
        assert target not in [a["alert_id"] for a in active_after]
        # Confirm added to history
        hist = auth_client.get(f"{BASE_URL}/api/admin/history").json()
        assert any(h.get("ref_id") == target for h in hist)

    def test_resolve_sos_404(self, auth_client):
        r = auth_client.patch(f"{BASE_URL}/api/admin/sos/SOS-2025-9999/resolve",
                              json={"resolved_by": "TEST"})
        assert r.status_code == 404

    def test_resolve_anomaly(self, auth_client):
        active = auth_client.get(f"{BASE_URL}/api/admin/anomalies").json()
        assert len(active) > 0
        target = active[0]["alert_id"]
        r = auth_client.patch(f"{BASE_URL}/api/admin/anomalies/{target}/resolve",
                              json={"resolved_by": "TEST_Officer"})
        assert r.status_code == 200
        active_after = auth_client.get(f"{BASE_URL}/api/admin/anomalies").json()
        assert target not in [a["alert_id"] for a in active_after]


# ----------- WebSocket -----------
class TestWebsocket:
    def test_ws_connect_and_hello(self):
        ws_url = BASE_URL.replace("https://", "wss://").replace("http://", "ws://") + "/api/ws"

        async def _run():
            async with websockets.connect(ws_url, open_timeout=10) as ws:
                msg = await asyncio.wait_for(ws.recv(), timeout=5)
                d = json.loads(msg)
                assert d["type"] == "hello"
                assert d["data"]["connected"] is True

        try:
            asyncio.run(_run())
        except Exception as e:
            pytest.fail(f"WS connect failed: {e}")
