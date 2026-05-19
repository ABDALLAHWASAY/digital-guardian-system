import React, { useState } from "react";
import { Save } from "lucide-react";
import { useAuth } from "../auth";
import { PageHeader } from "./Tourists";

export default function Settings() {
  const { user } = useAuth();
  const [tab, setTab] = useState("profile");
  const tabs = [["profile", "Profile"], ["notifications", "Notifications"], ["security", "Security"], ["system", "System"]];

  return (
    <div className="p-8" data-testid="settings-page">
      <PageHeader title="Settings" subtitle="Manage your account and system preferences" />
      <div className="dg-card overflow-hidden">
        <div className="border-b border-slate-100 flex">{tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-6 py-4 text-sm font-medium border-b-2 transition ${tab === k ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800"}`}>{l}</button>
        ))}</div>
        <div className="p-8 max-w-3xl">
          {tab === "profile" && (
            <div className="space-y-5">
              <div className="flex items-center gap-4 mb-6"><img src={user?.picture || "https://i.pravatar.cc/150?u=officeradmin"} className="w-20 h-20 rounded-full object-cover" alt="" /><button className="px-4 py-2 border border-slate-200 rounded-lg text-sm hover:bg-slate-50">Change photo</button></div>
              {[["Full Name", user?.name || "Officer Admin"], ["Email", user?.email || "admin@digitalguardian.com"], ["Role", user?.role || "Admin"], ["Department", "Control Room"]].map(([l, v]) => (
                <div key={l}><label className="text-sm font-medium text-slate-700">{l}</label><input defaultValue={v} className="mt-1 w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm" /></div>
              ))}
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm flex items-center gap-2"><Save className="w-4 h-4" />Save Changes</button>
            </div>
          )}
          {tab === "notifications" && (
            <div className="space-y-5">
              {["Email alerts for new SOS", "SMS alerts for high-priority anomalies", "Daily summary report", "System status notifications"].map(l => (
                <label key={l} className="flex items-center justify-between p-4 border border-slate-100 rounded-lg"><div><div className="text-sm font-medium">{l}</div><div className="text-xs text-slate-500 mt-1">Receive notifications via your preferred channel</div></div><input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-600" /></label>
              ))}
            </div>
          )}
          {tab === "security" && (
            <div className="space-y-5">
              <div><label className="text-sm font-medium">Current Password</label><input type="password" className="mt-1 w-full px-3 py-2.5 border border-slate-200 rounded-lg" /></div>
              <div><label className="text-sm font-medium">New Password</label><input type="password" className="mt-1 w-full px-3 py-2.5 border border-slate-200 rounded-lg" /></div>
              <div><label className="text-sm font-medium">Confirm New Password</label><input type="password" className="mt-1 w-full px-3 py-2.5 border border-slate-200 rounded-lg" /></div>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm">Update Password</button>
            </div>
          )}
          {tab === "system" && (
            <div className="space-y-5">
              <div><label className="text-sm font-medium">Backend API URL</label><input defaultValue={process.env.REACT_APP_BACKEND_URL} readOnly className="mt-1 w-full px-3 py-2.5 border border-slate-200 rounded-lg bg-slate-50 text-slate-500" /></div>
              <div><label className="text-sm font-medium">Map Refresh Interval (seconds)</label><input type="number" defaultValue={5} className="mt-1 w-full px-3 py-2.5 border border-slate-200 rounded-lg" /></div>
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-lg text-sm text-emerald-800">● All Systems Operational</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
