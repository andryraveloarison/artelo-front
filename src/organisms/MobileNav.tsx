import React from "react";
import { Home, BarChart2, User } from "lucide-react";
import { Avatar } from "../atoms/Avatar";
import type { Profile } from "../store/authSlice";

type View = "contests" | "contest-detail" | "leaderboard" | "profile" | "user-profile";

interface MobileNavProps {
  view: View;
  profile: Profile | null;
  onNavigate: (v: View) => void;
}

interface ItemProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const NavButton: React.FC<ItemProps> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 4,
      background: "none",
      border: "none",
      cursor: "pointer",
      padding: "8px 0",
      color: active ? "var(--sp-green)" : "var(--sidebar-text-muted)",
      transition: "color 0.15s",
    }}
  >
    {icon}
    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.3px" }}>{label}</span>
  </button>
);

export const MobileNav: React.FC<MobileNavProps> = ({ view, profile, onNavigate }) => {
  return (
    <nav
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: "var(--bg-sidebar)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "stretch",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <NavButton
        icon={<Home style={{ width: 22, height: 22 }} />}
        label="Concours"
        active={view === "contests" || view === "contest-detail"}
        onClick={() => onNavigate("contests")}
      />
      <NavButton
        icon={<BarChart2 style={{ width: 22, height: 22 }} />}
        label="Classement"
        active={view === "leaderboard"}
        onClick={() => onNavigate("leaderboard")}
      />
      {profile && (
        <NavButton
          icon={
            profile.avatar_url ? (
              <Avatar size={22} src={profile.avatar_url} name={profile.username} />
            ) : (
              <User style={{ width: 22, height: 22 }} />
            )
          }
          label="Profil"
          active={view === "profile"}
          onClick={() => onNavigate("profile")}
        />
      )}
    </nav>
  );
};
