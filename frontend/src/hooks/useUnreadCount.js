// src/hooks/useUnreadCount.js
// ─── Shared hook — fetches unread notification count ─────────
// Used by all pages that show a notification badge in their
// bottom nav or header so the count appears without clicking.

import { useState, useEffect, useCallback } from "react";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

// Poll interval in ms — checks every 30 seconds for new notifs
const POLL_INTERVAL = 30000;

export default function useUnreadCount() {
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchCount = useCallback(async () => {
    try {
      const res = await fetch(
        `${API_BASE}/?action=getNotifications&unread=1&limit=1`,
        { credentials: "include" }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data.unread_count !== "undefined") {
        setUnreadCount(data.unread_count);
      }
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    // Fetch immediately on mount
    fetchCount();

    // Then poll every 30 seconds so badge stays live
    const interval = setInterval(fetchCount, POLL_INTERVAL);

    // Also re-fetch when tab becomes visible
    function handleVisibility() {
      if (document.visibilityState === "visible") fetchCount();
    }
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [fetchCount]);

  return [unreadCount, setUnreadCount];
}