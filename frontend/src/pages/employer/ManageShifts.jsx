/** @jsxImportSource @emotion/react */
// src/pages/employer/ManageShifts.jsx
// ─── Employer – View, Edit and Delete Posted Shifts ──────────

import { useState, useEffect } from "react";
import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import C from "../../constants/colors";
import useUnreadCount from "../../hooks/useUnreadCount";
import usePendingCount from "../../hooks/usePendingCount";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const POSITIONS    = ["Barista", "Cashier", "Waiter", "Chef", "Manager", "Other"];
const TIME_OPTIONS = [
  "6:00 AM","6:30 AM","7:00 AM","7:30 AM","8:00 AM","8:30 AM",
  "9:00 AM","9:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM",
  "12:00 PM","12:30 PM","1:00 PM","1:30 PM","2:00 PM","2:30 PM",
  "3:00 PM","3:30 PM","4:00 PM","4:30 PM","5:00 PM","5:30 PM",
  "6:00 PM","6:30 PM","7:00 PM","7:30 PM","8:00 PM","8:30 PM",
  "9:00 PM","9:30 PM","10:00 PM",
];
const FILTERS = ["All", "Open", "Filled", "Cancelled"];
const STATUS_CONFIG = {
  open:      { label: "Open",      color: C.primary, bg: C.primaryLight },
  filled:    { label: "Assigned",  color: C.green,   bg: C.greenBg      },
  cancelled: { label: "Cancelled", color: C.red,     bg: C.redBg        },
};

function formatDate(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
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
  newBtn: css`
    padding: 8px 14px; border-radius: 10px; border: none;
    background: rgba(255,255,255,0.2); color: #fff;
    font-size: 13px; font-weight: 800; cursor: pointer; font-family: inherit;
    &:hover { background: rgba(255,255,255,0.3); }
  `,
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
    background: #fff3e0; border: 1px solid #ffe0b2; color: #bf360c; margin-bottom: 12px;
    @media (min-width: 900px) { grid-column: 1 / -1; }
  `,
  emptyBox: css`
    text-align: center; padding: 50px 20px; background: ${C.white};
    border-radius: 18px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    @media (min-width: 900px) { grid-column: 1 / -1; }
  `,
  emptyIcon: css`font-size: 44px; margin-bottom: 12px;`,
  emptyTitle: css`font-size: 15px; font-weight: 800; color: ${C.text}; margin-bottom: 6px;`,
  emptySub: css`font-size: 13px; color: ${C.sub};`,
  card: css`
    background: ${C.white}; border-radius: 16px; overflow: hidden;
    box-shadow: 0 2px 10px rgba(0,0,0,0.07); margin-bottom: 12px;
    @media (min-width: 900px) { margin-bottom: 0; }
  `,
  cardTop: (status) => css`
    height: 5px;
    background: ${status === "filled" ? C.green : status === "cancelled" ? C.red : C.primary};
  `,
  cardBody: css`padding: 14px 16px;`,
  cardHeader: css`
    display: flex; justify-content: space-between;
    align-items: flex-start; margin-bottom: 10px;
  `,
  cardDate: css`font-size: 14px; font-weight: 800; color: ${C.text};`,
  statusBadge: (status) => css`
    font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 20px;
    background: ${STATUS_CONFIG[status]?.bg   ?? C.primaryLight};
    color:      ${STATUS_CONFIG[status]?.color ?? C.primary};
  `,
  infoRow: css`display: flex; align-items: center; gap: 6px; font-size: 12px; color: #888; margin-bottom: 5px;`,
  positionBadge: css`
    display: inline-block; margin-top: 4px; font-size: 11px; font-weight: 800;
    padding: 3px 10px; border-radius: 20px; background: ${C.primaryLight}; color: ${C.primary};
  `,
  studentRow: css`
    display: flex; align-items: center; gap: 6px; margin-top: 8px;
    padding-top: 8px; border-top: 1px solid #f0f0f0; font-size: 12px; color: ${C.sub};
  `,
  reqCount: css`display: flex; align-items: center; gap: 4px; margin-top: 6px; font-size: 12px; color: ${C.sub};`,
  cardFooter: css`display: flex; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid #f0f0f0;`,
  editBtn: css`
    flex: 1; padding: 8px 0; border-radius: 10px; border: none;
    background: ${C.primaryLight}; color: ${C.primary}; font-size: 12px;
    font-weight: 800; cursor: pointer; font-family: inherit;
    &:hover { opacity: 0.85; }
    &:disabled { opacity: 0.4; cursor: not-allowed; }
  `,
  deleteBtn: css`
    flex: 1; padding: 8px 0; border-radius: 10px;
    border: 1.5px solid ${C.red}; background: transparent;
    color: ${C.red}; font-size: 12px; font-weight: 800; cursor: pointer; font-family: inherit;
    &:hover { background: ${C.redBg}; }
    &:disabled { opacity: 0.4; cursor: not-allowed; }
  `,
  overlay: css`
    position: fixed; inset: 0; background: rgba(0,0,0,0.45);
    z-index: 200; display: flex; align-items: center; justify-content: center; padding: 16px;
  `,
  modal: css`
    background: ${C.white}; border-radius: 20px; padding: 24px; width: 100%; max-width: 460px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.2);
    animation: fadeIn 0.2s ease;
    @keyframes fadeIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
  `,
  modalTitle: css`font-size: 16px; font-weight: 800; color: ${C.text}; margin-bottom: 16px;`,
  formGap: css`display: flex; flex-direction: column; gap: 12px;`,
  fieldWrap: css`display: flex; flex-direction: column; gap: 5px;`,
  fieldLabel: css`font-size: 12px; font-weight: 700; color: ${C.sub};`,
  input: css`
    padding: 10px 14px; border-radius: 12px; border: 1.5px solid ${C.border};
    background: ${C.bg}; color: ${C.text}; font-size: 14px; font-family: inherit; outline: none;
    &:focus { border-color: ${C.primary}; }
  `,
  select: css`
    padding: 10px 14px; border-radius: 12px; border: 1.5px solid ${C.border};
    background: ${C.bg}; color: ${C.text}; font-size: 14px; font-family: inherit;
    outline: none; width: 100%;
    &:focus { border-color: ${C.primary}; }
  `,
  timeRow: css`display: flex; gap: 10px;`,
  textarea: css`
    padding: 10px 14px; border-radius: 12px; border: 1.5px solid ${C.border};
    background: ${C.bg}; color: ${C.text}; font-size: 14px; font-family: inherit;
    outline: none; width: 100%; resize: vertical; min-height: 70px;
    &:focus { border-color: ${C.primary}; }
  `,
  modalBtns: css`display: flex; gap: 10px; margin-top: 16px;`,
  cancelBtn: css`
    flex: 1; padding: 12px 0; border-radius: 12px;
    border: 1.5px solid ${C.border}; background: ${C.white};
    font-size: 13px; font-weight: 700; color: ${C.sub}; cursor: pointer; font-family: inherit;
  `,
  saveBtn: css`
    flex: 2; padding: 12px 0; border-radius: 12px; border: none;
    background: ${C.primary}; color: #fff; font-size: 13px; font-weight: 800;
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
    font-size: 10px; font-weight: ${active?"800":"normal"};
    color: ${active?C.primary:C.muted};
  `,
  navBadge: css`
    position: absolute; top: -4px; right: -4px;
    width: 16px; height: 16px; border-radius: 50%;
    background: ${C.red}; color: #fff; font-size: 9px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
  `,
};

export default function ManageShifts() {
  const navigate = useNavigate();
  const [unreadCount]  = useUnreadCount();
  const [pendingCount] = usePendingCount();

  const [shifts,    setShifts]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");
  const [filter,    setFilter]    = useState("All");
  const [deleting,  setDeleting]  = useState(null);
  const [editShift, setEditShift] = useState(null);
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true); setError("");
      try {
        const res = await fetch(`${API_BASE}/?action=getShifts&all=1`, { credentials: "include" });
        if (res.status === 401) { navigate("/login", { replace: true }); return; }
        const data = await res.json();
        setShifts(Array.isArray(data) ? data : []);
      } catch {
        setError("Failed to load shifts. Please try again.");
      } finally { setLoading(false); }
    })();
  }, [navigate]);

  async function handleDelete(shiftId) {
    if (!window.confirm("Delete this shift? Students will be notified.")) return;
    setDeleting(shiftId);
    setShifts(prev => prev.filter(s => s.shift_id !== shiftId));
    try {
      await fetch(`${API_BASE}/?action=deleteShift&shift_id=${shiftId}`, {
        method: "DELETE", credentials: "include",
      });
    } catch {
      setError("Failed to delete shift.");
      const res = await fetch(`${API_BASE}/?action=getShifts&all=1`, { credentials: "include" });
      const data = await res.json();
      setShifts(Array.isArray(data) ? data : []);
    } finally { setDeleting(null); }
  }

  function openEdit(shift) {
    setEditShift({
      shift_id:  shift.shift_id,
      date:      shift.date,
      startTime: shift.start_time,
      endTime:   shift.end_time,
      location:  shift.location  ?? "",
      position:  shift.position  ?? "",
      notes:     shift.notes     ?? "",
    });
    setError("");
  }

  async function handleSave() {
    if (!editShift.date || !editShift.startTime || !editShift.endTime) {
      setError("Date, start time and end time are required."); return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/?action=editShift`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          shift_id:   editShift.shift_id,
          date:       editShift.date,
          start_time: editShift.startTime,
          end_time:   editShift.endTime,
          location:   editShift.location,
          position:   editShift.position,
          notes:      editShift.notes,
        }),
      });
      if (!res.ok) { const d = await res.json(); setError(d.message); return; }
      setShifts(prev => prev.map(s =>
        s.shift_id === editShift.shift_id
          ? { ...s, date: editShift.date, start_time: editShift.startTime,
              end_time: editShift.endTime, location: editShift.location,
              position: editShift.position, notes: editShift.notes }
          : s
      ));
      setEditShift(null);
    } catch { setError("Failed to save changes."); }
    finally { setSaving(false); }
  }

  const counts = {
    All:       shifts.length,
    Open:      shifts.filter(s => s.status === "open").length,
    Filled:    shifts.filter(s => s.status === "filled").length,
    Cancelled: shifts.filter(s => s.status === "cancelled").length,
  };
  const filtered = filter === "All"
    ? shifts
    : shifts.filter(s => s.status === filter.toLowerCase());

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div css={s.page}>
      <div css={s.header}>
        <div css={s.headerLeft}>
          <button css={s.backBtn} onClick={() => navigate(-1)}>←</button>
          <span css={s.headerTitle}>My Shifts</span>
        </div>
        <button css={s.newBtn} onClick={() => navigate("/employer/post-shift")}>+ New Shift</button>
      </div>

      <div css={s.filterBar}>
        {FILTERS.map(f => (
          <div key={f} css={s.filterTab(filter === f)} onClick={() => setFilter(f)}>
            {f}{counts[f] > 0 ? ` (${counts[f]})` : ""}
          </div>
        ))}
      </div>

      <div css={s.body}>
        {error   && <div css={s.errorBox}>{error}</div>}
        {loading && <div css={s.loadingText}>Loading shifts…</div>}

        {!loading && filtered.length === 0 && (
          <div css={s.emptyBox}>
            <div css={s.emptyIcon}>📅</div>
            <div css={s.emptyTitle}>No {filter !== "All" ? filter.toLowerCase() : ""} shifts</div>
            <div css={s.emptySub}>
              <span onClick={() => navigate("/employer/post-shift")}
                style={{ color: C.primary, fontWeight: 700, cursor: "pointer" }}>
                + Assign a new shift
              </span>
            </div>
          </div>
        )}

        {!loading && filtered.map(shift => (
          <div key={shift.shift_id} css={s.card}>
            <div css={s.cardTop(shift.status)} />
            <div css={s.cardBody}>
              <div css={s.cardHeader}>
                <div css={s.cardDate}>{formatDate(shift.date)}</div>
                <span css={s.statusBadge(shift.status)}>
                  {STATUS_CONFIG[shift.status]?.label ?? shift.status}
                </span>
              </div>
              <div css={s.infoRow}>🕘 {shift.start_time} – {shift.end_time}</div>
              {shift.location && <div css={s.infoRow}>📍 {shift.location}</div>}
              {shift.position && <span css={s.positionBadge}>{shift.position}</span>}
              {shift.student_name && (
                <div css={s.studentRow}>
                  👤 <strong>{shift.student_name}</strong> — Scheduled
                </div>
              )}
              <div css={s.reqCount}>
                📋 {shift.request_count ?? 0} request{(shift.request_count ?? 0) !== 1 ? "s" : ""}
              </div>
              <div css={s.cardFooter}>
                <button css={s.editBtn}
                  onClick={() => openEdit(shift)}
                  disabled={shift.status === "cancelled" || deleting === shift.shift_id}>
                  ✏️ Edit
                </button>
                <button css={s.deleteBtn}
                  onClick={() => handleDelete(shift.shift_id)}
                  disabled={deleting === shift.shift_id}>
                  {deleting === shift.shift_id ? "Deleting…" : "🗑️ Delete"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Nav — Requests badge shows pending student count */}
      <nav css={s.bottomNav}>
        {[
          ["🏠", "Home",     false, "/employer/home"],
          ["📅", "Shifts",   true,  "/employer/shifts"],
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

      {editShift && (
        <div css={s.overlay} onClick={() => setEditShift(null)}>
          <div css={s.modal} onClick={e => e.stopPropagation()}>
            <div css={s.modalTitle}>✏️ Edit Shift</div>
            <div css={s.formGap}>
              <div css={s.fieldWrap}>
                <span css={s.fieldLabel}>Date *</span>
                <input css={s.input} type="date" min={todayStr}
                  value={editShift.date}
                  onChange={e => setEditShift(p => ({ ...p, date: e.target.value }))} />
              </div>
              <div css={s.timeRow}>
                <div css={s.fieldWrap} style={{ flex: 1 }}>
                  <span css={s.fieldLabel}>Start Time *</span>
                  <select css={s.select} value={editShift.startTime}
                    onChange={e => setEditShift(p => ({ ...p, startTime: e.target.value }))}>
                    {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div css={s.fieldWrap} style={{ flex: 1 }}>
                  <span css={s.fieldLabel}>End Time *</span>
                  <select css={s.select} value={editShift.endTime}
                    onChange={e => setEditShift(p => ({ ...p, endTime: e.target.value }))}>
                    {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div css={s.fieldWrap}>
                <span css={s.fieldLabel}>Location</span>
                <input css={s.input} type="text" placeholder="Location"
                  value={editShift.location}
                  onChange={e => setEditShift(p => ({ ...p, location: e.target.value }))} />
              </div>
              <div css={s.fieldWrap}>
                <span css={s.fieldLabel}>Position</span>
                <select css={s.select} value={editShift.position}
                  onChange={e => setEditShift(p => ({ ...p, position: e.target.value }))}>
                  <option value="">Select…</option>
                  {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div css={s.fieldWrap}>
                <span css={s.fieldLabel}>Notes (Optional)</span>
                <textarea css={s.textarea} placeholder="Add notes…"
                  value={editShift.notes}
                  onChange={e => setEditShift(p => ({ ...p, notes: e.target.value }))} />
              </div>
              {error && <div style={{ fontSize: 12, color: C.red }}>{error}</div>}
            </div>
            <div css={s.modalBtns}>
              <button css={s.cancelBtn} onClick={() => setEditShift(null)}>Cancel</button>
              <button css={s.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}