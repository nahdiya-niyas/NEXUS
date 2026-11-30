import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";

interface Assignment {
  id: number;
  title: string;
  deadline: string;
  module: { id: number; code: string; name: string };
}

function daysUntil(d: string) {
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
}

export default function Calendar() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState(new Date());
  const [view, setView] = useState<"calendar" | "list">("calendar");

  useEffect(() => {
    api.get("/assignments")
      .then(r => setAssignments(r.data.assignments || []))
      .catch(e => setError(e.response?.data?.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  const year = current.getFullYear();
  const month = current.getMonth();
  const monthName = current.toLocaleString("default", { month: "long" });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = useMemo(() => {
    const arr: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(d);
    return arr;
  }, [firstDay, daysInMonth]);

  function assignmentsForDay(day: number) {
    return assignments.filter(a => {
      const d = new Date(a.deadline);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });
  }

  function isToday(day: number) {
    const t = new Date();
    return t.getFullYear() === year && t.getMonth() === month && t.getDate() === day;
  }

  const upcoming = assignments
    .filter(a => new Date(a.deadline) >= new Date())
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  const monthAssignments = assignments
    .filter(a => {
      const d = new Date(a.deadline);
      return d.getFullYear() === year && d.getMonth() === month;
    })
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  /* ── toolbar shared by both views ── */
  const Toolbar = () => (
    <div className="card-header">
      <h2 className="card-title">{monthName} {year}</h2>
      <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
        {/* View toggle — hidden on desktop where both panels show */}
        <div className="mobile-view-toggle" style={{ display: "flex", gap: "0.25rem" }}>
          <button
            className={`btn btn-sm ${view === "calendar" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setView("calendar")}
          >Grid</button>
          <button
            className={`btn btn-sm ${view === "list" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setView("list")}
          >List</button>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setCurrent(new Date(year, month - 1, 1))}>‹</button>
        <button className="btn btn-secondary btn-sm" onClick={() => setCurrent(new Date())}>Today</button>
        <button className="btn btn-secondary btn-sm" onClick={() => setCurrent(new Date(year, month + 1, 1))}>›</button>
      </div>
    </div>
  );

  return (
    <AppShell>
      <PageHeader title="Calendar" description="View your assignment deadlines." />

      {loading && (
        <div className="card">
          <div style={{ padding: "2.5rem", textAlign: "center", color: "var(--color-text-3)" }}>Loading…</div>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
          {/* ── DESKTOP: side-by-side grid + upcoming ── */}
          <div className="calendar-desktop-layout">
            <div className="card">
              <Toolbar />
              <div style={{ padding: "0.75rem", overflowX: "auto" }}>
                <div style={{ minWidth: "360px" }}>
                  {/* Weekday headers */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: "0.25rem" }}>
                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
                      <div key={d} style={{ padding: "0.375rem 0.25rem", textAlign: "center", fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-3)" }}>{d}</div>
                    ))}
                  </div>
                  {/* Days */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
                    {cells.map((day, i) => {
                      if (!day) return <div key={`e-${i}`} style={{ minHeight: "64px" }} />;
                      const da = assignmentsForDay(day);
                      const today = isToday(day);
                      return (
                        <div key={day} style={{
                          minHeight: "64px", borderRadius: "var(--radius-md)", padding: "0.25rem",
                          background: today ? "var(--color-student-light)" : "transparent",
                          border: today ? `1px solid var(--color-student-border)` : "1px solid transparent",
                        }}>
                          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "0.25rem" }}>
                            <span style={{
                              fontSize: "0.75rem", fontWeight: today ? 700 : 500,
                              width: "1.5rem", height: "1.5rem",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              borderRadius: "9999px",
                              background: today ? "var(--color-student)" : "transparent",
                              color: today ? "white" : "var(--color-text-3)",
                            }}>{day}</span>
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            {da.map(a => (
                              <Link key={a.id} to={`/assignments/${a.id}`} title={a.title}
                                style={{ display: "block", padding: "2px 4px", borderRadius: "3px", fontSize: "0.6rem", fontWeight: 600, background: "var(--color-danger-light)", color: "var(--color-danger)", textDecoration: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {a.module.code}
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming sidebar */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Upcoming Deadlines</h2>
                <span className="badge badge-gray">{upcoming.length}</span>
              </div>
              {upcoming.length === 0 ? (
                <div className="empty-state" style={{ padding: "1.5rem" }}>
                  <p className="empty-title">All clear</p>
                  <p className="empty-description">No upcoming deadlines.</p>
                </div>
              ) : (
                <div>
                  {upcoming.slice(0, 8).map(a => {
                    const days = daysUntil(a.deadline);
                    return (
                      <Link key={a.id} to={`/assignments/${a.id}`}
                        style={{ display: "block", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--color-border)", textDecoration: "none" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "var(--color-surface-2)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--color-student)" }}>{a.module.code}</p>
                            <p style={{ fontSize: "0.8125rem", color: "var(--color-text-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.title}</p>
                            <p style={{ fontSize: "0.6875rem", color: "var(--color-text-3)" }}>
                              {new Date(a.deadline).toLocaleDateString(undefined, { dateStyle: "medium" })}
                            </p>
                          </div>
                          <span className={`badge ${days <= 0 ? "badge-red" : days <= 3 ? "badge-red" : "badge-yellow"}`} style={{ flexShrink: 0 }}>
                            {days <= 0 ? "Today" : `${days}d`}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* ── MOBILE: toolbar + toggle between grid/list ── */}
          <div className="calendar-mobile-layout">
            <div className="card">
              <Toolbar />

              {view === "list" ? (
                /* List view — much better on small screens */
                <div>
                  {monthAssignments.length === 0 ? (
                    <div className="empty-state" style={{ padding: "1.5rem" }}>
                      <p className="empty-title">No deadlines this month</p>
                    </div>
                  ) : (
                    monthAssignments.map(a => {
                      const days = daysUntil(a.deadline);
                      const past = days < 0;
                      return (
                        <Link key={a.id} to={`/assignments/${a.id}`}
                          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.875rem 1rem", borderBottom: "1px solid var(--color-border)", textDecoration: "none", gap: "0.75rem" }}
                          onMouseEnter={e => (e.currentTarget.style.background = "var(--color-surface-2)")}
                          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ fontSize: "0.8125rem", fontWeight: 700, color: past ? "var(--color-text-3)" : "var(--color-danger)" }}>
                              {new Date(a.deadline).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
                            </p>
                            <p style={{ fontSize: "0.9375rem", fontWeight: 500, color: "var(--color-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: "0.125rem" }}>{a.title}</p>
                            <span className="badge badge-blue" style={{ marginTop: "0.25rem" }}>{a.module.code}</span>
                          </div>
                          {!past && (
                            <span className={`badge ${days <= 3 ? "badge-red" : "badge-yellow"}`} style={{ flexShrink: 0 }}>
                              {days === 0 ? "Today" : `${days}d`}
                            </span>
                          )}
                          {past && <span className="badge badge-gray" style={{ flexShrink: 0 }}>Past</span>}
                        </Link>
                      );
                    })
                  )}
                </div>
              ) : (
                /* Grid view — scrollable horizontally on mobile */
                <div style={{ padding: "0.75rem", overflowX: "auto", WebkitOverflowScrolling: "touch" } as React.CSSProperties}>
                  <div style={{ minWidth: "340px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: "0.25rem" }}>
                      {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                        <div key={i} style={{ padding: "0.25rem", textAlign: "center", fontSize: "0.625rem", fontWeight: 700, textTransform: "uppercase", color: "var(--color-text-3)" }}>{d}</div>
                      ))}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
                      {cells.map((day, i) => {
                        if (!day) return <div key={`e-${i}`} style={{ minHeight: "48px" }} />;
                        const da = assignmentsForDay(day);
                        const today = isToday(day);
                        return (
                          <div key={day} style={{
                            minHeight: "48px", borderRadius: "4px", padding: "0.2rem",
                            background: today ? "var(--color-student-light)" : "transparent",
                            border: today ? `1px solid var(--color-student-border)` : "1px solid transparent",
                          }}>
                            <div style={{ display: "flex", justifyContent: "center", marginBottom: "2px" }}>
                              <span style={{
                                fontSize: "0.6875rem", fontWeight: today ? 700 : 400,
                                width: "1.25rem", height: "1.25rem",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                borderRadius: "9999px",
                                background: today ? "var(--color-student)" : "transparent",
                                color: today ? "white" : "var(--color-text-3)",
                              }}>{day}</span>
                            </div>
                            {da.length > 0 && (
                              <div style={{ display: "flex", justifyContent: "center" }}>
                                <span style={{ width: "6px", height: "6px", borderRadius: "9999px", background: "var(--color-danger)", display: "block" }} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
