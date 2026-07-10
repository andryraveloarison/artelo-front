import React from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Banner } from "../molecules/Banner";
import type { Profile } from "../store/authSlice";
import type { Contest } from "../store/contestSlice";

type View = "contests" | "contest-detail" | "leaderboard" | "profile" | "user-profile";

interface AppLayoutProps {
  view: View;
  profile: Profile | null;
  contests: Contest[];
  darkMode: boolean;
  errorMessage: string;
  successMessage: string;
  backendOffline: boolean;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  onAudioEnded: () => void;
  onToggleDark: () => void;
  onNavigate: (v: View) => void;
  onContestOpen: (id: string) => void;
  onLogout: () => void;
  onOpenAuth: (mode: "signin" | "signup") => void;
  onClearError: () => void;
  onClearSuccess: () => void;
  onRetryBackend: () => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  view,
  profile,
  contests,
  darkMode,
  errorMessage,
  successMessage,
  backendOffline,
  audioRef,
  onAudioEnded,
  onToggleDark,
  onNavigate,
  onContestOpen,
  onLogout,
  onOpenAuth,
  onClearError,
  onClearSuccess,
  onRetryBackend,
  children,
}) => {
  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        background: "var(--bg-sidebar)",
      }}
    >
      <audio ref={audioRef} onEnded={onAudioEnded} className="hidden" />

      <Sidebar
        view={view}
        profile={profile}
        contests={contests}
        onNavigate={onNavigate}
        onContestOpen={onContestOpen}
        onLogout={onLogout}
      />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "var(--bg-base)",
        }}
      >
        <Topbar
          view={view}
          profile={profile}
          darkMode={darkMode}
          onToggleDark={onToggleDark}
          onNavigate={onNavigate}
          onOpenAuth={onOpenAuth}
        />

        {backendOffline && (
          <Banner type="offline" onRetry={onRetryBackend} />
        )}
        {errorMessage && (
          <Banner type="error" message={errorMessage} onClose={onClearError} />
        )}
        {successMessage && (
          <Banner type="success" message={successMessage} onClose={onClearSuccess} />
        )}

        <main style={{ flex: 1, overflowY: "auto", padding: "24px 32px 48px" }}>
          {children}
        </main>
      </div>
    </div>
  );
};
