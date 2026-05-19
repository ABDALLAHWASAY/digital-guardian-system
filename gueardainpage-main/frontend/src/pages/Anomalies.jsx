import React, { useEffect, useState } from "react";
import { Search, Filter, RefreshCw, MessageSquare, Phone, Truck, AlertTriangle, MapPin, Activity, Shield, Move } from "lucide-react";
import { api, openWebSocket } from "../api";
import { PageHeader } from "./Tourists";

const sevColor = { High: "bg-red-50 text-red-700", Medium: "bg-orange-50 text-orange-700", Low: "bg-blue-50 text-blue-700" };
const typeIcon = (t) => t.includes("Movement") ? Move : t.includes("Red") ? Shield : Activity;

export default function Anomalies() {
  const [data, setData] = useState([]);
  const [q, setQ] = useState("");
  const load = () => api.anomalies().then(setData);
  useEffect(() => { load(); const ws = openWebSocket((m) => { if (m.type?.startsWith("anomaly_")) load(); }); return () => ws.close(); }, []);
  const dispatch = async (id) => { await api.resolveAnomaly(id); load(); };
  const list = data.filter(a => !q || a.digital_id.toLowerCase().includes(q.toLowerCase()) || a.location.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="p-8" data-testid="anomalies-page">
      <PageHeader title="Anomalies" subtitle="AI detected unusual activities and safety violations" />
      <div className="dg-card p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-orange-600"><AlertTriangle className="w-5 h-5" />Anomalies / Alerts ({list.length})</h2>
          <div className="flex items-center gap-3">
            <div className="relative w-80"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by Digital ID or Location..." className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm" data-testid="anomaly-search" /></div>
            <button className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm flex items-center gap-2"><Filter className="w-4 h-4" />Filter</button>
            <button onClick={load} className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm flex items-center gap-2"><RefreshCw className="w-4 h-4" />Refresh</button>
          </div>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-orange-50/40"><tr className="text-slate-600">{["Alert ID","Digital ID","Type","Description","Location","Detected Time","Severity","Actions"].map(h => <th key={h} className="px-4 py-3 text-left font-medium text-xs">{h}</th>)}</tr></thead>
          <tbody>{list.map(a => { const Icon = typeIcon(a.type); return (
            <tr key={a.alert_id} className="border-b border-slate-50 hover:bg-orange-50/20">
              <td className="px-4 py-5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-orange-100 grid place-items-center"><AlertTriangle className="w-5 h-5 text-orange-500" /></div><span className="font-semibold text-orange-600">{a.alert_id}</span></div></td>
              <td className="px-4 py-5"><div className="font-semibold">{a.digital_id}</div><div className="text-xs text-slate-500">{a.name}</div></td>
              <td className="px-4 py-5"><div className="flex items-center gap-1.5"><Icon className="w-4 h-4 text-purple-500" /><span className="text-xs">{a.type}</span></div></td>
              <td className="px-4 py-5 text-xs text-slate-600 max-w-xs">{a.description}</td>
              <td className="px-4 py-5 text-xs"><div className="flex items-start gap-1"><MapPin className="w-3 h-3 mt-0.5" /><span>{a.location}</span></div></td>
              <td className="px-4 py-5"><div>{new Date(a.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div><div className="text-xs text-slate-500">20 May 2025</div></td>
              <td className="px-4 py-5"><span className={`inline-flex px-2.5 py-1 text-xs rounded ${sevColor[a.severity]}`}>{a.severity}</span></td>
              <td className="px-4 py-5"><div className="flex flex-col gap-2"><div className="flex gap-2"><button className="border border-slate-200 hover:bg-slate-50 text-xs px-3 py-1.5 rounded flex items-center gap-1.5"><MessageSquare className="w-3 h-3" />Message</button><button className="border border-slate-200 hover:bg-slate-50 text-xs px-3 py-1.5 rounded flex items-center gap-1.5"><Phone className="w-3 h-3" />Call</button></div><button onClick={() => dispatch(a.alert_id)} className="bg-orange-500 hover:bg-orange-600 text-white text-xs px-3 py-1.5 rounded flex items-center gap-1.5" data-testid={`anom-dispatch-${a.alert_id}`}><Truck className="w-3 h-3" />Dispatch</button></div></td>
            </tr>
          )})}</tbody>
        </table></div>
        <div className="text-sm text-slate-500 pt-4">Showing 1 to {list.length} of {list.length} anomalies</div>
      </div>
    </div>
  );
}
