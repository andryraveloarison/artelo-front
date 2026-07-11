import React from "react";
import { ArrowLeft, Shield, Sun, Moon, Music, LogOut } from "lucide-react";
import { Avatar } from "../atoms/Avatar";

import type { Profile } from "../store/authSlice";

type View = "contests" | "contest-detail" | "leaderboard" | "profile" | "user-profile";

interface TopbarProps {
  view: View;
  profile: Profile | null;
  darkMode: boolean;
  isMobile?: boolean;
  onToggleDark: () => void;
  onNavigate: (v: View) => void;
  onOpenAuth: (mode: "signin" | "signup") => void;
  onLogout?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  view,
  profile,
  darkMode,
  isMobile = false,
  onToggleDark,
  onNavigate,
  onOpenAuth,
  onLogout,
}) => {
  return (
    <header
      style={{
        background: "var(--topbar-bg)",
        backdropFilter: "blur(10px)",
        padding: isMobile ? "12px 16px" : "16px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {isMobile && view !== "contest-detail" && view !== "profile" && (
          <button
            onClick={() => onNavigate("contests")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "var(--sp-green)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Music style={{ width: 15, height: 15, color: "var(--bg-sidebar)" }} />
            </div>
            <span style={{ fontSize: 19, fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-0.5px" }}>
              Kanto
            </span>
          </button>
        )}
        {(view === "contest-detail" || view === "profile") && (
          <button
            onClick={() => onNavigate("contests")}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-color)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-primary)",
            }}
          >
            <ArrowLeft style={{ width: 18, height: 18 }} />
          </button>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {profile ? (
          <>
            <div style={{ position: "relative" }}>
              <button
                onClick={() => onNavigate("profile")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "var(--bg-elevated)",
                  border: "none",
                  borderRadius: 500,
                  padding: "4px 16px 4px 4px",
                  cursor: "pointer",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "var(--bg-elevated)")
                }
              >
                <Avatar
                  size={28}
                  src={profile.avatar_url}
                  name={profile.username}
                />
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "var(--text-primary)",
                  }}
                >
                  {profile.username}
                </span>
              </button>

              {profile.role === "admin" && (
                <span
                  style={{
                    position: "absolute",
                    top: -14,
                    right: -6,
                    background: "var(--sp-green)",
                    color: "#000",
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: "0.5px",
                    padding: "2px 5px",
                    borderRadius: 500,
                    border: "2px solid var(--bg-base)",
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    whiteSpace: "nowrap",
                  }}
                >
                  <Shield style={{ width: 8, height: 8 }} /> Admin
                </span>
              )}
            </div>
          </>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="sp-btn-outline"
              onClick={() => onOpenAuth("signup")}
            >
              S'inscrire
            </button>
            <button
              className="sp-btn-green"
              onClick={() => onOpenAuth("signin")}
            >
              Se connecter
            </button>
          </div>
        )}

        <button
          className="theme-toggle"
          onClick={onToggleDark}
          title={darkMode ? "Mode clair" : "Mode sombre"}
          style={{ order: profile ? -1 : 0 }}
        >
          {darkMode ? (
            <Sun style={{ width: 16, height: 16 }} />
          ) : (
            <Moon style={{ width: 16, height: 16 }} />
          )}
        </button>

        {isMobile && profile && onLogout && (
          <button
            className="theme-toggle"
            onClick={onLogout}
            title="Se déconnecter"
          >
            <LogOut style={{ width: 16, height: 16 }} />
          </button>
        )}
      </div>
    </header>
  );
};
