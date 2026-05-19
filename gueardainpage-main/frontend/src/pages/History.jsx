import React, { useEffect, useState } from "react";
import { Search, Filter, Download, ChevronsUpDown, AlertTriangle, MapPin } from "lucide-react";
import { api } from "../api";
import { PageHeader, Pagination } from "./Tourists";

export default function History() {
  const [data, setData] = useState([]);
  const [q, setQ] = useState("");
  useEffect(() => { api.history().then(setData); }, []);
  const list = data.filter(h => !q || h.digital_id.toLowerCase().includes(q.toLowerCase()) || h.location.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="p-8" data-testid="history-page">
      <PageHeader title="History Log" subtitle="View and manage resolved alerts and incident history" />
      <div className="dg-card p-6">
        <div className="flex items-center gap-3 mb-5">
          <select className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm"><option>13 May 2025 - 20 May 2025</option></select>
          <select className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm"><option>All Types</option></select>
          <select className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm"><option>All Status</option></select>
          <div className="relative flex-1"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by Digital ID or Location..." className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm" /></div>
          <button className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm flex items-center gap-2"><Filter className="w-4 h-4" />Filter</button>
          <button className="px-4 py-2.5 border border-blue-200 text-blue-600 hover:bg-blue-50 rounded-lg text-sm flex items-center gap-2"><Download className="w-4 h-4" />Export</button>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="border-b border-slate-100 text-slate-500">{["Log ID","Type","Digital ID","Name","Location","Time","Status","Resolved By","Resolution Time","Actions"].map(h => <th key={h} className="px-3 py-3 text-left font-medium text-xs"><div className="flex items-center gap-1">{h}<ChevronsUpDown className="w-3 h-3" /></div></th>)}</tr></thead>
          <tbody>{list.map(h => (
            <tr key={h.log_id} className="border-b border-slate-50 hover:bg-slate-50/50">
              <td className="px-3 py-4 text-slate-700">{h.log_id}</td>
              <td className="px-3 py-4"><div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs ${h.type === "SOS Alert" ? "bg-red-50 text-red-700" : "bg-orange-50 text-orange-700"}`}><AlertTriangle className="w-3 h-3" />{h.type}</div>{h.subtype && <div className="text-xs text-slate-500 mt-1">({h.subtype})</div>}</td>
              <td className="px-3 py-4">{h.digital_id}</td>
              <td className="px-3 py-4">{h.name}</td>
              <td className="px-3 py-4"><span className="flex items-center gap-1 text-sm"><MapPin className="w-3 h-3 text-slate-400" />{h.location}</span></td>
              <td className="px-3 py-4 text-sm"><div>{h.date || "20 May 2025"}</div><div className="text-xs text-slate-500">{h.time}</div></td>
              <td className="px-3 py-4"><span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded text-xs">Resolved</span></td>
              <td className="px-3 py-4">{h.resolved_by}</td>
              <td className="px-3 py-4 text-sm"><div>{h.date || "20 May 2025"}</div><div className="text-xs text-slate-500">{h.resolution_time}</div></td>
              <td className="px-3 py-4"><button className="text-blue-600 border border-blue-200 hover:bg-blue-50 px-3 py-1.5 rounded text-xs">View Details</button></td>
            </tr>
          ))}</tbody>
        </table></div>
        <div className="flex items-center justify-between pt-4 text-sm text-slate-500"><span>Showing 1 to {Math.min(list.length, 8)} of {list.length} entries</span><Pagination /></div>
      </div>
    </div>
  );
}
