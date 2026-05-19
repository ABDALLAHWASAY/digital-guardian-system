import React, { useEffect, useState } from "react";

import {
  NavLink,
  useNavigate,
  Outlet
} from "react-router-dom";

import {
  Shield,
  LayoutGrid,
  MapPin,
  Users,
  AlertTriangle,
  AlertOctagon,
  Clock,
  Truck,
  BarChart3,
  Settings as SettingsIcon,
  LogOut
} from "lucide-react";

import { useAuth } from "./auth";

const NAV = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutGrid
  },
  {
    to: "/map",
    label: "Map View",
    icon: MapPin
  },
  {
    to: "/tourists",
    label: "Tourist List",
    icon: Users
  },
  {
    to: "/sos",
    label: "SOS Alerts",
    icon: AlertTriangle
  },
  {
    to: "/anomalies",
    label: "Anomalies",
    icon: AlertOctagon
  },
  {
    to: "/history",
    label: "History Log",
    icon: Clock
  },
  {
    to: "/units",
    label: "Units",
    icon: Truck
  },
  {
    to: "/reports",
    label: "Reports",
    icon: BarChart3
  },
  {
    to: "/settings",
    label: "Settings",
    icon: SettingsIcon
  }
];

export default function Layout() {

  const { logout } = useAuth();

  const nav = useNavigate();

  const [now, setNow] = useState(new Date());

  useEffect(() => {

    const t = setInterval(() => {

      setNow(new Date());

    }, 1000);

    return () => clearInterval(t);

  }, []);

  return (

    <div className="flex h-screen bg-[#07162B] overflow-hidden">

      {/* SIDEBAR */}

      <aside
        className="w-64 bg-[#0B1A2F] text-white flex flex-col flex-shrink-0"
        data-testid="sidebar"
      >

        {/* LOGO */}

        <div className="px-5 py-6 flex items-center gap-3 border-b border-white/5">

          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 grid place-items-center">

            <Shield className="w-6 h-6 text-white" />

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

        {/* NAVIGATION */}

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">

          {NAV.map(({ to, label, icon: Icon }) => (

            <NavLink
              key={to}
              to={to}
              data-testid={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-blue-600 text-white font-medium shadow-lg shadow-blue-600/20"
                    : "text-slate-300 hover:bg-white/5"
                }`
              }
            >

              <Icon className="w-5 h-5" />

              <span>{label}</span>

            </NavLink>

          ))}

        </nav>

        {/* FOOTER */}

        <div className="px-4 py-4 border-t border-white/5">

          <div className="rounded-lg bg-white/5 p-3 mb-3">

            <div className="flex items-center gap-2 text-xs">

              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />

              <span className="text-white">
                System Status
              </span>

            </div>

            <div className="flex items-center gap-2 text-xs text-emerald-400 mt-1">

              <span className="w-1.5 h-1.5 rounded-full border border-emerald-400" />

              All Systems Operational

            </div>

            <div className="text-xs text-slate-400 mt-3">

              {now.toLocaleTimeString()}

            </div>

            <div className="text-xs text-slate-400">

              {now.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric"
              })}

            </div>

          </div>

          <button
            onClick={async () => {

              await logout();

              nav("/login");

            }}
            data-testid="btn-logout"
            className="flex items-center gap-3 px-2 py-2 text-slate-300 hover:text-white text-sm w-full"
          >

            <LogOut className="w-5 h-5" />

            Logout

          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="flex-1 overflow-y-auto bg-[#07162B]">

        <div className="min-h-screen bg-[#07162B]">

          <Outlet />

        </div>

      </main>

    </div>

  );
}