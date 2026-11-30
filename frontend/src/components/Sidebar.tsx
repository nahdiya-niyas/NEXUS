import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

/* ── nav link ────────────────────────────────────────────── */
function SLink({ to, icon, label, end }: { to: string; icon: string; label: string; end?: boolean }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}>
      <span className="icon">{icon}</span>
      {label}
    </NavLink>
  );
}

function Group({ label }: { label: string }) {
  return <p className="sidebar-group">{label}</p>;
}

/* ── role nav sets ───────────────────────────────────────── */
function StudentNav() {
  return (
    <>
      <Group label="Overview" />
      <SLink to="/dashboard"     icon="▤"  label="Dashboard"     end />
      <Group label="Academic" />
      <SLink to="/modules"       icon="📚" label="Modules" />
      <SLink to="/assignments"   icon="📝" label="Assignments" />
      <SLink to="/calendar"      icon="📅" label="Calendar" />
      <Group label="Personal" />
      <SLink to="/private-files" icon="🔒" label="Private Files" />
      <SLink to="/profile"       icon="👤" label="Profile" />
      <SLink to="/messages"      icon="💬" label="Messages" />
    </>
  );
}

function LecturerNav() {
  return (
    <>
      <Group label="Overview" />
      <SLink to="/lecturer-dashboard"   icon="▤"  label="Dashboard"   end />
      <Group label="Teaching" />
      <SLink to="/lecturer/modules"     icon="📚" label="My Modules" />
      <SLink to="/lecturer/assignments" icon="📝" label="Assignments" />
      <SLink to="/lecturer/resources"   icon="📂" label="Resources" />
      <SLink to="/lecturer/submissions" icon="📥" label="Submissions" />
    </>
  );
}

function AdminNav() {
  return (
    <>
      <Group label="Overview" />
      <SLink to="/admin-dashboard"   icon="▤"  label="Dashboard"   end />
      <Group label="Management" />
      <SLink to="/admin/users"       icon="👥" label="Users" />
      <SLink to="/admin/modules"     icon="📚" label="Modules" />
      <SLink to="/admin/enrollments" icon="🎓" label="Enrollments" />
      <Group label="Analytics" />
      <SLink to="/admin/reports"     icon="📊" label="Reports" />
      <Group label="Account" />
      <SLink to="/admin/settings"    icon="⚙️" label="Settings" />
    </>
  );
}

/* ── accent per role ─────────────────────────────────────── */
const accent: Record<string, string> = {
  STUDENT:  "#2563eb",
  LECTURER: "#4f46e5",
  ADMIN:    "#7c3aed",
};
const roleLabel: Record<string, string> = {
  STUDENT:  "Student Portal",
  LECTURER: "Lecturer Portal",
  ADMIN:    "Admin Panel",
};

/* ── main ────────────────────────────────────────────────── */
export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  const ac = accent[user?.role ?? "STUDENT"];
  const rl = roleLabel[user?.role ?? "STUDENT"];

  function confirmLogout() {
    setShowLogout(false);
    logout();
    navigate("/login");
  }

  return (
    <>
      <aside className="app-sidebar">

        {/* Logo */}
        <div className="sidebar-logo">
          <div
            className="sidebar-logo-icon"
            style={{ background: ac }}
          >
            N
          </div>
          <div className="sidebar-logo-text">
            <div className="sidebar-logo-name">NEXUS</div>
            <div className="sidebar-logo-role">{rl}</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {user?.role === "STUDENT"  && <StudentNav />}
          {user?.role === "LECTURER" && <LecturerNav />}
          {user?.role === "ADMIN"    && <AdminNav />}
        </nav>

        {/* User / logout */}
        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-user"
            onClick={() => setShowLogout(true)}
          >
            <div
              className="sidebar-user-avatar"
              style={{ background: ac + "18", border: `1px solid ${ac}30`, color: ac }}
            >
              {user?.name?.charAt(0).toUpperCase() ?? "U"}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-email">{user?.email}</div>
            </div>
            <span className="sidebar-user-arrow">↪</span>
          </button>
        </div>

      </aside>

      {/* Logout modal */}
      {showLogout && (
        <div className="modal-backdrop">
          <div className="modal">
            <div style={{ width: "2.75rem", height: "2.75rem", borderRadius: "9999px", background: "var(--red-light)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem", marginBottom: "1rem" }}>
              🚪
            </div>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>Sign out?</h2>
            <p style={{ fontSize: "0.875rem", color: "var(--text-3)", marginTop: "0.375rem" }}>
              You'll be signed out of your account.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.625rem", marginTop: "1.5rem" }}>
              <button className="btn btn-secondary" onClick={() => setShowLogout(false)}>Cancel</button>
              <button className="btn btn-danger"    onClick={confirmLogout}>Sign out</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
