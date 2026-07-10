import { useState, useRef } from "react";

export function useAudio() {
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlayAudio = (url: string) => {
    if (playingAudioUrl === url) {
      audioRef.current?.pause();
      setPlayingAudioUrl(null);
    } else {
      setPlayingAudioUrl(url);
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play().catch(() => setPlayingAudioUrl(null));
      }
    }
  };

  const handleEnded = () => setPlayingAudioUrl(null);

  return { playingAudioUrl, togglePlayAudio, audioRef, handleEnded };
}
