/** @jsxImportSource @emotion/react */
// src/pages/ShiftDetail.jsx
// ─── View full shift details + Accept / Deny ─────────────────

import { useState, useEffect } from "react";
import { css } from "@emotion/react";
import { useNavigate, useParams } from "react-router-dom";
import C from "../constants/colors";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

// ─── Styles ──────────────────────────────────────────────────
const s = {
  page: css`
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    background: #f5f7ff;
  `,
  header: css`
    background: ${C.primary};
    padding: 16px 18px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
  `,
  backBtn: css`
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.18);
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 18px;
    color: #fff;
    flex-shrink: 0;
    transition: background 0.15s ease;
    &:hover { background: rgba(255, 255, 255, 0.28); }
  `,
  headerTitle: css`
    font-size: 18px;
    font-weight: 800;
    color: #fff;
  `,
  content: css`
    flex: 1;
    padding: 16px 16px 40px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  `,

  // ── Status banner shown after accept / deny ───────────────
  statusBanner: (resp) => css`
    border-radius: 16px;
    padding: 20px;
    text-align: center;
    background: ${resp === "accepted" ? C.greenBg : C.redBg};
    border: 2px solid ${resp === "accepted" ? C.green : C.red};
  `,
  statusIcon: css`
    font-size: 40px;
    margin-bottom: 8px;
  `,
  statusTitle: (resp) => css`
    font-size: 18px;
    font-weight: 800;
    color: ${resp === "accepted" ? "#2e7d32" : "#c62828"};
    margin-bottom: 4px;
  `,
  statusSub: css`
    font-size: 13px;
    color: ${C.sub};
  `,
  undoBtn: css`
    margin-top: 12px;
    display: inline-block;
    font-size: 12px;
    color: ${C.primary};
    font-weight: 700;
    cursor: pointer;
    text-decoration: underline;
    background: none;
    border: none;
    font-family: inherit;
  `,

  // ── Shift detail card ─────────────────────────────────────
  card: css`
    background: ${C.white};
    border-radius: 18px;
    padding: 18px;
    box-shadow: 0 4px 16px rgba(79, 106, 245, 0.08);
  `,
  cardTitle: css`
    font-size: 15px;
    font-weight: 800;
    color: ${C.text};
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid ${C.border};
  `,
  row: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #f4f4f4;
    &:last-of-type { border-bottom: none; }
  `,
  rowLabel: css`
    font-size: 12px;
    color: ${C.sub};
    display: flex;
    align-items: center;
    gap: 6px;
  `,
  rowValue: css`
    font-size: 13px;
    font-weight: 700;
    color: ${C.text};
    text-align: right;
    max-width: 55%;
  `,

  // ── Employer notes ────────────────────────────────────────
  notesCard: css`
    background: ${C.white};
    border-radius: 18px;
    padding: 18px;
    box-shadow: 0 4px 16px rgba(79, 106, 245, 0.08);
  `,
  notesTitle: css`
    font-size: 14px;
    font-weight: 800;
    color: ${C.text};
    margin-bottom: 10px;
  `,
  notesText: css`
    font-size: 13px;
    color: ${C.sub};
    line-height: 1.6;
  `,

  // ── Respond card ──────────────────────────────────────────
  respondCard: css`
    background: ${C.white};
    border-radius: 18px;
    padding: 18px;
    box-shadow: 0 4px 16px rgba(79, 106, 245, 0.08);
  `,
  respondTitle: css`
    font-size: 14px;
    font-weight: 800;
    color: ${C.text};
    margin-bottom: 12px;
  `,
  acceptBtn: css`
    width: 100%;
    padding: 14px;
    border-radius: 14px;
    border: none;
    background: ${C.green};
    color: #fff;
    font-size: 15px;
    font-weight: 800;
    cursor: pointer;
    font-family: inherit;
    margin-bottom: 10px;
    box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
    transition: opacity 0.15s ease;
    &:hover { opacity: 0.9; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,
  denyBtn: css`
    width: 100%;
    padding: 14px;
    border-radius: 14px;
    border: 2px solid ${C.red};
    background: transparent;
    color: ${C.red};
    font-size: 15px;
    font-weight: 800;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s ease, color 0.15s ease;
    &:hover { background: ${C.redBg}; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  `,

  // ── Loading / error ───────────────────────────────────────
  loadingText: css`
    text-align: center;
    padding: 40px 0;
    font-size: 14px;
    color: ${C.sub};
  `,
  errorBox: css`
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 13px;
    background: #fff3e0;
    border: 1px solid #ffe0b2;
    color: #bf360c;
  `,
};

// ─── Component ───────────────────────────────────────────────
export default function ShiftDetail() {
  const navigate      = useNavigate();
  const { shiftId }   = useParams();

  const [shift,    setShift]    = useState(null);
  const [response, setResponse] = useState(null); // "accepted" | "denied" | null
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState("");

  // ── Fetch shift detail ──────────────────────────────────
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_BASE}/?action=getShiftDetail&shift_id=${shiftId}`,
          { credentials: "include" }
        );
        if (res.status === 401) { navigate("/login", { replace: true }); return; }
        const data = await res.json();
        setShift(data);
        if (data?.request_status) setResponse(data.request_status);

        } catch {
          setError("Failed to load shift details. Please try again.");
        } finally { setLoading(false); }
    })();
  }, [shiftId, navigate]);

  // ── Accept or Deny ──────────────────────────────────────
  async function handleRespond(action) {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/?action=updateRequest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ shift_id: shiftId, status: action }),
      });
      if (!res.ok) throw new Error("Failed to update.");
      setResponse(action);
    } catch {
      setError("Failed to save your response. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // ── Undo response ───────────────────────────────────────
  async function handleUndo() {
    setSaving(true);
    try {
      await fetch(`${API_BASE}/?action=updateRequest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ shift_id: shiftId, status: "pending" }),
      });
      setResponse(null);
    } catch {
      setError("Failed to undo. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // ── Detail rows ─────────────────────────────────────────
  const details = shift ? [
    { icon: "📅", label: "Date",        value: shift.date          ?? "—" },
    { icon: "🕘", label: "Start Time",  value: shift.start_time    ?? "—" },
    { icon: "🕐", label: "End Time",    value: shift.end_time      ?? "—" },
    { icon: "📍", label: "Location",    value: shift.location      ?? "—" },
    { icon: "👔", label: "Position",    value: shift.position      ?? "—" },
    { icon: "🏢", label: "Employer",    value: shift.employer_name ?? "—" },
  ] : [];

  return (
    <div css={s.page}>

      {/* ── Header ─────────────────────────────────────── */}
      <div css={s.header}>
        <button css={s.backBtn} onClick={() => navigate(-1)}>←</button>
        <span css={s.headerTitle}>Shift Details</span>
      </div>

      <div css={s.content}>
        {error && <div css={s.errorBox}>{error}</div>}
        {loading && <div css={s.loadingText}>Loading shift details…</div>}

        {!loading && shift && (
          <>
            {/* ── Status Banner (shown after accept/deny) ── */}
            {response && (
              <div css={s.statusBanner(response)}>
                <div css={s.statusIcon}>
                  {response === "accepted" ? "✅" : "❌"}
                </div>
                <div css={s.statusTitle(response)}>
                  Shift {response === "accepted" ? "Accepted" : "Denied"}
                </div>
                <div css={s.statusSub}>
                  {response === "accepted"
                    ? "Great! Your employer has been notified."
                    : "You have declined this shift. Your employer has been notified."}
                </div>
                <button css={s.undoBtn} onClick={handleUndo} disabled={saving}>
                  Undo response
                </button>
              </div>
            )}

            {/* ── Shift Info Card ───────────────────────── */}
            <div css={s.card}>
              <div css={s.cardTitle}>📋 Shift Information</div>
              {details.map(({ icon, label, value }) => (
                <div css={s.row} key={label}>
                  <span css={s.rowLabel}>{icon} {label}</span>
                  <span css={s.rowValue}>{value}</span>
                </div>
              ))}
            </div>

            {/* ── Employer Notes (only if notes exist) ─── */}
            {shift.notes && (
              <div css={s.notesCard}>
                <div css={s.notesTitle}>📝 Employer Notes</div>
                <p css={s.notesText}>{shift.notes}</p>
              </div>
            )}

            {/* ── Accept / Deny (only if not yet responded) */}
            {!response && (
              <div css={s.respondCard}>
                <div css={s.respondTitle}>Respond to this shift:</div>
                <button
                  css={s.acceptBtn}
                  onClick={() => handleRespond("accepted")}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "✅ Accept Shift"}
                </button>
                <button
                  css={s.denyBtn}
                  onClick={() => handleRespond("denied")}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "❌ Deny Shift"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}