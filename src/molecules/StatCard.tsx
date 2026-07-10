import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  color = "var(--text-primary)",
}) => (
  <div style={{ background: "var(--bg-surface)", borderRadius: 8, padding: "20px 24px" }}>
    <p
      style={{
        fontSize: 12,
        fontWeight: 700,
        color: "var(--text-secondary)",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        marginBottom: 8,
      }}
    >
      {label}
    </p>
    <p style={{ fontSize: 28, fontWeight: 900, color }}>{value}</p>
  </div>
);
