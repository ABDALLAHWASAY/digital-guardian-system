import React, { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Polygon,
  Popup
} from "react-leaflet";

import L from "leaflet";

import {
  MapPin,
  Phone,
 Truck,
  AlertTriangle,
  MessageSquare,
  Search,
  Bell,
  Shield,
  ChevronDown
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { api, openWebSocket } from "../api";

import { useAuth } from "../auth";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const sosIcon = L.divIcon({
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 32],

  html: `
    <div style="
      background:#DC2626;
      width:32px;
      height:32px;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      display:flex;
      align-items:center;
      justify-content:center;
      border:2px solid white;
      box-shadow:0 0 0 4px rgba(220,38,38,.3)
    ">
      <span style="
        color:white;
        transform:rotate(45deg);
        font-weight:bold
      ">!</span>
    </div>
  `,
});

const anomalyIcon = L.divIcon({
  className: "",
  iconSize: [28, 28],
  iconAnchor: [14, 28],

  html: `
    <div style="
      background:#F59E0B;
      width:28px;
      height:28px;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      display:flex;
      align-items:center;
      justify-content:center;
      border:2px solid white
    ">
      <span style="
        color:white;
        transform:rotate(45deg);
        font-weight:bold
      ">!</span>
    </div>
  `,
});

export default function Dashboard() {

  const nav = useNavigate();

  const { user } = useAuth();

  const [tourists, setTourists] = useState([]);

  const [sos, setSos] = useState([]);

  const [anomalies, setAnomalies] = useState([]);

  const [history, setHistory] = useState([]);

  const [zones, setZones] = useState([]);

  const load = async () => {

    let t = [];
    let s = [];
    let a = [];
    let h = [];
    let z = [];

    try { t = await api.tourists(); } catch {}
    try { s = await api.sos(); } catch {}
    try { a = await api.anomalies(); } catch {}
    try { h = await api.history(); } catch {}
    try { z = await api.zones(); } catch {}

    setTourists(Array.isArray(t) ? t : []);

    setSos(Array.isArray(s) ? s : []);

    setAnomalies(Array.isArray(a) ? a : []);

    setHistory(Array.isArray(h) ? h.slice(0, 4) : []);

    setZones(Array.isArray(z) ? z : []);
  };

  useEffect(() => {

    load();

    const ws = openWebSocket(() => {

      load();

    });

    return () => ws.close();

  }, []);

  return (

    <div
      className="min-h-screen bg-[#0B1A2F] text-white"
      data-testid="dashboard"
    >

      {/* TOP BAR */}

      <header className="flex items-center justify-between px-8 py-4 border-b border-white/5">

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-lg bg-blue-600 grid place-items-center">

            <Shield className="w-6 h-6" />

          </div>

          <div>

            <div className="font-bold text-sm tracking-wide">
              DIGITAL GUARDIAN
            </div>

            <div className="text-[10px] text-slate-400">
              Tourist Safety Command Center
            </div>

          </div>

        </div>

        <div className="flex-1 max-w-md mx-8">

          <div className="relative">

            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

            <input
              data-testid="dash-search"
              placeholder="Search by Digital ID..."
              className="w-full pl-10 pr-3 py-2.5 bg-[#142E52] border border-white/10 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />

          </div>

        </div>

        <div className="flex items-center gap-4">

          <button className="relative p-2">

            <Bell className="w-5 h-5" />

            <span className="absolute top-1 right-1 bg-red-500 text-[10px] rounded-full w-4 h-4 grid place-items-center">
              8
            </span>

          </button>

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full bg-blue-500/20 grid place-items-center">

              <Shield className="w-5 h-5 text-blue-400" />

            </div>

            <div>

              <div className="text-sm font-medium">
                {user?.name || "Officer Admin"}
              </div>

              <div className="text-xs text-slate-400">
                Control Room
              </div>

            </div>

            <ChevronDown className="w-4 h-4 text-slate-400" />

          </div>

        </div>

      </header>

      {/* MAIN CONTENT */}

      <div>

        <div className="grid grid-cols-12 gap-4 p-6">

          {/* LEFT SIDE */}

          <div className="col-span-12 lg:col-span-7 space-y-4">

            {/* MAP */}

            <div className="rounded-xl border border-white/10 bg-[#0F2440] overflow-hidden">

              <div className="px-5 py-3 border-b border-white/5 flex items-center gap-2">

                <span className="text-blue-400 font-mono text-sm">
                  01
                </span>

                <span className="text-blue-400 font-semibold text-sm tracking-wide">
                  TACTICAL MAP
                </span>

              </div>

              <div className="h-[400px] relative dg-dark-map">

                <MapContainer
                  center={[17.3717, 78.4933]}
                  zoom={19}
                  maxZoom={20}
                  className="w-full h-full"
                  scrollWheelZoom={false}
                >

                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maxZoom={20}
                  />

                  {/* ZONES */}

                  {zones.map((z) => (

                    <Polygon
                      key={z.name}
                      positions={z.coordinates}

                      pathOptions={{
                        color:
                          z.level === "RED"
                            ? "#DC2626"
                            : "#FACC15",

                        fillColor:
                          z.level === "RED"
                            ? "#DC2626"
                            : "#FACC15",

                        fillOpacity: 0.3,
                        weight: 2
                      }}
                    >

                      <Popup>

                        <div>

                          <strong>{z.name}</strong>

                          <br />

                          Danger Level: {z.level}

                        </div>

                      </Popup>

                    </Polygon>

                  ))}

                  {/* SOS */}

                  {sos
                    .filter((s) => s.lat)
                    .map((s) => (

                    <Marker
                      key={s.alert_id}
                      position={[s.lat, s.lng]}
                      icon={sosIcon}
                    >

                      <Popup>

                        {s.name} - {s.location}

                      </Popup>

                    </Marker>

                  ))}

                  {/* ANOMALIES */}

                  {anomalies
                    .filter((a) => a.lat)
                    .map((a) => (

                    <Marker
                      key={a.alert_id}
                      position={[a.lat, a.lng]}
                      icon={anomalyIcon}
                    >

                      <Popup>

                        {a.name} - {a.type}

                      </Popup>

                    </Marker>

                  ))}

                </MapContainer>

              </div>

            </div>

            {/* TOURIST TABLE */}

            <div className="rounded-xl border border-white/10 bg-[#0F2440]">

              <div className="px-5 py-3 border-b border-white/5 flex items-center gap-2">

                <span className="text-blue-400 font-mono text-sm">
                  02
                </span>

                <span className="text-blue-400 font-semibold text-sm tracking-wide">
                  NORMAL TOURIST LIST
                </span>

              </div>

              <div className="overflow-x-auto">

                <table className="w-full text-sm">

                  <thead>

                    <tr className="text-xs text-slate-400 border-b border-white/5">

                      {[
                        "Digital ID",
                        "Name",
                        "Phone",
                        "Last Seen",
                        "Location",
                        "Status"
                      ].map((h) => (

                        <th
                          key={h}
                          className="px-4 py-3 text-left font-medium"
                        >
                          {h}
                        </th>

                      ))}

                    </tr>

                  </thead>

                  <tbody>

                    {tourists.slice(0, 6).map((t) => (

                      <tr
                        key={t.user_id}
                        className="border-b border-white/5"
                      >

                        <td className="px-4 py-3 text-slate-300">
                          {t.digital_id}
                        </td>

                        <td className="px-4 py-3">
                          {t.name}
                        </td>

                        <td className="px-4 py-3 text-slate-300">
                          {t.phone}
                        </td>

                        <td className="px-4 py-3 text-slate-400">

                          {t.last_seen
                            ? new Date(t.last_seen).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                              })
                            : "--"}

                        </td>

                        <td className="px-4 py-3 text-slate-300">
                          {t.location}
                        </td>

                        <td className="px-4 py-3">

                          <span className="text-emerald-400 text-xs flex items-center gap-1.5">

                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />

                            Active

                          </span>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              <div className="flex items-center justify-between px-5 py-3 text-xs">

                <span className="text-blue-400">
                  Total Active Tourists: {tourists.length}
                </span>

                <button
                  onClick={() => nav("/tourists")}
                  className="text-blue-400 hover:underline"
                >
                  View All
                </button>

              </div>

            </div>

          </div>

          {/* RIGHT SIDE */}

          <div className="col-span-12 lg:col-span-5 space-y-4">

            <Panel
              n="03"
              title="ACTIVE SOS ALERTS"
              color="red"
              onView={() => nav("/sos")}
            >

              {sos.slice(0, 3).map((s) => (

                <div
                  key={s.alert_id}
                  className="bg-red-950/40 border border-red-900/40 rounded-lg p-3 flex items-center justify-between"
                >

                  <div>

                    <div className="flex items-center gap-2 text-sm">

                      <MapPin className="w-4 h-4 text-red-400" />

                      <span className="font-semibold text-red-100">
                        ID: {s.digital_id}
                      </span>

                    </div>

                    <div className="text-xs text-slate-400 mt-0.5">
                      Location: {s.location}
                    </div>

                  </div>

                  <div className="flex flex-col items-end gap-2">

                    <span className="text-xs text-red-300">

                      {new Date(s.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}

                    </span>

                    <div className="flex gap-2">

                      <BtnRed icon={Phone}>
                        CALL
                      </BtnRed>

                      <BtnRed icon={Truck}>
                        DISPATCH
                      </BtnRed>

                    </div>

                  </div>

                </div>

              ))}

            </Panel>

            <Panel
              n="04"
              title="ANOMALIES / ALERTS"
              color="orange"
              onView={() => nav("/anomalies")}
            >

              {anomalies.slice(0, 3).map((a) => (

                <div
                  key={a.alert_id}
                  className="bg-orange-950/30 border border-orange-900/40 rounded-lg p-3 flex items-center justify-between"
                >

                  <div>

                    <div className="flex items-center gap-2 text-sm">

                      <AlertTriangle className="w-4 h-4 text-orange-400" />

                      <span className="font-semibold text-orange-100">
                        ID: {a.digital_id}
                      </span>

                    </div>

                    <div className="text-xs text-slate-400 mt-0.5">
                      {a.description}
                    </div>

                  </div>

                  <div className="flex flex-col items-end gap-2">

                    <span className="text-xs text-orange-300">

                      {new Date(a.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}

                    </span>

                    <div className="flex gap-2">

                      <BtnOrange icon={MessageSquare}>
                        MESSAGE
                      </BtnOrange>

                      <BtnOrange icon={Truck}>
                        DISPATCH
                      </BtnOrange>

                    </div>

                  </div>

                </div>

              ))}

            </Panel>

          </div>

        </div>

      </div>

    </div>

  );
}

function Panel({ n, title, color, onView, children }) {

  const c = {
    red: "border-red-900/50 text-red-400",
    orange: "border-orange-900/50 text-orange-400",
    purple: "border-purple-900/50 text-purple-400"
  }[color];

  return (

    <div className={`rounded-xl border ${c} bg-[#0F2440]`}>

      <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">

        <div className="flex items-center gap-2">

          <span className="font-mono text-sm">
            {n}
          </span>

          <span className="font-semibold text-sm tracking-wide">
            {title}
          </span>

        </div>

        <button
          onClick={onView}
          className="text-xs hover:underline"
        >
          View All
        </button>

      </div>

      <div className="p-3 space-y-2">
        {children}
      </div>

    </div>

  );
}

const BtnRed = ({ icon: I, children }) => (

  <button className="bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold px-3 py-1.5 rounded flex items-center gap-1">

    <I className="w-3 h-3" />

    {children}

  </button>

);

const BtnOrange = ({ icon: I, children }) => (

  <button className="bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-bold px-3 py-1.5 rounded flex items-center gap-1">

    <I className="w-3 h-3" />

    {children}

  </button>

);