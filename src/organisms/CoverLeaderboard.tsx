import React from "react";
import { Trophy, Music } from "lucide-react";
import { CoverRow } from "../molecules/CoverRow";
import { useIsMobile } from "../hooks/useIsMobile";
import type { Cover } from "../store/contestSlice";
import type { Profile } from "../store/authSlice";

interface CoverLeaderboardProps {
  covers: Cover[];
  profile: Profile | null;
  contestStatus: string;
  playingAudioUrl: string | null;
  actionLoading: string | null;
  onTogglePlay: (url: string) => void;
  onVote: (coverId: string, score: number) => void;
  onUserOpen: (userId: string) => void;
}

export const CoverLeaderboard: React.FC<CoverLeaderboardProps> = ({
  covers,
  profile,
  contestStatus,
  playingAudioUrl,
  actionLoading,
  onTogglePlay,
  onVote,
  onUserOpen,
}) => {
  const userHasSubmitted = profile
    ? covers.some((c) => c.user_id === profile.id)
    : false;
  const isMobile = useIsMobile();

  return (
    <div>
      <h3
        style={{
          fontSize: 18,
          fontWeight: 800,
          color: "var(--text-primary)",
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Trophy style={{ width: 18, height: 18, color: "var(--sp-warning)" }} /> Classement des créations
      </h3>

      {covers.length === 0 ? (
        <div
          style={{ background: "var(--bg-surface)", borderRadius: 8, padding: 40, textAlign: "center" }}
        >
          <Music style={{ width: 32, height: 32, color: "var(--text-muted)", margin: "0 auto 12px" }} />
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Soyez le premier à soumettre une création !
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "28px minmax(0,1fr) auto 52px" : "40px minmax(0,1fr) 120px 80px",
              gap: isMobile ? 8 : 16,
              padding: isMobile ? "8px 8px" : "8px 16px",
              fontSize: 12,
              fontWeight: 700,
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "1px",
              borderBottom: "1px solid var(--bg-elevated)",
            }}
          >
            <span>#</span>
            <span>Artiste</span>
            <span>Score</span>
            <span style={{ textAlign: "right" }}>ELO</span>
          </div>

          {covers.map((cover, index) => {
            const isOwnCover = !!profile && cover.user_id === profile.id;
            const canVote = userHasSubmitted && !isOwnCover && contestStatus === "voting";
            return (
              <CoverRow
                key={cover.id}
                cover={cover}
                index={index}
                isOwnCover={isOwnCover}
                canVote={canVote}
                isPlaying={playingAudioUrl === cover.audio_url}
                contestStatus={contestStatus}
                actionLoading={actionLoading}
                onTogglePlay={onTogglePlay}
                onVote={onVote}
                onUserOpen={onUserOpen}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
