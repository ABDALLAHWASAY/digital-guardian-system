import React, { useEffect, useState } from "react";
import { Search, Filter, Download, MoreVertical, MapPin } from "lucide-react";
import { api } from "../api";

const initials = (name) => name.split(" ").map(s => s[0]).join("").slice(0, 2).toUpperCase();
const colors = ["bg-blue-100 text-blue-700","bg-emerald-100 text-emerald-700","bg-purple-100 text-purple-700","bg-amber-100 text-amber-700","bg-rose-100 text-rose-700","bg-cyan-100 text-cyan-700"];

export default function Tourists() {
  const [data, setData] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => { api.tourists().then(setData); }, []);
  const list = data.filter(t => !q || t.name.toLowerCase().includes(q.toLowerCase()) || t.digital_id.toLowerCase().includes(q.toLowerCase()) || t.phone.includes(q));

  return (
    <div className="p-8" data-testid="tourists-page">
      <PageHeader title="Tourist List" subtitle="View and manage all registered tourists" />
      <div className="dg-card p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-800"><span className="w-7 h-7 rounded bg-blue-100 grid place-items-center text-blue-600 text-xs">👥</span>Tourist List</h2>
          <div className="flex items-center gap-3">
            <div className="relative w-80"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input data-testid="tourists-search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search by Digital ID, Name or Phone..." className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" /></div>
            <button className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-50"><Filter className="w-4 h-4" />Filter</button>
            <button className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm flex items-center gap-2"><Download className="w-4 h-4" />Export</button>
          </div>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="border-b border-slate-100 text-slate-500">{["Digital ID","Name","Phone","Location","Last Seen","Status","Image","Action"].map(h => <th key={h} className="px-4 py-3 text-left font-medium text-xs">{h}</th>)}</tr></thead>
          <tbody>{list.map((t, i) => (
            <tr key={t.user_id} className="border-b border-slate-50 hover:bg-slate-50/50">
              <td className="px-4 py-4"><div className="flex items-center gap-3"><div className={`w-8 h-8 rounded-full grid place-items-center text-xs font-semibold ${colors[i % colors.length]}`}>{initials(t.name)}</div><span className="font-medium">{t.digital_id}</span></div></td>
              <td className="px-4 py-4">{t.name}</td>
              <td className="px-4 py-4 text-blue-600">{t.phone}</td>
              <td className="px-4 py-4"><span className="text-blue-600 flex items-center gap-1"><MapPin className="w-3 h-3" />{t.location}</span></td>
              <td className="px-4 py-4 text-slate-500"><div>{new Date(t.last_seen).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div><div className="text-xs">20 May 2025</div></td>
              <td className="px-4 py-4"><span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 text-xs rounded"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active</span></td>
              <td className="px-4 py-4"><img src={t.image} alt="" className="w-10 h-10 rounded object-cover" /></td>
              <td className="px-4 py-4"><button className="p-1.5 hover:bg-slate-100 rounded"><MoreVertical className="w-4 h-4 text-slate-400" /></button></td>
            </tr>
          ))}</tbody>
        </table></div>
        <div className="flex items-center justify-between pt-4 text-sm text-slate-500"><span>Showing 1 to {Math.min(list.length, 8)} of {list.length} entries</span><Pagination /></div>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle }) {
  return (<div className="mb-6"><h1 className="text-2xl font-bold text-slate-900">{title}</h1><p className="text-sm text-slate-500 mt-1">{subtitle}</p></div>);
}

export function Pagination() {
  return (<div className="flex items-center gap-1"><button className="w-8 h-8 grid place-items-center rounded border border-slate-200 hover:bg-slate-50">‹</button>{[1,2,3].map(p => <button key={p} className={`w-8 h-8 rounded text-sm ${p===1?"bg-blue-600 text-white":"border border-slate-200 hover:bg-slate-50"}`}>{p}</button>)}<span className="px-2">...</span><button className="w-8 h-8 rounded border border-slate-200 text-sm">16</button><button className="w-8 h-8 grid place-items-center rounded border border-slate-200 hover:bg-slate-50">›</button></div>);
}
