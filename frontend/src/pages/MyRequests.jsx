/** @jsxImportSource @emotion/react */
// src/pages/MyRequests.jsx
// ─── Student – View & Cancel Shift Requests ──────────────────

import { useState, useEffect } from "react";
import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import C from "../constants/colors";
import useUnreadCount from "../hooks/useUnreadCount";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const FILTERS = ["All", "Pending", "Accepted", "Denied"];

const s = {
  page: css`display: flex; flex-direction: column; min-height: 100vh; background: #f5f7ff;`,
  header: css`
    background: ${C.primary}; padding: 16px 18px 14px;
    display: flex; justify-content: space-between; align-items: center;
  `,
  headerLeft: css`display: flex; flex-direction: column;`,
  headerSub: css`font-size: 12px; color: rgba(255,255,255,0.7); margin-bottom: 2px;`,
  headerTitle: css`font-size: 19px; font-weight: 800; color: #fff;`,
  profileBtn: css`
    width: 42px; height: 42px; border-radius: 50%;
    background: rgba(255,255,255,0.18);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; border: 2px solid rgba(255,255,255,0.4);
    font-size: 22px; transition: background 0.15s ease;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  summaryStrip: css`
    display: flex; background: ${C.white};
    padding: 12px 16px; gap: 8px; border-bottom: 1px solid ${C.border};
  `,
  summaryItem: (color, bg) => css`
    flex: 1; padding: 10px 6px; border-radius: 12px;
    text-align: center; background: ${bg}; border: 1.5px solid ${color};
  `,
  summaryNum: (color) => css`font-size: 20px; font-weight: 800; color: ${color};`,
  summaryLabel: css`font-size: 10px; color: ${C.sub}; margin-top: 2px; font-weight: 600;`,
  filterBar: css`
    display: flex; background: ${C.white}; border-bottom: 1px solid ${C.border};
    padding: 0 16px; gap: 4px; overflow-x: auto;
  `,
  filterTab: (active) => css`
    padding: 11px 14px; font-size: 13px;
    font-weight: ${active ? "800" : "600"};
    color: ${active ? C.primary : C.muted}; cursor: pointer;
    border-bottom: ${active ? `2.5px solid ${C.primary}` : "2.5px solid transparent"};
    transition: color 0.15s ease; white-space: nowrap;
  `,
  content: css`flex: 1; overflow-y: auto; padding: 14px 14px 90px;`,
  loadingText: css`text-align: center; padding: 40px 0; font-size: 13px; color: ${C.sub};`,
  errorBox: css`
    padding: 12px 14px; border-radius: 12px; font-size: 13px;
    background: #fff3e0; border: 1px solid #ffe0b2; color: #bf360c; margin-bottom: 12px;
  `,
  emptyBox: css`
    text-align: center; padding: 50px 20px; background: ${C.white};
    border-radius: 18px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  `,
  emptyIcon: css`font-size: 44px; margin-bottom: 12px;`,
  emptyTitle: css`font-size: 15px; font-weight: 800; color: ${C.text}; margin-bottom: 6px;`,
  emptySub: css`font-size: 13px; color: ${C.sub}; line-height: 1.5;`,
  card: css`
    background: ${C.white}; border-radius: 16px; padding: 0;
    margin-bottom: 14px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); overflow: hidden;
  `,
  cardColorBar: (status) => css`
    height: 5px;
    background: ${status === "accepted" ? C.green : status === "denied" ? C.red : "#f59e0b"};
  `,
  cardBody: css`padding: 14px 16px;`,
  cardTop: css`
    display: flex; justify-content: space-between;
    align-items: flex-start; margin-bottom: 10px;
  `,
  cardDate: css`font-size: 15px; font-weight: 800; color: ${C.text};`,
  badge: (status) => css`
    font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 20px;
    background: ${status === "accepted" ? C.greenBg : status === "denied" ? C.redBg : "#fef3c7"};
    color: ${status === "accepted" ? "#2e7d32" : status === "denied" ? "#c62828" : "#92400e"};
  `,
  infoGrid: css`display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px;`,
  infoItem: css`background: #f8f9ff; border-radius: 10px; padding: 8px 10px;`,
  infoLabel: css`font-size: 10px; color: ${C.muted}; font-weight: 600; margin-bottom: 2px;`,
  infoValue: css`font-size: 12px; font-weight: 700; color: ${C.text};`,
  timeSlotBox: css`
    background: ${C.primaryLight}; border-radius: 10px; padding: 10px 12px;
    margin-bottom: 10px; display: flex; align-items: center; gap: 8px;
  `,
  timeSlotText: css`font-size: 13px; font-weight: 800; color: ${C.primary};`,
  noteBox: css`
    padding: 10px 12px; background: #fffbf0; border-radius: 10px;
    border-left: 3px solid #f59e0b; font-size: 12px; color: ${C.sub};
    font-style: italic; margin-bottom: 10px; line-height: 1.5;
  `,
  cardFooter: css`
    display: flex; justify-content: space-between; align-items: center;
    padding-top: 10px; border-top: 1px solid #f0f0f0;
  `,
  submittedAt: css`font-size: 11px; color: ${C.muted};`,
  cancelBtn: css`
    font-size: 12px; font-weight: 700; color: ${C.red};
    background: ${C.redBg}; border: none; border-radius: 8px;
    padding: 7px 16px; cursor: pointer; font-family: inherit;
    &:hover { opacity: 0.85; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,
  statusMsg: (status) => css`
    font-size: 12px; font-weight: 700;
    color: ${status === "accepted" ? "#2e7d32" : "#c62828"};
  `,
  bottomNav: css`
    position: fixed; bottom: 0; left: 0; right: 0;
    display: flex; justify-content: space-around;
    padding: 10px 0 14px; background: ${C.white};
    border-top: 1px solid ${C.border}; z-index: 100;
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

export default function MyRequests() {
  const navigate = useNavigate();
  const [unreadCount] = useUnreadCount();
  const [requests,   setRequests]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [filter,     setFilter]     = useState("All");
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true); setError("");
      try {
        const res = await fetch(`${API_BASE}/?action=getMyRequests`, { credentials: "include" });
        if (res.status === 401) { navigate("/login", { replace: true }); return; }
        const data = await res.json();
        setRequests(Array.isArray(data) ? data : []);
      } catch {
        setError("Failed to load requests. Please try again.");
      } finally { setLoading(false); }
    })();
  }, [navigate]);

  async function handleCancel(requestId) {
    setCancelling(requestId);
    setRequests(prev => prev.filter(r => r.request_id !== requestId));
    try {
      await fetch(`${API_BASE}/?action=cancelRequest`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ request_id: requestId }),
      });
    } catch {
      setError("Failed to cancel request. Please try again.");
    } finally { setCancelling(null); }
  }

  const counts = {
    All:      requests.length,
    Pending:  requests.filter(r => r.status === "pending").length,
    Accepted: requests.filter(r => r.status === "accepted").length,
    Denied:   requests.filter(r => r.status === "denied").length,
  };
  const filtered = requests.filter(r =>
    filter === "All" ? true : r.status === filter.toLowerCase()
  );

  function formatDate(dateStr) {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-GB", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    });
  }

  return (
    <div css={s.page}>
      <div css={s.header}>
        <div css={s.headerLeft}>
          <span css={s.headerSub}>Shift History</span>
          <span css={s.headerTitle}>My Requests</span>
        </div>
        <div css={s.profileBtn} onClick={() => navigate("/profile")}>👤</div>
      </div>

      <div css={s.summaryStrip}>
        {[
          ["#f59e0b", "#fef3c7", counts.Pending,  "Pending"],
          [C.green,   C.greenBg, counts.Accepted, "Accepted"],
          [C.red,     C.redBg,   counts.Denied,   "Denied"],
        ].map(([color, bg, count, label]) => (
          <div key={label} css={s.summaryItem(color, bg)}>
            <div css={s.summaryNum(color)}>{count}</div>
            <div css={s.summaryLabel}>{label}</div>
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
        {loading && <div css={s.loadingText}>Loading requests…</div>}

        {!loading && filtered.length === 0 && (
          <div css={s.emptyBox}>
            <div css={s.emptyIcon}>📭</div>
            <div css={s.emptyTitle}>No {filter !== "All" ? filter.toLowerCase() : ""} requests</div>
            <div css={s.emptySub}>
              {filter === "All"
                ? "Go to Home and tap + Request on a free day to submit your first shift request."
                : `You have no ${filter.toLowerCase()} requests yet.`}
            </div>
          </div>
        )}

        {!loading && filtered.map(req => (
          <div key={req.request_id} css={s.card}>
            <div css={s.cardColorBar(req.status)} />
            <div css={s.cardBody}>
              <div css={s.cardTop}>
                <div css={s.cardDate}>{formatDate(req.date)}</div>
                <span css={s.badge(req.status)}>
                  {req.status === "pending"  ? "⏳ Pending"  :
                   req.status === "accepted" ? "✅ Accepted" : "❌ Denied"}
                </span>
              </div>
              <div css={s.timeSlotBox}>
                <span style={{ fontSize: 16 }}>🕘</span>
                <span css={s.timeSlotText}>{req.time_slot}</span>
              </div>
              <div css={s.infoGrid}>
                <div css={s.infoItem}>
                  <div css={s.infoLabel}>📍 Location</div>
                  <div css={s.infoValue}>{req.location || "—"}</div>
                </div>
                <div css={s.infoItem}>
                  <div css={s.infoLabel}>👔 Position</div>
                  <div css={s.infoValue}>{req.position || "—"}</div>
                </div>
                <div css={s.infoItem}>
                  <div css={s.infoLabel}>🏢 Employer</div>
                  <div css={s.infoValue}>{req.employer_name || "—"}</div>
                </div>
                <div css={s.infoItem}>
                  <div css={s.infoLabel}>📅 Submitted</div>
                  <div css={s.infoValue}>{req.submitted_at?.split(" ")[0]}</div>
                </div>
              </div>
              {req.note && <div css={s.noteBox}>💬 "{req.note}"</div>}
              <div css={s.cardFooter}>
                <span css={s.submittedAt}>Submitted at {req.submitted_at}</span>
                {req.status === "pending" ? (
                  <button css={s.cancelBtn}
                    onClick={() => handleCancel(req.request_id)}
                    disabled={cancelling === req.request_id}>
                    {cancelling === req.request_id ? "Cancelling…" : "Cancel Request"}
                  </button>
                ) : (
                  <span css={s.statusMsg(req.status)}>
                    {req.status === "accepted" ? "Shift confirmed ✅" : "Request declined ❌"}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Nav with live badge */}
      <nav css={s.bottomNav}>
        {[
          ["🗓️", "Home",          false, "/home"],
          ["📋", "Requests",      true,  "/my-requests"],
          ["🔔", "Notifications", false, "/notifications"],
        ].map(([icon, lbl, active, path]) => (
          <div key={lbl} css={s.navItem} onClick={() => navigate(path)}>
            <span>{icon}</span>
            {lbl === "Notifications" && unreadCount > 0 && (
              <span css={s.navBadge}>{unreadCount > 9 ? "9+" : unreadCount}</span>
            )}
            <span css={s.navLabel(active)}>{lbl}</span>
          </div>
        ))}
      </nav>
    </div>
  );
}