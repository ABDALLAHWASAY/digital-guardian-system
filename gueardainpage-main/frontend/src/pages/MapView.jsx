import React, { useEffect, useState, useRef } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Polygon,
  useMap
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import L from "leaflet";

import axios from "axios";

import {
  Search,
  Activity
} from "lucide-react";

import { api, openWebSocket } from "../api";

import { PageHeader } from "./Tourists";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const HYDERABAD_CENTER = [17.385044, 78.486671];

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const focusedIcon = L.divIcon({
  className: "",
  iconSize: [56, 56],
  iconAnchor: [28, 28],
  html: `
    <div style="
      position: relative;
      width: 56px;
      height: 56px;
      display:flex;
      align-items:center;
      justify-content:center;
    ">

      <!-- animated pulse -->
      <div style="
        position:absolute;
        width:48px;
        height:48px;
        border-radius:999px;
        background:rgba(59,130,246,0.18);
        animation:pulse 2s infinite;
      "></div>

      <!-- glow ring -->
      <div style="
        position:absolute;
        width:34px;
        height:34px;
        border-radius:999px;
        background:rgba(59,130,246,0.28);
        backdrop-filter:blur(10px);
        border:2px solid rgba(255,255,255,0.75);
        box-shadow:
          0 0 18px rgba(59,130,246,0.75),
          0 0 32px rgba(59,130,246,0.35);
      "></div>

      <!-- center dot -->
      <div style="
        width:12px;
        height:12px;
        background:white;
        border-radius:999px;
        z-index:10;
        box-shadow:0 0 10px rgba(255,255,255,0.95);
      "></div>

    </div>

    <style>
      @keyframes pulse {
        0% {
          transform:scale(0.75);
          opacity:0.75;
        }

        70% {
          transform:scale(1.45);
          opacity:0;
        }

        100% {
          transform:scale(1.45);
          opacity:0;
        }
      }
    </style>
  `
});
function FlyTo({ pos }) {

  const map = useMap();

  const firstFly = useRef(true);

  useEffect(() => {

    if (
      pos &&
      Array.isArray(pos) &&
      pos[0] != null &&
      pos[1] != null
    ) {

      if (firstFly.current) {

        map.flyTo(pos, 19, {
          duration: 1.5
        });

        firstFly.current = false;

      } else {

        map.setView(pos, map.getZoom(), {
          animate: true
        });

      }

      setTimeout(() => {
        map.invalidateSize();
      }, 200);

    }

  }, [pos, map]);

  return null;
}
export default function MapView() {

  const [tourists, setTourists] = useState([]);

  const [zones, setZones] = useState([]);

  const [search, setSearch] = useState("");

  const [suggestions, setSuggestions] = useState([]);

  const [trackedTourist, setTrackedTourist] = useState(null);

  const [focusedPosition, setFocusedPosition] = useState(null);

  const [trail, setTrail] = useState([]);

  const [zoneAlert, setZoneAlert] = useState("");

  const intervalRef = useRef(null);

  const loadTourists = async () => {

    try {

      const data = await api.tourists();

      setTourists(data || []);

      const z = await api.zones();

      setZones(Array.isArray(z) ? z : []);

    } catch (err) {

      console.log("Tourists load failed", err);

    }

  };

  useEffect(() => {

    loadTourists();

    const refresh = setInterval(() => {

      loadTourists();

    }, 10000);

    return () => clearInterval(refresh);

  }, []);

  useEffect(() => {

    if (!search.trim()) {

      setSuggestions([]);

      return;

    }

    const q = search.toLowerCase();

    const filtered = tourists.filter(t =>

      t.digital_id?.toLowerCase().includes(q) ||

      t.name?.toLowerCase().includes(q)

    );

    setSuggestions(filtered);

  }, [search, tourists]);

  const startTracking = async (digitalId) => {

    try {

      const res = await axios.get(
        `${API}/admin/tourists/${digitalId}`
      );

      if (!res.data?.tourist) return;

      const tourist = res.data.tourist;

      setTrackedTourist(tourist);

              if (
          tourist.lat != null &&
          tourist.lng != null
        ) {
          setFocusedPosition([
            tourist.lat,
            tourist.lng
          ]);
        }

      setTrail([]);

              if (
          tourist.lat != null &&
          tourist.lng != null
        ) {
          setTrail([
            [tourist.lat, tourist.lng]
          ]);
        }

      if (intervalRef.current) {

        clearInterval(intervalRef.current);

      }

      intervalRef.current = setInterval(async () => {

        try {

          const r = await axios.get(
            `${API}/admin/tourists/${digitalId}`
          );

          if (!r.data?.tourist) return;

          const updated = r.data.tourist;

          setTrackedTourist(updated);

                      if (
              updated.lat != null &&
              updated.lng != null
            ) {
              setFocusedPosition([
                updated.lat,
                updated.lng
              ]);
            }


          setTrail(prev => {

                        if (
              updated.lat == null ||
              updated.lng == null
            ) return prev;

            const newTrail = [
              ...prev,
              [updated.lat, updated.lng]
            ];

            return newTrail.slice(-100);

          });

          if (
            updated.zone &&
            updated.zone !== "SAFE"
          ) {

            setZoneAlert(
              `⚠ ${updated.name} entered ${updated.zone} zone`
            );

            setTimeout(() => {

              setZoneAlert("");

            }, 5000);

          }

        } catch (err) {

          console.log("Tracking update failed", err);

        }

      }, 3000);

    } catch (err) {

      console.log("Tracking failed", err);

    }

  };

  useEffect(() => {

    const ws = openWebSocket((msg) => {

              if (
          msg.type === "location_update" &&
          trackedTourist
        ) {

        setTrackedTourist(prev => ({
          ...prev,
          lat: msg.data.lat,
          lng: msg.data.lng,
          zone: msg.data.zone
        }));

                if (
          msg.data.lat != null &&
          msg.data.lng != null
        ) {
          setFocusedPosition([
            msg.data.lat,
            msg.data.lng
          ]);
}

        setTrail(prev => {

                      if (
              msg.data.lat == null ||
              msg.data.lng == null
            ) return prev;

            const updated = [
              ...prev,
              [msg.data.lat, msg.data.lng]
            ];

          return updated.slice(-100);

        });

      }

    });

    return () => {

      ws.close();

      if (intervalRef.current) {

        clearInterval(intervalRef.current);

      }

    };

  }, []);

  return (

    <div className="p-6">

      <PageHeader title="Live Tourist Tracking" />

      {zoneAlert && (

        <div className="mb-4 bg-red-600 text-white p-4 rounded-xl font-semibold shadow-lg">

          {zoneAlert}

        </div>

      )}

      <div className="relative mb-4">

        <div className="flex items-center bg-[#111827]/90 border border-white/10 rounded-2xl px-4 py-3 shadow-2xl backdrop-blur-xl">

          <Search className="w-5 h-5 text-slate-400 mr-3" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Digital ID (Example: CITY-2015)"
            className="w-full outline-none bg-transparent text-white placeholder:text-slate-500"
          />

        </div>

        {suggestions.length > 0 && (

          <div className="absolute z-[9999] bg-white border w-full rounded-xl mt-1 shadow-lg max-h-60 overflow-auto">

            {suggestions.map((s) => (

              <div
                key={s.user_id}
                onClick={() => {

                  setSearch(s.digital_id);

                  setSuggestions([]);

                  startTracking(s.digital_id);

                }}
                className="p-3 hover:bg-gray-100 cursor-pointer border-b"
              >

                <div className="font-semibold">
                  {s.name}
                </div>

                <div className="text-sm text-gray-500">
                  {s.digital_id}
                </div>

              </div>

            ))}

          </div>

        )}

      </div>

      {trackedTourist && (

        <div className="bg-white p-4 rounded-2xl shadow-lg mb-4 flex flex-wrap gap-6">

          <div>

            <div className="text-gray-500 text-sm">
              Tourist
            </div>

            <div className="font-bold">
              {trackedTourist.name}
            </div>

          </div>

          <div>

            <div className="text-gray-500 text-sm">
              Digital ID
            </div>

            <div className="font-bold">
              {trackedTourist.digital_id}
            </div>

          </div>

          <div>

            <div className="text-gray-500 text-sm">
              Zone
            </div>

            <div className="font-bold">
              {trackedTourist.zone || "SAFE"}
            </div>

          </div>

          <div>

            <div className="text-gray-500 text-sm">
              Tracking
            </div>

            <div className="font-bold text-green-600 flex items-center gap-2">

              <Activity className="w-4 h-4" />

              LIVE

            </div>

          </div>

        </div>

      )}

      <div className="rounded-[28px] overflow-hidden border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">

        <MapContainer
          center={HYDERABAD_CENTER}
          zoom={15}
          className="h-[700px] w-full"
        >

        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap contributors &copy; CARTO'
        />

          <FlyTo pos={focusedPosition} />

          {zones.map((z, index) => (

            <Polygon
  key={index}
  positions={z.coordinates}
  pathOptions={{
    color:
      z.level === "RED"
        ? "#EF4444"
        : "#EAB308",

    fillColor:
      z.level === "RED"
        ? "#EF4444"
        : "#EAB308",

    fillOpacity: 0.22,
    weight: 3
  }}
>
  <Popup>
    <div className="p-2">
      <div className="font-bold text-base mb-1">
        {z.name}
      </div>

      <div className={`font-semibold ${
        z.level === "RED"
          ? "text-red-600"
          : "text-yellow-600"
      }`}>
        Danger Level: {z.level}
      </div>
    </div>
  </Popup>
</Polygon>

          ))}

          {trackedTourist?.lat != null &&
             trackedTourist?.lng != null && (

            <Marker
              position={[
                trackedTourist.lat,
                trackedTourist.lng
              ]}
              icon={focusedIcon}
            >

              <Popup>
  <div className="w-[220px] p-1">

    <div className="flex items-center gap-3 mb-4">
      <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-400/30">
        <span className="text-blue-600 font-bold text-lg">
          {trackedTourist.name?.charAt(0)}
        </span>
      </div>

      <div>
        <div className="font-bold text-lg text-slate-800">
          {trackedTourist.name}
        </div>

        <div className="text-xs text-slate-500">
          LIVE TRACKING ACTIVE
        </div>
      </div>
    </div>

    <div className="space-y-3 text-sm">

      <div className="flex items-center justify-between">
        <span className="text-slate-500">
          Digital ID
        </span>

        <span className="font-semibold text-slate-700">
          {trackedTourist.digital_id}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-slate-500">
          Phone
        </span>

        <span className="font-semibold text-slate-700">
          {trackedTourist.phone}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-slate-500">
          Zone
        </span>

        <span className={`font-bold ${
          trackedTourist.zone === "SAFE"
            ? "text-emerald-600"
            : "text-red-600"
        }`}>
          {trackedTourist.zone || "SAFE"}
        </span>
      </div>

    </div>
  </div>
</Popup>

            </Marker>

          )}

          {trail.length > 1 && (

             <Polyline
  positions={trail}
  pathOptions={{
    color: "#3B82F6",
    weight: 4,
    opacity: 0.75,
    lineCap: "round",
    lineJoin: "round",
    dashArray: "6, 10"
  }}
/>

          )}

        </MapContainer>

      </div>

    </div>

  );
}