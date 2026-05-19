import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import { ToastProvider } from "./toast";
import Layout from "./Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tourists from "./pages/Tourists";
import SOSAlerts from "./pages/SOSAlerts";
import Anomalies from "./pages/Anomalies";
import Units from "./pages/Units";
import History from "./pages/History";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import MapView from "./pages/MapView";

function Protected({ children }) {
  const { user } = useAuth();

  if (user === undefined) {
    return (
      <div className="min-h-screen grid place-items-center text-slate-500">
        Loading...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return children;
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* LOGIN */}
            <Route path="/login" element={<Login />} />

            {/* MAIN APP (PROTECTED) */}
            <Route element={<Layout />}>
              <Route path="/map" element={<MapView />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tourists" element={<Tourists />} />
              <Route path="/sos" element={<SOSAlerts />} />
              <Route path="/anomalies" element={<Anomalies />} />
              <Route path="/units" element={<Units />} />
              <Route path="/history" element={<History />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            {/* DEFAULT ROUTE → YOUR REAL UI */}
            <Route path="/" element={<Navigate to="/map" replace />} />

            {/* FALLBACK */}
            <Route path="*" element={<Navigate to="/map" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;