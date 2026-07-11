import React, { useState } from "react";
import { X } from "lucide-react";

interface AuthModalProps {
  initialMode: "signin" | "signup";
  authLoading: boolean;
  onSubmit: (
    mode: "signin" | "signup",
    email: string,
    password: string,
    username: string,
    role: "user" | "admin"
  ) => Promise<boolean>;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode,
  authLoading,
  onSubmit,
  onClose,
}) => {
  const [authMode, setAuthMode] = useState<"signin" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const userRole = "user" as const;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await onSubmit(authMode, email, password, usernameInput, userRole);
    if (success) {
      if (authMode === "signup") {
        setEmailSent(true);
      } else {
        onClose();
      }
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--modal-overlay)",
        backdropFilter: "blur(8px)",
      }}
      className="animate-fade-in"
      onClick={onClose}
    >
      <div
        style={{
          background: "var(--modal-bg)",
          borderRadius: 8,
          maxWidth: 440,
          width: "90%",
          padding: 40,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          position: "relative",
          boxShadow: "0 16px 48px var(--shadow)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "var(--text-secondary)",
          }}
        >
          <X style={{ width: 20, height: 20 }} />
        </button>

        {emailSent ? (
          <div style={{ textAlign: "center", padding: "16px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📬</div>
            <h3 style={{ fontSize: 22, fontWeight: 900, color: "var(--text-primary)", marginBottom: 12 }}>
              Vérifie ta boîte mail
            </h3>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 8 }}>
              Un email de confirmation a été envoyé à
            </p>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", marginBottom: 20 }}>
              {email}
            </p>
            <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6 }}>
              Clique sur le lien dans l'email pour activer ton compte, puis connecte-toi.
            </p>
            <button
              onClick={onClose}
              className="sp-btn-green"
              style={{ width: "100%", justifyContent: "center", marginTop: 24 }}
            >
              Fermer
            </button>
          </div>
        ) : (
        <>
        <div style={{ textAlign: "center" }}>
          <img src="/logo2.png" alt="Kanto" style={{ height: 48, display: "block", margin: "0 auto 16px" }} />
          <h3 style={{ fontSize: 22, fontWeight: 900, color: "var(--text-primary)", marginBottom: 4 }}>
            {authMode === "signin" ? "Se connecter" : "Créer un compte"}
          </h3>
          <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            {authMode === "signin"
              ? "Connectez-vous pour participer"
              : "Rejoignez la plateforme de sessions créatives"}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Email
            </label>
            <input
              className="sp-input"
              type="email"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Mot de passe
            </label>
            <input
              className="sp-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {authMode === "signup" && (
            <>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--text-secondary)",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  Nom d'artiste
                </label>
                <input
                  className="sp-input"
                  type="text"
                  placeholder="ex: VocalStar"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <button
            type="submit"
            className="sp-btn-green"
            disabled={authLoading}
            style={{ width: "100%", justifyContent: "center", marginTop: 8 }}
          >
            {authLoading
              ? "Chargement..."
              : authMode === "signin"
              ? "Se connecter"
              : "S'inscrire"}
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            borderTop: "1px solid var(--border-color)",
            paddingTop: 16,
            fontSize: 13,
            color: "var(--text-secondary)",
          }}
        >
          {authMode === "signin" ? (
            <p>
              Pas de compte ?{" "}
              <button
                onClick={() => setAuthMode("signup")}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--sp-green)",
                  fontWeight: 700,
                }}
              >
                S'inscrire
              </button>
            </p>
          ) : (
            <p>
              Déjà un compte ?{" "}
              <button
                onClick={() => setAuthMode("signin")}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--sp-green)",
                  fontWeight: 700,
                }}
              >
                Se connecter
              </button>
            </p>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
};
