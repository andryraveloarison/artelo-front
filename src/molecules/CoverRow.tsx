import React, { useState } from "react";
import { Trophy, Play, Pause, Star } from "lucide-react";
import { Pill } from "../atoms/Pill";
import { useIsMobile } from "../hooks/useIsMobile";
import type { Cover } from "../store/contestSlice";

interface CoverRowProps {
  cover: Cover;
  index: number;
  isOwnCover: boolean;
  canVote: boolean;
  isPlaying: boolean;
  contestStatus: string;
  actionLoading: string | null;
  onTogglePlay: (url: string) => void;
  onVote: (coverId: string, score: number) => void;
  onUserOpen: (userId: string) => void;
}

const medalColors = ["#D4A843", "#E8E0D0", "#C4432A"];

export const CoverRow: React.FC<CoverRowProps> = ({
  cover,
  index,
  isOwnCover,
  canVote,
  isPlaying,
  contestStatus,
  actionLoading,
  onTogglePlay,
  onVote,
  onUserOpen,
}) => {
  const isCompleted = contestStatus === "completed";
  const gain = cover.elo_gain ?? 0;
  const isMobile = useIsMobile();
  const [hoverStar, setHoverStar] = useState<number | null>(null);
  const myVote = cover.my_vote ?? 0;
  const filledUpTo = hoverStar ?? myVote;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "28px minmax(0,1fr) auto 52px" : "40px minmax(0,1fr) 120px 80px",
        gap: isMobile ? 8 : 16,
        padding: isMobile ? "10px 8px" : "10px 16px",
        borderRadius: 4,
        alignItems: "center",
        background: isOwnCover ? "rgba(29,185,84,0.05)" : "transparent",
        border: isOwnCover ? "1px solid rgba(29,185,84,0.15)" : "1px solid transparent",
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => {
        if (!isOwnCover) e.currentTarget.style.background = "var(--bg-hover)";
      }}
      onMouseLeave={(e) => {
        if (!isOwnCover) e.currentTarget.style.background = "transparent";
      }}
    >
      {/* Rank / play */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* Trophy uniquement si concours terminé et rank 1 (gagnant) */}
        {isCompleted && index === 0 ? (
          <Trophy style={{ width: 18, height: 18, color: medalColors[0] }} />
        ) : (
          <button
            onClick={() => onTogglePlay(cover.audio_url)}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: isPlaying ? "var(--sp-green)" : "var(--text-muted)",
              width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: "50%", transition: "color 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = isPlaying ? "var(--sp-green)" : "var(--text-muted)")}
          >
            {isPlaying
              ? <Pause style={{ width: 14, height: 14 }} />
              : <Play style={{ width: 14, height: 14 }} />
            }
          </button>
        )}
      </div>

      {/* Artist */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
        <div style={{ overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              onClick={() => onUserOpen(cover.user_id)}
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "var(--text-primary)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
              onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
            >
              {cover.username}
            </span>
            {isOwnCover && (
              <Pill variant="green" style={{ fontSize: 10 }}>
                Vous
              </Pill>
            )}
          </div>
        </div>
      </div>

      {/* Score + vote */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--sp-warning)" }}>
          <Star style={{ width: 14, height: 14, fill: "currentColor" }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
            {cover.average_score}
          </span>
          <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>({cover.vote_count})</span>
        </div>
        {canVote && (
          <div
            style={{ display: "flex", gap: 2, marginLeft: 4 }}
            onMouseLeave={() => setHoverStar(null)}
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= filledUpTo;
              return (
                <button
                  key={star}
                  onClick={() => onVote(cover.id, star)}
                  onMouseEnter={() => setHoverStar(star)}
                  disabled={actionLoading === `vote-${cover.id}`}
                  title={`${star} étoile(s)`}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: active ? "var(--sp-warning)" : "var(--text-muted)",
                    padding: 2,
                    transition: "color 0.1s",
                  }}
                >
                  <Star
                    style={{
                      width: 14,
                      height: 14,
                      fill: active ? "currentColor" : "none",
                    }}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ELO */}
      <div style={{ textAlign: "right", fontSize: 13, fontWeight: 700, color: "var(--sp-green)" }}>
        {cover.elo}
        {isCompleted && gain > 0 && (
          <span style={{ fontSize: 11, color: "var(--sp-green)", fontWeight: 800, marginLeft: 3 }}>
            (+{gain})
          </span>
        )}
      </div>
    </div>
  );
};
