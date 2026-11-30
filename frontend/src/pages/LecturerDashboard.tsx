import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import AppShell from "../components/AppShell";
import StatCard from "../components/StatCard";

interface Module { id: number; code: string; name: string; credits: number; _count: { enrollments: number; assignments: number; resources: number }; }
interface Assignment { id: number; title: string; deadline: string; module: { id: number; code: string; name: string }; _count: { submissions: number }; }
interface Data {
  profile: { id: number; name: string; email: string; role: string; createdAt: string };
  statistics: { modules: number; students: number; assignments: number; resources: number };
  modules: Module[];
  assignments: Assignment[];
}

export default function LecturerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/lecturer/dashboard")
      .then(r => setData(r.data))
      .catch(e => setError(e.response?.data?.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  if (loading) {
    return (
      <AppShell>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "40vh" }}>
          <p style={{ color: "var(--text-3)" }}>Loading…</p>
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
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
        <p style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--indigo)", marginBottom: "0.25rem" }}>
          Lecturer Portal
        </p>
        <h1 className="page-title">
          Welcome back, {data.profile.name.split(" ")[0]} 👋
        </h1>
        <p className="page-description">Manage your modules, assignments, and student work.</p>
      </div>

      {/* Stats */}
      <div className="grid-stats-4" style={{ marginBottom: "1.5rem" }}>
        <StatCard label="My Modules"   value={data.statistics.modules}     icon="📚" accent="var(--indigo)" />
        <StatCard label="Students"     value={data.statistics.students}    icon="🎓" accent="var(--blue)" />
        <StatCard label="Assignments"  value={data.statistics.assignments} icon="📝" accent="var(--amber)" />
        <StatCard label="Resources"    value={data.statistics.resources}   icon="📂" />
      </div>

      {/* Content */}
      <div className="grid-2col">

        {/* Modules */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">My Modules</h2>
            <Link to="/lecturer/modules" style={{ fontSize: "0.8125rem", color: "var(--indigo)", textDecoration: "none", fontWeight: 600 }}>View all →</Link>
          </div>
          {data.modules.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <p className="empty-title">No modules assigned</p>
              <p className="empty-description">Contact your administrator to assign modules.</p>
            </div>
          ) : (
            <div>
              {data.modules.slice(0, 5).map(m => (
                <Link key={m.id} to={`/lecturer/modules/${m.id}`}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--border)", textDecoration: "none", transition: "background 120ms" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--surface-2)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <div style={{ minWidth: 0 }}>
                    <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--indigo)", textTransform: "uppercase" }}>{m.code}</span>
                    <p style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-2)", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.name}</p>
                  </div>
                  <span className="badge badge-gray" style={{ flexShrink: 0, marginLeft: "0.5rem" }}>{m._count.enrollments} students</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Assignments */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Assignments</h2>
            <Link to="/lecturer/assignments" style={{ fontSize: "0.8125rem", color: "var(--indigo)", textDecoration: "none", fontWeight: 600 }}>View all →</Link>
          </div>
          {data.assignments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <p className="empty-title">No assignments yet</p>
              <Link to="/lecturer/assignments/create" className="btn btn-primary btn-sm" style={{ marginTop: "0.75rem", display: "inline-flex" }}>
                Create one
              </Link>
            </div>
          ) : (
            <div>
              {data.assignments.slice(0, 5).map(a => {
                const past = new Date(a.deadline) < new Date();
                return (
                  <Link key={a.id} to={`/lecturer/assignments/${a.id}`}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--border)", textDecoration: "none", gap: "0.75rem", transition: "background 120ms" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "var(--surface-2)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.title}</p>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginTop: "2px" }}>
                        {a.module.code} · {new Date(a.deadline).toLocaleDateString(undefined, { dateStyle: "medium" })}
                      </p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "3px", flexShrink: 0 }}>
                      <span className="badge badge-gray">{a._count.submissions} submitted</span>
                      <span className={`badge ${past ? "badge-gray" : "badge-yellow"}`}>{past ? "Closed" : "Open"}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </AppShell>
  );
}
