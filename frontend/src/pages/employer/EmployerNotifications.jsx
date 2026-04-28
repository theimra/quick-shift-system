/** @jsxImportSource @emotion/react */
// src/pages/employer/EmployerNotifications.jsx
// ─── Employer – Notifications ────────────────────────────────

import { useState, useEffect } from "react";
import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import C from "../../constants/colors";
import usePendingCount from "../../hooks/usePendingCount";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const NOTIF_CONFIG = {
  new_request: { icon: "📋", color: C.primary,  bg: C.primaryLight, label: "New Request"       },
  cancelled:   { icon: "🚫", color: C.red,      bg: C.redBg,        label: "Request Cancelled" },
  reminder:    { icon: "🔔", color: "#f59e0b",  bg: "#fef3c7",      label: "Reminder"          },
};

const FILTERS = ["All", "Unread", "New Request", "Cancelled"];

const s = {
  page: css`display: flex; flex-direction: column; min-height: 100vh; background: #f5f7ff;`,
  header: css`
    background: ${C.primary}; padding: 16px 18px 14px;
    display: flex; justify-content: space-between; align-items: center;
  `,
  headerLeft: css`display: flex; flex-direction: column;`,
  headerSub: css`font-size: 12px; color: rgba(255,255,255,0.7); margin-bottom: 2px;`,
  headerTitle: css`font-size: 19px; font-weight: 800; color: #fff;`,
  headerRight: css`display: flex; align-items: center; gap: 8px;`,
  headerBtn: css`
    font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.9);
    background: rgba(255,255,255,0.18); border: 1px solid rgba(255,255,255,0.3);
    border-radius: 8px; padding: 6px 12px; cursor: pointer; font-family: inherit;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  deleteAllBtn: css`
    font-size: 11px; font-weight: 700; color: #fff;
    background: rgba(220,38,38,0.7); border: 1px solid rgba(255,255,255,0.3);
    border-radius: 8px; padding: 6px 12px; cursor: pointer; font-family: inherit;
    &:hover { background: rgba(220,38,38,0.9); }
  `,
  profileBtn: css`
    width: 38px; height: 38px; border-radius: 50%;
    background: rgba(255,255,255,0.18); border: 2px solid rgba(255,255,255,0.4);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 20px;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  summaryStrip: css`
    display: flex; gap: 10px; padding: 12px 16px;
    background: ${C.white}; border-bottom: 1px solid ${C.border};
  `,
  sumItem: (color, bg) => css`
    flex: 1; background: ${bg}; border-radius: 12px;
    padding: 10px 6px; text-align: center; border: 1.5px solid ${color};
  `,
  sumNum: (color) => css`font-size: 20px; font-weight: 800; color: ${color};`,
  sumLabel: css`font-size: 10px; color: ${C.sub}; margin-top: 2px; font-weight: 600;`,
  filterBar: css`
    display: flex; background: ${C.white}; border-bottom: 1px solid ${C.border};
    padding: 0 16px; gap: 4px; overflow-x: auto;
  `,
  filterTab: (active) => css`
    padding: 11px 14px; font-size: 13px;
    font-weight: ${active ? "800" : "600"};
    color: ${active ? C.primary : C.muted}; cursor: pointer;
    border-bottom: ${active ? `2.5px solid ${C.primary}` : "2.5px solid transparent"};
    white-space: nowrap;
  `,
  content: css`
    flex: 1; overflow-y: auto; padding: 14px 14px 90px;
    @media (min-width: 900px) {
      display: grid; grid-template-columns: repeat(2, 1fr);
      gap: 14px; padding: 20px 24px 24px; align-items: start;
    }
    @media (min-width: 1300px) { grid-template-columns: repeat(3, 1fr); }
  `,
  sectionLabel: css`
    font-size: 11px; font-weight: 800; color: ${C.muted};
    text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 8px;
    @media (min-width: 900px) { grid-column: 1 / -1; }
  `,
  loadingText: css`
    text-align: center; padding: 40px; font-size: 13px; color: ${C.sub};
    @media (min-width: 900px) { grid-column: 1 / -1; }
  `,
  errorBox: css`
    padding: 12px 14px; border-radius: 12px; font-size: 13px;
    background: #fff3e0; border: 1px solid #ffe0b2; color: #bf360c;
    @media (min-width: 900px) { grid-column: 1 / -1; }
  `,
  emptyBox: css`
    text-align: center; padding: 60px 20px; background: ${C.white};
    border-radius: 18px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    @media (min-width: 900px) { grid-column: 1 / -1; }
  `,
  emptyIcon: css`font-size: 48px; margin-bottom: 14px;`,
  emptyTitle: css`font-size: 16px; font-weight: 800; color: ${C.text}; margin-bottom: 6px;`,
  emptySub: css`font-size: 13px; color: ${C.sub}; line-height: 1.6;`,
  card: (isRead) => css`
    background: ${isRead ? C.white : "#f0f4ff"};
    border-radius: 16px; overflow: hidden;
    box-shadow: 0 2px 10px rgba(0,0,0,${isRead ? "0.05" : "0.09"});
    border: ${isRead ? "1px solid #eee" : `1.5px solid ${C.primaryLight}`};
    cursor: pointer; margin-bottom: 12px;
    transition: transform 0.1s ease, box-shadow 0.15s ease;
    &:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(0,0,0,0.1); }
    @media (min-width: 900px) { margin-bottom: 0; }
  `,
  cardColorBar: (type) => css`
    height: 4px;
    background: ${type === "new_request" ? C.primary : type === "cancelled" ? C.red : "#f59e0b"};
  `,
  cardInner: css`padding: 14px 16px; display: flex; gap: 12px; align-items: flex-start;`,
  iconBox: (color, bg) => css`
    width: 46px; height: 46px; border-radius: 14px; flex-shrink: 0;
    background: ${bg}; border: 2px solid ${color};
    display: flex; align-items: center; justify-content: center; font-size: 22px;
  `,
  cardBody: css`flex: 1; min-width: 0;`,
  cardTopRow: css`
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;
  `,
  typeLabel: (color) => css`
    font-size: 11px; font-weight: 800; color: ${color};
    text-transform: uppercase; letter-spacing: 0.3px;
  `,
  timeText: css`font-size: 11px; color: ${C.muted}; white-space: nowrap; flex-shrink: 0;`,
  message: (isRead) => css`
    font-size: 13px; font-weight: ${isRead ? "600" : "800"};
    color: ${C.text}; line-height: 1.5; margin-bottom: 6px;
  `,
  detailRow: css`
    display: flex; align-items: center; gap: 5px; font-size: 12px; color: ${C.sub};
    background: #f8f9ff; border-radius: 8px; padding: 5px 10px; margin-bottom: 8px;
  `,
  cardActions: css`display: flex; align-items: center; gap: 8px; margin-top: 4px;`,
  actionBtn: css`
    display: inline-flex; align-items: center; gap: 4px;
    padding: 7px 14px; border-radius: 10px; border: none;
    background: ${C.primary}; color: #fff; font-size: 12px; font-weight: 700;
    cursor: pointer; font-family: inherit;
    &:hover { opacity: 0.88; }
  `,
  deleteBtn: css`
    display: inline-flex; align-items: center; gap: 4px;
    padding: 7px 12px; border-radius: 10px;
    border: 1.5px solid ${C.red}; background: transparent;
    color: ${C.red}; font-size: 12px; font-weight: 700;
    cursor: pointer; font-family: inherit;
    &:hover { background: ${C.redBg}; }
  `,
  unreadDot: css`
    width: 9px; height: 9px; border-radius: 50%;
    background: ${C.primary}; flex-shrink: 0; margin-top: 5px;
  `,
  // ── Confirm dialog overlay ────────────────────────────────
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
  dialogTitle: css`font-size: 15px; font-weight: 800; color: ${C.text}; margin-bottom: 6px; text-align: center;`,
  dialogSub: css`font-size: 13px; color: ${C.sub}; text-align: center; margin-bottom: 18px; line-height: 1.5;`,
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
    position: sticky; bottom: 0; display: flex; justify-content: space-around;
    padding: 10px 0 14px; background: ${C.white};
    border-top: 1px solid ${C.border}; z-index: 100;
    @media (min-width: 900px) { gap: 60px; justify-content: center; padding: 12px 0 16px; }
  `,
  navItem: css`
    display: flex; flex-direction: column; align-items: center;
    gap: 2px; cursor: pointer; font-size: 22px; position: relative;
  `,
  navLabel: (active) => css`
    font-size: 10px; font-weight: ${active ? "800" : "normal"};
    color: ${active ? C.primary : C.muted};
  `,
  navBadge: css`
    position: absolute; top: -4px; right: -4px;
    width: 16px; height: 16px; border-radius: 50%;
    background: ${C.red}; color: #fff; font-size: 9px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
  `,
};

function formatTime(str) {
  if (!str) return "";
  const d = new Date(str.replace(" ", "T"));
  if (isNaN(d)) return "";
  const now  = new Date();
  const mins = Math.floor((now - d) / 60000);
  const hrs  = Math.floor((now - d) / 3600000);
  const days = Math.floor((now - d) / 86400000);
  if (mins < 1)  return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hrs  < 24) return `${hrs}h ago`;
  if (days < 7)  return `${days}d ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function groupByDate(list) {
  const today = new Date().toDateString();
  return list.reduce((acc, n) => {
    const d   = new Date(n.created_at.replace(" ", "T")).toDateString();
    const key = d === today ? "today" : "earlier";
    acc[key]  = [...(acc[key] || []), n];
    return acc;
  }, { today: [], earlier: [] });
}

export default function EmployerNotifications() {
  const navigate = useNavigate();
  const [pendingCount] = usePendingCount();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState("");
  const [filter,        setFilter]        = useState("All");
  // confirm dialog state: null | { mode: 'one', id } | { mode: 'all' }
  const [confirm,       setConfirm]       = useState(null);
  const [deleting,      setDeleting]      = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true); setError("");
      try {
        const res = await fetch(`${API_BASE}/?action=getNotifications`, { credentials: "include" });
        if (res.status === 401) { navigate("/login", { replace: true }); return; }
        const data = await res.json();
        if (data && Array.isArray(data.notifications)) {
          setNotifications(data.notifications);
          setUnreadCount(data.unread_count ?? 0);
        } else if (Array.isArray(data)) {
          setNotifications(data);
          setUnreadCount(data.filter(n => !n.is_read).length);
        }
      } catch {
        setError("Failed to load notifications. Please try again.");
      } finally { setLoading(false); }
    })();
  }, [navigate]);

  async function markRead(notifId) {
    setNotifications(prev => prev.map(n => n.notif_id === notifId ? { ...n, is_read: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
    try {
      const res = await fetch(`${API_BASE}/?action=markRead`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "include", body: JSON.stringify({ notif_id: notifId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.unread_count !== "undefined") setUnreadCount(data.unread_count);
      }
    } catch { /* silent */ }
  }

  async function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    setUnreadCount(0);
    try {
      await fetch(`${API_BASE}/?action=markAllRead`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
    } catch { /* silent */ }
  }

  // ── Delete one notification ───────────────────────────────
  async function deleteOne(notifId) {
    setDeleting(true);
    // Optimistic removal
    setNotifications(prev => prev.filter(n => n.notif_id !== notifId));
    setUnreadCount(prev => {
      const wasUnread = notifications.find(n => n.notif_id === notifId && !n.is_read);
      return wasUnread ? Math.max(0, prev - 1) : prev;
    });
    try {
      await fetch(`${API_BASE}/?action=deleteNotification`, {
        method: "DELETE", headers: { "Content-Type": "application/json" },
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

  // ── Delete all notifications ──────────────────────────────
  async function deleteAll() {
    setDeleting(true);
    setNotifications([]);
    setUnreadCount(0);
    try {
      await fetch(`${API_BASE}/?action=deleteNotification`, {
        method: "DELETE", headers: { "Content-Type": "application/json" },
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

  const counts = {
    "All":         notifications.length,
    "Unread":      notifications.filter(n => !n.is_read).length,
    "New Request": notifications.filter(n => n.type === "new_request").length,
    "Cancelled":   notifications.filter(n => n.type === "cancelled").length,
  };

  const filtered = notifications.filter(n => {
    if (filter === "All")         return true;
    if (filter === "Unread")      return !n.is_read;
    if (filter === "New Request") return n.type === "new_request";
    if (filter === "Cancelled")   return n.type === "cancelled";
    return true;
  });

  const groups = groupByDate(filtered);

  function renderCard(notif) {
    const cfg = NOTIF_CONFIG[notif.type] ?? NOTIF_CONFIG.reminder;
    return (
      <div key={notif.notif_id} css={s.card(notif.is_read)}
        onClick={() => !notif.is_read && markRead(notif.notif_id)}>
        <div css={s.cardColorBar(notif.type)} />
        <div css={s.cardInner}>
          <div css={s.iconBox(cfg.color, cfg.bg)}>{cfg.icon}</div>
          <div css={s.cardBody}>
            <div css={s.cardTopRow}>
              <span css={s.typeLabel(cfg.color)}>{cfg.label}</span>
              <span css={s.timeText}>{formatTime(notif.created_at)}</span>
            </div>
            <div css={s.message(notif.is_read)}>{notif.message}</div>
            {notif.detail && (
              <div css={s.detailRow}>🕘 {notif.detail}</div>
            )}
            <div css={s.cardActions}>
              {notif.type === "new_request" && (
                <button css={s.actionBtn}
                  onClick={e => { e.stopPropagation(); navigate("/employer/requests"); }}>
                  View Request →
                </button>
              )}
              <button css={s.deleteBtn}
                onClick={e => { e.stopPropagation(); setConfirm({ mode: "one", id: notif.notif_id }); }}>
                🗑️ Delete
              </button>
            </div>
          </div>
          {!notif.is_read && <div css={s.unreadDot} />}
        </div>
      </div>
    );
  }

  return (
    <div css={s.page}>

      {/* ── Confirm dialog ──────────────────────────────────── */}
      {confirm && (
        <div css={s.overlay} onClick={() => !deleting && setConfirm(null)}>
          <div css={s.dialog} onClick={e => e.stopPropagation()}>
            <div css={s.dialogIcon}>🗑️</div>
            <div css={s.dialogTitle}>
              {confirm.mode === "all" ? "Clear all notifications?" : "Delete this notification?"}
            </div>
            <div css={s.dialogSub}>
              {confirm.mode === "all"
                ? "This will permanently remove all your notifications. This cannot be undone."
                : "This notification will be permanently deleted."}
            </div>
            <div css={s.dialogBtns}>
              <button css={s.dialogCancel} onClick={() => setConfirm(null)} disabled={deleting}>
                Cancel
              </button>
              <button css={s.dialogConfirm} disabled={deleting}
                onClick={() => confirm.mode === "all" ? deleteAll() : deleteOne(confirm.id)}>
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div css={s.header}>
        <div css={s.headerLeft}>
          <span css={s.headerSub}>Updates</span>
          <span css={s.headerTitle}>Notifications</span>
        </div>
        <div css={s.headerRight}>
          {unreadCount > 0 && (
            <button css={s.headerBtn} onClick={markAllRead}>Mark all read</button>
          )}
          {notifications.length > 0 && (
            <button css={s.deleteAllBtn}
              onClick={() => setConfirm({ mode: "all" })}>
              🗑️ Clear all
            </button>
          )}
          <div css={s.profileBtn} onClick={() => navigate("/employer/profile")}>👤</div>
        </div>
      </div>

      <div css={s.summaryStrip}>
        {[
          [C.primary, C.primaryLight, counts["Unread"],      "Unread"],
          [C.primary, C.primaryLight, counts["New Request"], "New Requests"],
          [C.red,     C.redBg,        counts["Cancelled"],   "Cancelled"],
        ].map(([color, bg, num, label]) => (
          <div key={label} css={s.sumItem(color, bg)}>
            <div css={s.sumNum(color)}>{num}</div>
            <div css={s.sumLabel}>{label}</div>
          </div>
        ))}
      </div>

      <div css={s.filterBar}>
        {FILTERS.map(f => (
          <div key={f} css={s.filterTab(filter === f)} onClick={() => setFilter(f)}>
            {f}{counts[f] > 0 ? ` (${counts[f]})` : ""}
          </div>
        ))}
      </div>

      <div css={s.content}>
        {error   && <div css={s.errorBox}>{error}</div>}
        {loading && <div css={s.loadingText}>Loading notifications…</div>}

        {!loading && filtered.length === 0 && (
          <div css={s.emptyBox}>
            <div css={s.emptyIcon}>🔔</div>
            <div css={s.emptyTitle}>No notifications</div>
            <div css={s.emptySub}>
              When students request or cancel shifts,<br />updates will appear here.
            </div>
          </div>
        )}

        {!loading && filtered.length > 0 && (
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

      <nav css={s.bottomNav}>
        {[
          ["🏠", "Home",     false, "/employer/home"],
          ["📅", "Shifts",   false, "/employer/shifts"],
          ["📋", "Requests", false, "/employer/requests"],
        ].map(([icon, lbl, active, path]) => (
          <div key={lbl} css={s.navItem} onClick={() => navigate(path)}>
            <span>{icon}</span>
            {lbl === "Requests" && pendingCount > 0 && (
              <span css={s.navBadge}>{pendingCount > 9 ? "9+" : pendingCount}</span>
            )}
            <span css={s.navLabel(active)}>{lbl}</span>
          </div>
        ))}
      </nav>
    </div>
  );
}