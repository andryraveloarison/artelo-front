import { useState, useEffect } from "react";
import { supabase, API_URL } from "./lib/supabase";
import { useAppDispatch, useAppSelector } from "./store";
import {
  setSession,
  setProfile,
  clearAuth,
  setAuthLoading,
  setAuthError,
} from "./store/authSlice";
import {
  setContests,
  setSelectedContest,
  setLeaderboard,
  setContestLoading,
  setContestError,
} from "./store/contestSlice";

import { AppLayout } from "./organisms/AppLayout";
import { AuthModal } from "./organisms/AuthModal";
import { ContestsPage } from "./pages/ContestsPage";
import { ContestDetailPage } from "./pages/ContestDetailPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { ProfilePage } from "./pages/ProfilePage";
import { UserProfilePage } from "./pages/UserProfilePage";
import { LandingPage } from "./pages/LandingPage";
import { useAudio } from "./hooks/useAudio";
import { useMyCovers } from "./hooks/useMyCovers";

type View = "contests" | "contest-detail" | "leaderboard" | "profile" | "user-profile";

export default function App() {
  const dispatch = useAppDispatch();
  const { session, profile } = useAppSelector((state) => state.auth);
  const { contests, selectedContest } = useAppSelector((state) => state.contest);

  const [view, setView] = useState<View>("contests");
  const [selectedContestId, setSelectedContestId] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Theme
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Auth modal
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">("signin");
  const [authLoading, setAuthLoadingLocal] = useState(false);
  const [emailConfirmData, setEmailConfirmData] = useState<{ email: string } | null>(null);

  // Notifications
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [backendOffline, setBackendOffline] = useState(false);

  useEffect(() => {
    if (!successMessage) return;
    const t = setTimeout(() => setSuccessMessage(""), 1000);
    return () => clearTimeout(t);
  }, [successMessage]);

  useEffect(() => {
    if (!errorMessage) return;
    const t = setTimeout(() => setErrorMessage(""), 1000);
    return () => clearTimeout(t);
  }, [errorMessage]);

  // Audio
  const { playingAudioUrl, togglePlayAudio, audioRef, handleEnded } = useAudio();

  // My covers (for profile page)
  const { myCovers, myCoversLoading, fetchMyCovers } = useMyCovers(session);

  // 1. Init auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      dispatch(setSession(session));
      if (session) fetchUserProfile(session.access_token);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch(setSession(session));
      if (session) fetchUserProfile(session.access_token);
      else dispatch(clearAuth());
    });
    return () => subscription.unsubscribe();
  }, [dispatch]);

  // 2. Initial data fetch
  useEffect(() => {
    fetchContests();
    fetchLeaderboard();
  }, [dispatch]);

  // 3. Load contest detail when id changes
  useEffect(() => {
    if (selectedContestId) fetchContestDetail(selectedContestId);
  }, [selectedContestId]);

  // --- API helpers ---

  const fetchUserProfile = async (token: string) => {
    try {
      const res = await fetch(`${API_URL}/profiles/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) dispatch(setProfile(await res.json()));
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  const fetchContests = async () => {
    dispatch(setContestLoading(true));
    setBackendOffline(false);
    try {
      const res = await fetch(`${API_URL}/contests`);
      if (res.ok) dispatch(setContests(await res.json()));
      else dispatch(setContestError("Erreur lors du chargement des concours"));
    } catch {
      setBackendOffline(true);
      dispatch(setContestError("Backend hors ligne."));
    } finally {
      dispatch(setContestLoading(false));
    }
  };

  const fetchContestDetail = async (id: string) => {
    dispatch(setContestLoading(true));
    try {
      const res = await fetch(`${API_URL}/contests/${id}`);
      if (res.ok) dispatch(setSelectedContest(await res.json()));
      else dispatch(setContestError("Erreur lors du chargement du concours"));
    } catch {
      setBackendOffline(true);
      dispatch(setContestError("Backend hors ligne."));
    } finally {
      dispatch(setContestLoading(false));
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${API_URL}/profiles/leaderboard`);
      if (res.ok) dispatch(setLeaderboard(await res.json()));
    } catch {
      console.error("Failed to load leaderboard");
    }
  };

  // --- Auth handlers ---

  const handleAuth = async (
    mode: "signin" | "signup",
    email: string,
    password: string,
    username: string,
    role: "user" | "admin"
  ): Promise<boolean> => {
    setAuthLoadingLocal(true);
    dispatch(setAuthLoading(true));
    dispatch(setAuthError(null));
    setErrorMessage("");
    setSuccessMessage("");
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username, role },
            emailRedirectTo: "https://ikanto.vercel.app/",
          },
        });
        if (error) throw error;
        setShowAuthModal(false);
        setEmailConfirmData({ email });
        return true;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setSuccessMessage("Connecté avec succès !");
        return true;
      }
    } catch (err: any) {
      dispatch(setAuthError(err.message));
      setErrorMessage(err.message || "Authentification échouée");
      return false;
    } finally {
      setAuthLoadingLocal(false);
      dispatch(setAuthLoading(false));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    dispatch(clearAuth());
    setSuccessMessage("Déconnecté");
    setView("contests");
  };

  // --- Navigation ---

  const navigateTo = (v: View) => {
    setView(v);
    setSelectedContestId(null);
    dispatch(setSelectedContest(null));
    if (v === "profile" && session) fetchMyCovers();
  };

  const openContest = (id: string) => {
    setSelectedContestId(id);
    setView("contest-detail");
  };

  const openUserProfile = (userId: string) => {
    if (profile && userId === profile.id) {
      navigateTo("profile");
      return;
    }
    setSelectedUserId(userId);
    setView("user-profile");
  };

  const openAuth = (mode: "signin" | "signup") => {
    setAuthModalMode(mode);
    setShowAuthModal(true);
  };

  if (!session) {
    return (
      <>
        <LandingPage onOpenAuth={openAuth} />
        {showAuthModal && (
          <AuthModal
            initialMode={authModalMode}
            authLoading={authLoading}
            onSubmit={handleAuth}
            onClose={() => setShowAuthModal(false)}
          />
        )}
        {emailConfirmData && (
          <div
            style={{
              position: "fixed", inset: 0, zIndex: 200,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(0,0,0,0.55)", backdropFilter: "blur(8px)",
            }}
            onClick={() => setEmailConfirmData(null)}
          >
            <div
              style={{
                background: "#E8E0D0", borderRadius: 8, maxWidth: 420, width: "90%",
                padding: "48px 40px", textAlign: "center",
                boxShadow: "0 24px 64px rgba(0,0,0,0.3)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ fontSize: 56, marginBottom: 20 }}>📬</div>
              <h2 style={{ fontSize: 24, fontWeight: 900, color: "#1A1A1A", marginBottom: 12, letterSpacing: "-0.5px" }}>
                Vérifie ta boîte mail
              </h2>
              <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, marginBottom: 8 }}>
                Un email de confirmation a été envoyé à
              </p>
              <p style={{ fontSize: 15, fontWeight: 800, color: "#1A1A1A", marginBottom: 20 }}>
                {emailConfirmData.email}
              </p>
              <p style={{ fontSize: 13, color: "#888", lineHeight: 1.7, marginBottom: 32 }}>
                Clique sur le lien dans l'email pour activer ton compte,<br />puis connecte-toi.
              </p>
              <button
                onClick={() => setEmailConfirmData(null)}
                style={{
                  width: "100%", padding: "14px 0", background: "#1A1A1A", color: "#E8E0D0",
                  border: "none", cursor: "pointer", fontSize: 11, fontWeight: 800,
                  letterSpacing: "2.5px", textTransform: "uppercase",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1A1A1A"; e.currentTarget.style.border = "1.5px solid #1A1A1A"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#E8E0D0"; e.currentTarget.style.border = "none"; }}
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <AppLayout
        view={view}
        profile={profile}
        contests={contests}
        darkMode={darkMode}
        errorMessage={errorMessage}
        successMessage={successMessage}
        backendOffline={backendOffline}
        audioRef={audioRef}
        onAudioEnded={handleEnded}
        onToggleDark={() => setDarkMode((d) => !d)}
        onNavigate={navigateTo}
        onContestOpen={openContest}
        onLogout={handleLogout}
        onOpenAuth={openAuth}
        onClearError={() => setErrorMessage("")}
        onClearSuccess={() => setSuccessMessage("")}
        onRetryBackend={fetchContests}
      >
        {view === "contests" && (
          <ContestsPage
            profile={profile}
            session={session}
            playingAudioUrl={playingAudioUrl}
            onTogglePlay={togglePlayAudio}
            onContestOpen={openContest}
            onSuccess={setSuccessMessage}
            onError={setErrorMessage}
            onBackendOffline={setBackendOffline}
          />
        )}

        {view === "contest-detail" && selectedContest && (
          <ContestDetailPage
            profile={profile}
            session={session}
            playingAudioUrl={playingAudioUrl}
            onTogglePlay={togglePlayAudio}
            onOpenAuth={() => openAuth("signin")}
            onSuccess={setSuccessMessage}
            onError={setErrorMessage}
            onUserOpen={openUserProfile}
          />
        )}

        {view === "leaderboard" && (
          <LeaderboardPage profile={profile} onUserOpen={openUserProfile} />
        )}

        {view === "user-profile" && selectedUserId && (
          <UserProfilePage
            userId={selectedUserId}
            playingAudioUrl={playingAudioUrl}
            onTogglePlay={togglePlayAudio}
            onError={setErrorMessage}
          />
        )}

        {view === "profile" && (
          <ProfilePage
            profile={profile}
            session={session}
            myCovers={myCovers}
            myCoversLoading={myCoversLoading}
            playingAudioUrl={playingAudioUrl}
            onTogglePlay={togglePlayAudio}
            onSuccess={setSuccessMessage}
            onError={setErrorMessage}
            onOpenAuth={() => openAuth("signin")}
          />
        )}
      </AppLayout>

    </>
  );
}
