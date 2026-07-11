import { useState, useEffect } from "react";
import { API_URL } from "../lib/supabase";

let cachedOffset: number | null = null;

export function useServerTimeOffset(): number {
  const [offset, setOffset] = useState<number>(cachedOffset ?? 0);

  useEffect(() => {
    if (cachedOffset !== null) return;
    const localBefore = Date.now();
    fetch(`${API_URL}/contests`)
      .then((res) => {
        const localAfter = Date.now();
        const dateHeader = res.headers.get("Date");
        if (!dateHeader) return;
        const serverTime = new Date(dateHeader).getTime();
        const roundTrip = localAfter - localBefore;
        cachedOffset = serverTime - (localBefore + Math.floor(roundTrip / 2));
        setOffset(cachedOffset);
      })
      .catch(() => {
        cachedOffset = 0;
      });
  }, []);

  return offset;
}
