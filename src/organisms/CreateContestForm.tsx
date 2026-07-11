import React, { useState } from "react";
import { Shield, Upload } from "lucide-react";
import { supabase, API_URL } from "../lib/supabase";
import { useIsMobile } from "../hooks/useIsMobile";

interface CreateContestFormProps {
  session: any;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onCreated: () => void;
  onCancel: () => void;
}

const PRESET_COLORS = [
  "#1a6b3a", "#5c2d91", "#b84400", "#1a4a7a",
  "#7a1a3a", "#3a6b1a", "#1DB954", "#c0392b",
];

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
    {children}
  </label>
);

export const CreateContestForm: React.FC<CreateContestFormProps> = ({
  session, onSuccess, onError, onCreated, onCancel,
}) => {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [duration, setDuration] = useState(300);
  const [useAudioUrl, setUseAudioUrl] = useState(false);
  const [votingDuration, setVotingDuration] = useState(300);
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState("");
  const [coverColor, setCoverColor] = useState("#1a6b3a");
  const [loading, setLoading] = useState(false);
  const isMobile = useIsMobile();

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverImageFile(file);
    setCoverImageUrl("");
    const reader = new FileReader();
    reader.onloadend = () => setCoverImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const uploadImage = async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop();
    const path = `images/${session.user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("covers-audio").upload(path, file, { upsert: true });
    if (error) throw new Error(`Upload image échoué: ${error.message}`);
    const { data: { publicUrl } } = supabase.storage.from("covers-audio").getPublicUrl(path);
    return publicUrl;
  };

  const uploadAudio = async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop();
    const path = `${session.user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("covers-audio").upload(path, file);
    if (error) throw new Error(`Upload échoué: ${error.message}`);
    const { data: { publicUrl } } = supabase.storage.from("covers-audio").getPublicUrl(path);
    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    onError("");
    try {
      let finalAudioUrl = "";
      if (useAudioUrl) {
        if (!audioUrl) throw new Error("Entrez une URL audio");
        finalAudioUrl = audioUrl;
      } else {
        if (!audioFile) throw new Error("Sélectionnez un fichier audio");
        finalAudioUrl = await uploadAudio(audioFile);
      }
      // Upload image file si présent, sinon utiliser l'URL saisie
      let finalImageUrl = coverImageUrl || null;
      if (coverImageFile) {
        finalImageUrl = await uploadImage(coverImageFile);
      }

      const res = await fetch(`${API_URL}/contests`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          title,
          description: desc,
          reference_audio_url: finalAudioUrl,
          duration_seconds: Number(duration),
          cover_image_url: finalImageUrl,
          cover_color: coverColor || null,
          voting_duration_seconds: Number(votingDuration),
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Erreur de création");
      onSuccess("Concours créé avec succès !");
      onCreated();
    } catch (err: any) {
      onError(err.message || "Création échouée");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ background: "var(--bg-surface)", borderRadius: 8, padding: 24, display: "flex", flexDirection: "column", gap: 16, border: "1px solid var(--border-color)" }}
    >
      <h3 style={{ fontSize: 18, fontWeight: 900, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
        <Shield style={{ width: 16, height: 16, color: "var(--sp-green)" }} /> Nouvelle Session (Admin)
      </h3>

      {/* Titre + Durée */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr 1fr", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Label>Titre</Label>
          <input className="sp-input" type="text" placeholder="ex: Thème : La liberté" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Label>Durée des soumissions</Label>
          <select className="sp-input" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            <option value="60">1 min (Test rapide)</option>
            <option value="300">5 min (Test)</option>
            <option value="900">15 min (Test)</option>
            <option value="3600">1 heure</option>
            <option value="21600">6 heures</option>
            <option value="86400">1 jour</option>
            <option value="259200">3 jours</option>
            <option value="604800">1 semaine</option>
          </select>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Label>Délai de vote</Label>
          <select className="sp-input" value={votingDuration} onChange={(e) => setVotingDuration(Number(e.target.value))}>
            <option value="60">1 min (Test rapide)</option>
            <option value="300">5 min</option>
            <option value="900">15 min</option>
            <option value="1800">30 min</option>
            <option value="3600">1 heure</option>
            <option value="21600">6 heures</option>
            <option value="86400">1 jour</option>
          </select>
        </div>
      </div>

      {/* Description */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <Label>Description</Label>
        <textarea className="sp-input" placeholder="Décris le thème créatif, l'ambiance recherchée, les inspirations..." value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} style={{ resize: "none" }} />
      </div>

      {/* Image + Couleur */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto", gap: 16, alignItems: "flex-start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Label>Image de couverture</Label>
          {/* Zone d'upload fichier */}
          <label
            style={{
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              gap: 8, padding: 16, borderRadius: 6,
              border: `2px dashed ${coverImagePreview || coverImageFile ? "var(--sp-green)" : "var(--border-color)"}`,
              cursor: "pointer", transition: "border-color 0.15s",
              background: "var(--bg-elevated)", position: "relative", overflow: "hidden",
              minHeight: 80,
            }}
          >
            {coverImagePreview ? (
              <>
                <img src={coverImagePreview} alt="preview" style={{ width: "100%", height: 80, objectFit: "cover", borderRadius: 4 }} />
                <span style={{ fontSize: 11, color: "var(--sp-green)", fontWeight: 700 }}>
                  ✓ {coverImageFile?.name}
                </span>
              </>
            ) : (
              <>
                <Upload style={{ width: 20, height: 20, color: "var(--text-muted)" }} />
                <span style={{ fontSize: 13, color: "var(--text-secondary)", textAlign: "center" }}>
                  Cliquer pour importer une image
                </span>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>JPG, PNG, WEBP</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
            />
          </label>
          {/* Ou URL */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ flex: 1, height: 1, background: "var(--border-color)" }} />
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>ou URL</span>
            <div style={{ flex: 1, height: 1, background: "var(--border-color)" }} />
          </div>
          <input
            className="sp-input"
            type="url"
            placeholder="https://example.com/image.jpg"
            value={coverImageUrl}
            onChange={(e) => { setCoverImageUrl(e.target.value); setCoverImageFile(null); setCoverImagePreview(""); }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Label>Couleur</Label>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {/* Color picker input */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="color"
                value={coverColor}
                onChange={(e) => setCoverColor(e.target.value)}
                style={{ width: 40, height: 36, border: "none", borderRadius: 6, cursor: "pointer", background: "none", padding: 0 }}
              />
              <span style={{ fontSize: 12, color: "var(--text-secondary)", fontFamily: "monospace" }}>{coverColor}</span>
            </div>
            {/* Preset swatches */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCoverColor(c)}
                  style={{
                    width: 20, height: 20, borderRadius: 4, background: c, border: coverColor === c ? "2px solid var(--text-primary)" : "2px solid transparent", cursor: "pointer", padding: 0,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Aperçu de la card */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <Label>Aperçu</Label>
        <div style={{
          width: 120, height: 120, borderRadius: 6, overflow: "hidden", position: "relative",
          background: `linear-gradient(135deg, ${coverColor} 0%, ${coverColor}88 100%)`,
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        }}>
          {(coverImagePreview || coverImageUrl) && (
            <img
              src={coverImagePreview || coverImageUrl}
              alt="preview"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "20px 8px 6px", background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)" }}>
            <p style={{ fontSize: 11, fontWeight: 800, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {title || "Titre de la session"}
            </p>
          </div>
        </div>
      </div>

      {/* Audio */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Label>Playback de référence</Label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-secondary)", cursor: "pointer" }}>
            <input type="radio" name="ref_audio" checked={!useAudioUrl} onChange={() => setUseAudioUrl(false)} /> Fichier
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-secondary)", cursor: "pointer" }}>
            <input type="radio" name="ref_audio" checked={useAudioUrl} onChange={() => setUseAudioUrl(true)} /> URL
          </label>
        </div>
        {useAudioUrl ? (
          <input className="sp-input" type="url" placeholder="https://example.com/audio.mp3" value={audioUrl} onChange={(e) => setAudioUrl(e.target.value)} />
        ) : (
          <div style={{ border: "2px dashed var(--border-color)", borderRadius: 6, padding: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <Upload style={{ width: 24, height: 24, color: "var(--text-muted)" }} />
            <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Playback / beat de référence (.mp3, .wav, .m4a)</span>
            <input type="file" accept="audio/*" onChange={(e) => setAudioFile(e.target.files?.[0] || null)} style={{ fontSize: 12, color: "var(--text-secondary)" }} />
            {audioFile && <span style={{ fontSize: 12, color: "var(--sp-green)" }}>✓ {audioFile.name}</span>}
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
        <button type="button" className="sp-btn-outline" onClick={onCancel}>Annuler</button>
        <button type="submit" className="sp-btn-green" disabled={loading}>
          {loading ? "Publication..." : "Publier la session"}
        </button>
      </div>
    </form>
  );
};
