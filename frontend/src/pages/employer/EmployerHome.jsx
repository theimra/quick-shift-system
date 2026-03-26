/** @jsxImportSource @emotion/react */
// src/pages/employer/EmployerHome.jsx
// ─── Employer Home – Staff Calendar ──────────────────────────

import { useState, useEffect, useCallback } from "react";
import { css, Global } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import C from "../../constants/colors";
import useUnreadCount from "../../hooks/useUnreadCount";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const POSITION_COLORS = {
  Barista: { bg: "#e8f4fd", border: "#3b82f6", text: "#1d4ed8" },
  Cashier: { bg: "#fef3c7", border: "#f59e0b", text: "#92400e" },
  Waiter:  { bg: "#f0fdf4", border: "#22c55e", text: "#166534" },
  Chef:    { bg: "#fdf2f8", border: "#ec4899", text: "#9d174d" },
  Manager: { bg: "#f5f3ff", border: "#8b5cf6", text: "#5b21b6" },
  default: { bg: C.primaryLight, border: C.primary, text: "#1e3a8a" },
};

function getPositionColor(p) { return POSITION_COLORS[p] || POSITION_COLORS.default; }

function toDateStr(d) {
  const y   = d.getFullYear();
  const m   = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateLabel(s) {
  return new Date(s + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

const calendarOverride = css`
  .react-calendar {
    width: 100%; border: none; border-radius: 18px; padding: 14px;
    background: #fff; box-shadow: 0 4px 16px rgba(79,106,245,0.08); font-family: inherit;
  }
  .react-calendar__navigation {
    display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;
  }
  .react-calendar__navigation button {
    background: none; border: none; font-size: 16px; font-weight: 800;
    color: ${C.text}; cursor: pointer; padding: 6px 10px; border-radius: 8px; font-family: inherit;
  }
  .react-calendar__navigation button:hover { background: ${C.primaryLight}; color: ${C.primary}; }
  .react-calendar__navigation button:disabled { opacity: 0.3; }
  .react-calendar__navigation__label {
    font-size: 15px !important; font-weight: 800 !important;
    color: ${C.text} !important; pointer-events: none;
  }
  .react-calendar__month-view__weekdays {
    text-align: center; font-size: 11px; font-weight: 800;
    color: ${C.muted}; text-transform: uppercase;
  }
  .react-calendar__month-view__weekdays__weekday abbr { text-decoration: none; }
  .react-calendar__month-view__days__day--neighboringMonth { opacity: 0.3; }
  .react-calendar__tile {
    border-radius: 10px; font-size: 13px; font-weight: 600;
    color: ${C.text}; padding: 6px 4px 18px; border: none;
    background: none; min-height: 56px; transition: background 0.15s ease;
  }
  .react-calendar__tile:hover { background: ${C.primaryLight} !important; }
  .react-calendar__tile--now {
    background: ${C.primaryLight} !important; color: ${C.primary} !important; font-weight: 800;
  }
  .react-calendar__tile--active,
  .react-calendar__tile--active:enabled:hover {
    background: ${C.primary} !important; color: #fff !important; font-weight: 800;
  }
  .has-shifts { font-weight: 800; }
`;

const s = {
  page: css`display: flex; flex-direction: column; min-height: 100vh; background: #f5f7ff;`,
  header: css`
    background: ${C.primary}; padding: 16px 24px 14px;
    display: flex; justify-content: space-between; align-items: center;
  `,
  headerLeft: css`display: flex; flex-direction: column;`,
  greeting: css`font-size: 12px; color: rgba(255,255,255,0.75); margin-bottom: 2px;`,
  headerTitle: css`font-size: 18px; font-weight: 800; color: #fff;`,
  headerRight: css`display: flex; align-items: center; gap: 10px;`,
  notifBtn: css`
    width: 36px; height: 36px; border-radius: 10px;
    background: rgba(255,255,255,0.18); border: none;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 18px; position: relative;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  notifBadge: css`
    position: absolute; top: -4px; right: -4px;
    width: 16px; height: 16px; border-radius: 50%;
    background: ${C.red}; color: #fff; font-size: 9px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
  `,
  profileBtn: css`
    width: 36px; height: 36px; border-radius: 10px;
    background: rgba(255,255,255,0.18); border: none;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 18px;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  statsStrip: css`
    display: flex; gap: 10px; padding: 12px 24px;
    background: ${C.white}; border-bottom: 1px solid ${C.border};
  `,
  statItem: (color, bg) => css`
    flex: 1; background: ${bg}; border-radius: 12px;
    padding: 10px 6px; text-align: center; border: 1.5px solid ${color};
  `,
  statNum: (color) => css`font-size: 20px; font-weight: 800; color: ${color};`,
  statLabel: css`font-size: 10px; color: ${C.sub}; margin-top: 2px; font-weight: 600;`,
  body: css`
    flex: 1; overflow-y: auto; padding: 16px; padding-bottom: 80px;
    @media (min-width: 900px) {
      display: grid; grid-template-columns: 1fr 1fr;
      grid-template-rows: auto 1fr; gap: 16px; padding: 20px 24px 24px; align-items: start;
    }
  `,
  leftCol: css`
    display: flex; flex-direction: column; gap: 14px;
    @media (min-width: 900px) { grid-column: 1; grid-row: 1 / 3; }
  `,
  rightTop: css`@media (min-width: 900px) { grid-column: 2; grid-row: 1; }`,
  rightBottom: css`@media (min-width: 900px) { grid-column: 2; grid-row: 2; }`,
  sectionTitle: css`
    font-size: 13px; font-weight: 800; color: #444; margin-bottom: 10px;
    display: flex; justify-content: space-between; align-items: center;
  `,
  seeAllBtn: css`
    font-size: 11px; color: ${C.primary}; font-weight: 700;
    background: none; border: none; cursor: pointer; font-family: inherit;
  `,
  legendWrap: css`display: flex; flex-wrap: wrap; gap: 8px;`,
  legendItem: (color, bg) => css`
    display: flex; align-items: center; gap: 5px; padding: 4px 10px;
    border-radius: 20px; background: ${bg}; border: 1.5px solid ${color};
    font-size: 11px; font-weight: 700; color: ${color};
  `,
  dayPanel: css`
    background: ${C.white}; border-radius: 18px;
    padding: 16px; box-shadow: 0 4px 14px rgba(79,106,245,0.09);
  `,
  dayPanelTitle: css`
    font-size: 14px; font-weight: 800; color: ${C.text};
    margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid ${C.border};
    display: flex; justify-content: space-between; align-items: center;
  `,
  staffCountBadge: css`
    background: ${C.primaryLight}; color: ${C.primary};
    font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 20px;
  `,
  noShifts: css`text-align: center; padding: 24px 10px; font-size: 13px; color: ${C.muted};`,
  staffRow: css`
    display: flex; align-items: center; gap: 12px;
    padding: 10px 0; border-bottom: 1px solid #f4f4f4;
    &:last-of-type { border-bottom: none; }
  `,
  staffAvatar: (color) => css`
    width: 38px; height: 38px; border-radius: 50%; flex-shrink: 0;
    background: ${color}22; border: 2px solid ${color};
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; font-weight: 800; color: ${color};
  `,
  staffInfo: css`flex: 1; min-width: 0;`,
  staffName: css`font-size: 13px; font-weight: 800; color: ${C.text}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`,
  staffTime: css`font-size: 11px; color: #888; margin-top: 2px;`,
  staffLocation: css`font-size: 11px; color: #888;`,
  positionBadge: (color, bg) => css`
    font-size: 10px; font-weight: 800; padding: 3px 10px;
    border-radius: 20px; background: ${bg}; color: ${color};
    border: 1px solid ${color}; white-space: nowrap; flex-shrink: 0;
  `,
  requestCard: css`
    background: ${C.white}; border-radius: 14px; padding: 12px 14px; margin-bottom: 10px;
    border-left: 4px solid #f59e0b; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  `,
  reqTop: css`display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;`,
  reqStudent: css`font-size: 13px; font-weight: 800; color: ${C.text};`,
  reqStudentId: css`font-size: 11px; color: ${C.muted}; margin-top: 1px;`,
  reqMeta: css`font-size: 12px; color: #888; margin-bottom: 3px;`,
  reqNote: css`
    font-size: 12px; color: ${C.sub}; font-style: italic;
    background: #fffbf0; border-radius: 8px; padding: 6px 10px;
    margin: 8px 0; border-left: 3px solid #f59e0b;
  `,
  reqBtns: css`display: flex; gap: 8px; margin-top: 10px;`,
  acceptBtn: css`
    flex: 1; padding: 9px 0; border-radius: 10px; border: none;
    background: ${C.green}; color: #fff; font-size: 12px; font-weight: 800;
    cursor: pointer; font-family: inherit;
    &:hover { opacity: 0.88; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,
  denyBtn: css`
    flex: 1; padding: 9px 0; border-radius: 10px;
    border: 1.5px solid ${C.red}; background: transparent;
    color: ${C.red}; font-size: 12px; font-weight: 800; cursor: pointer; font-family: inherit;
    &:hover { background: ${C.redBg}; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,
  loadingText: css`
    text-align: center; padding: 30px 0; font-size: 13px; color: ${C.sub};
    @media (min-width: 900px) { grid-column: 1 / 3; }
  `,
  errorBox: css`
    padding: 12px 14px; border-radius: 12px; font-size: 13px;
    background: #fff3e0; border: 1px solid #ffe0b2; color: #bf360c; margin-bottom: 12px;
    @media (min-width: 900px) { grid-column: 1 / 3; }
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

export default function EmployerHome() {
  const navigate = useNavigate();
  const [unreadCount] = useUnreadCount();

  const todayStr = toDateStr(new Date());
  const [shifts,       setShifts]       = useState([]);
  const [requests,     setRequests]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [responding,   setResponding]   = useState(null);

  const name         = localStorage.getItem("name")         || "Employer";
  const businessName = localStorage.getItem("businessName") || "";

  // ── Fetch shifts + pending requests ──────────────────────
  const fetchData = useCallback(async () => {
    setError("");
    try {
      const [sRes, rRes] = await Promise.all([
        fetch(`${API_BASE}/?action=getShifts&all=1`,                    { credentials: "include" }),
        fetch(`${API_BASE}/?action=getIncomingRequests&status=pending`, { credentials: "include" }),
      ]);
      if (sRes.status === 401) { navigate("/login", { replace: true }); return; }
      const sd = await sRes.json();
      const rd = await rRes.json();
      setShifts(Array.isArray(sd) ? sd : []);
      setRequests(Array.isArray(rd) ? rd : []);
    } catch {
      setError("Failed to load schedule. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { setLoading(true); fetchData(); }, [fetchData]);

  // Re-fetch when tab becomes visible — this is what makes the
  // calendar update after returning from the Requests page.
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") fetchData();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [fetchData]);

  // ── Accept / Deny from home page quick-action ────────────
  async function handleRespond(requestId, status) {
    setResponding(requestId);
    // Optimistically remove from pending list
    setRequests(prev => prev.filter(r => r.request_id !== requestId));
    try {
      const res = await fetch(`${API_BASE}/?action=updateRequest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ request_id: requestId, status }),
      });
      if (!res.ok) throw new Error("Failed");
      // Re-fetch shifts so calendar dot appears immediately on accept
      await fetchData();
    } catch {
      setError("Failed to update request.");
      fetchData();
    } finally {
      setResponding(null);
    }
  }

  // ── Calendar tile helpers ─────────────────────────────────
  function tileContent({ date, view }) {
    if (view !== "month") return null;
    const str       = toDateStr(date);
    const dayShifts = shifts.filter(
      s => s.date === str && s.shift_status !== "cancelled"
    );
    if (!dayShifts.length) return null;
    const dotsToShow = dayShifts.slice(0, 5);
    return (
      <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 2, marginTop: 3, padding: "0 2px" }}>
        {dotsToShow.map((shift, i) => {
          const col = getPositionColor(shift.position);
          return (
            <div key={i} style={{
              width: 6, height: 6, borderRadius: "50%",
              background: col.border, flexShrink: 0,
            }} />
          );
        })}
        {dayShifts.length > 5 && (
          <div style={{ fontSize: 8, color: C.muted, fontWeight: 800, lineHeight: "6px" }}>
            +{dayShifts.length - 5}
          </div>
        )}
      </div>
    );
  }

  function tileClassName({ date, view }) {
    if (view !== "month") return null;
    return shifts.some(s => s.date === toDateStr(date)) ? "has-shifts" : null;
  }

  // ── Derived values ────────────────────────────────────────
  const selShifts   = shifts.filter(
    s => s.date === selectedDate && s.shift_status !== "cancelled"
  );
  const positions   = [...new Set(shifts.map(s => s.position).filter(Boolean))];
  const totalShifts = shifts.length;
  const pendingReqs = requests.length;

  // Count filled (student assigned) vs open
  const filledShifts = shifts.filter(s => s.shift_status === "filled").length;
  const openShifts   = shifts.filter(s => s.shift_status === "open").length;

  return (
    <div css={s.page}>
      <Global styles={calendarOverride} />

      {/* Header */}
      <div css={s.header}>
        <div css={s.headerLeft}>
          <span css={s.greeting}>{businessName || "Quick Shift"} · Employer</span>
          <span css={s.headerTitle}>Hello, {name} 👋</span>
        </div>
        <div css={s.headerRight}>
          <button css={s.notifBtn} onClick={() => navigate("/employer/notifications")}>
            🔔
            {unreadCount > 0 && (
              <span css={s.notifBadge}>{unreadCount > 9 ? "9+" : unreadCount}</span>
            )}
          </button>
          <button css={s.profileBtn} onClick={() => navigate("/employer/profile")}>👤</button>
        </div>
      </div>

      {/* Stats strip */}
      <div css={s.statsStrip}>
        {[
          [C.primary, C.primaryLight, totalShifts,  "Total Shifts"],
          [C.green,   C.greenBg,      filledShifts,  "Filled"],
          [C.primary, C.primaryLight, openShifts,    "Open"],
        ].map(([color, bg, num, label]) => (
          <div key={label} css={s.statItem(color, bg)}>
            <div css={s.statNum(color)}>{num}</div>
            <div css={s.statLabel}>{label}</div>
          </div>
        ))}
      </div>

      <div css={s.body}>
        {error   && <div css={s.errorBox}>{error}</div>}
        {loading && <div css={s.loadingText}>Loading schedule…</div>}

        {!loading && (
          <>
            {/* LEFT — Calendar */}
            <div css={s.leftCol}>
              <div css={s.sectionTitle}>
                <span>Staff Schedule</span>
                <button css={s.seeAllBtn} onClick={() => navigate("/employer/shifts")}>
                  Manage Shifts →
                </button>
              </div>
              <Calendar
                value={new Date(selectedDate + "T00:00:00")}
                onChange={(date) => setSelectedDate(toDateStr(date))}
                activeStartDate={calendarDate}
                onActiveStartDateChange={({ activeStartDate }) => setCalendarDate(activeStartDate)}
                tileContent={tileContent}
                tileClassName={tileClassName}
                showNeighboringMonth
                prevLabel="‹" nextLabel="›"
                prev2Label={null} next2Label={null}
              />
              {positions.length > 0 && (
                <div css={s.legendWrap}>
                  {positions.map(pos => {
                    const col = getPositionColor(pos);
                    return (
                      <div key={pos} css={s.legendItem(col.border, col.bg)}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.border }} />
                        {pos}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT TOP — Selected day panel */}
            <div css={s.rightTop}>
              <div css={s.dayPanel}>
                <div css={s.dayPanelTitle}>
                  <span>📅 {formatDateLabel(selectedDate)}</span>
                  {selShifts.length > 0 && (
                    <span css={s.staffCountBadge}>{selShifts.length} staff working</span>
                  )}
                </div>
                {selShifts.length === 0 ? (
                  <div css={s.noShifts}>
                    No staff scheduled on this day.
                    <span
                      onClick={() => navigate("/employer/post-shift")}
                      style={{ color: C.primary, fontWeight: 700, cursor: "pointer", marginLeft: 4 }}>
                      + Assign one
                    </span>
                  </div>
                ) : (
                  selShifts.map(shift => {
                    const col     = getPositionColor(shift.position);
                    const initial = (shift.student_name || "?").charAt(0).toUpperCase();
                    return (
                      <div key={shift.shift_id} css={s.staffRow}>
                        <div css={s.staffAvatar(col.border)}>{initial}</div>
                        <div css={s.staffInfo}>
                          <div css={s.staffName}>{shift.student_name || "Unassigned"}</div>
                          <div css={s.staffTime}>🕘 {shift.start_time} – {shift.end_time}</div>
                          {shift.location && (
                            <div css={s.staffLocation}>📍 {shift.location}</div>
                          )}
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                          {shift.position && (
                            <span css={s.positionBadge(col.text, col.bg)}>{shift.position}</span>
                          )}
                          <span style={{
                            fontSize: 10, fontWeight: 700,
                            color: shift.shift_status === "filled" ? "#2e7d32" : "#1565c0",
                            background: shift.shift_status === "filled" ? C.greenBg : C.primaryLight,
                            padding: "3px 8px", borderRadius: 20,
                          }}>
                            {shift.shift_status === "filled" ? "✅ Filled" : "📋 Open"}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* RIGHT BOTTOM — Pending requests */}
            <div css={s.rightBottom}>
              {requests.length > 0 && (
                <>
                  <div css={s.sectionTitle}>
                    <span>Shift Requests ({requests.length})</span>
                    <button css={s.seeAllBtn} onClick={() => navigate("/employer/requests")}>
                      See all →
                    </button>
                  </div>
                  {requests.map(req => (
                    <div key={req.request_id} css={s.requestCard}>
                      <div css={s.reqTop}>
                        <div>
                          <div css={s.reqStudent}>
                            👤 {req.student_name || req.name || "Student"}
                          </div>
                          <div css={s.reqStudentId}>
                            {req.student_number || req.student_id || ""}
                          </div>
                        </div>
                        <span style={{
                          fontSize: 11, color: "#92400e", background: "#fef3c7",
                          padding: "3px 10px", borderRadius: 20, fontWeight: 800,
                        }}>⏳ Pending</span>
                      </div>
                      <div css={s.reqMeta}>📅 {formatDateLabel(req.date)}</div>
                      <div css={s.reqMeta}>🕘 {req.time_slot}</div>
                      {req.note && <div css={s.reqNote}>💬 "{req.note}"</div>}
                      <div css={s.reqBtns}>
                        <button css={s.acceptBtn}
                          disabled={responding === req.request_id}
                          onClick={() => handleRespond(req.request_id, "accepted")}>
                          {responding === req.request_id ? "…" : "✅ Assign"}
                        </button>
                        <button css={s.denyBtn}
                          disabled={responding === req.request_id}
                          onClick={() => handleRespond(req.request_id, "denied")}>
                          {responding === req.request_id ? "…" : "❌ Decline"}
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Bottom Nav */}
      <nav css={s.bottomNav}>
        {[
          ["🏠", "Home",     true,  "/employer/home"],
          ["📅", "Shifts",   false, "/employer/shifts"],
          ["📋", "Requests", false, "/employer/requests"],
        ].map(([icon, lbl, active, path]) => (
          <div key={lbl} css={s.navItem} onClick={() => navigate(path)}>
            <span>{icon}</span>
            {lbl === "Requests" && requests.length > 0 && (
              <span css={s.navBadge}>
                {requests.length > 9 ? "9+" : requests.length}
              </span>
            )}
            <span css={s.navLabel(active)}>{lbl}</span>
          </div>
        ))}
      </nav>
    </div>
  );
}