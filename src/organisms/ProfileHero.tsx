import React, { useRef, useState } from "react";
import { User, Camera, Shield } from "lucide-react";
import { Pill } from "../atoms/Pill";
import { supabase } from "../lib/supabase";
import { useAppDispatch } from "../store";
import { setProfile } from "../store/authSlice";
import type { Profile } from "../store/authSlice";

const TikTokIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z"/>
  </svg>
);

interface ProfileHeroProps {
  profile: Profile;
  session?: any;
  onSuccess?: (msg: string) => void;
  onError?: (msg: string) => void;
  readOnly?: boolean;
  isMobile?: boolean;
}

export const ProfileHero: React.FC<ProfileHeroProps> = ({
  profile,
  session,
  onSuccess,
  onError,
  readOnly = false,
  isMobile = false,
}) => {
  const dispatch = useAppDispatch();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  // Social links editing
  const [editingSocial, setEditingSocial] = useState(false);
  const [tiktok, setTiktok] = useState(profile.tiktok || "");
  const [facebook, setFacebook] = useState(profile.facebook || "");
  const [instagram, setInstagram] = useState(profile.instagram || "");
  const [socialSaving, setSocialSaving] = useState(false);

  const handleSaveSocial = async () => {
    setSocialSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ tiktok: tiktok || null, facebook: facebook || null, instagram: instagram || null })
        .eq("id", profile.id);
      if (error) throw new Error(error.message);
      dispatch(setProfile({ ...profile, tiktok: tiktok || null, facebook: facebook || null, instagram: instagram || null }));
      onSuccess?.("Réseaux sociaux mis à jour !");
      setEditingSocial(false);
    } catch (err: any) {
      onError?.(err.message || "Erreur de mise à jour");
    } finally {
      setSocialSaving(false);
    }
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile || !session) return;
    setAvatarUploading(true);
    onError?.("");
    try {
      const fileExt = avatarFile.name.split(".").pop();
      const fileName = `${session.user.id}/avatar.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("covers-audio")
        .upload(`avatars/${fileName}`, avatarFile, { upsert: true });
      if (uploadError) throw new Error(uploadError.message);
      const {
        data: { publicUrl },
      } = supabase.storage.from("covers-audio").getPublicUrl(`avatars/${fileName}`);
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", session.user.id);
      if (updateError) throw new Error(updateError.message);
      dispatch(
        setProfile({
          id: profile.id,
          username: profile.username,
          elo: profile.elo,
          role: profile.role,
          avatar_url: publicUrl,
        })
      );
      onSuccess?.("Photo de profil mise à jour !");
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err: any) {
      onError?.(err.message || "Erreur lors de l'upload");
    } finally {
      setAvatarUploading(false);
    }
  };

  const avatarImage = (size: number, iconSize: number) => (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        background: "var(--bg-elevated)",
        border: "4px solid var(--bg-base)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
      }}
    >
      {avatarPreview || profile.avatar_url ? (
        <img
          src={avatarPreview || profile.avatar_url || undefined}
          alt={profile.username}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <User style={{ width: iconSize, height: iconSize, color: "var(--text-muted)" }} />
        </div>
      )}
    </div>
  );

  const cameraButton = (
    <button
      onClick={() => avatarInputRef.current?.click()}
      style={{
        position: "absolute",
        bottom: 4,
        right: 4,
        width: 36,
        height: 36,
        borderRadius: "50%",
        background: "var(--sp-green)",
        border: "3px solid var(--bg-base)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "transform 0.1s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      title="Changer la photo"
    >
      <Camera style={{ width: 16, height: 16, color: "var(--bg-sidebar)" }} />
    </button>
  );

  const hiddenInput = !readOnly && (
    <input
      ref={avatarInputRef}
      type="file"
      accept="image/*"
      onChange={handleAvatarFileChange}
      style={{ display: "none" }}
    />
  );

  return (
    <>
      {isMobile ? (
        /* --- Mobile "poster" hero : disque terracotta + portrait centré --- */
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            padding: "8px 0 24px",
            borderBottom: "1px solid var(--bg-elevated)",
          }}
        >
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "4px",
              marginBottom: 20,
            }}
          >
            Profil
          </p>

          {/* Disque + avatar */}
          <div
            style={{
              position: "relative",
              width: "min(64vw, 260px)",
              aspectRatio: "1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: avatarFile ? 12 : 24,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle at 50% 40%, var(--sp-error), color-mix(in srgb, var(--sp-error) 70%, #000))",
                boxShadow: "0 20px 60px rgba(196, 67, 42, 0.35)",
              }}
            />
            <div style={{ position: "relative" }}>
              {avatarImage(Math.round(Math.min(window.innerWidth * 0.42, 168)), 64)}
              {!readOnly && cameraButton}
            </div>
          </div>

          {/* Upload controls — juste sous la photo sur mobile */}
          {avatarFile && (
            <div
              style={{
                width: "100%",
                background: "var(--bg-surface)",
                borderRadius: 8,
                padding: "14px 16px",
                marginBottom: 20,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
              }}
            >
              <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>
                Nouvelle photo sélectionnée
              </p>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", wordBreak: "break-all" }}>{avatarFile.name}</p>
              <div style={{ display: "flex", gap: 8, width: "100%" }}>
                <button
                  className="sp-btn-outline"
                  style={{ flex: 1, justifyContent: "center" }}
                  onClick={() => { setAvatarFile(null); setAvatarPreview(null); }}
                >
                  Annuler
                </button>
                <button
                  className="sp-btn-green"
                  style={{ flex: 1, justifyContent: "center" }}
                  onClick={handleAvatarUpload}
                  disabled={avatarUploading}
                >
                  {avatarUploading ? "Upload..." : "Enregistrer"}
                </button>
              </div>
            </div>
          )}

          <h1
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: "var(--text-primary)",
              letterSpacing: "6px",
              textTransform: "uppercase",
              marginBottom: 12,
              lineHeight: 1.1,
              wordBreak: "break-word",
            }}
          >
            {profile.username}
          </h1>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
            }}
          >
            <span style={{ color: "var(--sp-green)", fontWeight: 800, fontSize: 16 }}>
              {profile.elo} ELO
            </span>
            {profile.role === "admin" && (
              <Pill variant="green">
                <Shield style={{ width: 11, height: 11 }} /> Admin
              </Pill>
            )}
          </div>
          {!readOnly && session?.user?.email && (
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8 }}>
              {session.user.email}
            </p>
          )}
          {hiddenInput}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 24,
            padding: "24px 0 28px",
            borderBottom: "1px solid var(--bg-elevated)",
          }}
        >
          {/* Avatar with upload overlay */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            {avatarImage(140, 60)}
            {!readOnly && (
              <>
                {cameraButton}
                {hiddenInput}
              </>
            )}
          </div>

          <div style={{ flex: 1 }}>
            <p
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                letterSpacing: "1px",
                marginBottom: 8,
              }}
            >
              Profil
            </p>
            <h1 style={{ fontSize: 40, fontWeight: 900, color: "var(--text-primary)", marginBottom: 12 }}>
              {profile.username}
            </h1>
            <div
              style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 14, color: "var(--text-secondary)" }}
            >
              <span style={{ color: "var(--sp-green)", fontWeight: 800, fontSize: 16 }}>
                {profile.elo} ELO
              </span>
              {profile.role === "admin" && (
                <Pill variant="green">
                  <Shield style={{ width: 11, height: 11 }} /> Admin
                </Pill>
              )}
              {!readOnly && session?.user?.email && (
                <>
                  <span>•</span>
                  <span style={{ fontSize: 13 }}>{session.user.email}</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Social links */}
      <div style={{ background: "var(--bg-surface)", borderRadius: 8, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>Réseaux sociaux</h3>
          {readOnly ? null : !editingSocial ? (
            <button className="sp-btn-outline" style={{ padding: "4px 14px", fontSize: 12 }} onClick={() => setEditingSocial(true)}>
              Modifier
            </button>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <button className="sp-btn-outline" style={{ padding: "4px 14px", fontSize: 12 }} onClick={() => setEditingSocial(false)}>Annuler</button>
              <button className="sp-btn-green" style={{ padding: "4px 14px", fontSize: 12 }} onClick={handleSaveSocial} disabled={socialSaving}>
                {socialSaving ? "..." : "Sauver"}
              </button>
            </div>
          )}
        </div>

        {editingSocial ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { label: "TikTok", value: tiktok, set: setTiktok, placeholder: "@tonpseudo" },
              { label: "Instagram", value: instagram, set: setInstagram, placeholder: "@tonpseudo" },
              { label: "Facebook", value: facebook, set: setFacebook, placeholder: "URL ou nom de page" },
            ].map(({ label, value, set, placeholder }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", width: 72, flexShrink: 0 }}>{label}</span>
                <input className="sp-input" value={value} onChange={(e) => set(e.target.value)} placeholder={placeholder} style={{ fontSize: 13 }} />
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {!profile.tiktok && !profile.instagram && !profile.facebook && (
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Aucun réseau social ajouté</p>
            )}
            {profile.tiktok && (
              <a href={`https://tiktok.com/${profile.tiktok}`} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "var(--text-primary)", textDecoration: "none", background: "var(--bg-elevated)", borderRadius: 500, padding: "6px 14px", maxWidth: "100%", overflow: "hidden" }}>
                <TikTokIcon /><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile.tiktok}</span>
              </a>
            )}
            {profile.instagram && (
              <a href={`https://instagram.com/${profile.instagram.replace("@","")}`} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "var(--text-primary)", textDecoration: "none", background: "var(--bg-elevated)", borderRadius: 500, padding: "6px 14px", maxWidth: "100%", overflow: "hidden" }}>
                📸<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile.instagram}</span>
              </a>
            )}
            {profile.facebook && (
              <a href={profile.facebook.startsWith("http") ? profile.facebook : `https://facebook.com/${profile.facebook}`} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "var(--text-primary)", textDecoration: "none", background: "var(--bg-elevated)", borderRadius: 500, padding: "6px 14px", maxWidth: "100%", overflow: "hidden" }}>
                📘<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile.facebook}</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Avatar upload controls — desktop uniquement (mobile géré dans le hero) */}
      {avatarFile && !isMobile && (
        <div
          style={{
            background: "var(--bg-surface)",
            borderRadius: 8,
            padding: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>
              Nouvelle photo sélectionnée
            </p>
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{avatarFile.name}</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <button
              className="sp-btn-outline"
              onClick={() => { setAvatarFile(null); setAvatarPreview(null); }}
            >
              Annuler
            </button>
            <button
              className="sp-btn-green"
              onClick={handleAvatarUpload}
              disabled={avatarUploading}
            >
              {avatarUploading ? "Upload..." : "Enregistrer la photo"}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
