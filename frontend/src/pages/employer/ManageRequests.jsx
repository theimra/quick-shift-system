/** @jsxImportSource @emotion/react */
// src/pages/employer/ManageRequests.jsx
// ─── Employer – View and Respond to Pending Student Requests ─

import { useState, useEffect, useCallback } from "react";
import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import C from "../../constants/colors";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const FILTERS = ["Pending", "Accepted", "Denied", "All"];

function formatDate(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short",
  });
}

const s = {
  page: css`display: flex; flex-direction: column; min-height: 100vh; background: #f5f7ff;`,
  header: css`
    background: ${C.primary}; padding: 16px 18px 14px;
    display: flex; justify-content: space-between; align-items: center;
  `,
  headerLeft: css`display: flex; align-items: center; gap: 12px;`,
  backBtn: css`
    width: 34px; height: 34px; border-radius: 10px;
    background: rgba(255,255,255,0.18); border: none;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 16px; color: #fff; font-family: inherit;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  headerTitle: css`font-size: 17px; font-weight: 800; color: #fff;`,
  headerBadge: css`
    background: ${C.red}; color: #fff;
    font-size: 12px; font-weight: 800; padding: 4px 12px;
    border-radius: 20px;
  `,
  summaryStrip: css`
    display: flex; gap: 8px; padding: 12px 16px;
    background: ${C.white}; border-bottom: 1px solid ${C.border};
    overflow-x: auto;
  `,
  sumItem: (color, bg) => css`
    flex: 1; min-width: 68px; background: ${bg}; border-radius: 12px;
    padding: 10px 6px; text-align: center; border: 1.5px solid ${color};
    cursor: pointer;
    &:hover { opacity: 0.85; }
  `,
  sumNum: (color) => css`font-size: 20px; font-weight: 800; color: ${color};`,
  sumLabel: css`font-size: 10px; color: ${C.sub}; margin-top: 2px; font-weight: 600;`,
  filterBar: css`
    display: flex; background: ${C.white};
    border-bottom: 1px solid ${C.border};
    padding: 0 16px; gap: 4px; overflow-x: auto;
  `,
  filterTab: (active) => css`
    padding: 11px 14px; font-size: 13px;
    font-weight: ${active ? "800" : "600"};
    color: ${active ? C.primary : C.muted}; cursor: pointer;
    border-bottom: ${active ? `2.5px solid ${C.primary}` : "2.5px solid transparent"};
    transition: color 0.15s ease; white-space: nowrap;
  `,
  body: css`
    flex: 1; overflow-y: auto; padding: 14px 14px 90px;
    @media (min-width: 900px) {
      display: grid; grid-template-columns: repeat(2, 1fr);
      gap: 16px; padding: 20px 24px 24px; align-items: start;
    }
    @media (min-width: 1200px) { grid-template-columns: repeat(3, 1fr); }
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
    text-align: center; padding: 60px 20px;
    background: ${C.white}; border-radius: 18px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    @media (min-width: 900px) { grid-column: 1 / -1; }
  `,
  emptyIcon: css`font-size: 48px; margin-bottom: 14px;`,
  emptyTitle: css`font-size: 15px; font-weight: 800; color: ${C.text}; margin-bottom: 6px;`,
  emptySub: css`font-size: 13px; color: ${C.sub};`,
  card: (status) => css`
    background: ${C.white}; border-radius: 16px;
    overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07);
    margin-bottom: 12px;
    border-top: 4px solid ${
      status === "accepted" ? C.green :
      status === "denied"   ? C.red   : "#f59e0b"};
    @media (min-width: 900px) { margin-bottom: 0; }
  `,
  cardBody: css`padding: 14px 16px;`,
  studentRow: css`
    display: flex; justify-content: space-between;
    align-items: flex-start; margin-bottom: 12px;
  `,
  studentLeft: css`display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0;`,
  avatarCircle: css`
    width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
    background: ${C.primaryLight}; color: ${C.primary};
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; font-weight: 800; border: 1.5px solid ${C.primary};
  `,
  studentInfo: css`flex: 1; min-width: 0;`,
  studentName: css`font-size: 14px; font-weight: 800; color: ${C.text};`,
  studentSub: css`font-size: 11px; color: ${C.muted}; margin-top: 2px;`,
  badge: (status) => css`
    font-size: 11px; font-weight: 800; padding: 4px 10px;
    border-radius: 20px; white-space: nowrap; flex-shrink: 0;
    background: ${
      status === "accepted" ? C.greenBg :
      status === "denied"   ? C.redBg   : "#fef3c7"};
    color: ${
      status === "accepted" ? "#2e7d32" :
      status === "denied"   ? "#c62828" : "#92400e"};
  `,
  timeBox: css`
    background: ${C.primaryLight}; border-radius: 10px;
    padding: 10px 12px; margin-bottom: 12px;
    display: flex; align-items: center; gap: 8px;
  `,
  timeText: css`font-size: 14px; font-weight: 800; color: ${C.primary};`,
  infoGrid: css`
    display: grid; grid-template-columns: 1fr 1fr;
    gap: 8px; margin-bottom: 10px;
  `,
  infoItem: css`background: #f8f9ff; border-radius: 10px; padding: 8px 10px;`,
  infoLabel: css`font-size: 10px; color: ${C.muted}; font-weight: 600; margin-bottom: 2px;`,
  infoValue: css`font-size: 12px; font-weight: 700; color: ${C.text};`,
  noteBox: css`
    padding: 8px 12px; background: #fffbf0;
    border-radius: 10px; border-left: 3px solid #f59e0b;
    font-size: 12px; color: ${C.sub}; font-style: italic;
    margin-bottom: 10px; line-height: 1.5;
  `,
  actionRow: css`
    display: flex; gap: 8px; margin-top: 12px;
    padding-top: 12px; border-top: 1px solid #f0f0f0;
  `,
  acceptBtn: css`
    flex: 1; padding: 10px 0; border-radius: 10px; border: none;
    background: ${C.green}; color: #fff; font-size: 13px;
    font-weight: 800; cursor: pointer; font-family: inherit;
    &:hover { opacity: 0.88; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,
  denyBtn: css`
    flex: 1; padding: 10px 0; border-radius: 10px;
    border: 1.5px solid ${C.red}; background: transparent;
    color: ${C.red}; font-size: 13px; font-weight: 800;
    cursor: pointer; font-family: inherit;
    &:hover { background: ${C.redBg}; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,
  undoBtn: css`
    flex: 1; padding: 10px 0; border-radius: 10px; border: none;
    background: ${C.primaryLight}; color: ${C.primary};
    font-size: 13px; font-weight: 800; cursor: pointer; font-family: inherit;
    &:hover { opacity: 0.85; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,
  statusLabel: (status) => css`
    flex: 2; display: flex; align-items: center; font-size: 13px; font-weight: 800;
    color: ${status === "accepted" ? "#2e7d32" : "#c62828"};
  `,
  submittedAt: css`font-size: 11px; color: ${C.muted}; margin-top: 6px;`,

  // ── Toast notification ────────────────────────────────────
  toast: (visible) => css`
    position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%);
    background: #1e293b; color: #fff; padding: 10px 20px; border-radius: 24px;
    font-size: 13px; font-weight: 700; z-index: 999; white-space: nowrap;
    box-shadow: 0 4px 20px rgba(0,0,0,0.25);
    transition: opacity 0.3s ease, transform 0.3s ease;
    opacity: ${visible ? 1 : 0};
    transform: translateX(-50%) translateY(${visible ? "0" : "10px"});
    pointer-events: none;
  `,

  bottomNav: css`
    position: sticky; bottom: 0;
    display: flex; justify-content: space-around;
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

// ─── Helpers ─────────────────────────────────────────────────
function studentName(req) {
  return req.student_name || req.name || req.student || "Unknown Student";
}
function studentMeta(req) {
  return [req.student_number, req.student_id, req.student_email, req.email]
    .filter(Boolean).join(" · ");
}

// ─── Component ───────────────────────────────────────────────
export default function ManageRequests() {
  const navigate = useNavigate();

  const [requests,   setRequests]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [filter,     setFilter]     = useState("Pending");
  const [responding, setResponding] = useState(null);
  const [toast,      setToast]      = useState({ msg: "", visible: false });

  // ── Show a brief toast then fade out ─────────────────────
  function showToast(msg) {
    setToast({ msg, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 2500);
  }

  // ── Fetch ALL requests ────────────────────────────────────
  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `${API_BASE}/?action=getIncomingRequests`,
        { credentials: "include" }
      );
      if (res.status === 401) { navigate("/login", { replace: true }); return; }
      const data = await res.json();
      setRequests(
        Array.isArray(data) ? data.filter(r => r.request_id != null) : []
      );
    } catch {
      setError("Failed to load requests. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  // Re-fetch when tab becomes visible (keeps calendar in sync)
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") fetchRequests();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [fetchRequests]);

  // ── Accept / Deny ─────────────────────────────────────────
  // After a successful status change we also call syncShift so the
  // shifts table in the DB is updated and the calendar picks it up.
  async function handleRespond(requestId, status) {
    setResponding(requestId);

    // 1. Optimistic UI update
    setRequests(prev =>
      prev.map(r => r.request_id === requestId ? { ...r, status } : r)
    );

    try {
      // 2. Persist the decision
      const res = await fetch(`${API_BASE}/?action=updateRequest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ request_id: requestId, status }),
      });
      if (!res.ok) throw new Error("updateRequest failed");

      // The PHP updateRequest handler now creates/updates the shift
      // row automatically on accept, so no extra syncShift call needed.
      if (status === "accepted") {
        showToast("✅ Shift confirmed — calendar updated");
      } else {
        showToast("❌ Request declined");
      }
    } catch {
      // Revert on failure
      setRequests(prev =>
        prev.map(r => r.request_id === requestId ? { ...r, status: "pending" } : r)
      );
      setError("Failed to update request. Please try again.");
    } finally {
      setResponding(null);
    }
  }

  // ── Undo back to pending ──────────────────────────────────
  async function handleUndo(requestId, prevStatus) {
    setResponding(requestId);
    setRequests(prev =>
      prev.map(r => r.request_id === requestId ? { ...r, status: "pending" } : r)
    );
    try {
      const res = await fetch(`${API_BASE}/?action=updateRequest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ request_id: requestId, status: "pending" }),
      });
      if (!res.ok) throw new Error("Failed");

      // PHP updateRequest handles reopening the shift on undo
      showToast("↩ Request moved back to pending");
    } catch {
      setRequests(prev =>
        prev.map(r => r.request_id === requestId ? { ...r, status: prevStatus } : r)
      );
      setError("Failed to undo. Please try again.");
    } finally {
      setResponding(null);
    }
  }

  // ── Counts ────────────────────────────────────────────────
  const counts = {
    All:      requests.length,
    Pending:  requests.filter(r => r.status === "pending").length,
    Accepted: requests.filter(r => r.status === "accepted").length,
    Denied:   requests.filter(r => r.status === "denied").length,
  };

  const filtered = filter === "All"
    ? requests
    : requests.filter(r => r.status === filter.toLowerCase());

  return (
    <div css={s.page}>

      {/* Toast */}
      <div css={s.toast(toast.visible)}>{toast.msg}</div>

      {/* Header */}
      <div css={s.header}>
        <div css={s.headerLeft}>
          <button css={s.backBtn} onClick={() => navigate(-1)}>←</button>
          <span css={s.headerTitle}>Student Requests</span>
        </div>
        {counts.Pending > 0 && (
          <span css={s.headerBadge}>{counts.Pending} pending</span>
        )}
      </div>

      {/* Summary strip — Pending / Accepted / Denied / Total */}
      <div css={s.summaryStrip}>
        {[
          ["#f59e0b", "#fef3c7",      counts.Pending,  "Pending"],
          [C.green,   C.greenBg,      counts.Accepted, "Accepted"],
          [C.red,     C.redBg,        counts.Denied,   "Denied"],
          [C.primary, C.primaryLight, counts.All,      "Total"],
        ].map(([color, bg, num, label]) => (
          <div key={label} css={s.sumItem(color, bg)}
            onClick={() => setFilter(label === "Total" ? "All" : label)}>
            <div css={s.sumNum(color)}>{num}</div>
            <div css={s.sumLabel}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div css={s.filterBar}>
        {FILTERS.map(f => (
          <div key={f} css={s.filterTab(filter === f)} onClick={() => setFilter(f)}>
            {f}{counts[f] > 0 ? ` (${counts[f]})` : ""}
          </div>
        ))}
      </div>

      {/* Content */}
      <div css={s.body}>
        {error   && <div css={s.errorBox}>{error}</div>}
        {loading && <div css={s.loadingText}>Loading requests…</div>}

        {!loading && filtered.length === 0 && (
          <div css={s.emptyBox}>
            <div css={s.emptyIcon}>{filter === "Pending" ? "✅" : "📭"}</div>
            <div css={s.emptyTitle}>
              {filter === "Pending" ? "All caught up!" : `No ${filter.toLowerCase()} requests`}
            </div>
            <div css={s.emptySub}>
              {filter === "Pending"
                ? "No pending requests right now. New student requests will appear here."
                : `No ${filter.toLowerCase()} requests at the moment.`}
            </div>
          </div>
        )}

        {!loading && filtered.map(req => (
          <div key={req.request_id} css={s.card(req.status)}>
            <div css={s.cardBody}>

              {/* Student info + status badge */}
              <div css={s.studentRow}>
                <div css={s.studentLeft}>
                  <div css={s.avatarCircle}>
                    {studentName(req).charAt(0).toUpperCase()}
                  </div>
                  <div css={s.studentInfo}>
                    <div css={s.studentName}>{studentName(req)}</div>
                    <div css={s.studentSub}>{studentMeta(req)}</div>
                  </div>
                </div>
                <span css={s.badge(req.status)}>
                  {req.status === "pending"  ? "⏳ Pending"  :
                   req.status === "accepted" ? "✅ Accepted" : "❌ Denied"}
                </span>
              </div>

              {/* Time slot */}
              <div css={s.timeBox}>
                <span style={{ fontSize: 18 }}>🕘</span>
                <span css={s.timeText}>{req.time_slot}</span>
              </div>

              {/* Info grid */}
              <div css={s.infoGrid}>
                <div css={s.infoItem}>
                  <div css={s.infoLabel}>📅 Requested Date</div>
                  <div css={s.infoValue}>{formatDate(req.date)}</div>
                </div>
                <div css={s.infoItem}>
                  <div css={s.infoLabel}>📨 Submitted</div>
                  <div css={s.infoValue}>
                    {(req.submitted_at || req.created_at || "").split(" ")[0]}
                  </div>
                </div>
                {req.location && (
                  <div css={s.infoItem}>
                    <div css={s.infoLabel}>📍 Location</div>
                    <div css={s.infoValue}>{req.location}</div>
                  </div>
                )}
                {req.position && (
                  <div css={s.infoItem}>
                    <div css={s.infoLabel}>👔 Position</div>
                    <div css={s.infoValue}>{req.position}</div>
                  </div>
                )}
              </div>

              {req.note && (
                <div css={s.noteBox}>💬 "{req.note}"</div>
              )}

              <div css={s.submittedAt}>
                Submitted: {req.submitted_at || req.created_at || "—"}
              </div>

              {/* Action buttons */}
              <div css={s.actionRow}>
                {req.status === "pending" ? (
                  <>
                    <button css={s.acceptBtn}
                      disabled={responding === req.request_id}
                      onClick={() => handleRespond(req.request_id, "accepted")}>
                      {responding === req.request_id ? "…" : "✅ Accept"}
                    </button>
                    <button css={s.denyBtn}
                      disabled={responding === req.request_id}
                      onClick={() => handleRespond(req.request_id, "denied")}>
                      {responding === req.request_id ? "…" : "❌ Deny"}
                    </button>
                  </>
                ) : (
                  <>
                    <span css={s.statusLabel(req.status)}>
                      {req.status === "accepted"
                        ? "✅ Shift confirmed"
                        : "❌ Request declined"}
                    </span>
                    <button css={s.undoBtn}
                      disabled={responding === req.request_id}
                      onClick={() => handleUndo(req.request_id, req.status)}>
                      {responding === req.request_id ? "…" : "↩ Undo"}
                    </button>
                  </>
                )}
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* Bottom Nav */}
      <nav css={s.bottomNav}>
        {[
          ["🏠", "Home",     false, "/employer/home"],
          ["📅", "Shifts",   false, "/employer/shifts"],
          ["📋", "Requests", true,  "/employer/requests"],
        ].map(([icon, lbl, active, path]) => (
          <div key={lbl} css={s.navItem} onClick={() => navigate(path)}>
            <span>{icon}</span>
            {lbl === "Requests" && counts.Pending > 0 && (
              <span css={s.navBadge}>{counts.Pending > 9 ? "9+" : counts.Pending}</span>
            )}
            <span css={s.navLabel(active)}>{lbl}</span>
          </div>
        ))}
      </nav>
    </div>
  );
}