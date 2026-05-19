import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Shield, User, Lock, Eye, EyeOff, LogIn, ShieldCheck, Users as UsersIcon, BarChart3 } from "lucide-react";
import { useAuth } from "../auth";

export default function Login() {
  const { user, login, loginGoogle } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState("admin@digitalguardian.com");
  const [password, setPassword] = useState("admin123");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle Google session_id
  useEffect(() => {
    const hash = window.location.hash;
    if (hash?.includes("session_id=")) {
      const sid = hash.split("session_id=")[1].split("&")[0];
      loginGoogle(sid).then(() => {
        window.history.replaceState({}, "", "/dashboard");
        nav("/dashboard");
      }).catch(e => setErr("Google sign-in failed"));
    }
  }, [loginGoogle, nav]);

  useEffect(() => { if (user) nav("/dashboard"); }, [user, nav]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try { await login(email, password); nav("/dashboard"); }
    catch (e2) { setErr(e2.response?.data?.detail || "Login failed"); }
    finally { setLoading(false); }
  };

  const onGoogle = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/login";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen flex" data-testid="login-page">
      {/* Left dark panel */}
      <div className="hidden md:flex md:w-1/2 lg:w-2/5 bg-[#0B1A2F] text-white flex-col justify-between p-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1562813733-b31f71025d54?w=1200')] bg-cover bg-center" />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-600 grid place-items-center"><Shield className="w-7 h-7" /></div>
            <div>
              <div className="font-bold text-lg tracking-wide">DIGITAL GUARDIAN</div>
              <div className="text-xs text-slate-400">Tourist Safety Command Center</div>
            </div>
          </div>
        </div>
        <div className="relative z-10 space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-3">Administration Portal</h1>
            <p className="text-slate-300 text-sm leading-relaxed">Secure access to manage and monitor<br/>tourist safety operations.</p>
          </div>
          <div className="space-y-5 pt-6">
            {[
              [ShieldCheck, "Secure & Protected", "Enterprise-grade security for administrative access"],
              [UsersIcon, "Centralized Management", "Manage users, alerts, units, and system settings"],
              [BarChart3, "Real-time Monitoring", "Get real-time insights and make data-driven decisions"],
            ].map(([Icon, title, desc], i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-11 h-11 rounded-full bg-blue-500/20 grid place-items-center flex-shrink-0"><Icon className="w-5 h-5 text-blue-400" /></div>
                <div><div className="font-semibold text-sm">{title}</div><div className="text-xs text-slate-400 leading-relaxed mt-0.5">{desc}</div></div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-xs text-slate-500">© 2026 Digital Guardian. All rights reserved.</div>
      </div>

      {/* Right form */}
      <div className="flex-1 grid place-items-center px-6 py-10 bg-slate-50">
        <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-sm border border-slate-100">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto rounded-xl bg-blue-100 grid place-items-center mb-5"><Shield className="w-8 h-8 text-blue-600" /></div>
            <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
            <p className="text-sm text-slate-500 mt-1">Sign in to your admin account</p>
          </div>
          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-slate-700">Username or Email</label>
              <div className="mt-2 relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input data-testid="login-email" value={email} onChange={e => setEmail(e.target.value)} type="text"
                  placeholder="Enter your username or email"
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Password</label>
              <div className="mt-2 relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input data-testid="login-password" value={password} onChange={e => setPassword(e.target.value)} type={showPw ? "text" : "password"}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600"><input type="checkbox" className="rounded" /> Remember me</label>
              <button type="button" className="text-blue-600 hover:underline">Forgot Password?</button>
            </div>
            {err && <div className="text-sm text-red-600 bg-red-50 p-2 rounded" data-testid="login-error">{err}</div>}
            <button data-testid="login-submit" disabled={loading} type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50">
              <LogIn className="w-4 h-4" /> {loading ? "Signing in..." : "Sign In"}
            </button>
            <div className="flex items-center gap-3 my-2">
              <div className="flex-1 h-px bg-slate-200" /><span className="text-xs text-slate-400">OR</span><div className="flex-1 h-px bg-slate-200" />
            </div>
            <button data-testid="login-google" type="button" onClick={onGoogle}
              className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium py-3 rounded-lg flex items-center justify-center gap-3 transition">
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Sign in with Google
            </button>
            <div className="text-center text-xs text-slate-500 pt-3">Need help? <button type="button" className="text-blue-600 hover:underline">Contact System Administrator</button></div>
          </form>
        </div>
      </div>
    </div>
  );
}
