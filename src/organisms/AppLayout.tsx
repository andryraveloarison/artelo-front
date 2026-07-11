import React from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { MobileNav } from "./MobileNav";
import { Banner } from "../molecules/Banner";
import { useIsMobile } from "../hooks/useIsMobile";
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
  const isMobile = useIsMobile();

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

      {!isMobile && (
        <Sidebar
          view={view}
          profile={profile}
          contests={contests}
          onNavigate={onNavigate}
          onContestOpen={onContestOpen}
          onLogout={onLogout}
        />
      )}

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
          isMobile={isMobile}
          onToggleDark={onToggleDark}
          onNavigate={onNavigate}
          onOpenAuth={onOpenAuth}
          onLogout={onLogout}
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

        <main
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            padding: isMobile ? "16px 16px 96px" : "24px 32px 48px",
          }}
        >
          {children}
        </main>
      </div>

      {isMobile && <MobileNav view={view} profile={profile} onNavigate={onNavigate} />}
    </div>
  );
};
