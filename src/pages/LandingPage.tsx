import React from "react";
import { Mic, Star } from "lucide-react";
import { Avatar } from "../atoms/Avatar";
import { useAppSelector } from "../store";

interface LandingPageProps {
  onOpenAuth: (mode: "signin" | "signup") => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  const { leaderboard } = useAppSelector((s) => s.contest);

  return (
    <div
      style={{ minHeight: "100vh", background: "#080608", overflowX: "hidden" }}
    >
      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          minHeight: "100vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Fond sombre uniforme */}
        <div
          style={{ position: "absolute", inset: 0, background: "#080608" }}
        />

        {/* bg.png — plein écran */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/bg.png')",
            backgroundSize: "cover",
            backgroundPosition: "center center",
          }}
        />

        {/* Overlay sombre */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(8,6,8,0.62)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to bottom, rgba(8,6,8,0.75) 0%, transparent 30%, transparent 65%, rgba(8,6,8,0.85) 100%)",
          }}
        />

        {/* ── NAVBAR ── */}
        <nav
          style={{
            position: "relative",
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 24px",
            margin: "16px 20vw 0",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 29,
            background: "transparent",
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #D4A843, #C4432A)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Mic style={{ width: 11, height: 11, color: "#1A1A1A" }} />
            </div>
            <span
              style={{
                fontWeight: 800,
                color: "#E8E0D0",
                fontSize: 14,
                letterSpacing: "-0.3px",
              }}
            >
              Kanto
            </span>
          </div>

          {/* Nav links */}
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            {["Features", "Pricing", "About"].map((link) => (
              <span
                key={link}
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: "rgba(232,224,208,0.5)",
                  cursor: "pointer",
                  transition: "color 0.15s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.color = "#E8E0D0";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.color =
                    "rgba(232,224,208,0.5)";
                }}
              >
                {link}
              </span>
            ))}
          </div>

          {/* Auth — Sign up (text) + Login (pill outlined) */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span
              onClick={() => onOpenAuth("signup")}
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "rgba(232,224,208,0.65)",
                cursor: "pointer",
                transition: "color 0.15s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color = "#E8E0D0";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color =
                  "rgba(232,224,208,0.65)";
              }}
            >
              Sign up
            </span>
            <button
              onClick={() => onOpenAuth("signin")}
              style={{
                padding: "6px 18px",
                borderRadius: 20,
                background: "transparent",
                color: "rgba(232,224,208,0.75)",
                fontWeight: 600,
                fontSize: 13,
                border: "1px solid rgba(232,224,208,0.3)",
                cursor: "pointer",
                transition: "border-color 0.15s, color 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(232,224,208,0.65)";
                e.currentTarget.style.color = "#E8E0D0";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(232,224,208,0.3)";
                e.currentTarget.style.color = "rgba(232,224,208,0.75)";
              }}
            >
              Login
            </button>
          </div>
        </nav>

        {/* ── CONTENU CENTRÉ ── */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "0 24px",
            paddingBottom: "40vh",
            marginTop: "-6vh",
          }}
        >
          <h1
            style={{
              fontSize: "clamp(56px, 9vw, 108px)",
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: "-4px",
              color: "#E8E0D0",
              marginBottom: 32,
              fontStyle: "italic",
            }}
          >
            Ta voix, <span style={{ color: "#D4A843" }}>ton art.</span>
          </h1>

          <p
            style={{
              fontSize: 15,
              lineHeight: 1.7,
              color: "rgba(232,224,208,0.5)",
              maxWidth: 440,
              marginBottom: 40,
            }}
          >
            La première arène de battles de covers vocaux. Soumets ta version,
            vote pour les meilleurs, grimpe au classement ELO.
          </p>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section
        style={{
          background: "#080608",
          padding: "96px 24px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#D4A843",
              marginBottom: 12,
            }}
          >
            Comment ça marche
          </p>
          <h2
            style={{
              fontSize: 40,
              fontWeight: 900,
              color: "#E8E0D0",
              marginBottom: 60,
              letterSpacing: "-1.5px",
              fontStyle: "italic",
            }}
          >
            Trois temps, une scène.
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 40,
            }}
          >
            {[
              {
                num: "01",
                title: "Soumets ta cover",
                body: "Upload ton audio sur le concours actif. Interprète l'original avec ta propre voix, ton propre univers.",
                color: "#D4A843",
              },
              {
                num: "02",
                title: "La communauté vote",
                body: "Pendant la phase de vote, tous les participants s'affrontent. Chaque vote compte.",
                color: "#C4432A",
              },
              {
                num: "03",
                title: "Grimpe au classement",
                body: "Le système ELO récompense les meilleurs. Accumule des points, deviens une légende.",
                color: "#7BA3A0",
              },
            ].map(({ num, title, body, color }) => (
              <div
                key={num}
                style={{
                  borderTop: `2px solid ${color}`,
                  paddingTop: 28,
                  textAlign: "left",
                }}
              >
                <p
                  style={{
                    fontSize: 42,
                    fontWeight: 900,
                    color,
                    opacity: 0.2,
                    lineHeight: 1,
                    marginBottom: 16,
                    fontStyle: "italic",
                  }}
                >
                  {num}
                </p>
                <h3
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#E8E0D0",
                    marginBottom: 10,
                  }}
                >
                  {title}
                </h3>
                <p style={{ fontSize: 14, color: "#4a4a4a", lineHeight: 1.7 }}>
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LEADERBOARD — bg.png fond ── */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "96px 24px",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/bg.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(8,6,8,0.88)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            width: 700,
            height: 700,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(212,168,67,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            maxWidth: 680,
            margin: "0 auto",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <Star
              style={{
                width: 16,
                height: 16,
                color: "#D4A843",
                fill: "#D4A843",
              }}
            />
            <p
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "4px",
                textTransform: "uppercase",
                color: "#D4A843",
              }}
            >
              Classement ELO
            </p>
          </div>
          <h2
            style={{
              fontSize: 40,
              fontWeight: 900,
              color: "#E8E0D0",
              marginBottom: 48,
              letterSpacing: "-1.5px",
              textAlign: "center",
              fontStyle: "italic",
            }}
          >
            Les voix qui dominent.
          </h2>

          {leaderboard.length === 0 ? (
            <div
              style={{
                padding: "48px 0",
                textAlign: "center",
                color: "#333",
                fontSize: 15,
              }}
            >
              Aucun artiste classé. Sois le premier !
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "52px 1fr 80px",
                  padding: "0 16px 12px",
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                  marginBottom: 4,
                }}
              >
                {["#", "Artiste", "ELO"].map((h, i) => (
                  <span
                    key={h}
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      color: "#333",
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      textAlign:
                        i === 2 ? "right" : i === 0 ? "center" : "left",
                    }}
                  >
                    {h}
                  </span>
                ))}
              </div>

              {leaderboard.slice(0, 10).map((u, idx) => {
                const rank = idx + 1;
                const medalColors: Record<number, string> = {
                  1: "#D4A843",
                  2: "#9a9590",
                  3: "#C4432A",
                };
                const medals = ["🥇", "🥈", "🥉"];
                return (
                  <div
                    key={u.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "52px 1fr 80px",
                      padding: "14px 16px",
                      borderRadius: 4,
                      alignItems: "center",
                      background:
                        rank <= 3
                          ? `rgba(${rank === 1 ? "212,168,67" : rank === 2 ? "154,149,144" : "196,67,42"},0.06)`
                          : "transparent",
                      borderLeft:
                        rank <= 3
                          ? `2px solid ${medalColors[rank]}`
                          : "2px solid transparent",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background =
                        "rgba(255,255,255,0.04)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background =
                        rank <= 3
                          ? `rgba(${rank === 1 ? "212,168,67" : rank === 2 ? "154,149,144" : "196,67,42"},0.06)`
                          : "transparent";
                    }}
                  >
                    <div style={{ textAlign: "center" }}>
                      {rank <= 3 ? (
                        <span style={{ fontSize: 18 }}>{medals[rank - 1]}</span>
                      ) : (
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: "#333",
                          }}
                        >
                          {rank}
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        overflow: "hidden",
                      }}
                    >
                      <Avatar size={38} src={u.avatar_url} name={u.username} />
                      <div>
                        <p
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: rank <= 3 ? medalColors[rank] : "#E8E0D0",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {u.username}
                        </p>
                        <p
                          style={{
                            fontSize: 11,
                            color: "#3a3a3a",
                            marginTop: 2,
                          }}
                        >
                          {u.covers_count ?? 0} cover
                          {(u.covers_count ?? 0) !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <div
                      style={{
                        textAlign: "right",
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#D4A843",
                      }}
                    >
                      {u.elo}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: 48, textAlign: "center" }}>
            <button
              onClick={() => onOpenAuth("signup")}
              style={{
                padding: "13px 40px",
                borderRadius: 24,
                background: "#D4A843",
                color: "#1A1A1A",
                fontWeight: 800,
                fontSize: 14,
                border: "none",
                cursor: "pointer",
                boxShadow: "0 0 32px rgba(212,168,67,0.25)",
                transition: "transform 0.15s, box-shadow 0.15s",
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 4px 40px rgba(212,168,67,0.45)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 0 32px rgba(212,168,67,0.25)";
              }}
            >
              <Mic style={{ width: 15, height: 15 }} />
              Intègre le classement
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        style={{
          background: "#040304",
          padding: "28px 48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #D4A843, #C4432A)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Mic style={{ width: 11, height: 11, color: "#1A1A1A" }} />
          </div>
          <span
            style={{
              fontWeight: 800,
              color: "#E8E0D0",
              fontSize: 14,
              letterSpacing: "-0.3px",
            }}
          >
            Artelo
          </span>
        </div>
        <p style={{ fontSize: 12, color: "#222" }}>
          © 2026 — La voix humaine comme terrain de jeu.
        </p>
      </footer>
    </div>
  );
};
