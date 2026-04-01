/** @jsxImportSource @emotion/react */
// src/pages/Home.jsx
// ─── Student Home – Full Month Shift Calendar ────────────────

import { useState, useEffect, useCallback } from "react";
import { css, Global } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import C from "../constants/colors";
import useUnreadCount from "../hooks/useUnreadCount";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const TIME_SLOTS = [
  "8:00 AM – 12:00 PM",
  "12:00 PM – 4:00 PM",
  "4:00 PM – 8:00 PM",
];

function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateLong(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

const calendarOverride = css`
  .react-calendar {
    width: 100%; border: none; border-radius: 18px;
    padding: 12px; background: #fff;
    box-shadow: 0 4px 16px rgba(79,106,245,0.08); font-family: inherit;
  }
  .react-calendar__navigation {
    display: flex; align-items: center;
    justify-content: space-between; margin-bottom: 10px;
  }
  .react-calendar__navigation button {
    background: none; border: none; font-size: 16px; font-weight: 800;
    color: ${C.text}; cursor: pointer; padding: 6px 10px;
    border-radius: 8px; font-family: inherit; transition: background 0.15s ease;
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
    color: ${C.text}; padding: 8px 4px 16px; border: none;
    background: none; min-height: 52px; transition: background 0.15s ease;
  }
  .react-calendar__tile:hover { background: ${C.primaryLight} !important; }
  .react-calendar__tile--now {
    background: ${C.primaryLight} !important;
    color: ${C.primary} !important; font-weight: 800;
  }
  .react-calendar__tile--active,
  .react-calendar__tile--active:enabled:hover {
    background: ${C.primary} !important; color: #fff !important; font-weight: 800;
  }
  .shift-day     { border: 2px solid ${C.primary} !important; color: ${C.primary}; font-weight: 800; }
  .shift-pending { border: 2px solid #f59e0b !important; color: #92400e !important; background: #fef3c7 !important; font-weight: 800; }
  .shift-denied  { border: 2px solid ${C.red} !important; color: #c62828 !important; background: ${C.redBg} !important; }
`;

const s = {
  page: css`display: flex; flex-direction: column; min-height: 100vh; background: #f5f7ff;`,
  header: css`
    background: ${C.primary}; padding: 16px 18px 14px;
    display: flex; justify-content: space-between; align-items: center;
  `,
  headerLeft: css`display: flex; flex-direction: column;`,
  greeting: css`font-size: 13px; color: rgba(255,255,255,0.75); margin-bottom: 2px;`,
  headerTitle: css`font-size: 19px; font-weight: 800; color: #fff;`,
  profileBtn: css`
    width: 42px; height: 42px; border-radius: 50%;
    background: rgba(255,255,255,0.18); border: 2px solid rgba(255,255,255,0.4);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 22px; transition: background 0.15s ease;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  body: css`
    flex: 1; overflow-y: auto; padding: 14px 14px 90px;
    @media (min-width: 900px) {
      display: grid; grid-template-columns: 1fr 1fr;
      gap: 16px; padding: 20px 24px 24px; align-items: start;
    }
  `,
  calendarWrap: css`margin-bottom: 14px;`,
  legend: css`
    display: flex; gap: 16px; flex-wrap: wrap;
    padding: 10px 16px 8px; background: ${C.white};
    border-radius: 14px; margin-bottom: 14px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  `,
  legendItem: css`display: flex; align-items: center; gap: 5px; font-size: 11px; color: #666;`,
  legendDot: (color, bg, dashed) => css`
    width: 14px; height: 14px; border-radius: 4px; background: ${bg};
    border: ${dashed ? "2px dashed #ccc" : `2px solid ${color}`};
  `,
  dayPanel: css`
    background: ${C.white}; border-radius: 18px;
    padding: 16px; box-shadow: 0 4px 14px rgba(79,106,245,0.09); margin-bottom: 14px;
  `,
  dayPanelTitle: css`
    font-size: 14px; font-weight: 800; color: ${C.text};
    margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid ${C.border};
  `,
  noShiftMsg: css`text-align: center; padding: 20px 10px; font-size: 13px; color: ${C.muted};`,
  // ── pending request display in day panel ─────────────────
  pendingCard: css`
    background: #fef3c7; border-radius: 14px; padding: 14px 16px;
    margin-bottom: 10px; border-left: 4px solid #f59e0b;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  `,
  pendingLabel: css`font-size: 12px; font-weight: 800; color: #92400e; margin-bottom: 4px;`,
  pendingSlot: css`font-size: 13px; font-weight: 800; color: #78350f;`,
  pendingSub: css`font-size: 11px; color: #b45309; margin-top: 4px;`,
  shiftCard: (denied) => css`
    background: ${denied ? C.redBg : "#f8f9ff"};
    border-radius: 14px; padding: 14px 16px; margin-bottom: 10px;
    border-left: 4px solid ${denied ? C.red : C.primary};
    box-shadow: 0 2px 8px rgba(0,0,0,0.06); cursor: pointer;
    transition: box-shadow 0.15s ease, transform 0.1s ease;
    &:hover { box-shadow: 0 4px 16px rgba(79,106,245,0.15); transform: translateY(-1px); }
  `,
  shiftRow: css`display: flex; justify-content: space-between; align-items: center;`,
  shiftLeft: css`flex: 1;`,
  shiftMeta: css`font-size: 12px; color: #888; margin-top: 3px;`,
  shiftStatus: (denied) => css`
    font-size: 11px; font-weight: 800; margin-top: 5px;
    color: ${denied ? C.red : C.primary};
  `,
  viewDetail: css`font-size: 11px; color: ${C.primary}; font-weight: 700; margin-top: 5px;`,
  denyBtn: css`
    padding: 8px 16px; border-radius: 10px;
    border: 1.5px solid ${C.red}; background: transparent;
    color: ${C.red}; font-size: 12px; font-weight: 800;
    cursor: pointer; font-family: inherit; flex-shrink: 0;
    &:hover { background: ${C.redBg}; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,
  undoBtn: css`
    padding: 8px 14px; border-radius: 10px; border: none;
    background: ${C.primaryLight}; color: ${C.primary};
    font-size: 12px; font-weight: 800; cursor: pointer;
    font-family: inherit; flex-shrink: 0;
    &:hover { opacity: 0.85; }
  `,
  requestCard: css`
    background: ${C.white}; border-radius: 14px; padding: 12px 16px; margin-top: 10px;
    border-left: 4px dashed #ccc; box-shadow: 0 1px 6px rgba(0,0,0,0.04);
    display: flex; justify-content: space-between; align-items: center;
  `,
  freeDayName: css`font-size: 13px; font-weight: 700; color: #555;`,
  freeDaySub: css`font-size: 11px; color: #bbb; margin-top: 2px;`,
  requestBtn: css`
    background: ${C.primary}; color: #fff; border: none;
    font-size: 12px; font-weight: 800; border-radius: 10px;
    padding: 9px 14px; cursor: pointer; font-family: inherit;
    box-shadow: 0 3px 8px rgba(79,106,245,0.25); flex-shrink: 0;
    &:hover { opacity: 0.88; }
  `,
  loadingText: css`text-align: center; padding: 30px 0; font-size: 13px; color: ${C.sub};`,
  errorBox: css`
    padding: 12px 14px; border-radius: 12px; font-size: 13px;
    background: #fff3e0; border: 1px solid #ffe0b2; color: #bf360c; margin-bottom: 12px;
  `,
  overlay: css`
    position: fixed; inset: 0; background: rgba(0,0,0,0.45);
    z-index: 200; display: flex; align-items: flex-end; justify-content: center;
  `,
  modal: css`
    background: ${C.white}; border-radius: 24px 24px 0 0;
    padding: 24px 20px 36px; width: 100%; max-width: 480px;
    box-shadow: 0 -8px 32px rgba(0,0,0,0.15);
    animation: slideUp 0.25s ease;
    @keyframes slideUp {
      from { transform: translateY(100%); opacity: 0; }
      to   { transform: translateY(0);    opacity: 1; }
    }
  `,
  modalHandle: css`
    width: 40px; height: 4px; border-radius: 2px; background: #ddd; margin: 0 auto 18px;
  `,
  modalTitle: css`font-size: 17px; font-weight: 800; color: ${C.text}; margin-bottom: 4px;`,
  modalDate: css`
    font-size: 13px; color: ${C.primary}; font-weight: 700;
    background: ${C.primaryLight}; padding: 6px 12px;
    border-radius: 8px; margin-bottom: 16px; display: inline-block;
  `,
  slotLabel: css`font-size: 13px; font-weight: 700; color: ${C.text}; margin-bottom: 10px;`,
  slotBtn: (active) => css`
    width: 100%; padding: 12px 14px; border-radius: 12px; text-align: left;
    font-size: 13px; font-weight: 700; cursor: pointer; margin-bottom: 8px;
    font-family: inherit; transition: all 0.15s ease;
    border: ${active ? `2px solid ${C.primary}` : `1.5px solid ${C.border}`};
    background: ${active ? C.primaryLight : C.white};
    color: ${active ? C.primary : C.text};
  `,
  noteLabel: css`font-size: 13px; font-weight: 700; color: ${C.text}; margin-bottom: 6px; margin-top: 4px;`,
  noteInput: css`
    width: 100%; padding: 10px 14px; border-radius: 12px;
    border: 1.5px solid ${C.border}; font-size: 13px; font-family: inherit;
    resize: none; outline: none; background: ${C.bg}; color: ${C.text}; margin-bottom: 16px;
    &:focus { border-color: ${C.primary}; }
  `,
  modalBtns: css`display: flex; gap: 10px;`,
  cancelBtn: css`
    flex: 1; padding: 13px 0; border-radius: 14px;
    border: 1.5px solid ${C.border}; background: ${C.white};
    font-size: 14px; font-weight: 700; color: ${C.sub}; cursor: pointer; font-family: inherit;
  `,
  submitBtn: css`
    flex: 2; padding: 13px 0; border-radius: 14px; border: none;
    background: ${C.primary}; color: #fff; font-size: 14px; font-weight: 700;
    cursor: pointer; font-family: inherit;
    box-shadow: 0 4px 12px rgba(79,106,245,0.3);
    &:disabled { opacity: 0.55; cursor: not-allowed; }
  `,
  successBox: css`
    padding: 14px; border-radius: 14px; text-align: center;
    background: ${C.greenBg}; border: 2px solid ${C.green}; margin-bottom: 16px;
  `,
  bottomNav: css`
    position: sticky; bottom: 0; display: flex; justify-content: space-around;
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

export default function Home() {
  const navigate = useNavigate();
  const [unreadCount] = useUnreadCount();

  const todayStr = toDateStr(new Date());
  const [selectedDate,  setSelectedDate]  = useState(todayStr);
  const [calendarDate,  setCalendarDate]  = useState(new Date());
  // acceptedShifts — from getShifts (accepted only, has shift rows)
  const [shifts,        setShifts]        = useState([]);
  // pendingRequests — from getMyRequests (pending, no shift row yet)
  const [pending,       setPending]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState("");
  const [denying,       setDenying]       = useState(null);
  const [modalOpen,     setModalOpen]     = useState(false);
  const [modalDate,     setModalDate]     = useState("");
  const [selectedSlot,  setSelectedSlot]  = useState(null);
  const [note,          setNote]          = useState("");
  const [submitting,    setSubmitting]    = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const name = localStorage.getItem("name") || "Student";

  // ── Fetch both accepted shifts AND pending requests ───────
  // This is the key change: we need two data sources so the
  // calendar can show pending (amber) and accepted (blue) dots.
  const fetchData = useCallback(async () => {
    setError("");
    try {
      const [shiftRes, reqRes] = await Promise.all([
        fetch(`${API_BASE}/?action=getShifts`,     { credentials: "include" }),
        fetch(`${API_BASE}/?action=getMyRequests&status=pending`, { credentials: "include" }),
      ]);
      if (shiftRes.status === 401) { navigate("/login", { replace: true }); return; }
      const shiftData = await shiftRes.json();
      const reqData   = await reqRes.json();
      setShifts(Array.isArray(shiftData) ? shiftData : []);
      setPending(Array.isArray(reqData)  ? reqData   : []);
    } catch {
      setError("Failed to load shifts. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { setLoading(true); fetchData(); }, [fetchData]);

  // Re-fetch when tab becomes visible — handles returning from
  // ManageRequests after employer accepts, updating the dot instantly.
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") fetchData();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [fetchData]);

  // ── Student denies an assigned shift ─────────────────────
  async function handleDeny(e, shiftId) {
    e.stopPropagation();
    setDenying(shiftId);
    setShifts(prev => prev.map(s =>
      s.shift_id === shiftId ? { ...s, request_status: "denied" } : s
    ));
    try {
      await fetch(`${API_BASE}/?action=updateRequest`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ shift_id: shiftId, status: "denied" }),
      });
    } catch {
      setShifts(prev => prev.map(s =>
        s.shift_id === shiftId ? { ...s, request_status: "accepted" } : s
      ));
      setError("Failed to deny shift. Please try again.");
    } finally { setDenying(null); }
  }

  async function handleUndo(e, shiftId) {
    e.stopPropagation();
    setDenying(shiftId);
    setShifts(prev => prev.map(s =>
      s.shift_id === shiftId ? { ...s, request_status: "accepted" } : s
    ));
    try {
      await fetch(`${API_BASE}/?action=updateRequest`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ shift_id: shiftId, status: "accepted" }),
      });
    } catch {
      setShifts(prev => prev.map(s =>
        s.shift_id === shiftId ? { ...s, request_status: "denied" } : s
      ));
      setError("Failed to undo. Please try again.");
    } finally { setDenying(null); }
  }

  function openModal(dateStr) {
    setModalDate(dateStr); setSelectedSlot(null);
    setNote(""); setSubmitSuccess(false); setModalOpen(true);
  }
  function closeModal() {
    setModalOpen(false); setSelectedSlot(null);
    setNote(""); setSubmitSuccess(false);
  }

  async function handleSubmitRequest() {
    if (selectedSlot === null) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/?action=submitRequest`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          date:      modalDate,
          time_slot: TIME_SLOTS[selectedSlot],
          note:      note.trim(),
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.message || "Failed to submit request.");
        closeModal();
        return;
      }
      setSubmitSuccess(true);
      // Re-fetch so the pending dot appears on the calendar immediately
      await fetchData();
      setTimeout(() => closeModal(), 1500);
    } catch {
      setError("Failed to submit request. Please try again.");
      closeModal();
    } finally { setSubmitting(false); }
  }

  // ── Calendar tile helpers ─────────────────────────────────
  // Priority: accepted (blue) > denied (red) > pending (amber)
  function tileClassName({ date, view }) {
    if (view !== "month") return null;
    const str     = toDateStr(date);
    const shift   = shifts.find(s => s.date === str);
    const isPend  = pending.some(r => r.date === str);

    if (shift) {
      return shift.request_status === "denied" ? "shift-denied" : "shift-day";
    }
    if (isPend) return "shift-pending";
    return null;
  }

  function tileContent({ date, view }) {
    if (view !== "month") return null;
    const str    = toDateStr(date);
    const shift  = shifts.find(s => s.date === str);
    const isPend = pending.some(r => r.date === str);

    const color = shift
      ? (shift.request_status === "denied" ? C.red : C.primary)
      : isPend ? "#f59e0b" : null;

    if (!color) return null;
    return (
      <div style={{
        width: 6, height: 6, borderRadius: "50%",
        margin: "2px auto 0", background: color,
      }} />
    );
  }

  // ── Day panel data ────────────────────────────────────────
  const selShifts  = shifts.filter(s => s.date === selectedDate);
  const selPending = pending.filter(r => r.date === selectedDate);
  const hasPending = selPending.length > 0;
  // Don't show "+ Request" if there's already a pending request or shift
  const canRequest = selShifts.length === 0 && !hasPending;

  return (
    <div css={s.page}>
      <Global styles={calendarOverride} />

      <div css={s.header}>
        <div css={s.headerLeft}>
          <span css={s.greeting}>Hello, {name} 👋</span>
          <span css={s.headerTitle}>My Shift Calendar</span>
        </div>
        <div css={s.profileBtn} onClick={() => navigate("/profile")}>👤</div>
      </div>

      <div css={s.body}>
        <div>
          {error   && <div css={s.errorBox}>{error}</div>}
          {loading && <div css={s.loadingText}>Loading shifts…</div>}
          {!loading && (
            <>
              <div css={s.calendarWrap}>
                <Calendar
                  value={new Date(selectedDate + "T00:00:00")}
                  onChange={(date) => setSelectedDate(toDateStr(date))}
                  activeStartDate={calendarDate}
                  onActiveStartDateChange={({ activeStartDate }) =>
                    setCalendarDate(activeStartDate)
                  }
                  tileClassName={tileClassName}
                  tileContent={tileContent}
                  showNeighboringMonth
                  prevLabel="‹" nextLabel="›"
                  prev2Label={null} next2Label={null}
                />
              </div>
              <div css={s.legend}>
                {[
                  [C.primary,  C.white,        false, "Assigned shift"],
                  ["#f59e0b",  "#fef3c7",       false, "Pending request"],
                  [C.red,      C.redBg,         false, "Shift denied"],
                  ["#ccc",     C.white,         true,  "Free day"],
                ].map(([color, bg, dashed, label]) => (
                  <div key={label} css={s.legendItem}>
                    <div css={s.legendDot(color, bg, dashed)} />{label}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {!loading && (
          <div css={s.dayPanel}>
            <div css={s.dayPanelTitle}>📅 {formatDateLong(selectedDate)}</div>

            {/* Accepted / denied shifts */}
            {selShifts.map(shift => {
              const denied = shift.request_status === "denied";
              return (
                <div key={shift.shift_id} css={s.shiftCard(denied)}
                  onClick={() => navigate(`/shift/${shift.shift_id}`)}>
                  <div css={s.shiftRow}>
                    <div css={s.shiftLeft}>
                      <div css={s.shiftMeta}>🕘 {shift.start_time} – {shift.end_time}</div>
                      <div css={s.shiftMeta}>📍 {shift.location}</div>
                      {shift.position    && <div css={s.shiftMeta}>👔 {shift.position}</div>}
                      {shift.business_name && <div css={s.shiftMeta}>🏢 {shift.business_name}</div>}
                      {denied
                        ? <div css={s.shiftStatus(true)}>❌ You declined this shift</div>
                        : <div css={s.viewDetail}>View details →</div>}
                    </div>
                    {!denied ? (
                      <button css={s.denyBtn}
                        disabled={denying === shift.shift_id}
                        onClick={(e) => handleDeny(e, shift.shift_id)}>
                        {denying === shift.shift_id ? "…" : "❌ Deny"}
                      </button>
                    ) : (
                      <button css={s.undoBtn}
                        disabled={denying === shift.shift_id}
                        onClick={(e) => handleUndo(e, shift.shift_id)}>
                        Undo
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Pending requests — awaiting employer decision */}
            {selPending.map(req => (
              <div key={req.request_id} css={s.pendingCard}>
                <div css={s.pendingLabel}>⏳ Request Pending</div>
                <div css={s.pendingSlot}>🕘 {req.time_slot}</div>
                <div css={s.pendingSub}>Waiting for employer to confirm</div>
              </div>
            ))}

            {/* Free day — offer + Request only if no shift or pending */}
            {canRequest && (
              <div css={s.noShiftMsg}>
                No shift on this day.
                <div css={s.requestCard}>
                  <div>
                    <div css={s.freeDayName}>Free day</div>
                    <div css={s.freeDaySub}>Tap to request a preferred shift</div>
                  </div>
                  <button css={s.requestBtn} onClick={() => openModal(selectedDate)}>
                    + Request
                  </button>
                </div>
              </div>
            )}

            {/* No content at all */}
            {selShifts.length === 0 && selPending.length === 0 && !canRequest && null}
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <nav css={s.bottomNav}>
        {[
          ["🗓️", "Home",          true,  "/home"],
          ["📋", "Requests",      false, "/my-requests"],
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

      {/* Request modal */}
      {modalOpen && (
        <div css={s.overlay} onClick={closeModal}>
          <div css={s.modal} onClick={e => e.stopPropagation()}>
            <div css={s.modalHandle} />
            {submitSuccess ? (
              <div css={s.successBox}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#2e7d32" }}>
                  Request Submitted!
                </div>
                <div style={{ fontSize: 13, color: C.sub, marginTop: 4 }}>
                  Your employer will be notified.
                </div>
              </div>
            ) : (
              <>
                <div css={s.modalTitle}>Request a Shift</div>
                <div css={s.modalDate}>📅 {formatDateLong(modalDate)}</div>
                <div css={s.slotLabel}>Select Preferred Time Slot</div>
                {TIME_SLOTS.map((slot, i) => (
                  <button key={i} css={s.slotBtn(selectedSlot === i)}
                    onClick={() => setSelectedSlot(i)}>
                    {selectedSlot === i ? "✓ " : ""}{slot}
                  </button>
                ))}
                <div css={s.noteLabel}>Additional Note (Optional)</div>
                <textarea css={s.noteInput} rows={3}
                  placeholder="e.g. I am available all day, prefer morning..."
                  value={note} onChange={e => setNote(e.target.value)} />
                <div css={s.modalBtns}>
                  <button css={s.cancelBtn} onClick={closeModal}>Cancel</button>
                  <button css={s.submitBtn} onClick={handleSubmitRequest}
                    disabled={selectedSlot === null || submitting}>
                    {submitting ? "Submitting…" : "Submit Request"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}