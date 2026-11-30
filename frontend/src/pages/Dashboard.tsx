import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import AppShell from "../components/AppShell";
import StatCard from "../components/StatCard";

interface Module { id: number; code: string; name: string; credits: number; }
interface Assignment {
  id: number; title: string; description: string | null; deadline: string;
  module: { id: number; code: string; name: string };
}
interface DashboardData {
  profile: { id: number; name: string; email: string; role: string; createdAt: string };
  enrolledModules: Module[];
  assignments: Assignment[];
}

function daysUntil(d: string) {
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      setLoading(true); setError("");
      const res = await api.get("/dashboard");
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally { setLoading(false); }
  }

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
        <div className="card card-body" style={{ textAlign: "center" }}>
          <p style={{ color: "var(--red)" }}>{error || "Unable to load dashboard"}</p>
          <button className="btn btn-secondary" style={{ marginTop: "1rem" }} onClick={load}>Try again</button>
        </div>
      </AppShell>
    );
  }

  const upcoming = data.assignments.filter(a => new Date(a.deadline) > new Date());

  return (
    <AppShell>

      {/* Page header */}
      <div style={{ marginBottom: "1.75rem" }}>
        <p style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--blue)", marginBottom: "0.25rem" }}>
          Student Dashboard
        </p>
        <h1 className="page-title">
          Welcome back, {data.profile.name.split(" ")[0]} 👋
        </h1>
        <p className="page-description">Here's your academic summary.</p>
      </div>

      {/* Stats */}
      <div className="grid-stats-3" style={{ marginBottom: "1.5rem" }}>
        <StatCard
          label="Enrolled Modules"
          value={data.enrolledModules.length}
          icon="📚"
          accent="var(--blue)"
          sub="Active enrolments"
        />
        <StatCard
          label="Upcoming Deadlines"
          value={upcoming.length}
          icon="⏰"
          accent="var(--amber)"
          sub={upcoming.length === 0 ? "All clear" : "Need attention"}
        />
        <StatCard
          label="Member Since"
          value={new Date(data.profile.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
          icon="🎓"
          sub={data.profile.role}
        />
      </div>

      {/* Main content */}
      <div className="grid-2col">

        {/* Enrolled modules */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Enrolled Modules</h2>
            <Link to="/modules" style={{ fontSize: "0.8125rem", color: "var(--blue)", textDecoration: "none", fontWeight: 600 }}>
              View all →
            </Link>
          </div>

          {data.enrolledModules.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <p className="empty-title">No modules yet</p>
              <p className="empty-description">Enrol in a module to get started.</p>
              <Link to="/modules" className="btn btn-primary" style={{ marginTop: "0.75rem", display: "inline-flex" }}>
                Browse modules
              </Link>
            </div>
          ) : (
            <div>
              {data.enrolledModules.slice(0, 6).map(m => (
                <Link
                  key={m.id}
                  to={`/modules/${m.id}`}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--border)", textDecoration: "none", transition: "background 120ms" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--surface-2)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <div style={{ minWidth: 0 }}>
                    <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--blue)", textTransform: "uppercase" }}>{m.code}</span>
                    <p style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-2)", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.name}</p>
                  </div>
                  <span className="badge badge-gray" style={{ flexShrink: 0, marginLeft: "0.5rem" }}>{m.credits} cr</span>
                </Link>
              ))}
              {data.enrolledModules.length > 6 && (
                <div style={{ padding: "0.75rem 1.25rem" }}>
                  <Link to="/modules" style={{ fontSize: "0.8125rem", color: "var(--blue)", textDecoration: "none" }}>
                    +{data.enrolledModules.length - 6} more →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Upcoming deadlines */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Upcoming Deadlines</h2>
            <Link to="/assignments" style={{ fontSize: "0.8125rem", color: "var(--blue)", textDecoration: "none", fontWeight: 600 }}>
              View all →
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <p className="empty-title">All clear!</p>
              <p className="empty-description">No upcoming deadlines right now.</p>
            </div>
          ) : (
            <div>
              {upcoming.slice(0, 6).map(a => {
                const days = daysUntil(a.deadline);
                const urgent = days <= 3;
                return (
                  <Link
                    key={a.id}
                    to={`/assignments/${a.id}`}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--border)", textDecoration: "none", gap: "0.75rem", transition: "background 120ms" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "var(--surface-2)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  >
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.title}</p>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginTop: "2px" }}>
                        {a.module.code} · {new Date(a.deadline).toLocaleDateString(undefined, { dateStyle: "medium" })}
                      </p>
                    </div>
                    <span className={`badge ${urgent ? "badge-red" : "badge-yellow"}`} style={{ flexShrink: 0 }}>
                      {days <= 0 ? "Today" : `${days}d`}
                    </span>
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
