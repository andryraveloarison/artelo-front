import React, { useState, useEffect, useRef } from "react";
import { Music, Clock, Play, Pause } from "lucide-react";
import { UploadCoverForm } from "../organisms/UploadCoverForm";
import { CoverLeaderboard } from "../organisms/CoverLeaderboard";
import { useAppDispatch, useAppSelector } from "../store";
import {
  setSelectedContest,
  setContestLoading,
  setContestError,
  setContests,
} from "../store/contestSlice";
import { API_URL } from "../lib/supabase";
import { useTimers } from "../hooks/useTimers";
import { useIsMobile } from "../hooks/useIsMobile";
import type { Profile } from "../store/authSlice";

interface ContestDetailPageProps {
  profile: Profile | null;
  session: any;
  playingAudioUrl: string | null;
  onTogglePlay: (url: string) => void;
  onOpenAuth: () => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onUserOpen: (userId: string) => void;
}

export const ContestDetailPage: React.FC<ContestDetailPageProps> = ({
  profile,
  session,
  playingAudioUrl,
  onTogglePlay,
  onOpenAuth,
  onSuccess,
  onError,
  onUserOpen,
}) => {
  const dispatch = useAppDispatch();
  const { selectedContest, contests } = useAppSelector((s) => s.contest);
  const timers = useTimers(contests);
  const isMobile = useIsMobile();
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const refreshRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-refresh every 10s to update status/votes in real time
  useEffect(() => {
    if (!selectedContest) return;
    const refresh = () => {
      fetchContestDetail(selectedContest.id);
      fetchContests();
    };
    refreshRef.current = setInterval(refresh, 10000);
    return () => { if (refreshRef.current) clearInterval(refreshRef.current); };
  }, [selectedContest?.id, selectedContest?.status]);

  if (!selectedContest) return null;

  const contestTimers = timers[selectedContest.id] ?? { submission: "...", voting: "..." };
  const isSubmissionOpen = selectedContest.status === "active";
  const isVotingOpen = selectedContest.status === "voting";

  const fetchContestDetail = async (id: string) => {
    dispatch(setContestLoading(true));
    try {
      const res = await fetch(`${API_URL}/contests/${id}`, {
        headers: session ? { Authorization: `Bearer ${session.access_token}` } : {},
      });
      if (res.ok) dispatch(setSelectedContest(await res.json()));
      else dispatch(setContestError("Erreur lors du chargement du concours"));
    } catch {
      dispatch(setContestError("Backend hors ligne."));
    } finally {
      dispatch(setContestLoading(false));
    }
  };

  const fetchContests = async () => {
    try {
      const res = await fetch(`${API_URL}/contests`);
      if (res.ok) dispatch(setContests(await res.json()));
    } catch {}
  };

  const handleVote = async (coverId: string, score: number) => {
    if (!session) {
      onError("Connectez-vous pour voter");
      return;
    }
    setActionLoading(`vote-${coverId}`);
    onError("");
    try {
      const res = await fetch(`${API_URL}/votes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ cover_id: coverId, score }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Erreur de vote");
      onSuccess(`Vote enregistré : ${score} étoile(s)`);
      fetchContestDetail(selectedContest.id);
    } catch (err: any) {
      onError(err.message || "Vote échoué");
    } finally {
      setActionLoading(null);
    }
  };

  const userHasSubmitted = profile
    ? selectedContest.covers.some((c) => c.user_id === profile.id)
    : false;


  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: isMobile ? "center" : "flex-end",
          flexDirection: isMobile ? "column" : "row",
          textAlign: isMobile ? "center" : "left",
          gap: isMobile ? 16 : 24,
          padding: "16px 0 24px",
        }}
      >
        {/* Artwork : image ou couleur/dégradé */}
        <div
          style={{
            width: isMobile ? 200 : 160, height: isMobile ? 200 : 160, borderRadius: 4, flexShrink: 0,
            background: selectedContest.cover_color
              ? `linear-gradient(135deg, ${selectedContest.cover_color} 0%, ${selectedContest.cover_color}88 100%)`
              : "linear-gradient(135deg, #1a6b3a 0%, #0d3d20 100%)",
            boxShadow: "0 16px 48px rgba(0,0,0,0.4)",
            overflow: "hidden",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          {selectedContest.cover_image_url ? (
            <img
              src={selectedContest.cover_image_url}
              alt={selectedContest.title}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          ) : (
            <Music style={{ width: 64, height: 64, color: "rgba(255,255,255,0.2)" }} />
          )}
        </div>
        <div>
          <p
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--text-primary)",
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: 8,
            }}
          >
            Session
          </p>
          <h1
            style={{
              fontSize: isMobile ? 28 : 42,
              fontWeight: 900,
              color: "var(--text-primary)",
              lineHeight: 1.1,
              marginBottom: 12,
            }}
          >
            {selectedContest.title}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>
            {selectedContest.description || "Aucune description"}
          </p>
          {/* Two-phase timers */}
          <div style={{ display: "flex", gap: 24, marginBottom: 10, flexWrap: "wrap", justifyContent: isMobile ? "center" : "flex-start" }}>
            {/* Soumissions */}
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>
                Soumissions
              </span>
              <span style={{
                fontSize: 20, fontWeight: 900,
                color: isSubmissionOpen ? "var(--sp-green)" : "var(--text-muted)",
                display: "flex", alignItems: "center", gap: 6,
              }}>
                {isSubmissionOpen && <Clock style={{ width: 15, height: 15 }} />}
                {contestTimers.submission}
              </span>
            </div>

            {/* Arrow separator */}
            <div style={{ display: "flex", alignItems: "center", color: "var(--text-muted)", fontSize: 20, fontWeight: 300 }}>→</div>

            {/* Vote */}
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>
                Vote
              </span>
              <span style={{
                fontSize: 20, fontWeight: 900,
                color: isVotingOpen ? "var(--sp-warning)" : "var(--text-muted)",
                display: "flex", alignItems: "center", gap: 6,
              }}>
                {isVotingOpen
                  ? <><Clock style={{ width: 15, height: 15 }} />{contestTimers.voting}</>
                  : isSubmissionOpen
                    ? <span style={{ fontSize: 14, fontWeight: 700 }}>En attente des soumissions</span>
                    : contestTimers.voting
                }
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, color: "var(--text-secondary)", justifyContent: isMobile ? "center" : "flex-start" }}>
            <span>{selectedContest.covers?.length || 0} créations</span>
            <span>•</span>
            <span style={{
              fontWeight: 700,
              color: isSubmissionOpen ? "var(--sp-green)" : isVotingOpen ? "var(--sp-warning)" : "var(--text-muted)",
            }}>
              {isSubmissionOpen ? "Soumissions ouvertes" : isVotingOpen ? "Vote en cours" : "Terminé"}
            </span>
          </div>
        </div>
      </div>

      {/* Controls bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          paddingBottom: 16,
          borderBottom: "1px solid var(--bg-elevated)",
        }}
      >
        <button
          onClick={() => onTogglePlay(selectedContest.reference_audio_url)}
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "var(--sp-green)",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "transform 0.1s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          {playingAudioUrl === selectedContest.reference_audio_url ? (
            <Pause style={{ width: 24, height: 24, color: "var(--bg-sidebar)" }} />
          ) : (
            <Play style={{ width: 24, height: 24, color: "var(--bg-sidebar)" }} />
          )}
        </button>
        <span style={{ fontSize: 14, color: "var(--text-secondary)", fontWeight: 600 }}>
          Écouter le playback de référence
        </span>
      </div>

      {/* Two-col layout */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 2fr", gap: 24 }}>
        <UploadCoverForm
          contestId={selectedContest.id}
          contestStatus={selectedContest.status}
          referenceAudioUrl={selectedContest.reference_audio_url}
          session={session}
          userHasSubmitted={userHasSubmitted}
          onSuccess={onSuccess}
          onError={onError}
          onUploaded={() => {
            fetchContestDetail(selectedContest.id);
            fetchContests();
          }}
          onOpenAuth={onOpenAuth}
        />

        <CoverLeaderboard
          covers={selectedContest.covers}
          profile={profile}
          contestStatus={selectedContest.status}
          playingAudioUrl={playingAudioUrl}
          actionLoading={actionLoading}
          onTogglePlay={onTogglePlay}
          onVote={handleVote}
          onUserOpen={onUserOpen}
        />
      </div>
    </div>
  );
};
