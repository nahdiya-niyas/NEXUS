import type { CSSProperties } from "react";

interface Props {
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
  icon?: string;
  onClick?: () => void;
  href?: string;
}

export default function StatCard({ label, value, sub, accent, icon, onClick, href }: Props) {
  const iconBg = accent ? `${accent}15` : "var(--surface-2)";
  const valColor = accent ?? "var(--text)";

  const inner = (
    <>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "0.875rem" }}>
        <p className="stat-label">{label}</p>
        {icon && (
          <div style={{ width: "2.25rem", height: "2.25rem", borderRadius: "10px", background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0 }}>
            {icon}
          </div>
        )}
      </div>
      <p className="stat-value" style={{ color: valColor }}>
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
      {sub && <p className="stat-sub">{sub}</p>}
    </>
  );

  const base: CSSProperties = { display: "block", textDecoration: "none" };

  if (href) {
    return <a href={href} className="stat-card" style={base}>{inner}</a>;
  }

  return (
    <div
      className="stat-card"
      style={{ ...base, cursor: onClick ? "pointer" : "default" }}
      onClick={onClick}
    >
      {inner}
    </div>
  );
}
