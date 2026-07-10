import React from "react";
import { User } from "lucide-react";

interface AvatarProps {
  size?: number;
  src?: string | null;
  name?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ size = 40, src, name }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      overflow: "hidden",
      background: "var(--border-color)",
      flexShrink: 0,
    }}
    className="flex items-center justify-center"
  >
    {src ? (
      <img
        src={src}
        alt={name}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    ) : (
      <User
        style={{
          width: size * 0.5,
          height: size * 0.5,
          color: "var(--text-secondary)",
        }}
      />
    )}
  </div>
);
