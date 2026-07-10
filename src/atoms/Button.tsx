import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "green" | "outline" | "danger";
  size?: "sm" | "md";
}

export const Button: React.FC<ButtonProps> = ({
  variant = "green",
  size = "md",
  className = "",
  children,
  style,
  ...props
}) => {
  const baseClass =
    variant === "green"
      ? "sp-btn-green"
      : variant === "outline"
      ? "sp-btn-outline"
      : "sp-btn-outline";

  const dangerStyle =
    variant === "danger"
      ? { borderColor: "var(--sp-error)", color: "var(--sp-error)" }
      : {};

  const sizeStyle =
    size === "sm" ? { padding: "4px 12px", fontSize: 12 } : {};

  return (
    <button
      className={`${baseClass} ${className}`}
      style={{ ...dangerStyle, ...sizeStyle, ...style }}
      {...props}
    >
      {children}
    </button>
  );
};
