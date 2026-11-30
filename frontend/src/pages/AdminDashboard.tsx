import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import AppShell from "../components/AppShell";
import StatCard from "../components/StatCard";

interface Stats { totalStudents: number; totalLecturers: number; totalAdmins: number; totalModules: number; totalAssignments: number; totalSubmissions: number; totalEnrollments: number; }
interface RecentUser { id: number; name: string; email: string; role: "STUDENT" | "LECTURER" | "ADMIN"; createdAt: string; }
interface RecentModule { id: number; code: string; name: string; lecturer: { name: string } | null; _count: { enrollments: number }; }

const roleBadge: Record<string, string> = { ADMIN: "badge-violet", LECTURER: "badge-indigo", STUDENT: "badge-blue" };

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [recentModules, setRecentModules] = useState<RecentModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/stats")
      .then(r => { setStats(r.data.stats); setRecentUsers(r.data.recentUsers); setRecentModules(r.data.recentModules); })
      .catch(e => setError(e.response?.data?.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "40vh" }}>
          <p style={{ color: "var(--text-3)" }}>Loading…</p>
        </div>
      </AppShell>
    );
  }

  if (error || !stats) {
    return (
      <AppShell>
        <div className="alert alert-danger">{error || "Failed to load"}</div>
      </AppShell>
    );
  }

  return (
    <AppShell>

      {/* Header */}
      <div style={{ marginBottom: "1.75rem" }}>
        <p style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--violet)", marginBottom: "0.25rem" }}>
          Admin Panel
        </p>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-description">Platform-wide overview and statistics.</p>
      </div>

      {/* Stats — 4 per row on desktop, 2 on tablet/mobile */}
      <div className="grid-stats-4" style={{ marginBottom: "1.5rem" }}>
        <StatCard label="Students"    value={stats.totalStudents}    icon="🎓" accent="var(--blue)"   href="/admin/users?role=STUDENT" />
        <StatCard label="Lecturers"   value={stats.totalLecturers}   icon="👨‍🏫" accent="var(--indigo)" href="/admin/users?role=LECTURER" />
        <StatCard label="Modules"     value={stats.totalModules}     icon="📚" accent="var(--violet)" href="/admin/modules" />
        <StatCard label="Assignments" value={stats.totalAssignments} icon="📝" accent="var(--amber)" />
        <StatCard label="Submissions" value={stats.totalSubmissions} icon="📥" />
        <StatCard label="Enrollments" value={stats.totalEnrollments} icon="🔗" href="/admin/enrollments" />
        <StatCard label="Total Users" value={stats.totalStudents + stats.totalLecturers + stats.totalAdmins} icon="👥" href="/admin/users" />
        <StatCard label="Admins"      value={stats.totalAdmins}      icon="🛡️" accent="var(--violet)" />
      </div>

      {/* Recent activity */}
      <div className="grid-2col">

        {/* Recent users */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recently Registered</h2>
            <Link to="/admin/users" style={{ fontSize: "0.8125rem", color: "var(--violet)", textDecoration: "none", fontWeight: 600 }}>View all →</Link>
          </div>
          {recentUsers.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">No users yet</p>
            </div>
          ) : (
            <div>
              {recentUsers.map(u => (
                <div key={u.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--border)", gap: "0.75rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", minWidth: 0 }}>
                    <div style={{ width: "2rem", height: "2rem", borderRadius: "9999px", background: "var(--surface-2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8125rem", fontWeight: 700, color: "var(--text-2)", flexShrink: 0 }}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.name}</p>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</p>
                    </div>
                  </div>
                  <span className={`badge ${roleBadge[u.role]}`} style={{ flexShrink: 0 }}>{u.role}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent modules */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Modules</h2>
            <Link to="/admin/modules" style={{ fontSize: "0.8125rem", color: "var(--violet)", textDecoration: "none", fontWeight: 600 }}>View all →</Link>
          </div>
          {recentModules.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">No modules yet</p>
            </div>
          ) : (
            <div>
              {recentModules.map(m => (
                <div key={m.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--border)", gap: "0.75rem" }}>
                  <div style={{ minWidth: 0 }}>
                    <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--indigo)", textTransform: "uppercase" }}>{m.code}</span>
                    <p style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-2)", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.name}</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>{m.lecturer ? m.lecturer.name : "No lecturer"}</p>
                  </div>
                  <span className="badge badge-gray" style={{ flexShrink: 0 }}>{m._count.enrollments} enrolled</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </AppShell>
  );
}
