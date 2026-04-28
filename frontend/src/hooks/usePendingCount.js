// src/hooks/usePendingCount.js
// ─── Shared hook — fetches pending student request count ──────
// Used by all employer pages that show a badge on the Requests
// nav icon so the count is always visible without clicking.

import { useState, useEffect, useCallback } from "react";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";
const POLL_INTERVAL = 30000; // re-check every 30 seconds

export default function usePendingCount() {
  const [pendingCount, setPendingCount] = useState(0);

  const fetchCount = useCallback(async () => {
    try {
      const res = await fetch(
        `${API_BASE}/?action=getIncomingRequests&status=pending`,
        { credentials: "include" }
      );
      if (!res.ok) return;
      const data = await res.json();
      const count = Array.isArray(data)
        ? data.filter(r => r.student_id && r.student_name).length
        : 0;
      setPendingCount(count);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, POLL_INTERVAL);
    function handleVisibility() {
      if (document.visibilityState === "visible") fetchCount();
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [fetchCount]);

  return [pendingCount, setPendingCount];
}