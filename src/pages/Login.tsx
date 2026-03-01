import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import loginBg from "@/assets/login-bg.jpg";
import { Eye, EyeOff, GraduationCap, Loader2, Shield, BookOpen, Users } from "lucide-react";

type RoleTab = "admin" | "faculty" | "student";

const roleTabs: { key: RoleTab; label: string; icon: React.ElementType; color: string; desc: string; placeholder: string }[] = [
  { key: "admin", label: "Admin", icon: Shield, color: "hsl(var(--navy))", desc: "Institution administration", placeholder: "admin@pvkk.edu" },
  { key: "faculty", label: "Faculty", icon: BookOpen, color: "hsl(var(--orange))", desc: "Teaching & class management", placeholder: "faculty@pvkk.edu" },
  { key: "student", label: "Student", icon: Users, color: "hsl(var(--success))", desc: "Learning & assessments", placeholder: "student@pvkk.edu" },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeRole, setActiveRole] = useState<RoleTab>("admin");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true); setError("");
    const result = await login(email, password);
    setLoading(false);
    if (!result.success) {
      setError(result.error || "Invalid credentials.");
    }
  };

  const currentRole = roleTabs.find(r => r.key === activeRole)!;

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Background Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src={loginBg} alt="PVKK Campus" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "var(--gradient-orange)" }}>
              <GraduationCap className="w-7 h-7 text-navy-dark" />
            </div>
            <div>
              <div className="font-bold text-lg leading-tight">SmartClass</div>
              <div className="text-xs opacity-70">PVKK Institute of Technology</div>
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Digital Classroom<br />Management System
            </h1>
            <p className="text-lg opacity-80 mb-8">
              AI-powered ERP for academics, attendance, quizzes, fees & communication — all in one place.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Students", value: "1,240+" },
                { label: "Faculty", value: "68" },
                { label: "Sections", value: "21" },
                { label: "Subjects", value: "19" },
              ].map(s => (
                <div key={s.label} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(10px)" }}>
                  <div className="text-2xl font-bold" style={{ color: "hsl(var(--orange))" }}>{s.value}</div>
                  <div className="text-sm opacity-70">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-xs opacity-50">© 2025 PVKK Institute of Technology. All rights reserved.</div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 bg-background">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-navy)" }}>
              <GraduationCap className="w-6 h-6" style={{ color: "hsl(var(--orange))" }} />
            </div>
            <div>
              <div className="font-bold text-foreground">SmartClass ERP</div>
              <div className="text-xs text-muted-foreground">PVKK Institute of Technology</div>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-foreground mb-1">Welcome back</h2>
          <p className="text-muted-foreground mb-6 text-sm">Sign in to your SmartClass account</p>

          {/* Role Tabs */}
          <div className="flex gap-2 mb-6">
            {roleTabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeRole === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => { setActiveRole(tab.key); setError(""); }}
                  className="flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all text-center"
                  style={{
                    borderColor: isActive ? tab.color : "hsl(var(--border))",
                    background: isActive ? `${tab.color}10` : "transparent",
                  }}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                    style={{ background: isActive ? tab.color : "hsl(var(--muted))" }}>
                    <Icon className="w-4 h-4" style={{ color: isActive ? "white" : "hsl(var(--muted-foreground))" }} />
                  </div>
                  <span className="text-xs font-semibold" style={{ color: isActive ? tab.color : "hsl(var(--muted-foreground))" }}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Role Description */}
          <div className="flex items-center gap-2 mb-4 p-2.5 rounded-xl" style={{ background: `${currentRole.color}10` }}>
            <currentRole.icon className="w-4 h-4 flex-shrink-0" style={{ color: currentRole.color }} />
            <span className="text-xs font-medium" style={{ color: currentRole.color }}>{currentRole.desc}</span>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-foreground mb-1.5 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={currentRole.placeholder}
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--card))" }}
                onFocus={e => (e.target.style.borderColor = currentRole.color)}
                onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-foreground mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 pr-11 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--card))" }}
                  onFocus={e => (e.target.style.borderColor = currentRole.color)}
                  onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")}
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 px-4 py-2.5 rounded-xl">{error}</div>
            )}

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-base font-semibold transition-all"
              style={{ background: currentRole.color, opacity: loading ? 0.7 : 1 }}>
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</> : `Sign In as ${currentRole.label}`}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link to="/forgot-password" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Forgot your password?
            </Link>
          </div>

          <div className="mt-4 p-4 rounded-xl" style={{ background: "hsl(var(--muted))" }}>
            <p className="text-xs font-semibold text-muted-foreground mb-2">Note</p>
            <p className="text-xs text-muted-foreground">
              Your account is created by the administrator. Contact your institution admin if you don't have credentials.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
