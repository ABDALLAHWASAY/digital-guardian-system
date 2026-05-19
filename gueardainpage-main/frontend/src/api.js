import axios from "axios";
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const api = {
  // public
  ping: () => axios.get(`${API}/`).then(r => r.data),
  triggerSos: (user_id) => axios.post(`${API}/sos`, { user_id }).then(r => r.data),
  // admin
  stats: () => axios.get(`${API}/admin/stats/dashboard`).then(r => r.data),
  tourists: () => axios.get(`${API}/users`).then(r => r.data),
  units: () => axios.get(`${API}/units`).then(r => r.data),
  sos: (status="Active") => axios.get(`${API}/admin/sos`, { params: { status } }).then(r => r.data),
  resolveSos: (id, resolved_by="Officer Admin") =>
    axios.patch(`${API}/admin/sos/${id}/resolve`, { resolved_by }).then(r => r.data),
  anomalies: (status="Active") => axios.get(`${API}/admin/anomalies`, { params: { status } }).then(r => r.data),
  resolveAnomaly: (id, resolved_by="Officer Admin") =>
    axios.patch(`${API}/admin/anomalies/${id}/resolve`, { resolved_by }).then(r => r.data),
  history: () => axios.get(`${API}/admin/history`).then(r => r.data),
  reports: () => axios.get(`${API}/admin/reports`).then(r => r.data),
  zones: () => axios.get(`${API}/zones`).then(r => r.data),
  addUnit: (data) => axios.post(`${API}/admin/units`, data).then(r => r.data),
};

export function openWebSocket(onMessage) {
  const url = process.env.REACT_APP_BACKEND_URL.replace(/^http/, "ws") + "/api/ws";
  const ws = new WebSocket(url);
  ws.onopen = () => { ws._ready = true; };
  ws.onmessage = (e) => { try { onMessage(JSON.parse(e.data)); } catch {} };
  ws.onerror = () => {};
  // Patch close to avoid "closed before connection established" warnings during route changes
  const origClose = ws.close.bind(ws);
  ws.close = (...a) => { if (ws.readyState === 0) { ws.addEventListener("open", () => origClose(...a), { once: true }); } else { origClose(...a); } };
  return ws;
}
