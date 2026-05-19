import React, { useEffect, useState } from "react";
import { Search, Filter, Plus, Truck, Bike, Plane, ChevronsUpDown, MapPin, MoreVertical } from "lucide-react";
import { api } from "../api";
import { PageHeader } from "./Tourists";

const typeIcon = { "Patrol Vehicle": Truck, "Response Vehicle": Truck, "Bike Patrol": Bike, "Drone Unit": Plane };
const typeColor = ["bg-blue-100 text-blue-700","bg-red-100 text-red-700","bg-emerald-100 text-emerald-700","bg-orange-100 text-orange-700","bg-purple-100 text-purple-700","bg-cyan-100 text-cyan-700","bg-amber-100 text-amber-700","bg-pink-100 text-pink-700"];
const ago = (iso) => { const m = Math.floor((Date.now() - new Date(iso)) / 60000); return m < 1 ? "just now" : `${m} min ago`; };

export default function Units() {
  const [data, setData] = useState([]);
  useEffect(() => { api.units().then(setData); }, []);
  const stats = {
    total: data.length,
    avail: data.filter(u => u.status === "Available").length,
    busy: data.filter(u => u.status === "Busy").length,
  };
  const onDuty = stats.total - stats.busy;

  return (
    <div className="p-8" data-testid="units-page">
      <PageHeader title="Units" subtitle="View and manage all available response units" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Stat label="Total Units" value={stats.total} sub="All units registered" color="bg-blue-50 text-blue-600" icon="👥" />
        <Stat label="Available Units" value={stats.avail} sub="Currently available" color="bg-emerald-50 text-emerald-600" icon="✓" />
        <Stat label="On Duty" value={onDuty} sub="Active in operations" color="bg-amber-50 text-amber-600" icon="●" />
        <Stat label="Busy Units" value={stats.busy} sub="Currently engaged" color="bg-red-50 text-red-600" icon="!" />
      </div>
      <div className="dg-card p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="relative w-96"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input placeholder="Search by Unit ID, Name or Type..." className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm" /></div>
          <div className="flex items-center gap-3">
            <select className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm"><option>All Types</option></select>
            <select className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm"><option>All Status</option></select>
            <button className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm flex items-center gap-2"><Filter className="w-4 h-4" />Filter</button>
            <button className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm flex items-center gap-2"><Plus className="w-4 h-4" />Add Unit</button>
          </div>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="border-b border-slate-100 text-slate-500">{["Unit ID","Unit Name","Type","Team Leader","Status","Location","Last Updated","Actions"].map(h => <th key={h} className="px-4 py-3 text-left font-medium text-xs"><div className="flex items-center gap-1">{h}{(h==="Unit ID"||h==="Status") && <ChevronsUpDown className="w-3 h-3" />}</div></th>)}</tr></thead>
          <tbody>{data.map((u, i) => { const Icon = typeIcon[u.type] || Truck; return (
            <tr key={u.unit_id} className="border-b border-slate-50 hover:bg-slate-50/50">
              <td className="px-4 py-5"><div className="flex items-center gap-3"><div className={`w-10 h-10 rounded-full ${typeColor[i % typeColor.length]} grid place-items-center`}><Icon className="w-5 h-5" /></div><span className="font-medium">{u.unit_id}</span></div></td>
              <td className="px-4 py-5">{u.name}</td>
              <td className="px-4 py-5 text-slate-600">{u.type}</td>
              <td className="px-4 py-5"><div className="flex items-center gap-2"><img src={u.image} alt="" className="w-8 h-8 rounded-full object-cover" /><div><div className="text-sm">{u.team_leader}</div><div className="text-xs text-slate-500">{u.type === "Drone Unit" ? "Operator" : "Officer"}</div></div></div></td>
              <td className="px-4 py-5"><span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${u.status === "Available" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}><span className={`w-1.5 h-1.5 rounded-full ${u.status === "Available" ? "bg-emerald-500" : "bg-red-500"}`} />{u.status}</span></td>
              <td className="px-4 py-5"><span className="flex items-center gap-1 text-sm"><MapPin className="w-3 h-3 text-slate-400" />{u.location}</span></td>
              <td className="px-4 py-5 text-slate-500 text-sm">{ago(u.last_updated)}</td>
              <td className="px-4 py-5"><div className="flex items-center gap-2"><button className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded text-xs">View</button><button className="p-1.5 hover:bg-slate-100 rounded"><MoreVertical className="w-4 h-4 text-slate-400" /></button></div></td>
            </tr>
          )})}</tbody>
        </table></div>
        <div className="flex items-center justify-between pt-4 text-sm text-slate-500"><span>Showing 1 to {data.length} of {data.length} units</span></div>
      </div>
    </div>
  );
}

const Stat = ({ label, value, sub, color, icon }) => (
  <div className="dg-stat-card flex items-start gap-4">
    <div className={`w-12 h-12 rounded-xl grid place-items-center text-2xl ${color}`}>{icon}</div>
    <div><div className="text-xs text-slate-500">{label}</div><div className="text-3xl font-bold text-slate-900">{value}</div><div className="text-xs text-slate-400">{sub}</div></div>
  </div>
);
