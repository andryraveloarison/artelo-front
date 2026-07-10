import React from "react";

interface PillProps {
  children: React.ReactNode;
  variant?: "green" | "neutral";
  style?: React.CSSProperties;
}

export const Pill: React.FC<PillProps> = ({
  children,
  variant = "neutral",
  style,
}) => {
  const variantStyle =
    variant === "green"
      ? {
          background: "rgba(29,185,84,0.15)",
          color: "var(--sp-green)",
          border: "1px solid rgba(29,185,84,0.3)",
        }
      : {
          background: "var(--bg-elevated)",
          color: "var(--text-secondary)",
          border: "1px solid var(--border-color)",
        };

  return (
    <span className="sp-pill" style={{ ...variantStyle, ...style }}>
      {children}
    </span>
  );
};
