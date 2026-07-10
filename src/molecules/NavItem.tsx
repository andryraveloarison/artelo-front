import React from "react";

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

export const NavItem: React.FC<NavItemProps> = ({ icon, label, active = false, onClick }) => (
  <button
    className={`sp-nav-link ${active ? "active" : ""}`}
    onClick={onClick}
  >
    {icon}
    {label}
  </button>
);
