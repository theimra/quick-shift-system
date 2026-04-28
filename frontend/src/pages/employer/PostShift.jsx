/** @jsxImportSource @emotion/react */
// src/pages/employer/PostShift.jsx
// ─── Employer – Assign Shifts to Students ────────────────────

import { useState, useEffect } from "react";
import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import C from "../../constants/colors";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const POSITIONS = ["Barista", "Cashier", "Waiter", "Chef", "Manager", "Other"];

const TIME_OPTIONS = [
  "6:00 AM", "6:30 AM", "7:00 AM", "7:30 AM", "8:00 AM", "8:30 AM",
  "9:00 AM", "9:30 AM", "10:00 AM","10:30 AM","11:00 AM","11:30 AM",
  "12:00 PM","12:30 PM","1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
  "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM",
  "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM",
  "9:00 PM", "9:30 PM", "10:00 PM",
];

// ── Mock staff list (remove when PHP ready) ───────────────────
const MOCK_STUDENTS = [
  { user_id: 3, name: "Sarah Johnson", student_id: "W25038002" },
  { user_id: 4, name: "Jake Brown",    student_id: "W25012345" },
  { user_id: 5, name: "Emma Wilson",   student_id: "W25067890" },
];

// ─── Styles ──────────────────────────────────────────────────
const s = {
  page: css`
    display: flex; flex-direction: column;
    min-height: 100vh; background: #f5f7ff;
  `,
  header: css`
    background: ${C.primary}; padding: 16px 18px 14px;
    display: flex; align-items: center; gap: 12px;
  `,
  backBtn: css`
    width: 34px; height: 34px; border-radius: 10px;
    background: rgba(255,255,255,0.18); border: none;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 16px; color: #fff;
    font-family: inherit; transition: background 0.15s ease;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  headerTitle: css`font-size: 17px; font-weight: 800; color: #fff;`,

  // ── Responsive body ───────────────────────────────────────
  body: css`
    flex: 1; overflow-y: auto;
    padding: 16px 16px 40px;
    display: flex; flex-direction: column; gap: 14px;

    @media (min-width: 900px) {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      padding: 24px;
      align-items: start;
    }
  `,

  // ── Card ──────────────────────────────────────────────────
  card: css`
    background: ${C.white}; border-radius: 18px;
    padding: 18px; box-shadow: 0 4px 14px rgba(79,106,245,0.09);
  `,
  cardTitle: css`
    font-size: 14px; font-weight: 800; color: ${C.text};
    margin-bottom: 14px; padding-bottom: 10px;
    border-bottom: 1px solid ${C.border};
    display: flex; align-items: center; gap: 8px;
  `,
  formGap: css`display: flex; flex-direction: column; gap: 14px;`,

  // ── Field ─────────────────────────────────────────────────
  fieldWrap: css`display: flex; flex-direction: column; gap: 6px;`,
  fieldLabel: css`font-size: 12px; font-weight: 700; color: ${C.sub};`,
  input: css`
    padding: 11px 14px; border-radius: 12px;
    border: 1.5px solid ${C.border}; background: ${C.bg};
    color: ${C.text}; font-size: 14px; font-family: inherit;
    outline: none; width: 100%; box-sizing: border-box;
    transition: border-color 0.15s ease;
    &:focus { border-color: ${C.primary}; box-shadow: 0 0 0 3px rgba(79,106,245,0.1); }
    &:disabled { opacity: 0.55; cursor: not-allowed; }
  `,
  select: css`
    padding: 11px 14px; border-radius: 12px;
    border: 1.5px solid ${C.border}; background: ${C.bg};
    color: ${C.text}; font-size: 14px; font-family: inherit;
    outline: none; width: 100%; box-sizing: border-box;
    cursor: pointer; appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath fill='%23666' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 14px center;
    &:focus { border-color: ${C.primary}; }
    &:disabled { opacity: 0.55; }
  `,
  timeRow: css`display: flex; gap: 10px;`,
  timeField: css`flex: 1;`,
  textarea: css`
    padding: 11px 14px; border-radius: 12px;
    border: 1.5px solid ${C.border}; background: ${C.bg};
    color: ${C.text}; font-size: 14px; font-family: inherit;
    outline: none; width: 100%; box-sizing: border-box;
    resize: vertical; min-height: 80px;
    &:focus { border-color: ${C.primary}; }
    &:disabled { opacity: 0.55; }
  `,

  // ── Student selector ──────────────────────────────────────
  studentList: css`
    display: flex; flex-direction: column; gap: 8px;
  `,
  studentItem: (selected) => css`
    display: flex; align-items: center; gap: 12px;
    padding: 12px 14px; border-radius: 14px; cursor: pointer;
    border: ${selected ? `2px solid ${C.primary}` : `1.5px solid ${C.border}`};
    background: ${selected ? C.primaryLight : C.white};
    transition: all 0.15s ease;
    &:hover { border-color: ${C.primary}; }
  `,
  studentAvatar: (selected) => css`
    width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
    background: ${selected ? C.primary : "#e0e0e0"};
    color: ${selected ? "#fff" : C.sub};
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; font-weight: 800;
    transition: all 0.15s ease;
  `,
  studentInfo: css`flex: 1;`,
  studentName: (selected) => css`
    font-size: 13px; font-weight: 800;
    color: ${selected ? C.primary : C.text};
  `,
  studentId: css`font-size: 11px; color: ${C.muted}; margin-top: 1px;`,
  checkMark: (selected) => css`
    width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
    border: ${selected ? "none" : `1.5px solid ${C.border}`};
    background: ${selected ? C.primary : "transparent"};
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; color: #fff;
    transition: all 0.15s ease;
  `,
  selectAllRow: css`
    display: flex; justify-content: space-between;
    align-items: center; margin-bottom: 10px;
  `,
  selectAllBtn: css`
    font-size: 12px; font-weight: 700; color: ${C.primary};
    background: ${C.primaryLight}; border: none; border-radius: 8px;
    padding: 5px 12px; cursor: pointer; font-family: inherit;
    &:hover { opacity: 0.85; }
  `,
  selectedCount: css`font-size: 12px; color: ${C.sub}; font-weight: 600;`,

  // ── Submit button ─────────────────────────────────────────
  submitBtn: css`
    width: 100%; padding: 14px; border-radius: 14px; border: none;
    background: ${C.primary}; color: #fff; font-size: 15px;
    font-weight: 800; cursor: pointer; font-family: inherit;
    box-shadow: 0 4px 14px rgba(79,106,245,0.3);
    transition: opacity 0.15s ease;
    &:hover { opacity: 0.9; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }

    @media (min-width: 900px) {
      grid-column: 1 / 3;
    }
  `,

  // ── Status ────────────────────────────────────────────────
  errorBox: css`
    padding: 12px 14px; border-radius: 12px; font-size: 13px;
    background: #fff3e0; border: 1px solid #ffe0b2; color: #bf360c;
    @media (min-width: 900px) { grid-column: 1 / 3; }
  `,
  successBox: css`
    padding: 20px; border-radius: 16px; text-align: center;
    background: ${C.greenBg}; border: 2px solid ${C.green};
    @media (min-width: 900px) { grid-column: 1 / 3; }
  `,
  loadingText: css`
    text-align: center; padding: 40px; font-size: 13px; color: ${C.sub};
    @media (min-width: 900px) { grid-column: 1 / 3; }
  `,
};

// ─── Component ───────────────────────────────────────────────
export default function PostShift() {
  const navigate = useNavigate();

  const [students,      setStudents]      = useState([]);
  const [selectedIds,   setSelectedIds]   = useState([]);
  const [loadingStaff,  setLoadingStaff]  = useState(true);
  const [submitting,    setSubmitting]    = useState(false);
  const [success,       setSuccess]       = useState(false);
  const [error,         setError]         = useState("");

  const [form, setForm] = useState({
    date:      "",
    startTime: "",
    endTime:   "",
    location:  localStorage.getItem("company") || "",
    position:  "",
    notes:     "",
  });

  function setF(k, v) {
    setForm(f => ({ ...f, [k]: v }));
    if (error) setError("");
  }

  // ── Fetch staff list ──────────────────────────────────────
  useEffect(() => {
    (async () => {
      setLoadingStaff(true);
      try {
        const res = await fetch(
          `${API_BASE}/?action=getStudents`,
          { credentials: "include" }
        );
        if (res.status === 401) { navigate("/login", { replace: true }); return; }
        const data = await res.json();
        setStudents(Array.isArray(data) ? data : []);
      
        } catch {
          setError("Failed to load staff list. Please try again.");
        }
        finally {
        setLoadingStaff(false);
      }
    })();
  }, [navigate]);

  // ── Toggle student selection ──────────────────────────────
  function toggleStudent(id) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    setSelectedIds(prev =>
      prev.length === students.length ? [] : students.map(s => s.user_id)
    );
  }

  // ── Validate ──────────────────────────────────────────────
  function validate() {
    if (selectedIds.length === 0) return "Please select at least one student.";
    if (!form.date)      return "Please select a date.";
    if (!form.startTime) return "Please select a start time.";
    if (!form.endTime)   return "Please select an end time.";
    if (!form.position)  return "Please select a position.";

    // Check date is not in the past
    const today = new Date(); today.setHours(0,0,0,0);
    const picked = new Date(form.date);
    if (picked < today) return "Cannot assign a shift in the past.";

    return null;
  }

  // ── Submit ────────────────────────────────────────────────
  async function handleSubmit() {
    const err = validate();
    if (err) { setError(err); return; }

    setSubmitting(true); setError("");
    try {
      const res = await fetch(`${API_BASE}/?action=postShift`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          student_ids: selectedIds,
          date:        form.date,
          start_time:  form.startTime,
          end_time:    form.endTime,
          location:    form.location,
          position:    form.position,
          notes:       form.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Failed to post shift."); return; }

      setSuccess(true);
      // Reset after 2s then go back
      setTimeout(() => {
        navigate("/employer/home");
      }, 2000);

    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // ── Today's date for min attribute ────────────────────────
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div css={s.page}>

      {/* Header */}
      <div css={s.header}>
        <button css={s.backBtn} onClick={() => navigate(-1)}>←</button>
        <span css={s.headerTitle}>Assign a Shift</span>
      </div>

      <div css={s.body}>

        {success ? (
          <div css={s.successBox}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "#2e7d32", marginBottom: 4 }}>
              Shift Assigned!
            </div>
            <div style={{ fontSize: 13, color: C.sub }}>
              {selectedIds.length} student{selectedIds.length > 1 ? "s have" : " has"} been
              notified. Redirecting…
            </div>
          </div>
        ) : (
          <>
            {error && <div css={s.errorBox}>{error}</div>}

            {/* ── LEFT: Select Staff ─────────────────────── */}
            <div css={s.card}>
              <div css={s.cardTitle}>
                👥 Select Staff
              </div>

              {loadingStaff ? (
                <div css={s.loadingText}>Loading staff…</div>
              ) : students.length === 0 ? (
                <div style={{ fontSize: 13, color: C.muted, textAlign: "center", padding: 16 }}>
                  No students registered yet.
                </div>
              ) : (
                <>
                  <div css={s.selectAllRow}>
                    <span css={s.selectedCount}>
                      {selectedIds.length} of {students.length} selected
                    </span>
                    <button css={s.selectAllBtn} onClick={toggleSelectAll}>
                      {selectedIds.length === students.length ? "Deselect All" : "Select All"}
                    </button>
                  </div>

                  <div css={s.studentList}>
                    {students.map(student => {
                      const isSel = selectedIds.includes(student.user_id);
                      return (
                        <div key={student.user_id}
                          css={s.studentItem(isSel)}
                          onClick={() => toggleStudent(student.user_id)}>
                          <div css={s.studentAvatar(isSel)}>
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                          <div css={s.studentInfo}>
                            <div css={s.studentName(isSel)}>{student.name}</div>
                            <div css={s.studentId}>{student.student_id}</div>
                          </div>
                          <div css={s.checkMark(isSel)}>
                            {isSel ? "✓" : ""}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* ── RIGHT: Shift Details ───────────────────── */}
            <div css={s.card}>
              <div css={s.cardTitle}>
                📋 Shift Details
              </div>
              <div css={s.formGap}>

                {/* Date */}
                <div css={s.fieldWrap}>
                  <span css={s.fieldLabel}>Date *</span>
                  <input
                    css={s.input} type="date"
                    min={todayStr}
                    value={form.date}
                    onChange={e => setF("date", e.target.value)}
                    disabled={submitting}
                  />
                </div>

                {/* Start + End Time */}
                <div css={s.timeRow}>
                  <div css={[s.fieldWrap, s.timeField]}>
                    <span css={s.fieldLabel}>Start Time *</span>
                    <select css={s.select} value={form.startTime}
                      onChange={e => setF("startTime", e.target.value)}
                      disabled={submitting}>
                      <option value="">Select…</option>
                      {TIME_OPTIONS.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div css={[s.fieldWrap, s.timeField]}>
                    <span css={s.fieldLabel}>End Time *</span>
                    <select css={s.select} value={form.endTime}
                      onChange={e => setF("endTime", e.target.value)}
                      disabled={submitting}>
                      <option value="">Select…</option>
                      {TIME_OPTIONS.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Location */}
                <div css={s.fieldWrap}>
                  <span css={s.fieldLabel}>Location</span>
                  <input css={s.input} type="text"
                    placeholder="e.g. Coffee House, City Centre"
                    value={form.location}
                    onChange={e => setF("location", e.target.value)}
                    disabled={submitting}
                  />
                </div>

                {/* Position */}
                <div css={s.fieldWrap}>
                  <span css={s.fieldLabel}>Position *</span>
                  <select css={s.select} value={form.position}
                    onChange={e => setF("position", e.target.value)}
                    disabled={submitting}>
                    <option value="">Select position…</option>
                    {POSITIONS.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Notes */}
                <div css={s.fieldWrap}>
                  <span css={s.fieldLabel}>Notes (Optional)</span>
                  <textarea css={s.textarea}
                    placeholder="e.g. Please arrive 10 minutes early. Uniform required."
                    value={form.notes}
                    onChange={e => setF("notes", e.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button css={s.submitBtn} onClick={handleSubmit} disabled={submitting || loadingStaff}>
              {submitting
                ? "Assigning…"
                : selectedIds.length > 0
                ? `Assign Shift to ${selectedIds.length} Student${selectedIds.length > 1 ? "s" : ""}`
                : "Assign Shift"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}