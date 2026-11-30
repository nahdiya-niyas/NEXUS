import { type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";

interface Props { children: ReactNode; }

function StudentTabs() {
  const tab = (to: string, icon: string, label: string, end?: boolean) => (
    <NavLink to={to} end={end}
      className={({ isActive }) => "mobile-tab" + (isActive ? " active" : "")}>
      <span className="tab-icon">{icon}</span>
      {label}
    </NavLink>
  );
  return (
    <>
      {tab("/dashboard",     "⊞",  "Home",    true)}
      {tab("/modules",       "📚", "Modules")}
      {tab("/assignments",   "📝", "Tasks")}
      {tab("/calendar",      "📅", "Calendar")}
      {tab("/profile",       "👤", "Profile")}
    </>
  );
}

function LecturerTabs() {
  const tab = (to: string, icon: string, label: string, end?: boolean) => (
    <NavLink to={to} end={end}
      className={({ isActive }) => "mobile-tab" + (isActive ? " active-lecturer" : "")}>
      <span className="tab-icon">{icon}</span>
      {label}
    </NavLink>
  );
  return (
    <>
      {tab("/lecturer-dashboard",   "⊞",  "Home",    true)}
      {tab("/lecturer/modules",     "📚", "Modules")}
      {tab("/lecturer/assignments", "📝", "Tasks")}
      {tab("/lecturer/resources",   "📂", "Files")}
      {tab("/lecturer/submissions", "📥", "Subs")}
    </>
  );
}

function AdminTabs() {
  const tab = (to: string, icon: string, label: string, end?: boolean) => (
    <NavLink to={to} end={end}
      className={({ isActive }) => "mobile-tab" + (isActive ? " active-admin" : "")}>
      <span className="tab-icon">{icon}</span>
      {label}
    </NavLink>
  );
  return (
    <>
      {tab("/admin-dashboard",   "⊞",  "Home",    true)}
      {tab("/admin/users",       "👥", "Users")}
      {tab("/admin/modules",     "📚", "Modules")}
      {tab("/admin/enrollments", "🎓", "Enroll")}
      {tab("/admin/reports",     "📊", "Reports")}
    </>
  );
}

export default function AppShell({ children }: Props) {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="app-main">
        <main className="app-content">
          {children}
        </main>
      </div>

      {/* Mobile bottom tab bar — hidden on desktop via CSS */}
      <nav className="mobile-tabbar">
        {user?.role === "STUDENT"  && <StudentTabs />}
        {user?.role === "LECTURER" && <LecturerTabs />}
        {user?.role === "ADMIN"    && <AdminTabs />}
      </nav>
    </div>
  );
}
