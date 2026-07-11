import React, { useState } from "react";
import { useAppSelector } from "../store";
import { Avatar } from "../atoms/Avatar";
import { useIsMobile } from "../hooks/useIsMobile";

interface LandingPageProps {
  onOpenAuth: (mode: "signin" | "signup") => void;
}

type Page = "home" | "concours" | "classement" | "apropos";

/* ── Shared button styles ── */
const btnBlack: React.CSSProperties = {
  fontSize: 11, fontWeight: 800, letterSpacing: "2.5px", textTransform: "uppercase",
  padding: "12px 32px", background: "#1A1A1A", color: "#E8E0D0",
  border: "1.5px solid #1A1A1A", cursor: "pointer",
};
const btnOutline: React.CSSProperties = {
  fontSize: 11, fontWeight: 800, letterSpacing: "2.5px", textTransform: "uppercase",
  padding: "12px 32px", background: "transparent", color: "#1A1A1A",
  border: "1.5px solid #1A1A1A", cursor: "pointer",
};

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  const { leaderboard } = useAppSelector((s) => s.contest);
  const isMobile = useIsMobile();
  const isNarrow = useIsMobile(1024);
  const [page, setPage] = useState<Page>("home");

  const navLinks: { id: Page; label: string }[] = [
    { id: "concours",   label: "Sessions" },
    { id: "classement", label: "Classement" },
    { id: "apropos",    label: "À Propos" },
  ];

  return (
    <div
      style={{
        height: "100vh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        background: "#E8E0D0",
        color: "#1A1A1A",
        fontFamily: '"CircularSp", "Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
    >
      {/* ── NAVBAR ── */}
      <nav
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: isMobile ? "18px 20px" : "20px 56px",
          borderBottom: "1.5px solid #1A1A1A",
          background: "#E8E0D0",
          zIndex: 10,
        }}
      >
        <button
          onClick={() => setPage("home")}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
        >
          <img src="/logo2.png" alt="Kanto" style={{ height: 36, display: "block" }} />
        </button>

        {!isNarrow && (
          <div style={{ display: "flex", gap: 44 }}>
            {navLinks.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setPage(id)}
                style={{
                  background: "none", border: "none", cursor: "pointer", padding: "4px 0",
                  fontSize: 11, fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase",
                  color: page === id ? "#1A1A1A" : "#888",
                  borderBottom: page === id ? "1.5px solid #1A1A1A" : "1.5px solid transparent",
                  transition: "color 0.15s, border-color 0.15s",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: isNarrow ? 10 : 20, alignItems: "center" }}>
          {!isNarrow && (
            <button
              onClick={() => onOpenAuth("signup")}
              style={{ background: "none", border: "none", cursor: "pointer", padding: 0,
                fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase",
                color: "#888", transition: "color 0.15s" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#1A1A1A")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#888")}
            >
              S'inscrire
            </button>
          )}
          <button
            onClick={() => onOpenAuth("signin")}
            style={{ ...btnBlack, padding: isNarrow ? "8px 16px" : "12px 32px", fontSize: isNarrow ? 10 : 11 }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1A1A1A"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#E8E0D0"; }}
          >
            Connexion
          </button>
        </div>
      </nav>

      {/* Sub-nav for narrow screens (tablet + mobile) */}
      {isNarrow && (
        <div style={{
          display: "flex", flexShrink: 0,
          borderBottom: "1px solid #1A1A1A",
          background: "#E8E0D0",
        }}>
          {navLinks.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              style={{
                flex: 1, background: "none", border: "none", cursor: "pointer",
                padding: "12px 0", fontSize: 10, fontWeight: 700,
                letterSpacing: "2px", textTransform: "uppercase",
                color: page === id ? "#1A1A1A" : "#888",
                borderBottom: page === id ? "2px solid #1A1A1A" : "2px solid transparent",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* ── CONTENT AREA (fills remaining height, no scroll) ── */}
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>

        {/* HOME */}
        {page === "home" && (
          <div
            style={{
              height: "100%",
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
              overflow: "hidden",
            }}
          >
            {/* Left */}
            <div
              style={{
                display: "flex", flexDirection: "column", justifyContent: "center",
                padding: isMobile ? "40px 24px" : isNarrow ? "32px 40px" : "0 64px 0 80px",
                borderRight: isMobile ? "none" : "1.5px solid #1A1A1A",
                overflow: "hidden",
              }}
            >
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "4px", textTransform: "uppercase", color: "#888", marginBottom: 28 }}>
                Créativité musicale humaine
              </p>
              <h1
                style={{
                  fontSize: isMobile ? "clamp(52px,15vw,72px)" : isNarrow ? "clamp(48px,5vw,72px)" : "clamp(60px,6.5vw,96px)",
                  fontWeight: 900, lineHeight: 0.92, letterSpacing: "-3px", marginBottom: isNarrow ? 20 : 28,
                }}
              >
                KANTO
              </h1>
              <div style={{ maxWidth: 340, marginBottom: 40 }}>
                <p style={{ fontSize: isMobile ? 14 : 17, lineHeight: 1.7, color: "#333", fontStyle: "italic" }}>
                  « La musique exprime ce qui ne peut pas être dit et sur quoi il est impossible de rester silencieux. »
                </p>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: "#888", marginTop: 10 }}>
                  — Victor Hugo
                </p>
              </div>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <button style={btnBlack} onClick={() => onOpenAuth("signup")}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1A1A1A"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#E8E0D0"; }}>
                  Commencer
                </button>
                <button style={btnOutline} onClick={() => onOpenAuth("signin")}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#E8E0D0"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1A1A1A"; }}>
                  Se connecter
                </button>
              </div>
            </div>

            {/* Right — logo */}
            {!isMobile && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 56px", background: "#DDD8CC", overflow: "hidden" }}>
                <img src="/logo2.png" alt="Kanto" style={{ width: "100%", maxWidth: 420, display: "block" }} />
              </div>
            )}
          </div>
        )}

        {/* CONCOURS */}
        {page === "concours" && (
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: isMobile ? "flex-start" : "center",
              padding: isMobile ? "24px 24px 80px" : isNarrow ? "32px 40px" : "0 80px",
              overflowY: isMobile ? "auto" : "hidden",
              overflowX: "hidden",
            }}
          >
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "4px", textTransform: "uppercase", color: "#888", marginBottom: isMobile ? 32 : 48 }}>
              Comment participer
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr 1fr",
              }}
            >
              {[
                { num: "01", title: "EXPLORER", body: "Découvre le thème de la session. Écoute le playback de référence ou crée le tien — la liberté créative est totale." },
                { num: "02", title: "CRÉER", body: "Enregistre ta création vocale autour du thème. Pas de règles stylistiques : rap, chanson, spoken word, tout est permis." },
                { num: "03", title: "VOTER", body: "Les participants votent pour les créations des autres. Le système ELO récompense les meilleures. Grimpe au classement." },
              ].map(({ num, title, body }, i) => (
                <div
                  key={num}
                  style={{
                    display: "flex", flexDirection: "column", justifyContent: "flex-start",
                    paddingLeft: !isMobile && i > 0 ? 56 : 0,
                    paddingRight: !isMobile && i < 2 ? 56 : 0,
                    borderRight: !isMobile && i < 2 ? "1.5px solid #1A1A1A" : "none",
                    borderTop: isMobile && i > 0 ? "1.5px solid #1A1A1A" : "none",
                    paddingTop: isMobile && i > 0 ? 32 : 0,
                    paddingBottom: isMobile && i < 2 ? 32 : 0,
                  }}
                >
                  <p style={{ fontSize: isMobile ? 32 : "clamp(40px,4vw,64px)", fontWeight: 900, letterSpacing: "-1px", lineHeight: 1, color: "#1A1A1A", marginBottom: 12 }}>{num}</p>
                  <h3 style={{ fontSize: isMobile ? 13 : "clamp(12px,1vw,14px)", fontWeight: 800, letterSpacing: "3px", textTransform: "uppercase", marginBottom: 14, color: "#1A1A1A" }}>{title}</h3>
                  <p style={{ fontSize: isMobile ? 13 : 16, color: "#555", lineHeight: 1.75, maxWidth: 320 }}>{body}</p>
                </div>
              ))}
            </div>
            <div style={{ marginTop: isMobile ? 40 : 48 }}>
              <button style={btnBlack} onClick={() => onOpenAuth("signup")}
                onMouseEnter={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1A1A1A"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#E8E0D0"; }}>
                Rejoindre une session
              </button>
            </div>
          </div>
        )}

        {/* CLASSEMENT */}
        {page === "classement" && (
          <div
            style={{
              height: "100%",
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "1fr 2fr",
              overflow: "hidden",
            }}
          >
            {/* Left header */}
            <div
              style={{
                display: "flex", flexDirection: "column", justifyContent: "center",
                padding: isMobile ? "40px 24px 24px" : isNarrow ? "32px 40px" : "0 64px 0 80px",
                borderRight: isMobile ? "none" : "1.5px solid #1A1A1A",
                borderBottom: isMobile ? "1.5px solid #1A1A1A" : "none",
                flexShrink: 0,
              }}
            >
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "4px", textTransform: "uppercase", color: "#888", marginBottom: 20 }}>
                ELO Global
              </p>
              <h2
                style={{
                  fontSize: isMobile ? 40 : "clamp(48px,4.5vw,72px)",
                  fontWeight: 900, letterSpacing: "-2px", lineHeight: 0.95, marginBottom: 24,
                }}
              >
                CLASS<br />
                <span style={{ fontStyle: "italic" }}>[EMENT]</span>
              </h2>
              <p style={{ fontSize: isMobile ? 13 : 16, color: "#666", lineHeight: 1.8, maxWidth: 280, marginBottom: 32 }}>
                Les créateurs qui dominent la plateforme. Classement mis à jour après chaque session.
              </p>
              <button style={btnBlack} onClick={() => onOpenAuth("signup")}
                onMouseEnter={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1A1A1A"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#E8E0D0"; }}>
                Rejoindre
              </button>
            </div>

            {/* Right — leaderboard list */}
            <div
              style={{
                overflow: "auto",
                padding: isMobile ? "24px 24px 40px" : isNarrow ? "24px 40px" : "0 80px",
                display: "flex", flexDirection: "column", justifyContent: "center",
              }}
            >
              {leaderboard.length === 0 ? (
                <p style={{ fontSize: 14, color: "#888", paddingTop: 40 }}>
                  Aucun artiste classé. Sois le premier !
                </p>
              ) : (
                <div>
                  <div
                    style={{
                      display: "grid", gridTemplateColumns: "44px 1fr 72px",
                      padding: "8px 12px 12px", borderBottom: "1.5px solid #1A1A1A", marginBottom: 2,
                    }}
                  >
                    {["#", "Artiste", "ELO"].map((h, i) => (
                      <span key={h} style={{ fontSize: 10, fontWeight: 800, letterSpacing: "2.5px", textTransform: "uppercase", color: "#888", textAlign: i === 2 ? "right" : i === 0 ? "center" : "left" }}>
                        {h}
                      </span>
                    ))}
                  </div>
                  {leaderboard.slice(0, 8).map((u, idx) => {
                    const rank = idx + 1;
                    return (
                      <div
                        key={u.id}
                        style={{
                          display: "grid", gridTemplateColumns: "44px 1fr 72px",
                          padding: "14px 12px", alignItems: "center",
                          borderBottom: "1px solid rgba(26,26,26,0.1)",
                          transition: "background 0.12s",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(26,26,26,0.04)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      >
                        <div style={{ textAlign: "center", fontSize: 13, fontWeight: 800 }}>
                          {rank <= 3 ? ["🥇", "🥈", "🥉"][rank - 1] : rank}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 14, overflow: "hidden" }}>
                          <Avatar size={36} src={u.avatar_url} name={u.username} />
                          <div>
                            <p style={{ fontSize: 14, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.username}</p>
                            <p style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{u.covers_count ?? 0} cover{(u.covers_count ?? 0) !== 1 ? "s" : ""}</p>
                          </div>
                        </div>
                        <div style={{ textAlign: "right", fontSize: 14, fontWeight: 800, letterSpacing: "-0.5px" }}>{u.elo}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* À PROPOS */}
        {page === "apropos" && (
          <div
            style={{
              height: "100%",
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
              overflow: "hidden",
            }}
          >
            {/* Left */}
            <div
              style={{
                display: "flex", flexDirection: "column", justifyContent: "center",
                padding: isMobile ? "40px 24px" : isNarrow ? "32px 40px" : "0 64px 0 80px",
                borderRight: isMobile ? "none" : "1.5px solid #1A1A1A",
                overflow: "hidden",
              }}
            >
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "4px", textTransform: "uppercase", color: "#888", marginBottom: isNarrow ? 16 : 28 }}>
                À Propos
              </p>
              <h2
                style={{
                  fontSize: isMobile ? 36 : isNarrow ? "clamp(32px,3.5vw,48px)" : "clamp(48px,5vw,76px)",
                  fontWeight: 900, lineHeight: 0.92, letterSpacing: "-2px", marginBottom: isNarrow ? 20 : 32,
                }}
              >
                L'IA GÉNÈRE,<br />
                <span style={{ fontStyle: "italic" }}>[TOI TU CRÉES]</span>
              </h2>
              <p style={{ fontSize: isMobile ? 13 : 16, lineHeight: 1.75, color: "#555", maxWidth: 380, marginBottom: isNarrow ? 24 : 40 }}>
                Face à l'IA qui génère des milliers de morceaux par seconde, Kanto célèbre la voix humaine imparfaite, unique, vivante. Chaque session, un thème. Chaque création, une empreinte.
              </p>
              <div style={{ display: "flex", gap: 14 }}>
                <button style={btnBlack} onClick={() => onOpenAuth("signup")}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1A1A1A"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#E8E0D0"; }}>
                  Commencer gratuitement
                </button>
              </div>
            </div>

            {/* Right — stats/manifesto */}
            {!isMobile && (
              <div
                style={{
                  display: "flex", flexDirection: "column", justifyContent: "center",
                  padding: isNarrow ? "32px 40px" : "0 80px",
                  background: "#DDD8CC", overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: isNarrow ? 24 : 40 }}>
                  {[
                    { value: "ELO", label: "Système de classement équitable — chaque voix compte, pas le budget studio." },
                    { value: "3", label: "Phases claires — Explorer le thème, Créer, Voter." },
                    { value: "∞", label: "Sessions ouvertes à tous. Rap, chanson, spoken word — liberté totale." },
                  ].map(({ value, label }) => (
                    <div key={value} style={{ borderTop: "1.5px solid #1A1A1A", paddingTop: isNarrow ? 16 : 24 }}>
                      <p style={{ fontSize: isNarrow ? 36 : 56, fontWeight: 900, letterSpacing: "-2px", lineHeight: 1, marginBottom: 8 }}>{value}</p>
                      <p style={{ fontSize: isMobile ? 13 : 16, color: "#666", lineHeight: 1.6, maxWidth: 280 }}>{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
