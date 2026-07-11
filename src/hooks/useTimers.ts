import { useState, useEffect } from "react";
import type { Contest } from "../store/contestSlice";
import { useServerTimeOffset } from "./useServerTime";

function formatDiff(diff: number): string {
  if (diff <= 0) return "0s";
  const secs = Math.floor(diff / 1000);
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (d > 0) return `${d}j ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

export interface ContestTimers {
  submission: string;
  voting: string;
  phase: "active" | "voting" | "completed";
}

export function useTimers(contests: Contest[]): Record<string, ContestTimers> {
  const [timers, setTimers] = useState<Record<string, ContestTimers>>({});
  const serverOffset = useServerTimeOffset();

  useEffect(() => {
    const tick = () => {
      const now = Date.now() + serverOffset;
      const result: Record<string, ContestTimers> = {};

      contests.forEach((contest) => {
        const endAt = new Date(contest.end_at).getTime();
        const votingDurationMs = (contest.voting_duration_seconds ?? 300) * 1000;
        const votingEndAt = contest.voting_end_at
          ? new Date(contest.voting_end_at).getTime()
          : endAt + votingDurationMs;

        if (contest.status === "completed") {
          result[contest.id] = { submission: "Clôturé", voting: "Terminé", phase: "completed" };
        } else if (now < endAt) {
          // Phase soumission — le vote n'a PAS encore commencé
          result[contest.id] = {
            submission: formatDiff(endAt - now),
            voting: "—",   // pas encore démarré
            phase: "active",
          };
        } else if (now < votingEndAt) {
          // Phase vote — soumissions fermées
          result[contest.id] = {
            submission: "Clôturé",
            voting: formatDiff(votingEndAt - now),
            phase: "voting",
          };
        } else {
          result[contest.id] = { submission: "Clôturé", voting: "Terminé", phase: "completed" };
        }
      });

      setTimers(result);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [contests, serverOffset]);

  return timers;
}
