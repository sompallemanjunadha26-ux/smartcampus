import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import {
  Users, GraduationCap, BookOpen, CreditCard, TrendingUp,
  AlertCircle, CheckCircle, Clock, ChevronRight, UserPlus,
  ClipboardList, BarChart3, Loader2, RefreshCw
} from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [studentCount, setStudentCount] = useState(0);
  const [facultyCount, setFacultyCount] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [recentStudents, setRecentStudents] = useState<any[]>([]);
  const [recentFaculty, setRecentFaculty] = useState<any[]>([]);
  const [recentQuizResults, setRecentQuizResults] = useState<any[]>([]);

  const loadStats = async () => {
    setLoading(true);
    const [studentsRes, facultyRoles, quizzesRes, recentStudentsRes, recentQuizRes] = await Promise.all([
      supabase.from("students").select("*", { count: "exact", head: true }),
      supabase.from("user_roles").select("user_id", { count: "exact" }).eq("role", "faculty"),
      supabase.from("quizzes").select("*", { count: "exact", head: true }),
      supabase.from("students").select("name, roll_number, branch, section, year, created_at").order("created_at", { ascending: false }).limit(5),
      supabase.from("quiz_submissions").select("student_name, student_roll, score, total_questions, passed, submitted_at").order("submitted_at", { ascending: false }).limit(5),
    ]);

    setStudentCount(studentsRes.count || 0);
    setFacultyCount(facultyRoles.count || 0);
    setQuizCount(quizzesRes.count || 0);
    setRecentStudents(recentStudentsRes.data || []);
    setRecentQuizResults(recentQuizRes.data || []);

    // Get recent faculty profiles
    if (facultyRoles.data && facultyRoles.data.length > 0) {
      const userIds = facultyRoles.data.map(r => r.user_id);
      const { data: profiles } = await supabase.from("profiles").select("name, email, subject, section, created_at").in("user_id", userIds).order("created_at", { ascending: false }).limit(5);
      setRecentFaculty(profiles || []);
    }

    setLoading(false);
  };

  useEffect(() => { loadStats(); }, []);

  const stats = [
    { label: "Total Students", value: String(studentCount), icon: GraduationCap, color: "navy" },
    { label: "Faculty Members", value: String(facultyCount), icon: Users, color: "orange" },
    { label: "Total Quizzes", value: String(quizCount), icon: BookOpen, color: "success" },
    { label: "Quiz Submissions", value: String(recentQuizResults.length), icon: ClipboardList, color: "info" },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: "hsl(var(--orange))" }} />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Welcome Banner */}
        <div className="rounded-2xl p-6 text-white relative overflow-hidden" style={{ background: "var(--gradient-navy)" }}>
          <div className="relative z-10">
            <h2 className="text-xl font-bold mb-1">Admin Control Panel</h2>
            <p className="text-sm opacity-70">PVKK Institute of Technology — Full ERP System</p>
            <div className="flex gap-3 mt-4">
              <button onClick={() => navigate("/admin/add-student")} className="btn-primary text-sm py-2">
                <UserPlus className="w-4 h-4" /> Add Student
              </button>
              <button onClick={() => navigate("/admin/add-faculty")} className="btn-primary text-sm py-2">
                <Users className="w-4 h-4" /> Add Faculty
              </button>
              <button onClick={loadStats} className="btn-primary text-sm py-2">
                <RefreshCw className="w-4 h-4" /> Refresh
              </button>
            </div>
          </div>
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full opacity-5" style={{ background: "hsl(var(--orange))" }} />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(s => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="stat-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: s.color === "navy" ? "hsl(var(--navy) / 0.1)" :
                        s.color === "orange" ? "hsl(var(--orange) / 0.1)" :
                          s.color === "success" ? "hsl(var(--success) / 0.1)" : "hsl(var(--info) / 0.1)"
                    }}>
                    <Icon className="w-5 h-5" style={{
                      color: s.color === "navy" ? "hsl(var(--navy))" :
                        s.color === "orange" ? "hsl(var(--orange))" :
                          s.color === "success" ? "hsl(var(--success))" : "hsl(var(--info))"
                    }} />
                  </div>
                  <TrendingUp className="w-4 h-4 text-success" />
                </div>
                <div className="text-2xl font-bold text-foreground">{s.value}</div>
                <div className="text-xs font-medium text-muted-foreground mt-0.5">{s.label}</div>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Students */}
          <div className="bg-card rounded-2xl p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">Recent Students</h3>
              <button onClick={() => navigate("/admin/add-student")} className="text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-muted transition-colors" style={{ color: "hsl(var(--orange))" }}>
                View All →
              </button>
            </div>
            {recentStudents.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No students added yet.</p>
            ) : (
              <div className="space-y-3">
                {recentStudents.map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl" style={{ background: "hsl(var(--muted) / 0.5)" }}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: "hsl(var(--orange) / 0.12)", color: "hsl(var(--orange-dark))" }}>
                        {s.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{s.name}</div>
                        <div className="text-xs text-muted-foreground">{s.roll_number} · {s.branch} · {s.section}</div>
                      </div>
                    </div>
                    <span className="badge-info">{s.year} Year</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Faculty */}
          <div className="bg-card rounded-2xl p-5" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">Faculty Members</h3>
              <button onClick={() => navigate("/admin/add-faculty")} className="text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-muted transition-colors" style={{ color: "hsl(var(--orange))" }}>
                View All →
              </button>
            </div>
            {recentFaculty.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No faculty added yet.</p>
            ) : (
              <div className="space-y-3">
                {recentFaculty.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl" style={{ background: "hsl(var(--muted) / 0.5)" }}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: "hsl(var(--navy) / 0.1)", color: "hsl(var(--navy))" }}>
                        {f.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{f.name}</div>
                        <div className="text-xs text-muted-foreground">{f.subject || "—"} · {f.section || "—"}</div>
                      </div>
                    </div>
                    <span className="badge-warning">{f.email}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Quiz Results */}
        <div className="bg-card rounded-2xl p-5" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-foreground">Recent Quiz Submissions</h3>
            <button onClick={() => navigate("/admin/analytics")} className="text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-muted transition-colors" style={{ color: "hsl(var(--orange))" }}>
              Analytics →
            </button>
          </div>
          {recentQuizResults.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No quiz submissions yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll No.</th>
                    <th>Score</th>
                    <th>Result</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {recentQuizResults.map((r, i) => (
                    <tr key={i}>
                      <td><span className="font-semibold text-foreground text-sm">{r.student_name}</span></td>
                      <td><span className="font-mono text-xs">{r.student_roll}</span></td>
                      <td>
                        <span className="text-sm font-bold" style={{ color: r.score >= 12 ? "hsl(var(--success))" : "hsl(var(--destructive))" }}>
                          {r.score}/{r.total_questions}
                        </span>
                      </td>
                      <td>
                        {r.passed ? <span className="badge-success">Pass ✅</span> : <span className="badge-danger">Fail ❌</span>}
                      </td>
                      <td className="text-xs text-muted-foreground">{new Date(r.submitted_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-2xl p-5" style={{ boxShadow: "var(--shadow-card)" }}>
          <h3 className="font-bold text-foreground mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: "Manage Students", icon: GraduationCap, path: "/admin/add-student" },
              { label: "Manage Faculty", icon: Users, path: "/admin/add-faculty" },
              { label: "Attendance Report", icon: ClipboardList, path: "/admin/attendance" },
              { label: "Fee Reports", icon: CreditCard, path: "/admin/fees" },
              { label: "Pass/Fail List", icon: CheckCircle, path: "/admin/analytics" },
              { label: "Analytics", icon: BarChart3, path: "/admin/analytics" },
            ].map((a, i) => {
              const Icon = a.icon;
              return (
                <button key={i}
                  onClick={() => navigate(a.path)}
                  className="flex items-center gap-2.5 p-3 rounded-xl border border-border hover:border-orange-DEFAULT transition-all text-left group"
                  style={{ borderColor: "hsl(var(--border))" }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "hsl(var(--orange))")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "hsl(var(--border))")}>
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color: "hsl(var(--navy))" }} />
                  <span className="text-xs font-medium text-foreground">{a.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
