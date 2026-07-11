import React from "react";
import { Music, Trophy, Play, Pause, Clock, Award } from "lucide-react";
import type { Contest } from "../store/contestSlice";

// Palettes musicales — inspirées des pochettes d'albums
const MUSIC_PALETTES: [string, string][] = [
  ["#1a0533", "#6b21a8"],  // Violet — électro/synthwave
  ["#0c1a0f", "#166534"],  // Vert forêt — soul/jazz
  ["#1c0a00", "#9a3412"],  // Rouge brique — rock/blues
  ["#0a0f1c", "#1e3a8a"],  // Bleu nuit — RnB/lofi
  ["#1a0a00", "#b45309"],  // Ambre — reggae/afrobeat
  ["#0f0a1a", "#7c3aed"],  // Indigo — hip-hop
  ["#001a1a", "#0f766e"],  // Teal — indie/alternative
  ["#1a000a", "#9f1239"],  // Cramoisi — classical/opera
  ["#0a0a0a", "#374151"],  // Anthracite — metal/dark
  ["#0d1117", "#0369a1"],  // Bleu acier — electronic
];

function musicGradient(id: string): string {
  const hash = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const [from, to] = MUSIC_PALETTES[hash % MUSIC_PALETTES.length];
  return `linear-gradient(135deg, ${from} 0%, ${to} 100%)`;
}

interface ContestCardProps {
  contest: Contest;
  timeRemaining: string;
  isPlaying: boolean;
  isAdmin: boolean;
  actionLoading: string | null;
  onOpen: () => void;
  onTogglePlay: (url: string) => void;
  onResolve: (id: string) => void;
}

export const ContestCard: React.FC<ContestCardProps> = ({
  contest,
  timeRemaining,
  isPlaying,
  isAdmin,
  actionLoading,
  onOpen,
  onTogglePlay,
  onResolve,
}) => {
  const isActive = contest.status === "active";

  const hasImage = !!contest.cover_image_url;
  // Couleur custom → dégradé depuis la couleur, sinon palette musicale cohérente
  const gradient = contest.cover_color
    ? `linear-gradient(135deg, ${contest.cover_color} 0%, ${contest.cover_color}88 100%)`
    : musicGradient(contest.id);

  return (
    <div
      style={{ cursor: "pointer", background: "transparent" }}
      onClick={onOpen}
      className="sp-card"
    >
      {/* Square artwork */}
      <div
        style={{
          width: "100%",
          aspectRatio: "1",
          borderRadius: 6,
          background: hasImage ? "var(--bg-elevated)" : gradient,
          marginBottom: 12,
          position: "relative",
          boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        {/* Image or decorative icon */}
        {hasImage ? (
          <img
            src={contest.cover_image_url!}
            alt={contest.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              (e.currentTarget.parentElement!).style.background = gradient;
            }}
          />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {isActive ? (
              <Music style={{ width: "45%", height: "45%", color: "rgba(255,255,255,0.15)" }} />
            ) : (
              <Trophy style={{ width: "45%", height: "45%", color: "rgba(255,255,255,0.1)" }} />
            )}
          </div>
        )}

        {/* Title overlay at bottom */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          padding: "32px 12px 12px",
          background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)",
        }}>
          <p style={{
            fontSize: 16, fontWeight: 800,
            color: "#fff",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            lineHeight: 1.2,
          }}>
            {contest.title}
          </p>
        </div>

        {/* Play button (hover reveal) */}
        {isActive && (
          <button
            onClick={(e) => { e.stopPropagation(); onTogglePlay(contest.reference_audio_url); }}
            style={{
              position: "absolute", bottom: 10, right: 10,
              width: 44, height: 44, borderRadius: "50%",
              background: "var(--sp-green)",
              border: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
              opacity: isPlaying ? 1 : 0,
              transform: isPlaying ? "translateY(0)" : "translateY(8px)",
              transition: "opacity 0.2s ease, transform 0.2s ease",
            }}
            className="card-play-btn"
          >
            {isPlaying
              ? <Pause style={{ width: 18, height: 18, color: "#000" }} />
              : <Play style={{ width: 18, height: 18, color: "#000" }} />
            }
          </button>
        )}
        <style>{`.sp-card:hover .card-play-btn { opacity: 1 !important; transform: translateY(0) !important; }`}</style>
      </div>

      {/* Info below artwork */}
      <p style={{
        fontSize: 13, color: "var(--text-secondary)",
        lineHeight: 1.4,
        display: "-webkit-box", WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical", overflow: "hidden",
        marginBottom: 4,
      }}>
        {contest.description || (isActive ? "Session active" : "Session terminée")}
      </p>

      {isActive && timeRemaining && (
        <span style={{
          fontSize: 11, color: "var(--text-muted)",
          display: "flex", alignItems: "center", gap: 4, marginTop: 4,
        }}>
          <Clock style={{ width: 10, height: 10 }} />
          {timeRemaining} · {contest.covers_count || 0} créations
        </span>
      )}

      {/* Admin: résoudre uniquement sur actifs */}
      {isAdmin && isActive && (
        <div style={{ marginTop: 10 }} onClick={(e) => e.stopPropagation()}>
          <button
            className="sp-btn-outline"
            style={{ padding: "4px 12px", fontSize: 11, borderRadius: 4, borderColor: "var(--sp-green)", color: "var(--sp-green)" }}
            onClick={() => onResolve(contest.id)}
            disabled={actionLoading === `resolve-${contest.id}`}
          >
            <Award style={{ width: 12, height: 12 }} /> Résoudre
          </button>
        </div>
      )}
    </div>
  );
};
