import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import {
  UserPlus, Save, Eye, EyeOff, CheckCircle, ArrowLeft,
  Search, Trash2, Edit, Phone, Loader2, RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Faculty {
  id: string;
  user_id: string;
  name: string;
  subject: string;
  section: string;
  email: string;
  mobile?: string;
  address?: string;
}

export default function AddFaculty() {
  const [view, setView] = useState<"list" | "add">("list");
  const [showPwd, setShowPwd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState("");
  const [facultyList, setFacultyList] = useState<Faculty[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [form, setForm] = useState({ name: "", subject: "", section: "", email: "", password: "", mobile: "", address: "" });
  const { toast } = useToast();

  const fetchFaculty = async () => {
    setLoadingList(true);
    // Get all faculty user_ids from user_roles
    const { data: roles } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "faculty");

    if (roles && roles.length > 0) {
      const userIds = roles.map(r => r.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .in("user_id", userIds);

      if (profiles) {
        setFacultyList(profiles.map(p => ({
          id: p.id,
          user_id: p.user_id,
          name: p.name,
          subject: p.subject || "",
          section: p.section || "",
          email: p.email,
          mobile: "",
          address: "",
        })));
      }
    } else {
      setFacultyList([]);
    }
    setLoadingList(false);
  };

  useEffect(() => { fetchFaculty(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast({ title: "Missing fields", description: "Name, email and password are required", variant: "destructive" });
      return;
    }
    if (form.password.length < 6) {
      toast({ title: "Weak password", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    setSaving(true);
    const { data, error } = await supabase.functions.invoke("create-user", {
      body: {
        email: form.email,
        password: form.password,
        name: form.name,
        role: "faculty",
        subject: form.subject,
        section: form.section,
      },
    });
    setSaving(false);

    if (error || data?.error) {
      toast({ title: "Failed to create faculty", description: data?.error || error?.message, variant: "destructive" });
      return;
    }

    setSaved(true);
    toast({ title: "Faculty Created!", description: `${form.name} can now log in.` });
    setTimeout(() => {
      setSaved(false);
      setView("list");
      setForm({ name: "", subject: "", section: "", email: "", password: "", mobile: "", address: "" });
      fetchFaculty();
    }, 1500);
  };

  const deleteFaculty = async (profileId: string, userId: string, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name}?`)) return;
    // Delete profile (user_roles has no delete policy, but profile deletion is enough for display)
    const { error } = await supabase.from("profiles").delete().eq("id", profileId);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    } else {
      setFacultyList(prev => prev.filter(f => f.id !== profileId));
      toast({ title: "Faculty Removed", description: `${name} has been removed.` });
    }
  };

  const filtered = facultyList.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.subject.toLowerCase().includes(search.toLowerCase()) ||
    f.section.toLowerCase().includes(search.toLowerCase())
  );

  const sections = ["CSE-A", "CSE-B", "CSE-C", "ECE-A", "ECE-B", "MECH-A", "MECH-B", "CIVIL-A"];
  const subjects = ["Data Structures", "Mathematics", "Physics", "DBMS", "Networks", "Operating Systems", "Algorithms", "Software Engineering"];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">Faculty Management</h2>
            <p className="text-sm text-muted-foreground">{facultyList.length} faculty members registered</p>
          </div>
          <div className="flex gap-2">
            {view === "list" && (
              <button onClick={fetchFaculty} className="btn-navy">
                <RefreshCw className="w-4 h-4" /> Refresh
              </button>
            )}
            <button onClick={() => setView(view === "list" ? "add" : "list")} className="btn-primary">
              {view === "list" ? <><UserPlus className="w-4 h-4" /> Add Faculty</> : <><ArrowLeft className="w-4 h-4" /> Back to List</>}
            </button>
          </div>
        </div>

        {view === "add" ? (
          <div className="bg-card rounded-2xl p-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <h3 className="font-bold text-foreground mb-5 flex items-center gap-2">
              <UserPlus className="w-5 h-5" style={{ color: "hsl(var(--orange))" }} />
              Register New Faculty
            </h3>
            {saved && (
              <div className="flex items-center gap-2 p-3 rounded-xl mb-4 text-sm font-medium"
                style={{ background: "hsl(var(--success) / 0.1)", color: "hsl(var(--success))" }}>
                <CheckCircle className="w-4 h-4" /> Faculty registered successfully!
              </div>
            )}
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: "Full Name *", key: "name", placeholder: "e.g. Prof. John Doe" },
                { label: "Email Address *", key: "email", placeholder: "john@pvkk.edu" },
                { label: "Mobile Number", key: "mobile", placeholder: "10-digit mobile number" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-sm font-semibold text-foreground mb-1.5 block">{f.label}</label>
                  <input
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                    style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--muted) / 0.3)" }}
                    placeholder={f.placeholder}
                    value={(form as any)[f.key]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    onFocus={e => (e.target.style.borderColor = "hsl(var(--orange))")}
                    onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")}
                  />
                </div>
              ))}

              <div>
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Subject</label>
                <select
                  className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                  style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--card))" }}
                  value={form.subject}
                  onChange={e => setForm(prev => ({ ...prev, subject: e.target.value }))}>
                  <option value="">Select Subject</option>
                  {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Assigned Section</label>
                <select
                  className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                  style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--card))" }}
                  value={form.section}
                  onChange={e => setForm(prev => ({ ...prev, section: e.target.value }))}>
                  <option value="">Select Section</option>
                  {sections.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Password *</label>
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    className="w-full px-4 py-2.5 pr-10 rounded-xl border text-sm outline-none"
                    style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--muted) / 0.3)" }}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))}
                    onFocus={e => (e.target.style.borderColor = "hsl(var(--orange))")}
                    onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")}
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Address</label>
                <textarea
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none resize-none"
                  style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--muted) / 0.3)" }}
                  placeholder="Full address"
                  value={form.address}
                  onChange={e => setForm(prev => ({ ...prev, address: e.target.value }))}
                  onFocus={e => (e.target.style.borderColor = "hsl(var(--orange))")}
                  onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")}
                />
              </div>

              <div className="md:col-span-2 flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : <><Save className="w-4 h-4" /> Register Faculty</>}
                </button>
                <button type="button" onClick={() => setView("list")} className="btn-navy">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-card rounded-2xl" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="p-5 border-b border-border flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm outline-none"
                  style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--muted) / 0.3)" }}
                  placeholder="Search by name, subject, or section..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onFocus={e => (e.target.style.borderColor = "hsl(var(--orange))")}
                  onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")}
                />
              </div>
              <span className="text-sm text-muted-foreground whitespace-nowrap">{filtered.length} results</span>
            </div>
            {loadingList ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Faculty</th>
                      <th>Subject</th>
                      <th>Section</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={4} className="text-center text-muted-foreground py-8">No faculty found. Add one to get started.</td></tr>
                    ) : filtered.map(f => (
                      <tr key={f.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                              style={{ background: "hsl(var(--navy) / 0.1)", color: "hsl(var(--navy))" }}>
                              {f.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                            </div>
                            <div>
                              <div className="font-semibold text-foreground text-sm">{f.name}</div>
                              <div className="text-xs text-muted-foreground">{f.email}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className="badge-info">{f.subject || "—"}</span></td>
                        <td><span className="badge-warning">{f.section || "—"}</span></td>
                        <td>
                          <div className="flex gap-2">
                            <button className="p-1.5 rounded-lg hover:bg-muted transition-colors"><Edit className="w-3.5 h-3.5 text-muted-foreground" /></button>
                            <button onClick={() => deleteFaculty(f.id, f.user_id, f.name)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" style={{ color: "hsl(var(--destructive))" }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
