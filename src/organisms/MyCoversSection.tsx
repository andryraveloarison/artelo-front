import React from "react";
import { Music, RefreshCw } from "lucide-react";
import { MyCoverRow } from "../molecules/MyCoverRow";

interface MyCoversProps {
  myCovers: any[];
  myCoversLoading: boolean;
  playingAudioUrl: string | null;
  onTogglePlay: (url: string) => void;
  title?: string;
}

export const MyCoversSection: React.FC<MyCoversProps> = ({
  myCovers,
  myCoversLoading,
  playingAudioUrl,
  onTogglePlay,
  title = "Mes créations",
}) => {
  return (
    <div style={{ background: "var(--bg-surface)", borderRadius: 8, overflow: "hidden" }}>
      <div
        style={{
          padding: "20px 20px 12px",
          borderBottom: "1px solid var(--border-color)",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Music style={{ width: 18, height: 18, color: "var(--sp-green)" }} />
        <h3 style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>{title}</h3>
      </div>

      {myCoversLoading ? (
        <div
          style={{
            padding: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            color: "var(--text-secondary)",
          }}
        >
          <RefreshCw style={{ width: 18, height: 18 }} className="animate-spin" />
          <span style={{ fontSize: 13 }}>Chargement...</span>
        </div>
      ) : myCovers.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center" }}>
          <Music style={{ width: 32, height: 32, color: "var(--text-muted)", margin: "0 auto 10px" }} />
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            Vous n'avez encore soumis aucune création.
          </p>
        </div>
      ) : (
        <div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 8,
              padding: "8px 20px",
              fontSize: 11,
              fontWeight: 700,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "1px",
              borderBottom: "1px solid var(--border-color)",
            }}
          >
            <span>Rang</span>
            <span style={{ textAlign: "center" }}>Session</span>
            <span style={{ textAlign: "center" }}>Statut</span>
            <span style={{ textAlign: "right" }}>Écouter</span>
          </div>

          {myCovers.map((cover) => (
            <MyCoverRow
              key={cover.id}
              cover={cover}
              isPlaying={playingAudioUrl === cover.audio_url}
              onTogglePlay={onTogglePlay}
            />
          ))}
        </div>
      )}
    </div>
  );
};
