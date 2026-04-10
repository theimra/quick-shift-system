/** @jsxImportSource @emotion/react */
// src/pages/Notifications.jsx
// ─── Student – Notifications ─────────────────────────────────

import { useState, useEffect } from "react";
import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import C from "../constants/colors";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

// ─── Notification config ──────────────────────────────────────
const NOTIF_CONFIG = {
  accepted:       { icon: "✅", color: C.green,    bg: C.greenBg,      label: "Request Accepted" },
  denied:         { icon: "❌", color: C.red,      bg: C.redBg,        label: "Request Declined" },
  shift_assigned: { icon: "📅", color: C.primary,  bg: C.primaryLight, label: "Shift Assigned"   },
  cancelled:      { icon: "🚫", color: C.red,      bg: C.redBg,        label: "Shift Cancelled"  },
  reminder:       { icon: "🔔", color: "#f59e0b",  bg: "#fef3c7",      label: "Reminder"         },
};

// ─── Styles ──────────────────────────────────────────────────
const s = {
  page: css`
    display: flex; flex-direction: column;
    min-height: 100vh; background: #f5f7ff;
  `,
  header: css`
    background: ${C.primary};
    padding: 16px 18px 14px;
    display: flex; justify-content: space-between; align-items: center;
  `,
  headerLeft: css`display: flex; flex-direction: column;`,
  headerSub: css`font-size: 12px; color: rgba(255,255,255,0.7); margin-bottom: 2px;`,
  headerTitle: css`font-size: 19px; font-weight: 800; color: #fff;`,
  headerRight: css`display: flex; align-items: center; gap: 8px;`,
  markAllBtn: css`
    font-size: 11px; font-weight: 700;
    color: rgba(255,255,255,0.85);
    background: rgba(255,255,255,0.18);
    border: 1px solid rgba(255,255,255,0.3);
    border-radius: 8px; padding: 6px 12px;
    cursor: pointer; font-family: inherit;
    transition: background 0.15s ease;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  // ── NEW: red "Clear all" button in header ─────────────────
  deleteAllBtn: css`
    font-size: 11px; font-weight: 700; color: #fff;
    background: rgba(220,38,38,0.7);
    border: 1px solid rgba(255,255,255,0.3);
    border-radius: 8px; padding: 6px 12px;
    cursor: pointer; font-family: inherit;
    &:hover { background: rgba(220,38,38,0.9); }
  `,
  profileBtn: css`
    width: 42px; height: 42px; border-radius: 50%;
    background: rgba(255,255,255,0.18);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; border: 2px solid rgba(255,255,255,0.4);
    font-size: 22px; transition: background 0.15s ease;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  unreadBar: css`
    background: ${C.primaryLight};
    padding: 10px 18px;
    display: flex; align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid ${C.border};
  `,
  unreadText: css`font-size: 13px; font-weight: 700; color: ${C.primary};`,
  unreadBadge: css`
    background: ${C.primary}; color: #fff;
    font-size: 12px; font-weight: 800;
    border-radius: 20px; padding: 3px 10px;
  `,
  content: css`flex: 1; overflow-y: auto; padding: 14px 14px 90px;`,
  sectionLabel: css`
    font-size: 11px; font-weight: 800; color: ${C.muted};
    text-transform: uppercase; letter-spacing: 0.5px;
    margin: 14px 0 8px; padding-left: 2px;
  `,
  loadingText: css`text-align: center; padding: 40px 0; font-size: 13px; color: ${C.sub};`,
  errorBox: css`
    padding: 12px 14px; border-radius: 12px; font-size: 13px;
    background: #fff3e0; border: 1px solid #ffe0b2;
    color: #bf360c; margin-bottom: 12px;
  `,
  emptyBox: css`
    text-align: center; padding: 60px 20px;
    background: ${C.white}; border-radius: 18px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  `,
  emptyIcon: css`font-size: 48px; margin-bottom: 14px;`,
  emptyTitle: css`font-size: 16px; font-weight: 800; color: ${C.text}; margin-bottom: 6px;`,
  emptySub: css`font-size: 13px; color: ${C.sub}; line-height: 1.6;`,
  card: (isRead) => css`
    background: ${isRead ? C.white : "#f0f4ff"};
    border-radius: 16px; padding: 14px 16px;
    margin-bottom: 10px;
    box-shadow: 0 2px 8px rgba(0,0,0,${isRead ? "0.05" : "0.09"});
    display: flex; gap: 12px; align-items: flex-start;
    cursor: pointer; transition: transform 0.1s ease, box-shadow 0.15s ease;
    border: ${isRead ? "none" : `1.5px solid ${C.primaryLight}`};
    &:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(0,0,0,0.1); }
  `,
  iconBox: (color, bg) => css`
    width: 44px; height: 44px; border-radius: 14px;
    background: ${bg}; border: 2px solid ${color};
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; flex-shrink: 0;
  `,
  cardContent: css`flex: 1; min-width: 0;`,
  cardTopRow: css`
    display: flex; justify-content: space-between;
    align-items: center; margin-bottom: 4px;
  `,
  typeLabel: (color) => css`
    font-size: 11px; font-weight: 800;
    color: ${color}; text-transform: uppercase; letter-spacing: 0.3px;
  `,
  timeText: css`font-size: 11px; color: ${C.muted}; white-space: nowrap;`,
  message: (isRead) => css`
    font-size: 13px; font-weight: ${isRead ? "600" : "800"};
    color: ${C.text}; line-height: 1.45; margin-bottom: 4px;
  `,
  detail: css`
    font-size: 12px; color: ${C.sub};
    display: flex; align-items: center; gap: 4px;
    margin-bottom: 8px;
  `,
  // ── NEW: row holding the delete button ───────────────────
  cardActions: css`display: flex; align-items: center; gap: 8px; margin-top: 8px;`,
  deleteBtn: css`
    display: inline-flex; align-items: center; gap: 4px;
    padding: 6px 12px; border-radius: 10px;
    border: 1.5px solid ${C.red}; background: transparent;
    color: ${C.red}; font-size: 12px; font-weight: 700;
    cursor: pointer; font-family: inherit;
    &:hover { background: ${C.redBg}; }
  `,
  unreadDot: css`
    width: 8px; height: 8px; border-radius: 50%;
    background: ${C.primary}; flex-shrink: 0; margin-top: 4px;
  `,
  // ── NEW: confirm dialog (same pattern as EmployerNotifications)
  overlay: css`
    position: fixed; inset: 0; background: rgba(0,0,0,0.45);
    z-index: 300; display: flex; align-items: center;
    justify-content: center; padding: 20px;
  `,
  dialog: css`
    background: ${C.white}; border-radius: 20px; padding: 24px;
    width: 100%; max-width: 340px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.2);
    animation: pop 0.18s ease;
    @keyframes pop { from { opacity:0; transform:scale(0.95); } to { opacity:1; transform:scale(1); } }
  `,
  dialogIcon: css`font-size: 36px; text-align: center; margin-bottom: 10px;`,
  dialogTitle: css`
    font-size: 15px; font-weight: 800; color: ${C.text};
    margin-bottom: 6px; text-align: center;
  `,
  dialogSub: css`
    font-size: 13px; color: ${C.sub};
    text-align: center; margin-bottom: 18px; line-height: 1.5;
  `,
  dialogBtns: css`display: flex; gap: 10px;`,
  dialogCancel: css`
    flex: 1; padding: 11px; border-radius: 12px;
    border: 1.5px solid ${C.border}; background: ${C.white};
    font-size: 13px; font-weight: 700; color: ${C.sub};
    cursor: pointer; font-family: inherit;
  `,
  dialogConfirm: css`
    flex: 1; padding: 11px; border-radius: 12px; border: none;
    background: ${C.red}; color: #fff;
    font-size: 13px; font-weight: 800;
    cursor: pointer; font-family: inherit;
    &:disabled { opacity: 0.55; cursor: not-allowed; }
  `,
  bottomNav: css`
    position: fixed; bottom: 0; left: 0; right: 0;
    display: flex; justify-content: space-around;
    padding: 10px 0 14px; background: ${C.white};
    border-top: 1px solid ${C.border}; z-index: 100;
  `,
  navItem: css`
    display: flex; flex-direction: column;
    align-items: center; gap: 2px; cursor: pointer; font-size: 22px;
    position: relative;
  `,
  navLabel: (active) => css`
    font-size: 10px; font-weight: ${active ? "800" : "normal"};
    color: ${active ? C.primary : C.muted};
  `,
  navBadge: css`
    position: absolute; top: -4px; right: -4px;
    width: 16px; height: 16px; border-radius: 50%;
    background: ${C.red}; color: #fff;
    font-size: 9px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
  `,
};

// ─── Helpers ─────────────────────────────────────────────────
function formatTime(dateTimeStr) {
  if (!dateTimeStr) return "";
  const d = new Date(dateTimeStr.replace(" ", "T"));
  const now = new Date();
  const diffMs   = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHrs  = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1)  return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHrs  < 24) return `${diffHrs}h ago`;
  if (diffDays < 7)  return `${diffDays}d ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function groupByDate(notifications) {
  const groups = { today: [], earlier: [] };
  const today  = new Date().toDateString();
  notifications.forEach(n => {
    const d = new Date(n.created_at.replace(" ", "T")).toDateString();
    if (d === today) groups.today.push(n);
    else groups.earlier.push(n);
  });
  return groups;
}

// ─── Component ───────────────────────────────────────────────
export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState("");
  // confirm dialog: null | { mode: 'one', id } | { mode: 'all' }
  const [confirm,       setConfirm]       = useState(null);
  const [deleting,      setDeleting]      = useState(false);

  // ── Fetch ─────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      setLoading(true); setError("");
      try {
        const res = await fetch(
          `${API_BASE}/?action=getNotifications`,
          { credentials: "include" }
        );
        if (res.status === 401) { navigate("/login", { replace: true }); return; }
        const data = await res.json();
        if (data && Array.isArray(data.notifications)) {
          setNotifications(data.notifications);
          setUnreadCount(data.unread_count ?? 0);
        } else if (Array.isArray(data)) {
          setNotifications(data);
          setUnreadCount(data.filter(n => !n.is_read).length);
        } else {
          setNotifications([]);
          setUnreadCount(0);
        }
      } catch {
        setError("Failed to load notifications. Please try again.");
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  // ── Mark single as read ───────────────────────────────────
  async function markRead(notifId) {
    setNotifications(prev =>
      prev.map(n => n.notif_id === notifId ? { ...n, is_read: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
    try {
      const res = await fetch(`${API_BASE}/?action=markRead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ notif_id: notifId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.unread_count !== "undefined") {
          setUnreadCount(data.unread_count);
        }
      }
    } catch { /* silent — optimistic update already applied */ }
  }

  // ── Mark all as read ──────────────────────────────────────
  async function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    setUnreadCount(0);
    try {
      await fetch(`${API_BASE}/?action=markAllRead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
    } catch { /* silent */ }
  }

  // ── Delete one ────────────────────────────────────────────
  async function deleteOne(notifId) {
    setDeleting(true);
    const wasUnread = notifications.find(n => n.notif_id === notifId && !n.is_read);
    // Optimistic removal
    setNotifications(prev => prev.filter(n => n.notif_id !== notifId));
    if (wasUnread) setUnreadCount(prev => Math.max(0, prev - 1));
    try {
      await fetch(`${API_BASE}/?action=deleteNotification`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ notif_id: notifId }),
      });
    } catch {
      setError("Failed to delete notification.");
    } finally {
      setDeleting(false);
      setConfirm(null);
    }
  }

  // ── Delete all ────────────────────────────────────────────
  async function deleteAll() {
    setDeleting(true);
    setNotifications([]);
    setUnreadCount(0);
    try {
      await fetch(`${API_BASE}/?action=deleteNotification`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ delete_all: true }),
      });
    } catch {
      setError("Failed to delete notifications.");
    } finally {
      setDeleting(false);
      setConfirm(null);
    }
  }

  const groups = groupByDate(notifications);

  // ── Render card ───────────────────────────────────────────
  function renderCard(notif) {
    const cfg = NOTIF_CONFIG[notif.type] ?? NOTIF_CONFIG.reminder;
    return (
      <div
        key={notif.notif_id}
        css={s.card(notif.is_read)}
        onClick={() => !notif.is_read && markRead(notif.notif_id)}
      >
        <div css={s.iconBox(cfg.color, cfg.bg)}>{cfg.icon}</div>

        <div css={s.cardContent}>
          <div css={s.cardTopRow}>
            <span css={s.typeLabel(cfg.color)}>{cfg.label}</span>
            <span css={s.timeText}>{formatTime(notif.created_at)}</span>
          </div>
          <div css={s.message(notif.is_read)}>{notif.message}</div>
          {notif.detail && (
            <div css={s.detail}>📍 {notif.detail}</div>
          )}
          {/* Delete button — stops card click propagating to markRead */}
          <div css={s.cardActions}>
            <button
              css={s.deleteBtn}
              onClick={e => {
                e.stopPropagation();
                setConfirm({ mode: "one", id: notif.notif_id });
              }}
            >
              🗑️ Delete
            </button>
          </div>
        </div>

        {!notif.is_read && <div css={s.unreadDot} />}
      </div>
    );
  }

  return (
    <div css={s.page}>

      {/* ── Confirm dialog ────────────────────────────────── */}
      {confirm && (
        <div css={s.overlay} onClick={() => !deleting && setConfirm(null)}>
          <div css={s.dialog} onClick={e => e.stopPropagation()}>
            <div css={s.dialogIcon}>🗑️</div>
            <div css={s.dialogTitle}>
              {confirm.mode === "all"
                ? "Clear all notifications?"
                : "Delete this notification?"}
            </div>
            <div css={s.dialogSub}>
              {confirm.mode === "all"
                ? "This will permanently remove all your notifications. This cannot be undone."
                : "This notification will be permanently deleted."}
            </div>
            <div css={s.dialogBtns}>
              <button
                css={s.dialogCancel}
                onClick={() => setConfirm(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                css={s.dialogConfirm}
                disabled={deleting}
                onClick={() =>
                  confirm.mode === "all"
                    ? deleteAll()
                    : deleteOne(confirm.id)
                }
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div css={s.header}>
        <div css={s.headerLeft}>
          <span css={s.headerSub}>Updates</span>
          <span css={s.headerTitle}>Notifications</span>
        </div>
        <div css={s.headerRight}>
          {unreadCount > 0 && (
            <button css={s.markAllBtn} onClick={markAllRead}>
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              css={s.deleteAllBtn}
              onClick={() => setConfirm({ mode: "all" })}
            >
              🗑️ Clear all
            </button>
          )}
          <div css={s.profileBtn} onClick={() => navigate("/profile")}>👤</div>
        </div>
      </div>

      {/* Unread bar — only shown when there are unread items */}
      {unreadCount > 0 && (
        <div css={s.unreadBar}>
          <span css={s.unreadText}>You have unread notifications</span>
          <span css={s.unreadBadge}>{unreadCount} new</span>
        </div>
      )}

      {/* Content */}
      <div css={s.content}>
        {error   && <div css={s.errorBox}>{error}</div>}
        {loading && <div css={s.loadingText}>Loading notifications…</div>}

        {!loading && notifications.length === 0 && (
          <div css={s.emptyBox}>
            <div css={s.emptyIcon}>🔔</div>
            <div css={s.emptyTitle}>No notifications yet</div>
            <div css={s.emptySub}>
              When your employer assigns shifts or responds to your requests,
              you will see updates here.
            </div>
          </div>
        )}

        {!loading && notifications.length > 0 && (
          <>
            {groups.today.length > 0 && (
              <>
                <div css={s.sectionLabel}>Today</div>
                {groups.today.map(renderCard)}
              </>
            )}
            {groups.earlier.length > 0 && (
              <>
                <div css={s.sectionLabel}>Earlier</div>
                {groups.earlier.map(renderCard)}
              </>
            )}
          </>
        )}
      </div>

      {/* Bottom Nav — your exact routes preserved */}
      <nav css={s.bottomNav}>
        {[
          ["🗓️", "Home",          false, "/home"],
          ["📋", "Requests",      false, "/my-requests"],
          ["🔔", "Notifications", true,  "/notifications"],
        ].map(([icon, lbl, active, path]) => (
          <div key={lbl} css={s.navItem} onClick={() => navigate(path)}>
            <span>{icon}</span>
            {lbl === "Notifications" && unreadCount > 0 && (
              <span css={s.navBadge}>{unreadCount}</span>
            )}
            <span css={s.navLabel(active)}>{lbl}</span>
          </div>
        ))}
      </nav>
    </div>
  );
}