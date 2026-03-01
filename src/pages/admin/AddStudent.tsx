import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { UserPlus, Save, Eye, EyeOff, CheckCircle, ArrowLeft, Search, Trash2, Edit, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Student {
  id: string;
  name: string;
  year: string;
  branch: string;
  section: string;
  roll_number: string;
  email: string;
  mobile: string;
  parent_mobile: string;
  parent_email: string;
  address: string;
}

const emptyForm = { name: "", year: "", branch: "", section: "", roll_number: "", email: "", password: "", mobile: "", parent_mobile: "", parent_email: "", address: "" };

export default function AddStudent() {
  const [view, setView] = useState<"list" | "add">("list");
  const [showPwd, setShowPwd] = useState(false);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { toast } = useToast();

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("students").select("*").order("created_at", { ascending: false });
    if (data) setStudents(data as Student[]);
    if (error) toast({ title: "Error loading students", description: error.message, variant: "destructive" });
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.roll_number || !form.password) {
      toast({ title: "Missing fields", description: "Name, email, roll number and password are required", variant: "destructive" });
      return;
    }
    if (form.password.length < 6) {
      toast({ title: "Weak password", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    setSaving(true);

    // Create auth user via edge function
    const { data, error: fnError } = await supabase.functions.invoke("create-user", {
      body: {
        email: form.email,
        password: form.password,
        name: form.name,
        role: "student",
        section: form.section,
        year: form.year,
        branch: form.branch,
        roll_number: form.roll_number,
      },
    });

    if (fnError || data?.error) {
      toast({ title: "Failed to create student account", description: data?.error || fnError?.message, variant: "destructive" });
      setSaving(false);
      return;
    }

    // Also add to students table for quiz/attendance tracking
    const { error } = await supabase.from("students").insert({
      name: form.name,
      roll_number: form.roll_number,
      year: form.year,
      branch: form.branch,
      section: form.section,
      email: form.email,
      mobile: form.mobile,
      parent_mobile: form.parent_mobile,
      parent_email: form.parent_email,
      address: form.address,
    });

    setSaving(false);

    if (error) {
      toast({ title: "Account created but student record failed", description: error.message, variant: "destructive" });
      return;
    }

    setSaved(true);
    toast({ title: "Student Enrolled!", description: `${form.name} can now log in.` });
    setTimeout(() => { setSaved(false); setView("list"); setForm(emptyForm); loadStudents(); }, 1500);
  };

  const deleteStudent = async (id: string, name: string) => {
    const { error } = await supabase.from("students").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    } else {
      setStudents(prev => prev.filter(s => s.id !== id));
      toast({ title: "Student Removed", description: `${name} has been removed.` });
    }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase()) ||
    s.branch.toLowerCase().includes(search.toLowerCase())
  );

  const branches = ["CSE", "ECE", "MECH", "CIVIL", "EEE", "IT"];
  const years = ["1st", "2nd", "3rd", "4th"];
  const sections = ["A", "B", "C", "D", "E", "F"];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">Student Management</h2>
            <p className="text-sm text-muted-foreground">{students.length} students registered</p>
          </div>
          <button onClick={() => setView(view === "list" ? "add" : "list")} className="btn-primary">
            {view === "list" ? <><UserPlus className="w-4 h-4" /> Add Student</> : <><ArrowLeft className="w-4 h-4" /> Back to List</>}
          </button>
        </div>

        {view === "add" ? (
          <div className="bg-card rounded-2xl p-6" style={{ boxShadow: "var(--shadow-card)" }}>
            <h3 className="font-bold text-foreground mb-5 flex items-center gap-2">
              <UserPlus className="w-5 h-5" style={{ color: "hsl(var(--orange))" }} />
              Enroll New Student
            </h3>
            {saved && (
              <div className="flex items-center gap-2 p-3 rounded-xl mb-4 text-sm font-medium"
                style={{ background: "hsl(var(--success) / 0.1)", color: "hsl(var(--success))" }}>
                <CheckCircle className="w-4 h-4" /> Student enrolled successfully!
              </div>
            )}
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: "Full Name *", key: "name", placeholder: "Student full name" },
                { label: "Roll Number *", key: "roll_number", placeholder: "e.g. 22CS001" },
                { label: "Email Address *", key: "email", placeholder: "student@pvkk.edu" },
                { label: "Student Mobile", key: "mobile", placeholder: "10-digit mobile" },
                { label: "Parent Mobile", key: "parent_mobile", placeholder: "Parent contact number" },
                { label: "Parent Email", key: "parent_email", placeholder: "parent@email.com" },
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
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Year</label>
                <select className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none" style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--card))" }}
                  value={form.year} onChange={e => setForm(prev => ({ ...prev, year: e.target.value }))}>
                  <option value="">Select Year</option>
                  {years.map(y => <option key={y} value={y}>{y} Year</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Branch</label>
                <select className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none" style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--card))" }}
                  value={form.branch} onChange={e => setForm(prev => ({ ...prev, branch: e.target.value }))}>
                  <option value="">Select Branch</option>
                  {branches.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Section</label>
                <select className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none" style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--card))" }}
                  value={form.section} onChange={e => setForm(prev => ({ ...prev, section: e.target.value }))}>
                  <option value="">Select Section</option>
                  {sections.map(s => <option key={s} value={s}>{form.branch ? `${form.branch}-${s}` : s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Password</label>
                <div className="relative">
                  <input type={showPwd ? "text" : "password"}
                    className="w-full px-4 py-2.5 pr-10 rounded-xl border text-sm outline-none"
                    style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--muted) / 0.3)" }}
                    placeholder="Set login password"
                    value={form.password}
                    onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))}
                    onFocus={e => (e.target.style.borderColor = "hsl(var(--orange))")}
                    onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")} />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Address</label>
                <textarea rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none resize-none"
                  style={{ borderColor: "hsl(var(--border))", background: "hsl(var(--muted) / 0.3)" }}
                  placeholder="Full residential address"
                  value={form.address}
                  onChange={e => setForm(prev => ({ ...prev, address: e.target.value }))}
                  onFocus={e => (e.target.style.borderColor = "hsl(var(--orange))")}
                  onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")} />
              </div>

              <div className="md:col-span-2 flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary">{saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : <><Save className="w-4 h-4" /> Enroll Student</>}</button>
                <button type="button" onClick={() => setView("list")} className="btn-navy">Cancel</button>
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
                  placeholder="Search by name, roll number, or branch..."
                  value={search} onChange={e => setSearch(e.target.value)}
                  onFocus={e => (e.target.style.borderColor = "hsl(var(--orange))")}
                  onBlur={e => (e.target.style.borderColor = "hsl(var(--border))")} />
              </div>
              <span className="text-sm text-muted-foreground whitespace-nowrap">{filtered.length} results</span>
            </div>
            {loading ? (
              <div className="text-center py-10">
                <Loader2 className="w-8 h-8 mx-auto animate-spin" style={{ color: "hsl(var(--orange))" }} />
                <p className="text-sm text-muted-foreground mt-2">Loading students...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-10">
                <UserPlus className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No students found. Add your first student!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll No.</th>
                      <th>Year / Branch</th>
                      <th>Section</th>
                      <th>Contact</th>
                      <th>Parent Email</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(s => (
                      <tr key={s.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                              style={{ background: "hsl(var(--orange) / 0.12)", color: "hsl(var(--orange-dark))" }}>
                              {s.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                            </div>
                            <div>
                              <div className="font-semibold text-foreground text-sm">{s.name}</div>
                              <div className="text-xs text-muted-foreground">{s.email}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className="font-mono text-xs font-semibold">{s.roll_number}</span></td>
                        <td><span className="badge-info">{s.year} Year • {s.branch}</span></td>
                        <td><span className="badge-warning">{s.section}</span></td>
                        <td>
                          <div className="text-xs text-muted-foreground">{s.mobile || "—"}</div>
                          <div className="text-xs text-muted-foreground">P: {s.parent_mobile || "—"}</div>
                        </td>
                        <td><span className="text-xs text-muted-foreground">{s.parent_email || "—"}</span></td>
                        <td>
                          <div className="flex gap-2">
                            <button className="p-1.5 rounded-lg hover:bg-muted"><Edit className="w-3.5 h-3.5 text-muted-foreground" /></button>
                            <button onClick={() => deleteStudent(s.id, s.name)} className="p-1.5 rounded-lg hover:bg-destructive/10">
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
