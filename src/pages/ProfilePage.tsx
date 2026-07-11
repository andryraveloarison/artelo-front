import React from "react";
import { ProfileHero } from "../organisms/ProfileHero";
import { MyCoversSection } from "../organisms/MyCoversSection";
import { StatCard } from "../molecules/StatCard";
import { useAppSelector } from "../store";
import { useIsMobile } from "../hooks/useIsMobile";
import type { Profile } from "../store/authSlice";

interface ProfilePageProps {
  profile: Profile | null;
  session: any;
  myCovers: any[];
  myCoversLoading: boolean;
  playingAudioUrl: string | null;
  onTogglePlay: (url: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onOpenAuth: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  session,
  myCovers,
  myCoversLoading,
  playingAudioUrl,
  onTogglePlay,
  onSuccess,
  onError,
  onOpenAuth,
}) => {
  const { leaderboard } = useAppSelector((s) => s.contest);
  const isMobile = useIsMobile();
  const rank = profile ? leaderboard.findIndex((u) => u.id === profile.id) + 1 : 0;
  const rankLabel = rank > 0 ? `#${rank}` : "—";

  if (!profile) {
    return (
      <div
        className="animate-fade-in"
        style={{ textAlign: "center", padding: "80px 0" }}
      >
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: 16,
            marginBottom: 16,
          }}
        >
          Connectez-vous pour accéder à votre profil
        </p>
        <button className="sp-btn-green" onClick={onOpenAuth}>
          Se connecter
        </button>
      </div>
    );
  }

  return (
    <div
      className="animate-fade-in"
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 28,
      }}
    >
      <ProfileHero
        profile={profile}
        session={session}
        onSuccess={onSuccess}
        onError={onError}
        isMobile={isMobile}
      />

      {/* Stats cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3, 1fr)",
          gap: isMobile ? 12 : 16,
        }}
      >
        <StatCard label="Classement" value={rankLabel} color="var(--sp-warning)" />
        <StatCard label="Créations" value={myCovers.length || 0} />
        <StatCard label="ELO Rating" value={profile.elo} color="var(--sp-green)" />
      </div>

      <MyCoversSection
        myCovers={myCovers}
        myCoversLoading={myCoversLoading}
        playingAudioUrl={playingAudioUrl}
        onTogglePlay={onTogglePlay}
      />
    </div>
  );
};
