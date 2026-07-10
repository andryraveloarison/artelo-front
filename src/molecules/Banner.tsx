import React from "react";
import { AlertTriangle, CheckCircle, X, RefreshCw } from "lucide-react";

interface BannerProps {
  type: "offline" | "error" | "success";
  message?: string;
  onClose?: () => void;
  onRetry?: () => void;
}

export const Banner: React.FC<BannerProps> = ({ type, message, onClose, onRetry }) => {
  if (type === "offline") {
    return (
      <div
        style={{
          background: "rgba(245,155,35,0.1)",
          borderBottom: "1px solid rgba(245,155,35,0.3)",
          padding: "12px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            color: "var(--sp-warning)",
          }}
        >
          <AlertTriangle style={{ width: 16, height: 16 }} />
          <span>
            <strong>Backend hors ligne</strong> — Lancez le serveur NestJS (PORT 3001)
          </span>
        </div>
        {onRetry && (
          <button
            className="sp-btn-outline"
            style={{ padding: "4px 16px", fontSize: 12 }}
            onClick={onRetry}
          >
            <RefreshCw style={{ width: 13, height: 13 }} /> Réessayer
          </button>
        )}
      </div>
    );
  }

  if (type === "error" && message) {
    return (
      <div
        style={{
          background: "rgba(241,94,108,0.1)",
          borderBottom: "1px solid rgba(241,94,108,0.3)",
          padding: "10px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 13,
          color: "var(--sp-error)",
        }}
      >
        <span>{message}</span>
        {onClose && (
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--sp-error)" }}
          >
            <X style={{ width: 14, height: 14 }} />
          </button>
        )}
      </div>
    );
  }

  if (type === "success" && message) {
    return (
      <div
        style={{
          background: "rgba(29,185,84,0.1)",
          borderBottom: "1px solid rgba(29,185,84,0.3)",
          padding: "10px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 13,
          color: "var(--sp-green)",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <CheckCircle style={{ width: 14, height: 14 }} /> {message}
        </span>
        {onClose && (
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--sp-green)" }}
          >
            <X style={{ width: 14, height: 14 }} />
          </button>
        )}
      </div>
    );
  }

  return null;
};
