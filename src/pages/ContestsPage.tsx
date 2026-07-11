import React, { useState } from "react";
import { Music, RefreshCw, Plus } from "lucide-react";
import { ContestCard } from "../molecules/ContestCard";
import { CreateContestForm } from "../organisms/CreateContestForm";
import { useAppDispatch, useAppSelector } from "../store";
import {
  setContests,
  setContestLoading,
  setContestError,
} from "../store/contestSlice";
import { API_URL } from "../lib/supabase";
import { useTimers } from "../hooks/useTimers";
import type { Profile } from "../store/authSlice";

interface ContestsPageProps {
  profile: Profile | null;
  session: any;
  playingAudioUrl: string | null;
  onTogglePlay: (url: string) => void;
  onContestOpen: (id: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onBackendOffline: (v: boolean) => void;
}

export const ContestsPage: React.FC<ContestsPageProps> = ({
  profile,
  session,
  playingAudioUrl,
  onTogglePlay,
  onContestOpen,
  onSuccess,
  onError,
  onBackendOffline,
}) => {
  const dispatch = useAppDispatch();
  const { contests, loading: apiLoading } = useAppSelector((s) => s.contest);
  const timers = useTimers(contests);
  const [showCreateContest, setShowCreateContest] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchContests = async () => {
    dispatch(setContestLoading(true));
    onBackendOffline(false);
    try {
      const res = await fetch(`${API_URL}/contests`);
      if (res.ok) dispatch(setContests(await res.json()));
      else dispatch(setContestError("Erreur lors du chargement des concours"));
    } catch {
      onBackendOffline(true);
      dispatch(setContestError("Backend hors ligne."));
    } finally {
      dispatch(setContestLoading(false));
    }
  };

  const handleResolveContest = async (contestId: string) => {
    if (!session || profile?.role !== "admin") return;
    setActionLoading(`resolve-${contestId}`);
    try {
      const res = await fetch(`${API_URL}/contests/${contestId}/resolve`, {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Erreur");
      onSuccess(
        `Concours résolu ! Gagnants: ${
          result.winners?.map((w: any) => `${w.username} (+${w.gain})`).join(", ") || "Aucun"
        }`
      );
      fetchContests();
    } catch (err: any) {
      onError(err.message || "Résolution échouée");
    } finally {
      setActionLoading(null);
    }
  };

  const activeContests = contests.filter((c) => c.status === "active" || c.status === "voting");
  const completedContests = contests.filter((c) => c.status === "completed");

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {profile?.role === "admin" && showCreateContest && (
        <CreateContestForm
          session={session}
          onSuccess={onSuccess}
          onError={onError}
          onCreated={() => {
            setShowCreateContest(false);
            fetchContests();
          }}
          onCancel={() => setShowCreateContest(false)}
        />
      )}

      {/* Active contests */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, gap: 12, flexWrap: "wrap" }}>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "var(--text-primary)" }}>
            Sessions Actives
          </h2>
          {profile?.role === "admin" && (
            <button className="sp-btn-green" onClick={() => setShowCreateContest(!showCreateContest)}>
              <Plus style={{ width: 16, height: 16 }} /> Créer une session
            </button>
          )}
        </div>

        {apiLoading ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 0",
              gap: 12,
            }}
          >
            <RefreshCw
              style={{ width: 32, height: 32, color: "var(--sp-green)" }}
              className="animate-spin"
            />
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Chargement...</p>
          </div>
        ) : contests.length === 0 ? (
          <div
            style={{ background: "var(--bg-surface)", borderRadius: 8, padding: 60, textAlign: "center" }}
          >
            <Music
              style={{ width: 48, height: 48, color: "var(--text-muted)", margin: "0 auto 16px" }}
            />
            <p style={{ color: "var(--text-secondary)" }}>
              Aucune session pour le moment. Invitez un admin à en créer une !
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
              gap: 20,
            }}
          >
            {activeContests.map((contest) => (
              <ContestCard
                key={contest.id}
                contest={contest}
                timeRemaining={timers[contest.id]?.submission || "..."}
                isPlaying={playingAudioUrl === contest.reference_audio_url}
                isAdmin={profile?.role === "admin"}
                actionLoading={actionLoading}
                onOpen={() => onContestOpen(contest.id)}
                onTogglePlay={onTogglePlay}
                onResolve={handleResolveContest}
              />
            ))}
          </div>
        )}
      </div>

      {/* Completed contests */}
      {completedContests.length > 0 && (
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "var(--text-primary)", marginBottom: 20 }}>
            Sessions terminées
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
              gap: 20,
            }}
          >
            {completedContests.map((contest) => (
              <ContestCard
                key={contest.id}
                contest={contest}
                timeRemaining=""
                isPlaying={false}
                isAdmin={false}
                actionLoading={null}
                onOpen={() => onContestOpen(contest.id)}
                onTogglePlay={onTogglePlay}
                onResolve={() => {}}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
