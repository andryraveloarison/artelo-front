import React from "react";
import { Trophy, Play, Pause } from "lucide-react";

interface MyCoverRowProps {
  cover: any;
  isPlaying: boolean;
  onTogglePlay: (url: string) => void;
}

const rankColor = (rank: number) => {
  if (rank === 1) return "#D4A843";
  if (rank === 2) return "#E8E0D0";
  if (rank === 3) return "#C4432A";
  return "var(--text-primary)";
};

export const MyCoverRow: React.FC<MyCoverRowProps> = ({ cover, isPlaying, onTogglePlay }) => {
  const color = rankColor(cover.rank);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 8,
        padding: "10px 20px",
        alignItems: "center",
        borderBottom: "1px solid var(--border-color)",
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-elevated)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {/* Rank badge */}
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {cover.rank <= 3 && <Trophy style={{ width: 16, height: 16, color }} />}
        <span style={{ fontSize: 14, fontWeight: 800, color }}>
          {cover.rank}/{cover.total}
        </span>
      </div>

      {/* Contest name */}
      <div style={{ overflow: "hidden", display: "flex", justifyContent: "center" }}>
        <p
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: "var(--text-primary)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            textAlign: "center",
          }}
        >
          {cover.contest_title}
        </p>
      </div>

      {/* Status */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
        <span style={{
          width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
          background: cover.contest_status === "active" ? "var(--sp-green)" : "var(--text-muted)",
        }} />
        <span style={{
          fontSize: 12, fontWeight: 600,
          color: cover.contest_status === "active" ? "var(--sp-green)" : "var(--text-muted)",
          whiteSpace: "nowrap",
        }}>
          {cover.contest_status === "active" ? "Actif" : "Fini"}
        </span>
      </div>

      {/* Play button */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={() => onTogglePlay(cover.audio_url)}
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: isPlaying ? "var(--sp-green)" : "var(--bg-elevated)",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: isPlaying ? "var(--bg-sidebar)" : "var(--text-primary)",
            transition: "background 0.15s",
          }}
        >
          {isPlaying ? (
            <Pause style={{ width: 14, height: 14 }} />
          ) : (
            <Play style={{ width: 14, height: 14 }} />
          )}
        </button>
      </div>
    </div>
  );
};
