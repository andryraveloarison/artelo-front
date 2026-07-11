import React, { useState } from "react";
import { Upload, CheckCircle, Music } from "lucide-react";
import { supabase, API_URL } from "../lib/supabase";

interface UploadCreationFormProps {
  contestId: string;
  contestStatus: string;
  referenceAudioUrl?: string;
  session: any;
  userHasSubmitted: boolean;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onUploaded: () => void;
  onOpenAuth: () => void;
}

export const UploadCoverForm: React.FC<UploadCreationFormProps> = ({
  contestId,
  contestStatus,
  referenceAudioUrl,
  session,
  userHasSubmitted,
  onSuccess,
  onError,
  onUploaded,
  onOpenAuth,
}) => {
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverUrlInput, setCoverUrlInput] = useState("");
  const [useUrlInput, setUseUrlInput] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);

  const uploadAudioToStorage = async (file: File): Promise<string> => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `${session.user.id}/${fileName}`;
    const { error } = await supabase.storage.from("covers-audio").upload(filePath, file);
    if (error) throw new Error(`Upload échoué: ${error.message}`);
    const {
      data: { publicUrl },
    } = supabase.storage.from("covers-audio").getPublicUrl(filePath);
    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setUploadLoading(true);
    onError("");
    try {
      let finalAudioUrl = "";
      if (useUrlInput) {
        if (!coverUrlInput) throw new Error("Entrez une URL audio");
        finalAudioUrl = coverUrlInput;
      } else {
        if (!coverFile) throw new Error("Sélectionnez un fichier audio");
        finalAudioUrl = await uploadAudioToStorage(coverFile);
      }
      const res = await fetch(`${API_URL}/creations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ contest_id: contestId, audio_url: finalAudioUrl }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Erreur de soumission");
      onSuccess("Création soumise avec succès !");
      setCoverFile(null);
      setCoverUrlInput("");
      onUploaded();
    } catch (err: any) {
      onError(err.message || "Soumission échouée");
    } finally {
      setUploadLoading(false);
    }
  };

  if (!session) {
    return (
      <div
        style={{
          background: "var(--bg-surface)",
          borderRadius: 8,
          padding: 20,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
          Connectez-vous pour participer et voter.
        </p>
        <button
          className="sp-btn-green"
          style={{ justifyContent: "center" }}
          onClick={onOpenAuth}
        >
          Se connecter
        </button>
      </div>
    );
  }

  if (userHasSubmitted) {
    return (
      <div
        style={{
          background: "rgba(29,185,84,0.08)",
          border: "1px solid rgba(29,185,84,0.2)",
          borderRadius: 8,
          padding: 20,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <CheckCircle style={{ width: 32, height: 32, color: "var(--sp-green)" }} />
        <p style={{ fontSize: 14, fontWeight: 700, color: "var(--sp-green)" }}>Création soumise !</p>
        {contestStatus === "voting" && (
          <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            Vous pouvez maintenant voter pour les autres créations.
          </p>
        )}
      </div>
    );
  }

  if (contestStatus !== "active") {
    return (
      <div style={{ background: "var(--bg-surface)", borderRadius: 8, padding: 20, textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>
        {contestStatus === "voting"
          ? "⏳ Phase de vote en cours — soumissions closes."
          : "Cette session est terminée. Les soumissions sont closes."}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: "var(--bg-surface)",
        borderRadius: 8,
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <h3
        style={{
          fontSize: 16,
          fontWeight: 800,
          color: "var(--text-primary)",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Upload style={{ width: 16, height: 16, color: "var(--sp-green)" }} /> Soumettre ta création
      </h3>

      {/* Playback de référence */}
      {referenceAudioUrl && (
        <div
          style={{
            background: "var(--bg-elevated)",
            borderRadius: 6,
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Music style={{ width: 13, height: 13, color: "var(--sp-green)" }} />
            <p style={{ fontSize: 11, fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Playback de référence
            </p>
          </div>
          <audio
            src={referenceAudioUrl}
            controls
            style={{ width: "100%", height: 32, accentColor: "var(--sp-green)" }}
          />
          <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.6 }}>
            Utilise ce playback ou enregistre avec le tien — l'essentiel c'est ta voix et ta créativité autour du thème.
          </p>
        </div>
      )}

      <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
        Upload ta création (MP3, WAV, M4A, AAC… ou URL).
      </p>

      <div style={{ display: "flex", gap: 16 }}>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 13,
            color: "var(--text-secondary)",
            cursor: "pointer",
          }}
        >
          <input
            type="radio"
            name="cover_src"
            checked={!useUrlInput}
            onChange={() => setUseUrlInput(false)}
            style={{ accentColor: "var(--sp-green)" }}
          />{" "}
          Fichier audio
        </label>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 13,
            color: "var(--text-secondary)",
            cursor: "pointer",
          }}
        >
          <input
            type="radio"
            name="cover_src"
            checked={useUrlInput}
            onChange={() => setUseUrlInput(true)}
            style={{ accentColor: "var(--sp-green)" }}
          />{" "}
          URL
        </label>
      </div>

      {useUrlInput ? (
        <input
          className="sp-input"
          type="url"
          placeholder="https://example.com/ma-creation.mp3"
          value={coverUrlInput}
          onChange={(e) => setCoverUrlInput(e.target.value)}
          required
        />
      ) : (
        <div
          style={{
            border: "2px dashed #333",
            borderRadius: 6,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Upload style={{ width: 20, height: 20, color: "var(--text-muted)" }} />
          <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
            Sélectionner un fichier audio
          </span>
          <input
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.opus,.wma,.mp4,.webm"
            onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            style={{ fontSize: 12, color: "var(--text-secondary)" }}
          />
          {coverFile && (
            <span style={{ fontSize: 12, color: "var(--sp-green)" }}>✓ {coverFile.name}</span>
          )}
        </div>
      )}

      <button
        type="submit"
        className="sp-btn-green"
        disabled={uploadLoading}
        style={{ width: "100%", justifyContent: "center" }}
      >
        {uploadLoading ? "Upload en cours..." : "Soumettre la création"}
      </button>
    </form>
  );
};
