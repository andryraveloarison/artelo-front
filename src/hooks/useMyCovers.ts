import { useState, useCallback } from "react";
import { API_URL } from "../lib/supabase";

export function useMyCovers(session: any) {
  const [myCovers, setMyCovers] = useState<any[]>([]);
  const [myCoversLoading, setMyCoversLoading] = useState(false);

  const fetchMyCovers = useCallback(async () => {
    if (!session) return;
    setMyCoversLoading(true);
    try {
      const res = await fetch(`${API_URL}/profiles/me/covers`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) setMyCovers(await res.json());
    } catch {
      console.error("Failed to load covers");
    } finally {
      setMyCoversLoading(false);
    }
  }, [session]);

  return { myCovers, myCoversLoading, fetchMyCovers };
}
