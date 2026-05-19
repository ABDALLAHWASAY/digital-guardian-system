import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { AlertTriangle, ShieldAlert, X, MapPin } from "lucide-react";
import { openWebSocket } from "./api";

const ToastCtx = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [feed, setFeed] = useState([]); // last 30 events for the bell dropdown

  const push = useCallback((t) => {
    const id = Date.now() + Math.random();
    const item = { id, ...t, time: new Date().toISOString() };
    setToasts(prev => [...prev, item].slice(-5));
    setFeed(prev => [item, ...prev].slice(0, 30));
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 7000);
  }, []);

  const dismiss = (id) => setToasts(prev => prev.filter(x => x.id !== id));
  const clearFeed = () => setFeed([]);

  useEffect(() => {
    const ws = openWebSocket((msg) => {
      if (msg.type === "sos_new") {
        push({ kind: "sos", title: "🚨 SOS ALERT", body: `${msg.data.name} (${msg.data.digital_id}) — ${msg.data.location}`, ref: msg.data });
      } else if (msg.type === "anomaly_new") {
        const isZone = (msg.data.type || "").toLowerCase().includes("zone");
        push({
          kind: isZone ? "zone" : "anomaly",
          title: isZone ? `⚠️ ${msg.data.type}` : `🤖 ${msg.data.type}`,
          body: `${msg.data.name} (${msg.data.digital_id}) — ${msg.data.description}`,
          ref: msg.data,
        });
      } else if (msg.type === "location_update" && msg.data.zone && msg.data.zone !== "SAFE") {
        // Live zone breach as the location arrives — instant feedback
        push({
          kind: "zone",
          title: `📍 Entered ${msg.data.zone} Zone`,
          body: `${msg.data.name || msg.data.digital_id || "Tourist"} crossed into ${msg.data.zone} zone`,
          ref: msg.data,
        });
      }
    });
    return () => ws.close();
  }, [push]);

  return (
    <ToastCtx.Provider value={{ push, feed, clearFeed }}>
      {children}
      <div className="fixed top-6 right-6 z-[2000] flex flex-col gap-2 pointer-events-none" data-testid="toast-stack">
        {toasts.map(t => (
          <div key={t.id} className={`pointer-events-auto min-w-[320px] max-w-md rounded-lg shadow-2xl border-l-4 bg-white p-4 flex gap-3 items-start animate-[slideIn_.3s_ease-out] ${
            t.kind === "sos" ? "border-red-500" : t.kind === "zone" ? "border-orange-500" : "border-amber-500"
          }`} data-testid={`toast-${t.kind}`}>
            <div className={`w-9 h-9 rounded-full grid place-items-center flex-shrink-0 ${
              t.kind === "sos" ? "bg-red-100 text-red-600" : t.kind === "zone" ? "bg-orange-100 text-orange-600" : "bg-amber-100 text-amber-600"
            }`}>
              {t.kind === "sos" ? <ShieldAlert className="w-5 h-5" /> : t.kind === "zone" ? <MapPin className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-slate-900">{t.title}</div>
              <div className="text-xs text-slate-600 mt-0.5">{t.body}</div>
            </div>
            <button onClick={() => dismiss(t.id)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
      <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity:0 } to { transform: translateX(0); opacity:1 } }`}</style>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
