import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import {
  User, Mail, Phone, MapPin, BookOpen, GraduationCap,
  Calendar, Hash, Award, ClipboardList, Brain, CreditCard
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function StudentProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const profileFields = [
    { label: "Full Name", value: user.name, icon: User },
    { label: "Email", value: user.email, icon: Mail },
    { label: "Roll Number", value: user.rollNumber || "—", icon: Hash },
    { label: "Year", value: user.year ? `${user.year} Year` : "—", icon: Calendar },
    { label: "Branch", value: user.branch || "—", icon: GraduationCap },
    { label: "Section", value: user.section || "—", icon: BookOpen },
  ];

  const quickLinks = [
    { label: "My Attendance", desc: "Subject-wise report", icon: ClipboardList, path: "/student/attendance" },
    { label: "Quiz History", desc: "Past quiz results", icon: Brain, path: "/student/results" },
    { label: "Fee Payment", desc: "View & pay dues", icon: CreditCard, path: "/student/fees" },
    { label: "My Results", desc: "Marks & performance", icon: Award, path: "/student/results" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
        {/* Profile Header */}
        <div className="rounded-2xl p-6 text-white relative overflow-hidden" style={{ background: "var(--gradient-navy)" }}>
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
              style={{ background: "hsl(var(--orange))", color: "hsl(var(--navy-dark))" }}>
              {user.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{user.name}</h2>
              <p className="text-sm opacity-70 mt-0.5">
                {user.year ? `${user.year} Year` : ""} {user.branch ? `· ${user.branch}` : ""} {user.section ? `· Section ${user.section}` : ""}
              </p>
              <p className="text-xs opacity-50 mt-1">{user.email}</p>
            </div>
          </div>
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full opacity-5" style={{ background: "hsl(var(--orange))" }} />
        </div>

        {/* Profile Info */}
        <div className="bg-card rounded-2xl p-6" style={{ boxShadow: "var(--shadow-card)" }}>
          <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <User className="w-4 h-4" style={{ color: "hsl(var(--orange))" }} />
            Profile Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profileFields.map(f => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "hsl(var(--muted) / 0.5)" }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: "hsl(var(--orange) / 0.1)" }}>
                    <Icon className="w-4 h-4" style={{ color: "hsl(var(--orange))" }} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground">{f.label}</div>
                    <div className="text-sm font-semibold text-foreground truncate">{f.value}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 gap-4">
          {quickLinks.map((link, i) => {
            const Icon = link.icon;
            return (
              <button
                key={i}
                onClick={() => navigate(link.path)}
                className="stat-card text-left group"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: "hsl(var(--orange) / 0.1)" }}>
                  <Icon className="w-5 h-5" style={{ color: "hsl(var(--orange))" }} />
                </div>
                <div className="text-sm font-bold text-foreground">{link.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{link.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
