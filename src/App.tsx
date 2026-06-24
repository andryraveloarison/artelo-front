import React, { useState, useEffect, useRef } from "react";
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
import type { Cover } from "./store/contestSlice";
import {
  Trophy,
  Play,
  Pause,
  Award,
  User,
  LogOut,
  ArrowLeft,
  Upload,
  Clock,
  Plus,
  Edit,
  CheckCircle,
  Star,
  Music,
  ChevronRight,
  Shield,
  RefreshCw,
  X,
  AlertTriangle,
} from "lucide-react";

export default function App() {
  const dispatch = useAppDispatch();

  // Redux State selectors
  const { session, profile } = useAppSelector((state) => state.auth);
  const {
    contests,
    selectedContest,
    leaderboard,
    loading: apiLoading,
  } = useAppSelector((state) => state.contest);
  const [authLoading, setAuthLoadingLocal] = useState(false);

  // App UI state
  const [view, setView] = useState<
    "contests" | "contest-detail" | "leaderboard"
  >("contests");
  const [selectedContestId, setSelectedContestId] = useState<string | null>(
    null,
  );

  // Local loading & notification states
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [userRole, setUserRole] = useState<"user" | "admin">("user");

  const [uploadLoading, setUploadLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [backendOffline, setBackendOffline] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Audio playing state
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Cover submission form
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverUrlInput, setCoverUrlInput] = useState("");
  const [useUrlInput, setUseUrlInput] = useState(false);

  // Admin form: Create contest
  const [showCreateContest, setShowCreateContest] = useState(false);
  const [newContestTitle, setNewContestTitle] = useState("");
  const [newContestDesc, setNewContestDesc] = useState("");
  const [newContestAudioUrl, setNewContestAudioUrl] = useState("");
  const [newContestAudioFile, setNewContestAudioFile] = useState<File | null>(
    null,
  );
  const [newContestDuration, setNewContestDuration] = useState(300); // 5 min default for test
  const [useContestAudioUrl, setUseContestAudioUrl] = useState(false);

  // Admin form: Edit duration
  const [editingDurationContestId, setEditingDurationContestId] = useState<
    string | null
  >(null);
  const [editDurationValue, setEditDurationValue] = useState(300);

  // Timers lists
  const [timeRemaining, setTimeRemaining] = useState<Record<string, string>>(
    {},
  );

  // 1. Initialize Auth State
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      dispatch(setSession(session));
      if (session) fetchUserProfile(session.access_token);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch(setSession(session));
      if (session) {
        fetchUserProfile(session.access_token);
      } else {
        dispatch(clearAuth());
      }
    });

    return () => subscription.unsubscribe();
  }, [dispatch]);

  // 2. Fetch primary lists
  useEffect(() => {
    fetchContests();
    fetchLeaderboard();
  }, [dispatch]);

  // 3. Update timers every second
  useEffect(() => {
    const timer = setInterval(() => {
      const remaining: Record<string, string> = {};
      contests.forEach((contest) => {
        if (contest.status === "active") {
          const diff =
            new Date(contest.end_at).getTime() - new Date().getTime();
          if (diff <= 0) {
            remaining[contest.id] = "Expired - Pending Resolution";
          } else {
            const secs = Math.floor(diff / 1000);
            const m = Math.floor(secs / 60);
            const s = secs % 60;
            const h = Math.floor(m / 60);
            const d = Math.floor(h / 24);

            if (d > 0) {
              remaining[contest.id] = `${d}d ${h % 24}h ${m % 60}m`;
            } else if (h > 0) {
              remaining[contest.id] = `${h}h ${m % 60}m ${s}s`;
            } else {
              remaining[contest.id] = `${m}m ${s}s`;
            }
          }
        } else {
          remaining[contest.id] = "Ended";
        }
      });
      setTimeRemaining(remaining);
    }, 1000);

    return () => clearInterval(timer);
  }, [contests]);

  // 4. Fetch selected contest detail
  useEffect(() => {
    if (selectedContestId) {
      fetchContestDetail(selectedContestId);
    }
  }, [selectedContestId]);

  // --- Network API Calls ---

  const fetchUserProfile = async (token: string) => {
    try {
      const res = await fetch(`${API_URL}/profiles/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        dispatch(setProfile(data));
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  const fetchContests = async () => {
    dispatch(setContestLoading(true));
    setBackendOffline(false);
    try {
      const res = await fetch(`${API_URL}/contests`);
      if (res.ok) {
        const data = await res.json();
        dispatch(setContests(data));
      } else {
        dispatch(setContestError("Failed to fetch contests"));
      }
    } catch (err) {
      setBackendOffline(true);
      dispatch(
        setContestError(
          "Backend is offline. Run backend server (PORT 3001) to fetch contests.",
        ),
      );
    } finally {
      dispatch(setContestLoading(false));
    }
  };

  const fetchContestDetail = async (id: string) => {
    dispatch(setContestLoading(true));
    try {
      const res = await fetch(`${API_URL}/contests/${id}`);
      if (res.ok) {
        const data = await res.json();
        dispatch(setSelectedContest(data));
      } else {
        dispatch(setContestError("Failed to load contest details"));
      }
    } catch (err) {
      setBackendOffline(true);
      dispatch(setContestError("Backend is offline."));
    } finally {
      dispatch(setContestLoading(false));
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${API_URL}/profiles/leaderboard`);
      if (res.ok) {
        const data = await res.json();
        dispatch(setLeaderboard(data));
      }
    } catch (err) {
      console.error("Failed to load leaderboard", err);
    }
  };

  // --- Operations ---

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoadingLocal(true);
    dispatch(setAuthLoading(true));
    dispatch(setAuthError(null));
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (authMode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: usernameInput,
              role: userRole,
            },
          },
        });

        if (error) throw error;
        setSuccessMessage(
          "Registration successful! Please confirm your email or sign in directly.",
        );
        setAuthMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        setSuccessMessage("Logged in successfully!");
      }
    } catch (err: any) {
      dispatch(setAuthError(err.message || "Authentication failed"));
      setErrorMessage(err.message || "Authentication failed");
    } finally {
      setAuthLoadingLocal(false);
      dispatch(setAuthLoading(false));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    dispatch(clearAuth());
    setSuccessMessage("Logged out successfully");
  };

  const uploadAudioToStorage = async (file: File): Promise<string> => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `${session.user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("covers-audio")
      .upload(filePath, file);

    if (uploadError) {
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("covers-audio").getPublicUrl(filePath);

    return publicUrl;
  };

  const handleCoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setUploadLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      let finalAudioUrl = "";

      if (useUrlInput) {
        if (!coverUrlInput) throw new Error("Please enter a cover audio URL");
        finalAudioUrl = coverUrlInput;
      } else {
        if (!coverFile)
          throw new Error("Please select an audio file to upload");
        finalAudioUrl = await uploadAudioToStorage(coverFile);
      }

      const res = await fetch(`${API_URL}/covers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          contest_id: selectedContestId,
          audio_url: finalAudioUrl,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to submit cover");
      }

      setSuccessMessage(
        "Cover submitted successfully! You can now vote on other entries.",
      );
      setCoverFile(null);
      setCoverUrlInput("");

      if (selectedContestId) fetchContestDetail(selectedContestId);
      fetchContests();
    } catch (err: any) {
      setErrorMessage(err.message || "Submission failed");
    } finally {
      setUploadLoading(false);
    }
  };

  const handleVote = async (coverId: string, score: number) => {
    if (!session) {
      setErrorMessage("Please login to vote");
      return;
    }
    setActionLoading(`vote-${coverId}`);
    setErrorMessage("");

    try {
      const res = await fetch(`${API_URL}/votes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          cover_id: coverId,
          score,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to vote");
      }

      setSuccessMessage(`Vote recorded: ${score} star(s)`);
      if (selectedContestId) fetchContestDetail(selectedContestId);
    } catch (err: any) {
      setErrorMessage(err.message || "Voting failed");
    } finally {
      setActionLoading(null);
    }
  };

  // Admin Actions
  const handleCreateContest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || profile?.role !== "admin") return;
    setUploadLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      let finalAudioUrl = "";

      if (useContestAudioUrl) {
        if (!newContestAudioUrl)
          throw new Error("Please enter a reference audio URL");
        finalAudioUrl = newContestAudioUrl;
      } else {
        if (!newContestAudioFile)
          throw new Error("Please select reference audio file to upload");
        finalAudioUrl = await uploadAudioToStorage(newContestAudioFile);
      }

      const res = await fetch(`${API_URL}/contests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          title: newContestTitle,
          description: newContestDesc,
          reference_audio_url: finalAudioUrl,
          duration_seconds: Number(newContestDuration),
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to create contest");
      }

      setSuccessMessage("Contest created successfully!");
      setNewContestTitle("");
      setNewContestDesc("");
      setNewContestAudioUrl("");
      setNewContestAudioFile(null);
      setNewContestDuration(300);
      setShowCreateContest(false);
      fetchContests();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to create contest");
    } finally {
      setUploadLoading(false);
    }
  };

  const handleUpdateDuration = async (contestId: string) => {
    if (!session || profile?.role !== "admin") return;
    setActionLoading(`duration-${contestId}`);
    setErrorMessage("");

    try {
      const res = await fetch(`${API_URL}/contests/${contestId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          duration_seconds: Number(editDurationValue),
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to update duration");
      }

      setSuccessMessage("Contest duration adjusted successfully!");
      setEditingDurationContestId(null);
      fetchContests();
      if (selectedContestId === contestId) fetchContestDetail(contestId);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to update duration");
    } finally {
      setActionLoading(null);
    }
  };

  const handleResolveContest = async (contestId: string) => {
    if (!session || profile?.role !== "admin") return;
    setActionLoading(`resolve-${contestId}`);
    setErrorMessage("");

    try {
      const res = await fetch(`${API_URL}/contests/${contestId}/resolve`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to resolve contest");
      }

      setSuccessMessage(
        `Contest resolved successfully! Winners: ${result.winners.map((w: any) => `${w.username} (+${w.gain})`).join(", ") || "No participants"}`,
      );
      fetchContests();
      fetchLeaderboard();
      if (selectedContestId === contestId) fetchContestDetail(contestId);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to resolve contest");
    } finally {
      setActionLoading(null);
    }
  };

  const togglePlayAudio = (url: string) => {
    if (playingAudioUrl === url) {
      audioPlayerRef.current?.pause();
      setPlayingAudioUrl(null);
    } else {
      setPlayingAudioUrl(url);
      if (audioPlayerRef.current) {
        audioPlayerRef.current.src = url;
        audioPlayerRef.current.play().catch((err) => {
          console.error("Audio playback error", err);
          setPlayingAudioUrl(null);
        });
      }
    }
  };

  const userHasSubmitted = () => {
    if (!profile || !selectedContest?.covers) return false;
    return selectedContest.covers.some(
      (cover: Cover) => cover.user_id === profile.id,
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <audio
        ref={audioPlayerRef}
        onEnded={() => setPlayingAudioUrl(null)}
        className="hidden"
      />

      {/* HEADER SECTION */}
      <header
        className="glass-panel w-full sticky top-0 z-50 rounded-t-none border-x-0 border-t-0 px-6 py-4 flex items-center justify-between"
        style={{ borderRadius: "0px" }}
      >
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => {
            setView("contests");
            setSelectedContestId(null);
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Music className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight font-display gradient-text">
              ARTELO
            </h1>
            <p className="text-[10px] text-purple-400 font-bold tracking-widest uppercase">
              Cover Battles
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-6">
          <button
            onClick={() => {
              setView("contests");
              setSelectedContestId(null);
            }}
            className={`font-display cursor-pointer text-sm font-semibold tracking-wide transition-colors ${view === "contests" ? "text-pink-500" : "text-text-secondary "}`}
          >
            Contests
          </button>
          <button
            onClick={() => {
              setView("leaderboard");
              setSelectedContestId(null);
            }}
            className={`font-display cursor-pointer text-sm font-semibold tracking-wide transition-colors ${view === "leaderboard" ? "text-pink-500" : "text-text-secondary "}`}
          >
            Leaderboard
          </button>

          {/* AUTH STATUS OR ACTION */}
          {profile ? (
            <div className="flex items-center gap-4 pl-4 border-l border-purple-500/20">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-purple-900/50 border border-purple-500/30 flex items-center justify-center text-purple-200">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.username}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-semibold text-text-primary leading-tight">
                      {profile.username}
                    </p>
                    {profile.role === "admin" && (
                      <span
                        className="text-[9px] bg-pink-500/20 text-pink-400 border border-pink-500/40 px-1 rounded-sm flex items-center gap-0.5"
                        style={{ display: "inline-flex" }}
                      >
                        <Shield className="w-2.5 h-2.5" /> Admin
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-purple-300 font-semibold">
                    ELO: <span className="text-success">{profile.elo}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-8 h-8 rounded-lg bg-red-950/20 border border-red-500/20 flex items-center justify-center text-red-400 hover:bg-red-500 hover:text-white transition-all"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setAuthMode("signin");
                  setShowAuthModal(true);
                }}
                className="btn-primary py-2 px-4 text-xs border border-purple-500 cursor-pointer"
              >
                Sign In
              </button>
            </div>
          )}
        </nav>
      </header>

      {/* OFFLINE WARNING BANNER */}
      {backendOffline && (
        <div className="bg-yellow-500/10 border-b border-yellow-500/30 text-yellow-300 px-6 py-4 text-sm flex flex-col md:flex-row items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <span>
              <strong>Backend server offline:</strong> The frontend cannot
              connect to NestJS. Ensure the backend is running (`make
              back-local` or `make up`).
            </span>
          </div>
          <button
            onClick={fetchContests}
            className="btn-secondary py-1 px-3 text-xs flex items-center gap-1 border-yellow-500/30 hover:bg-yellow-500/20 text-yellow-300"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry Connection
          </button>
        </div>
      )}

      {/* FEEDBACK BANNERS */}
      {errorMessage && (
        <div className="bg-red-500/10 border-b border-red-500/30 text-red-300 px-6 py-3 text-sm flex items-center justify-between animate-fade-in">
          <span>{errorMessage}</span>
          <button
            onClick={() => setErrorMessage("")}
            className="text-red-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="bg-success/10 border-b border-success/30 text-success px-6 py-3 text-sm flex items-center justify-between animate-fade-in">
          <span className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> {successMessage}
          </span>
          <button
            onClick={() => setSuccessMessage("")}
            className="text-success hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-grow max-w-7xl w-full mx-auto p-6 flex flex-col gap-8">
        {/* VIEW 1: CONTESTS LIST */}
        {view === "contests" && !selectedContestId && (
          <div className="flex flex-col gap-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight font-display">
                  Active Battledomes
                </h2>
                <p className="text-text-secondary text-sm">
                  Upload covers to win points, vote on opponents to crown the
                  champions
                </p>
              </div>

              {/* ADMIN CREATION TRIGGER */}
              {profile?.role === "admin" && (
                <button
                  onClick={() => setShowCreateContest(!showCreateContest)}
                  className="btn-primary"
                >
                  <Plus className="w-4 h-4" /> Create Battle
                </button>
              )}
            </div>

            {/* ADMIN CREATE CONTEST FORM */}
            {profile?.role === "admin" && showCreateContest && (
              <form
                onSubmit={handleCreateContest}
                className="glass-panel p-6 flex flex-col gap-4 border-pink-500/30"
              >
                <h3 className="font-display font-bold text-lg text-pink-400 flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Create New Cover Contest
                  (Admin)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-text-secondary">
                      Contest Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Bohemian Rhapsody Challenge"
                      value={newContestTitle}
                      onChange={(e) => setNewContestTitle(e.target.value)}
                      required
                      className=" border border-purple-500/20 rounded-lg p-2.5 text-sm text-black focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-text-secondary">
                      Duration (Seconds)
                    </label>
                    <select
                      value={newContestDuration}
                      onChange={(e) =>
                        setNewContestDuration(Number(e.target.value))
                      }
                      className="border border-purple-500/20 rounded-lg p-2.5 text-sm text-black focus:outline-none focus:border-pink-500"
                    >
                      <option value="60">1 Minute (Testing)</option>
                      <option value="300">5 Minutes (Testing)</option>
                      <option value="3600">1 Hour</option>
                      <option value="86400">24 Hours</option>
                      <option value="604800">1 Week</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Rules / Description
                  </label>
                  <textarea
                    placeholder="Provide guidelines for voters and cover uploaders..."
                    value={newContestDesc}
                    onChange={(e) => setNewContestDesc(e.target.value)}
                    rows={3}
                    className="border border-purple-500/20 rounded-lg p-2.5 text-sm text-black focus:outline-none focus:border-pink-500 resize-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-6 mb-1">
                    <label className="text-xs font-semibold text-text-secondary">
                      Reference Audio Source:
                    </label>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-1.5 text-xs text-text-primary cursor-pointer">
                        <input
                          type="radio"
                          name="ref_audio"
                          checked={!useContestAudioUrl}
                          onChange={() => setUseContestAudioUrl(false)}
                        />{" "}
                        File Upload
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-text-primary cursor-pointer">
                        <input
                          type="radio"
                          name="ref_audio"
                          checked={useContestAudioUrl}
                          onChange={() => setUseContestAudioUrl(true)}
                        />{" "}
                        Audio URL Link
                      </label>
                    </div>
                  </div>

                  {useContestAudioUrl ? (
                    <input
                      type="url"
                      placeholder="https://example.com/audio.mp3"
                      value={newContestAudioUrl}
                      onChange={(e) => setNewContestAudioUrl(e.target.value)}
                      className="border border-purple-500/20 rounded-lg p-2.5 text-sm text-black focus:outline-none focus:border-pink-500"
                    />
                  ) : (
                    <div className="border border-dashed border-purple-500/30 rounded-lg p-4 flex flex-col items-center justify-center bg-purple-950/10">
                      <Upload className="w-6 h-6 text-purple-400 mb-1" />
                      <span className="text-xs text-text-secondary mb-2">
                        Select audio file (.mp3, .wav, .m4a)
                      </span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) =>
                          setNewContestAudioFile(e.target.files?.[0] || null)
                        }
                        className="text-xs text-text-secondary"
                      />
                      {newContestAudioFile && (
                        <span className="text-xs text-success mt-2">
                          Selected: {newContestAudioFile.name}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateContest(false)}
                    className="btn-secondary py-2 px-4 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploadLoading}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    {uploadLoading
                      ? "Creating & Uploading..."
                      : "Publish Contest"}
                  </button>
                </div>
              </form>
            )}

            {/* CONTESTS GRID */}
            {apiLoading ? (
              <div className="flex flex-col items-center justify-center p-20 gap-3">
                <RefreshCw className="w-8 h-8 text-pink-500 animate-spin" />
                <p className="text-text-secondary text-sm">
                  Searching the battletome...
                </p>
              </div>
            ) : contests.length === 0 ? (
              <div className="glass-panel p-12 text-center flex flex-col items-center justify-center gap-3">
                <Music className="w-10 h-10 text-purple-500/40" />
                <p className="text-text-secondary">
                  No active contests found. Invite admins to start a challenge!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {contests.map((contest) => {
                  const isActive = contest.status === "active";
                  return (
                    <div
                      key={contest.id}
                      className="glass-panel p-5 flex flex-col border border-purple-500/20 justify-between gap-4 relative overflow-hidden group"
                    >
                      {/* Status indicator pill */}
                      <div className="absolute top-4 right-4 flex items-center gap-2">
                        {isActive ? (
                          <span className="text-[10px] font-bold bg-green-500/20 text-green-400 border border-green-500/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 animate-pulse">
                            Active
                          </span>
                        ) : (
                          <span className="text-[10px] flex justify-center items-center font-bold bg-purple-950/60 text-white-800 border border-purple-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            Resolved
                          </span>
                        )}
                      </div>

                      {/* Header details */}
                      <div className="flex flex-col gap-2">
                        <div className="text-xs text-purple-400 font-bold flex items-center gap-1"></div>
                        <h3 className="text-lg font-bold font-display group-hover:text-pink-500 transition-colors">
                          {contest.title}
                        </h3>
                        <p className="text-xs text-text-secondary line-clamp-2 h-8">
                          {contest.description || "No description provided."}
                        </p>
                      </div>

                      {/* Audio preview shortcut */}
                      <div className="bg-purple-950/20 border border-purple-500/10 rounded-lg p-2 flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-text-muted flex items-center gap-1">
                          <Music className="w-3 h-3" /> Original Track
                        </span>
                        <button
                          onClick={() =>
                            togglePlayAudio(contest.reference_audio_url)
                          }
                          className="w-7 h-7 rounded-full bg-purple-600/20 hover:bg-purple-600/50 flex items-center justify-center text-purple-800 transition-colors"
                        >
                          {playingAudioUrl === contest.reference_audio_url ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 pl-0.5" />
                          )}
                        </button>
                      </div>

                      {/* Stats and Action Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-purple-500/10">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[10px] text-text-muted font-semibold uppercase tracking-wider flex items-center gap-1">
                            <Clock className="w-3 h-3 text-pink-500" /> Time
                            Left
                          </span>
                          <span className="text-xs font-bold text-text-primary">
                            {timeRemaining[contest.id] || "Loading..."}
                          </span>
                        </div>

                        <div className="flex flex-col items-end gap-0.5">
                          <span className="text-[10px] text-text-muted font-semibold uppercase tracking-wider">
                            Covers
                          </span>
                          <span className="text-xs font-bold text-text-primary">
                            {contest.covers_count || 0} submissions
                          </span>
                        </div>
                      </div>

                      {/* Enter room button */}
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => {
                            setSelectedContestId(contest.id);
                            setView("contest-detail");
                          }}
                          className="w-full btn-secondary py-2 px-3 text-xs flex items-center justify-center gap-1"
                        >
                          Enter Battledome <ChevronRight className="w-3 h-3" />
                        </button>

                        {/* ADMIN ONLY ACTIONS */}
                        {profile?.role === "admin" && (
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setEditingDurationContestId(
                                  editingDurationContestId === contest.id
                                    ? null
                                    : contest.id,
                                );
                                setEditDurationValue(contest.duration_seconds);
                              }}
                              className="w-8 h-8 rounded-lg border border-purple-500/30 flex items-center justify-center text-purple-300 hover:bg-purple-500/20"
                              title="Adjust Duration"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            {isActive && (
                              <button
                                onClick={() => handleResolveContest(contest.id)}
                                disabled={
                                  actionLoading === `resolve-${contest.id}`
                                }
                                className="w-8 h-8 rounded-lg bg-success/15 border border-success/30 flex items-center justify-center text-success hover:bg-success/30"
                                title="Resolve & Distribute ELO"
                              >
                                <Award className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* ADMIN EDIT DURATION SLIDER EXPANSION */}
                      {profile?.role === "admin" &&
                        editingDurationContestId === contest.id && (
                          <div className="glass-panel p-3 border-pink-500/30 flex flex-col gap-2 mt-2 bg-purple-950/30">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-pink-400">
                                Set Duration:
                              </span>
                              <span className="text-xs text-text-primary font-bold">
                                {editDurationValue}s
                              </span>
                            </div>
                            <input
                              type="range"
                              min="60"
                              max="86400"
                              step="60"
                              value={editDurationValue}
                              onChange={(e) =>
                                setEditDurationValue(Number(e.target.value))
                              }
                              className="w-full accent-pink-500"
                            />
                            <div className="flex justify-end gap-2 mt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingDurationContestId(null)
                                }
                                className="py-1 px-2.5 rounded bg-purple-900/30 text-[10px] text-text-secondary"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateDuration(contest.id)}
                                disabled={
                                  actionLoading === `duration-${contest.id}`
                                }
                                className="py-1 px-2.5 rounded bg-pink-600 text-[10px] text-white font-bold"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: CONTEST DETAIL VIEW */}
        {view === "contest-detail" && selectedContest && (
          <div className="flex flex-col gap-8 animate-fade-in">
            {/* Navigation back */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setView("contests");
                  dispatch(setSelectedContest(null));
                  setSelectedContestId(null);
                }}
                className="w-10 h-10 rounded-xl bg-purple-950/20 border border-purple-500/20 flex items-center justify-center text-purple-300 hover:bg-purple-600 hover:text-white transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">
                  Battledome Arena
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight font-display">
                  {selectedContest.title}
                </h2>
              </div>
            </div>

            {/* Grid Layout: Contest Detail & Submissions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Side: Contest Reference details & Upload Panel */}
              <div className="flex flex-col gap-6 lg:col-span-1">
                {/* Contest description card */}
                <div className="glass-panel p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-lg text-pink-400 flex items-center gap-2">
                    <Music className="w-5 h-5" /> Challenge Details
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {selectedContest.description ||
                      "No detailed instructions given."}
                  </p>

                  {/* Reference Audio player card */}
                  <div className="bg-purple-950/30 border border-purple-500/10 rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-text-primary uppercase tracking-wide">
                        Target Song
                      </span>
                      <span className="text-[10px] font-semibold text-success bg-success/10 border border-success/20 px-2 rounded-full">
                        HQ Audio
                      </span>
                    </div>
                    <audio
                      src={selectedContest.reference_audio_url}
                      controls
                      className="custom-audio-player"
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs border-t border-purple-500/10 pt-4 mt-2">
                    <span className="text-text-muted font-semibold">
                      Ends on:
                    </span>
                    <span className="font-bold text-text-primary">
                      {new Date(selectedContest.end_at).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-text-muted font-semibold">
                      Status:
                    </span>
                    <span
                      className={`font-bold uppercase tracking-wider ${selectedContest.status === "active" ? "text-green-400" : "text-purple-400"}`}
                    >
                      {selectedContest.status}
                    </span>
                  </div>
                </div>

                {/* Upload Form (If contest is active & logged in) */}
                {session ? (
                  selectedContest.status === "active" && !userHasSubmitted() ? (
                    <form
                      onSubmit={handleCoverSubmit}
                      className="glass-panel p-6 flex flex-col gap-4 border-purple-500/40"
                    >
                      <h3 className="font-display font-bold text-lg text-pink-400 flex items-center gap-2">
                        <Upload className="w-5 h-5" /> Join Battle
                      </h3>
                      <p className="text-xs text-text-secondary leading-normal">
                        Submit your cover track to participate. Once uploaded,
                        you'll be authorized to rate and vote on other
                        contenders.
                      </p>

                      <div className="flex items-center gap-6 my-1">
                        <label className="text-xs font-semibold text-text-secondary">
                          Audio Source:
                        </label>
                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-1.5 text-xs text-text-primary cursor-pointer">
                            <input
                              type="radio"
                              name="cover_src"
                              checked={!useUrlInput}
                              onChange={() => setUseUrlInput(false)}
                            />{" "}
                            Upload MP3
                          </label>
                          <label className="flex items-center gap-1.5 text-xs text-text-primary cursor-pointer">
                            <input
                              type="radio"
                              name="cover_src"
                              checked={useUrlInput}
                              onChange={() => setUseUrlInput(true)}
                            />{" "}
                            Link URL
                          </label>
                        </div>
                      </div>

                      {useUrlInput ? (
                        <input
                          type="url"
                          placeholder="https://example.com/your-cover.mp3"
                          value={coverUrlInput}
                          onChange={(e) => setCoverUrlInput(e.target.value)}
                          required
                          className="bg-purple-950/20 border border-purple-500/20 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                        />
                      ) : (
                        <div className="border border-dashed border-purple-500/30 rounded-lg p-4 flex flex-col items-center justify-center bg-purple-950/10">
                          <Upload className="w-6 h-6 text-purple-400 mb-1" />
                          <span className="text-xs text-text-secondary mb-2">
                            Select your audio file
                          </span>
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={(e) =>
                              setCoverFile(e.target.files?.[0] || null)
                            }
                            className="text-xs text-text-secondary"
                          />
                          {coverFile && (
                            <span className="text-xs text-success mt-2">
                              Selected: {coverFile.name}
                            </span>
                          )}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={uploadLoading}
                        className="btn-primary w-full mt-2"
                      >
                        {uploadLoading ? "Uploading cover..." : "Submit Cover"}
                      </button>
                    </form>
                  ) : userHasSubmitted() ? (
                    <div className="glass-panel p-6 flex flex-col items-center justify-center text-center gap-3 border-success/30 bg-success/5">
                      <CheckCircle className="w-8 h-8 text-success" />
                      <div>
                        <h4 className="font-bold text-success text-sm">
                          Submission Confirmed
                        </h4>
                        <p className="text-xs text-text-secondary mt-1">
                          You have submitted your cover! You are now eligible to
                          rate and vote on other competitors' audio below.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="glass-panel p-6 text-center text-text-muted text-sm">
                      This contest has ended. Submissions are closed.
                    </div>
                  )
                ) : (
                  <div className="glass-panel p-6 text-center flex flex-col gap-3">
                    <p className="text-sm text-text-secondary">
                      Want to join or vote? Sign in to unlock submission and
                      voting privileges.
                    </p>
                    <a
                      href="#auth-panel"
                      className="btn-primary py-2 px-4 text-xs"
                    >
                      Sign In Now
                    </a>
                  </div>
                )}
              </div>

              {/* Right Side: Participant leaderboard submissions */}
              <div className="flex flex-col gap-6 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-xl text-text-primary flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-warning" /> Contestant
                    Leaderboard
                  </h3>
                  <span className="text-xs text-text-secondary font-semibold">
                    Ordered by average votes
                  </span>
                </div>

                {selectedContest.covers.length === 0 ? (
                  <div className="glass-panel p-12 text-center flex flex-col items-center justify-center gap-3 bg-purple-950/10">
                    <Music className="w-8 h-8 text-text-muted" />
                    <p className="text-text-secondary text-sm">
                      No covers submitted yet. Be the first to join the arena!
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {selectedContest.covers.map(
                      (cover: Cover, index: number) => {
                        const isOwnCover =
                          profile && cover.user_id === profile.id;
                        const hasVotedFlag =
                          userHasSubmitted() &&
                          !isOwnCover &&
                          selectedContest.status === "active";
                        const rank = index + 1;

                        // Check if top 3
                        let medalColor = "";
                        if (rank === 1)
                          medalColor = "text-warning"; // Gold
                        else if (rank === 2)
                          medalColor = "text-slate-300"; // Silver
                        else if (rank === 3) medalColor = "text-amber-600"; // Bronze

                        return (
                          <div
                            key={cover.id}
                            className={`glass-panel p-5 flex flex-col gap-4 relative ${isOwnCover ? "border-pink-500/40 bg-pink-500/5" : ""}`}
                          >
                            {/* Rank details */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`w-8 h-8 rounded-lg bg-purple-950/40 border border-purple-500/20 flex items-center justify-center font-display font-black text-sm ${medalColor}`}
                                >
                                  {rank <= 3 ? (
                                    <Trophy className="w-4 h-4" />
                                  ) : (
                                    rank
                                  )}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-text-primary">
                                      {cover.username}
                                    </span>
                                    {isOwnCover && (
                                      <span className="text-[9px] bg-pink-500/20 text-pink-400 border border-pink-500/30 px-1.5 rounded-sm">
                                        My Entry
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-purple-300 font-semibold">
                                    ELO: {cover.elo}
                                  </span>
                                </div>
                              </div>

                              {/* Average rating stat */}
                              <div className="flex items-center gap-2">
                                <div className="flex flex-col items-end">
                                  <div className="flex items-center gap-1 text-warning">
                                    <Star className="w-3.5 h-3.5 fill-current" />
                                    <span className="text-sm font-bold text-text-primary">
                                      {cover.average_score}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-text-muted">
                                    {cover.vote_count} votes
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Cover Audio Player */}
                            <div className="bg-purple-950/20 rounded-xl p-3 flex items-center justify-between border border-purple-500/5">
                              <span className="text-xs text-text-secondary flex items-center gap-1.5">
                                <Music className="w-3.5 h-3.5 text-pink-500" />{" "}
                                Contender Cover File
                              </span>
                              <button
                                onClick={() => togglePlayAudio(cover.audio_url)}
                                className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1"
                              >
                                {playingAudioUrl === cover.audio_url ? (
                                  <>
                                    <Pause className="w-3 h-3" /> Stop
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 pl-0.5" /> Play
                                    Cover
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Voting scale widget */}
                            {hasVotedFlag && (
                              <div className="flex items-center justify-between border-t border-purple-500/10 pt-3 mt-1">
                                <span className="text-xs text-text-secondary font-semibold">
                                  Rate this cover:
                                </span>
                                <div className="flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      onClick={() => handleVote(cover.id, star)}
                                      disabled={
                                        actionLoading === `vote-${cover.id}`
                                      }
                                      className="w-7 h-7 rounded-lg hover:bg-warning/20 border border-purple-500/20 flex items-center justify-center text-text-muted hover:text-warning transition-colors"
                                      title={`Rate ${star} Stars`}
                                    >
                                      <Star className="w-4 h-4 fill-current hover:text-warning" />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {isOwnCover &&
                              selectedContest.status === "active" && (
                                <p className="text-[10px] text-text-muted italic text-right mt-1">
                                  You cannot vote on your own entry.
                                </p>
                              )}

                            {!userHasSubmitted() &&
                              !isOwnCover &&
                              selectedContest.status === "active" && (
                                <p className="text-[10px] text-text-muted text-right mt-1">
                                  Submit your cover to unlock voting for this
                                  opponent.
                                </p>
                              )}
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: LEADERBOARD VIEW */}
        {view === "leaderboard" && (
          <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full animate-fade-in">
            <div className="text-center flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-warning/10 border border-warning/30 flex items-center justify-center text-warning shadow-lg">
                <Trophy className="w-6 h-6" />
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight font-display">
                ELO Leaderboard
              </h2>
              <p className="text-text-secondary text-sm">
                Global standings of all artists on the platform
              </p>
            </div>

            {leaderboard.length === 0 ? (
              <div className="glass-panel p-12 text-center text-text-secondary">
                No users found. Start battles to populate the leaderboards!
              </div>
            ) : (
              <div className="glass-panel overflow-hidden border border-purple-500/20">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-purple-950/20 border-b border-purple-500/10 text-xs font-bold text-text-muted uppercase tracking-wider">
                      <th className="p-4 pl-6">Rank</th>
                      <th className="p-4">User</th>
                      <th className="p-4 pr-6 text-right">ELO Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/5">
                    {leaderboard.map((u, index) => {
                      const rank = index + 1;
                      let medal = "";
                      if (rank === 1) medal = "🥇";
                      else if (rank === 2) medal = "🥈";
                      else if (rank === 3) medal = "🥉";

                      return (
                        <tr
                          key={u.id}
                          className="hover:bg-purple-950/10 transition-colors text-sm"
                        >
                          <td className="p-4 pl-6 font-display font-extrabold text-text-primary">
                            {medal ? (
                              <span className="text-lg">{medal}</span>
                            ) : (
                              `#${rank}`
                            )}
                          </td>
                          <td className="p-4 font-semibold text-text-primary">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-purple-900/30 border border-purple-500/20 flex items-center justify-center text-purple-200">
                                {u.avatar_url ? (
                                  <img
                                    src={u.avatar_url}
                                    alt={u.username}
                                    className="w-full h-full rounded-full object-cover"
                                  />
                                ) : (
                                  <User className="w-3.5 h-3.5" />
                                )}
                              </div>
                              <span>{u.username}</span>
                            </div>
                          </td>
                          <td className="p-4 pr-6 text-right font-display font-bold text-success">
                            {u.elo} ELO
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* AUTH MODAL OVERLAY */}
        {!session && showAuthModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center animate-fade-in"
            style={{
              background: "rgba(10,5,30,0.75)",
              backdropFilter: "blur(8px)",
            }}
            onClick={() => setShowAuthModal(false)}
          >
            <div
              className="glass-panel max-w-md w-full mx-4 p-8 border-purple-500/40 flex flex-col gap-6 relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-purple-950/40 border border-purple-500/20 flex items-center justify-center text-text-secondary hover:text-white hover:bg-purple-500/30 transition-all"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30 mx-auto mb-3">
                  <Music className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold font-display">
                  {authMode === "signin"
                    ? "Sign In to Artelo"
                    : "Create Artist Account"}
                </h3>
                <p className="text-xs text-text-secondary mt-1">
                  Authenticate to battle and vote
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  await handleAuth(e);
                  setShowAuthModal(false);
                }}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. vocal@artist.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                    className="bg-purple-950/20 border border-purple-500/20 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Password
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-purple-950/20 border border-purple-500/20 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                {authMode === "signup" && (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-text-secondary">
                        Artist Nickname
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. SopranoStar"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        required
                        className="bg-purple-950/20 border border-purple-500/20 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-text-secondary">
                        Account Role
                      </label>
                      <select
                        value={userRole}
                        onChange={(e) =>
                          setUserRole(e.target.value as "user" | "admin")
                        }
                        className="bg-purple-950/20 border border-purple-500/20 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                      >
                        <option value="user">
                          Artist (Submit Covers & Vote)
                        </option>
                        <option value="admin">Admin (Manage Contests)</option>
                      </select>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="btn-primary w-full mt-2"
                >
                  {authLoading
                    ? "Authenticating..."
                    : authMode === "signin"
                      ? "Sign In"
                      : "Sign Up"}
                </button>
              </form>

              <div className="text-center text-xs text-text-muted border-t border-purple-500/10 pt-4">
                {authMode === "signin" ? (
                  <p>
                    Don't have an account?{" "}
                    <button
                      onClick={() => setAuthMode("signup")}
                      className="text-pink-500 font-bold hover:underline"
                    >
                      Register here
                    </button>
                  </p>
                ) : (
                  <p>
                    Already have an account?{" "}
                    <button
                      onClick={() => {
                        setAuthMode("signin");
                      }}
                      className="text-pink-500 font-bold hover:underline"
                    >
                      Login here
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="w-full text-center py-6 text-xs text-text-muted mt-20 border-t border-purple-500/10">
        <p>
          © 2026 Artelo Cover Contest Platform. Built with NestJS, Vite React,
          Redux Toolkit, and Supabase.
        </p>
      </footer>
    </div>
  );
}
