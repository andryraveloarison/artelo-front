import React from "react";
import { Music, Home, BarChart2, User, LogOut } from "lucide-react";
import { NavItem } from "../molecules/NavItem";
import { Avatar } from "../atoms/Avatar";
import type { Profile } from "../store/authSlice";
import type { Contest } from "../store/contestSlice";

type View = "contests" | "contest-detail" | "leaderboard" | "profile" | "user-profile";

interface SidebarProps {
  view: View;
  profile: Profile | null;
  contests: Contest[];
  onNavigate: (v: View) => void;
  onContestOpen: (id: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  view,
  profile,
  contests,
  onNavigate,
  onContestOpen,
  onLogout,
}) => {
  return (
    <aside
      style={{
        width: 240,
        minWidth: 240,
        background: "var(--bg-sidebar)",
        display: "flex",
        flexDirection: "column",
        padding: "0 0 16px 0",
        overflow: "hidden",
      }}
    >
      {/* Logo */}
      <div
        style={{ padding: "24px 24px 16px", cursor: "pointer" }}
        onClick={() => onNavigate("contests")}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "var(--sp-green)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Music style={{ width: 18, height: 18, color: "var(--bg-sidebar)" }} />
          </div>
          <span
            style={{
              fontSize: 22,
              fontWeight: 900,
              color: "var(--sidebar-text)",
              letterSpacing: "-0.5px",
            }}
          >
            Kanto
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: "0 12px", display: "flex", flexDirection: "column", gap: 4 }}>
        <NavItem
          icon={<Home style={{ width: 22, height: 22 }} />}
          label="Concours"
          active={view === "contests" || view === "contest-detail"}
          onClick={() => onNavigate("contests")}
        />
        <NavItem
          icon={<BarChart2 style={{ width: 22, height: 22 }} />}
          label="Classement"
          active={view === "leaderboard"}
          onClick={() => onNavigate("leaderboard")}
        />
        {profile && (
          <NavItem
            icon={<User style={{ width: 22, height: 22 }} />}
            label="Mon Profil"
            active={view === "profile"}
            onClick={() => onNavigate("profile")}
          />
        )}
      </nav>

      {/* Divider */}
      <div style={{ height: 1, background: "var(--bg-elevated)", margin: "16px 12px" }} />

      {/* Library */}
      <div style={{ padding: "0 24px", flex: 1, overflow: "auto" }}>
        <p
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: "var(--sidebar-text-muted)",
            textTransform: "uppercase",
            letterSpacing: "1px",
            marginBottom: 12,
          }}
        >
          Sessions actives
        </p>
        {contests.filter((c) => c.status === "active").length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--sidebar-text-muted)" }}>Aucune session active</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {contests
              .filter((c) => c.status === "active")
              .slice(0, 6)
              .map((c) => (
                <button
                  key={c.id}
                  onClick={() => onContestOpen(c.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    padding: 0,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 4,
                      background: "var(--bg-elevated)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Music style={{ width: 18, height: 18, color: "var(--sp-green)" }} />
                  </div>
                  <div style={{ overflow: "hidden" }}>
                    <p
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "var(--sidebar-text)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {c.title}
                    </p>
                    <p style={{ fontSize: 11, color: "var(--sidebar-text-muted)" }}>
                      Session • {c.covers_count || 0} créations
                    </p>
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* User footer */}
      {profile && (
        <div
          style={{
            padding: "12px",
            margin: "0 8px",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-elevated)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          onClick={() => onNavigate("profile")}
        >
          <Avatar size={32} src={profile.avatar_url} name={profile.username} />
          <div style={{ flex: 1, overflow: "hidden" }}>
            <p
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--sidebar-text)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {profile.username}
            </p>
            <p style={{ fontSize: 11, color: "var(--sp-green)", fontWeight: 700 }}>
              {profile.elo} ELO
            </p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onLogout();
            }}
            title="Se déconnecter"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--sidebar-text-muted)",
              display: "flex",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--sidebar-text)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--sidebar-text-muted)")}
          >
            <LogOut style={{ width: 16, height: 16 }} />
          </button>
        </div>
      )}
    </aside>
  );
};
