import React, { useEffect, useState } from "react";
import { FileText, AlertTriangle, AlertOctagon, Truck, Filter, Download, ArrowUp, ArrowDown, MoreVertical } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { api } from "../api";
import { PageHeader, Pagination } from "./Tourists";

export default function Reports() {
  const [data, setData] = useState(null);
  useEffect(() => { api.reports().then(setData); }, []);
  if (!data) return <div className="p-8">Loading...</div>;

  const pie = [{ name: "SOS Alerts", value: data.by_type.sos, color: "#DC2626" }, { name: "Anomalies", value: data.by_type.anomalies, color: "#F97316" }];
  const total = pie.reduce((s, p) => s + p.value, 0);

  return (
    <div className="p-8" data-testid="reports-page">
      <PageHeader title="Reports" subtitle="Generate and analyze safety and operational reports" />
      <div className="dg-card p-5 mb-6">
        <div className="flex items-end justify-between gap-4">
          <div className="flex gap-4">
            <div><label className="text-xs text-slate-500">Report Type</label><select className="block mt-1 px-4 py-2.5 border border-slate-200 rounded-lg text-sm w-56"><option>All Reports</option></select></div>
            <div><label className="text-xs text-slate-500">Date Range</label><select className="block mt-1 px-4 py-2.5 border border-slate-200 rounded-lg text-sm w-56"><option>📅 13 May 2025 - 20 May 2025</option></select></div>
          </div>
          <div className="flex gap-3"><button className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm flex items-center gap-2"><Filter className="w-4 h-4" />Filter</button>
          <button className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm flex items-center gap-2"><FileText className="w-4 h-4" />Generate Report</button></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Stat icon={FileText} label="Total Reports Generated" value={data.stats.total_reports} trend={data.trends.reports} color="text-blue-600 bg-blue-50" />
        <Stat icon={AlertTriangle} label="SOS Alerts Reported" value={data.stats.sos_reported} trend={data.trends.sos} color="text-red-600 bg-red-50" />
        <Stat icon={AlertOctagon} label="Anomalies Detected" value={data.stats.anomalies_detected} trend={data.trends.anomalies} color="text-amber-600 bg-amber-50" />
        <Stat icon={Truck} label="Unit Activities Logged" value={data.stats.unit_activities} trend={data.trends.units} color="text-emerald-600 bg-emerald-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 dg-card p-6">
          <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">Incidents Overview</h3><select className="px-3 py-1.5 border border-slate-200 rounded text-xs"><option>Daily</option></select></div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.timeline}><CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" /><XAxis dataKey="date" stroke="#94A3B8" fontSize={12} /><YAxis stroke="#94A3B8" fontSize={12} /><Tooltip /><Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="sos" stroke="#DC2626" strokeWidth={2} dot={{ r: 4 }} name="SOS Alerts" />
              <Line type="monotone" dataKey="anomalies" stroke="#F97316" strokeWidth={2} dot={{ r: 4 }} name="Anomalies" />
              <Line type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} name="Resolved" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="dg-card p-6">
          <h3 className="font-semibold mb-4">Incidents by Type</h3>
          <div className="relative"><ResponsiveContainer width="100%" height={220}>
            <PieChart><Pie data={pie} dataKey="value" innerRadius={60} outerRadius={90} startAngle={90} endAngle={450}>{pie.map((p, i) => <Cell key={i} fill={p.color} />)}</Pie></PieChart>
          </ResponsiveContainer><div className="absolute inset-0 grid place-items-center pointer-events-none"><div className="text-center"><div className="text-xs text-slate-500">Total</div><div className="text-2xl font-bold">{total}</div></div></div></div>
          <div className="space-y-2 text-sm mt-4">{pie.map(p => (<div key={p.name} className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: p.color }} />{p.name}</div><span className="font-semibold">{p.value} ({((p.value / total) * 100).toFixed(1)}%)</span></div>))}</div>
        </div>
      </div>

      <div className="dg-card p-6">
        <h3 className="font-semibold mb-4">Recent Reports</h3>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-slate-100 text-slate-500">{["Report Name","Type","Date Range","Generated On","Generated By","Format","Actions"].map(h => <th key={h} className="px-4 py-3 text-left font-medium text-xs">{h}</th>)}</tr></thead>
          <tbody>{data.reports.map((r, i) => (
            <tr key={i} className="border-b border-slate-50">
              <td className="px-4 py-4 font-medium">{r.name}</td>
              <td className="px-4 py-4 text-slate-600">{r.type}</td>
              <td className="px-4 py-4 text-slate-600">{r.date_range}</td>
              <td className="px-4 py-4 text-slate-600">{r.generated_on}</td>
              <td className="px-4 py-4">{r.generated_by}</td>
              <td className="px-4 py-4"><span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${r.format === "PDF" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>📄 {r.format}</span></td>
              <td className="px-4 py-4"><div className="flex items-center gap-2"><button className="p-1.5 border border-slate-200 hover:bg-slate-50 rounded"><Download className="w-4 h-4 text-slate-600" /></button><button className="p-1.5 hover:bg-slate-100 rounded"><MoreVertical className="w-4 h-4 text-slate-400" /></button></div></td>
            </tr>
          ))}</tbody>
        </table>
        <div className="flex items-center justify-between pt-4 text-sm text-slate-500"><span>Showing 1 to 5 of 28 reports</span><Pagination /></div>
      </div>
    </div>
  );
}

const Stat = ({ icon: Icon, label, value, trend, color }) => (
  <div className="dg-stat-card flex items-start gap-4">
    <div className={`w-12 h-12 rounded-xl grid place-items-center ${color}`}><Icon className="w-6 h-6" /></div>
    <div><div className="text-xs text-slate-500">{label}</div><div className="text-3xl font-bold text-slate-900">{value}</div><div className={`text-xs flex items-center gap-1 ${trend >= 0 ? "text-emerald-600" : "text-red-600"}`}>{trend >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}{Math.abs(trend)}% from last week</div></div>
  </div>
);
