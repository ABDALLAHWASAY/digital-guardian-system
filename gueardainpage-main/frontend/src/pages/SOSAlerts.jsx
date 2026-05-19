import React, { useEffect, useState } from "react";
import { Search, Filter, RefreshCw, Phone, Truck, MapPin, AlertTriangle, MoreVertical, ArrowUpRight, User } from "lucide-react";
import { api, openWebSocket } from "../api";
import { PageHeader } from "./Tourists";

const ago = (iso) => { const m = Math.floor((Date.now() - new Date(iso)) / 60000); return m < 1 ? "just now" : `${m} min ago`; };

export default function SOSAlerts() {
  const [data, setData] = useState([]);
  const [q, setQ] = useState("");
  const load = () => api.sos().then(setData);
  useEffect(() => { load(); const ws = openWebSocket((m) => { if (m.type?.startsWith("sos_")) load(); }); return () => ws.close(); }, []);
  const dispatch = async (id) => { await api.resolveSos(id); load(); };
  const list = data.filter(s => !q || s.digital_id.toLowerCase().includes(q.toLowerCase()) || s.location.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="p-8" data-testid="sos-page">
      <PageHeader title="SOS Alerts" subtitle="Active emergency alerts raised by tourists" />
      <div className="dg-card p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-red-600"><AlertTriangle className="w-5 h-5" />Active SOS Alerts ({list.length})</h2>
          <div className="flex items-center gap-3">
            <div className="relative w-80"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by Digital ID or Location..." className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm" data-testid="sos-search" /></div>
            <button className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm flex items-center gap-2"><Filter className="w-4 h-4" />Filter</button>
            <button onClick={load} className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm flex items-center gap-2" data-testid="sos-refresh"><RefreshCw className="w-4 h-4" />Refresh</button>
          </div>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="border-b border-red-100 text-red-500">{["Alert ID","Digital ID","Location","Time","Alert Type","Priority","Actions","Image"].map(h => <th key={h} className="px-4 py-3 text-left font-medium text-xs">{h}</th>)}</tr></thead>
          <tbody>{list.map(s => (
            <tr key={s.alert_id} className="border-b border-slate-50 hover:bg-red-50/30">
              <td className="px-4 py-5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-red-500 grid place-items-center text-white animate-pulse"><AlertTriangle className="w-5 h-5" /></div><span className="font-semibold text-red-600">{s.alert_id}</span></div></td>
              <td className="px-4 py-5"><div className="font-semibold">{s.digital_id}</div><div className="text-xs text-slate-500">{s.name}</div></td>
              <td className="px-4 py-5"><div className="flex items-start gap-1"><MapPin className="w-3 h-3 text-red-500 mt-0.5" /><div><div>{s.location}</div><button className="text-xs text-red-600 hover:underline">View on Map</button></div></div></td>
              <td className="px-4 py-5"><div>{new Date(s.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div><div className="text-xs text-slate-500">20 May 2025</div><div className="text-xs text-red-500 bg-red-50 inline-block px-1.5 py-0.5 rounded mt-1">{ago(s.created_at)}</div></td>
              <td className="px-4 py-5"><div className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 text-xs px-2.5 py-1 rounded"><User className="w-3 h-3" />Manual SOS</div><div className="text-xs text-slate-500 mt-1">User Triggered</div></td>
              <td className="px-4 py-5"><span className="inline-flex items-center gap-1 bg-red-50 text-red-700 text-xs px-2 py-1 rounded"><ArrowUpRight className="w-3 h-3" />High</span></td>
              <td className="px-4 py-5"><div className="flex flex-col gap-2"><button className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded flex items-center gap-1.5"><Phone className="w-3 h-3" />Call</button><button onClick={() => dispatch(s.alert_id)} className="border border-slate-200 hover:bg-slate-50 text-xs px-3 py-1.5 rounded flex items-center gap-1.5" data-testid={`dispatch-${s.alert_id}`}><Truck className="w-3 h-3" />Dispatch</button></div></td>
              <td className="px-4 py-5"><img src={s.image} alt="" className="w-12 h-12 rounded object-cover" /></td>
            </tr>
          ))}</tbody>
        </table></div>
        <div className="text-sm text-slate-500 pt-4">Showing 1 to {list.length} of {list.length} alerts</div>
      </div>
    </div>
  );
}
