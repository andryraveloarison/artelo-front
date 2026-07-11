import React from "react";
import { Trophy } from "lucide-react";
import { Avatar } from "../atoms/Avatar";
import { Pill } from "../atoms/Pill";
import { useAppSelector } from "../store";
import { useIsMobile } from "../hooks/useIsMobile";
import type { Profile } from "../store/authSlice";

interface LeaderboardPageProps {
  profile: Profile | null;
  onUserOpen: (userId: string) => void;
}

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ profile, onUserOpen }) => {
  const { leaderboard } = useAppSelector((s) => s.contest);
  const isMobile = useIsMobile();

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column" }}>

      {/* Hero — style Spotify album */}
      <div style={{
        display: "flex",
        alignItems: "center",
        flexDirection: isMobile ? "column" : "row",
        textAlign: isMobile ? "center" : "left",
        gap: isMobile ? 16 : 24,
        padding: isMobile ? "16px 0 24px" : "32px 0 28px",
        background: "linear-gradient(to bottom, rgba(123,163,160,0.2) 0%, transparent 100%)",
        marginBottom: 8,
      }}>
        <div style={{
          width: isMobile ? 140 : 180, height: isMobile ? 140 : 180, flexShrink: 0, borderRadius: 4,
          background: "linear-gradient(135deg, #1A1A1A 0%, #7BA3A0 60%, #D4A843 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 16px 48px rgba(0,0,0,0.4)",
        }}>
          <Trophy style={{ width: isMobile ? 60 : 80, height: isMobile ? 60 : 80, color: "rgba(255,255,255,0.9)" }} />
        </div>
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 8 }}>
            Classement
          </p>
          <h1 style={{ fontSize: isMobile ? 36 : 56, fontWeight: 900, color: "var(--text-primary)", lineHeight: 1, marginBottom: 16, letterSpacing: isMobile ? "-1px" : "-2px" }}>
            ELO Global
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            {leaderboard.length} artiste{leaderboard.length !== 1 ? "s" : ""} classé{leaderboard.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {leaderboard.length === 0 ? (
        <div style={{ padding: 60, textAlign: "center", color: "var(--text-secondary)" }}>
          Aucun utilisateur. Participez à des concours pour apparaître !
        </div>
      ) : (
        <div>
          {/* Column header */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "48px 1fr 100px",
            padding: "4px 16px 8px",
            borderBottom: "1px solid var(--border-color)",
            marginBottom: 4,
          }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px", textAlign: "center" }}>#</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Artiste</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px", textAlign: "right" }}>ELO</span>
          </div>

          {/* Rows */}
          {leaderboard.map((u, index) => {
            const rank = index + 1;
            const isMe = profile?.id === u.id;
            const medalColors: Record<number, string> = { 1: "#D4A843", 2: "#9B9B9B", 3: "#C4432A" };

            return (
              <div
                key={u.id}
                onClick={() => onUserOpen(u.id)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "48px 1fr 100px",
                  padding: "10px 16px",
                  borderRadius: 4,
                  alignItems: "center",
                  background: isMe ? "rgba(123,163,160,0.1)" : "transparent",
                  transition: "background 0.15s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => { if (!isMe) e.currentTarget.style.background = "var(--bg-surface)"; }}
                onMouseLeave={(e) => { if (!isMe) e.currentTarget.style.background = "transparent"; }}
              >
                {/* Rank */}
                <div style={{ textAlign: "center" }}>
                  {rank <= 3 ? (
                    <span style={{ fontSize: 16 }}>
                      {["🥇", "🥈", "🥉"][rank - 1]}
                    </span>
                  ) : (
                    <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text-muted)" }}>
                      {rank}
                    </span>
                  )}
                </div>

                {/* Artist info */}
                <div style={{ display: "flex", alignItems: "center", gap: 14, overflow: "hidden" }}>
                  <Avatar size={40} src={u.avatar_url} name={u.username} />
                  <div style={{ overflow: "hidden" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <p style={{
                        fontSize: 15, fontWeight: 700,
                        color: rank <= 3 ? medalColors[rank] : "var(--text-primary)",
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        margin: 0,
                      }}>
                        {u.username}
                      </p>
                      {isMe && <Pill variant="green">Vous</Pill>}
                    </div>
                    <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                      {u.covers_count ?? 0} cover{(u.covers_count ?? 0) !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                {/* ELO */}
                <div style={{ textAlign: "right", fontSize: 14, fontWeight: 800, color: "var(--sp-green)" }}>
                  {u.elo}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
