import React, { useEffect, useState } from "react";
import { ProfileHero } from "../organisms/ProfileHero";
import { MyCoversSection } from "../organisms/MyCoversSection";
import { StatCard } from "../molecules/StatCard";
import { useAppSelector } from "../store";
import { useIsMobile } from "../hooks/useIsMobile";
import { API_URL } from "../lib/supabase";
import type { Profile } from "../store/authSlice";

interface UserProfilePageProps {
  userId: string;
  playingAudioUrl: string | null;
  onTogglePlay: (url: string) => void;
  onError: (msg: string) => void;
}

export const UserProfilePage: React.FC<UserProfilePageProps> = ({
  userId,
  playingAudioUrl,
  onTogglePlay,
  onError,
}) => {
  const { leaderboard } = useAppSelector((s) => s.contest);
  const isMobile = useIsMobile();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [covers, setCovers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setProfile(null);
      setCovers([]);
      try {
        const [pRes, cRes] = await Promise.all([
          fetch(`${API_URL}/profiles/${userId}`),
          fetch(`${API_URL}/profiles/${userId}/covers`),
        ]);
        if (!pRes.ok) throw new Error("Profil introuvable");
        const p = await pRes.json();
        const c = cRes.ok ? await cRes.json() : [];
        if (!cancelled) {
          setProfile(p);
          setCovers(c);
        }
      } catch (err: any) {
        if (!cancelled) onError(err.message || "Erreur de chargement du profil");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-secondary)" }}>
        Chargement du profil…
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-secondary)" }}>
        Profil introuvable.
      </div>
    );
  }

  const rank = leaderboard.findIndex((u) => u.id === profile.id) + 1;
  const rankLabel = rank > 0 ? `#${rank}` : "—";

  return (
    <div
      className="animate-fade-in"
      style={{ width: "100%", display: "flex", flexDirection: "column", gap: 28 }}
    >
      <ProfileHero profile={profile} readOnly isMobile={isMobile} />

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3, 1fr)", gap: isMobile ? 12 : 16 }}>
        <StatCard label="Classement" value={rankLabel} color="var(--sp-warning)" />
        <StatCard label="Créations" value={covers.length || 0} />
        <StatCard label="ELO Rating" value={profile.elo} color="var(--sp-green)" />
      </div>

      <MyCoversSection
        myCovers={covers}
        myCoversLoading={false}
        playingAudioUrl={playingAudioUrl}
        onTogglePlay={onTogglePlay}
        title={`Covers de ${profile.username}`}
      />
    </div>
  );
};
