/** @jsxImportSource @emotion/react */
// src/pages/Profile.jsx
// ─── Student Profile Page ────────────────────────────────────

import { useState, useEffect } from "react";
import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import C from "../constants/colors";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const s = {
  page: css`display: flex; flex-direction: column; min-height: 100vh; background: #f5f7ff;`,
  header: css`
    background: ${C.primary}; padding: 16px 18px 14px;
    display: flex; align-items: center; gap: 12px;
  `,
  backBtn: css`
    width: 34px; height: 34px; border-radius: 10px;
    background: rgba(255,255,255,0.18); border: none;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 16px; color: #fff; font-family: inherit;
    &:hover { background: rgba(255,255,255,0.28); }
  `,
  headerTitle: css`font-size: 17px; font-weight: 800; color: #fff;`,
  content: css`
    flex: 1; overflow-y: auto;
    padding: 16px 16px 100px;
    display: flex; flex-direction: column; gap: 14px;
  `,
  avatarCard: css`
    background: ${C.white}; border-radius: 18px;
    padding: 24px 16px; text-align: center;
    box-shadow: 0 4px 14px rgba(79,106,245,0.09);
  `,
  avatarCircle: css`
    width: 72px; height: 72px; border-radius: 50%;
    background: ${C.primary}; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 28px; font-weight: 800; margin: 0 auto 12px;
    box-shadow: 0 4px 14px rgba(79,106,245,0.3);
  `,
  displayName: css`font-size: 17px; font-weight: 800; color: ${C.text}; margin-bottom: 4px;`,
  emailText: css`font-size: 12px; color: ${C.sub}; margin-bottom: 10px;`,
  roleBadge: css`
    display: inline-block; padding: 4px 14px; border-radius: 20px;
    font-size: 11px; font-weight: 700;
    background: ${C.primaryLight}; color: ${C.primary};
  `,
  infoCard: css`
    background: ${C.white}; border-radius: 18px;
    padding: 16px; box-shadow: 0 4px 14px rgba(79,106,245,0.09);
  `,
  cardHeader: css`
    display: flex; justify-content: space-between;
    align-items: center; margin-bottom: 14px;
  `,
  cardTitle: css`font-size: 13px; font-weight: 800; color: ${C.text};`,
  editBtn: css`
    font-size: 12px; font-weight: 700; color: ${C.primary};
    background: ${C.primaryLight}; border: none; border-radius: 8px;
    padding: 5px 14px; cursor: pointer; font-family: inherit;
    &:hover { opacity: 0.85; }
  `,
  saveBtn: css`
    font-size: 12px; font-weight: 700; color: #fff;
    background: ${C.primary}; border: none; border-radius: 8px;
    padding: 5px 14px; cursor: pointer; font-family: inherit;
    &:disabled { opacity: 0.55; cursor: not-allowed; }
  `,
  cancelBtn: css`
    font-size: 12px; font-weight: 700; color: ${C.sub};
    background: #f0f0f0; border: none; border-radius: 8px;
    padding: 5px 14px; cursor: pointer; font-family: inherit; margin-right: 6px;
  `,
  btnRow: css`display: flex; gap: 6px;`,
  formGap: css`display: flex; flex-direction: column; gap: 12px;`,
  infoRow: css`
    display: flex; justify-content: space-between;
    align-items: center; padding: 9px 0;
    border-bottom: 1px solid #f4f4f4;
    &:last-of-type { border-bottom: none; }
  `,
  infoLabel: css`font-size: 12px; color: ${C.muted}; display: flex; align-items: center; gap: 6px;`,
  infoValue: css`font-size: 13px; font-weight: 700; color: ${C.text}; text-align: right; max-width: 60%;`,
  divider: css`
    display: flex; align-items: center; gap: 10px; margin: 4px 0;
  `,
  dividerLine: css`flex: 1; height: 1px; background: ${C.border};`,
  dividerText: css`font-size: 11px; color: ${C.muted}; font-weight: 600; white-space: nowrap;`,
  statusBox: (ok) => css`
    padding: 10px 14px; border-radius: 12px; font-size: 12px;
    background: ${ok ? C.greenBg : "#fff3e0"};
    border: 1px solid ${ok ? "#a5d6a7" : "#ffe0b2"};
    color: ${ok ? "#2e7d32" : "#bf360c"};
  `,
  signOutBtn: css`
    width: 100%; padding: 14px; border-radius: 14px;
    border: 2px solid ${C.red}; background: transparent;
    color: ${C.red}; font-size: 14px; font-weight: 800;
    cursor: pointer; font-family: inherit;
    &:hover { background: ${C.redBg}; }
  `,
  versionText: css`text-align: center; font-size: 11px; color: ${C.muted}; padding-bottom: 10px;`,
  loadingText: css`text-align: center; padding: 40px; font-size: 13px; color: ${C.sub};`,
  bottomNav: css`
    position: fixed; bottom: 0; left: 0; right: 0;
    display: flex; justify-content: space-around;
    padding: 10px 0 14px; background: ${C.white};
    border-top: 1px solid ${C.border}; z-index: 100;
  `,
  navItem: css`display: flex; flex-direction: column; align-items: center; gap: 2px; cursor: pointer; font-size: 22px;`,
  navLabel: (active) => css`font-size: 10px; font-weight: ${active ? "800" : "normal"}; color: ${active ? C.primary : C.muted};`,
};

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name:      localStorage.getItem("name")      || "",
    email:     localStorage.getItem("email")     || "",
    studentId: localStorage.getItem("studentId") || "",
    company:   localStorage.getItem("company")   || "",
  });

  const [draft,    setDraft]    = useState({ ...user, password: "", confirm: "" });
  const [editMode, setEditMode] = useState(false);
  const [status,   setStatus]   = useState({ msg: "", ok: false });
  const [saving,   setSaving]   = useState(false);
  const [loading,  setLoading]  = useState(true);

  // ── Fetch fresh profile on mount ──────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/?action=me`, { credentials: "include" });
        if (res.status === 401) { navigate("/login", { replace: true }); return; }
        const data = await res.json();
        const fresh = {
          name:      data.name      ?? "",
          email:     data.email     ?? "",
          studentId: data.studentId ?? "",
          company:   data.company   ?? "",
        };
        setUser(fresh);
        setDraft({ ...fresh, password: "", confirm: "" });
        Object.entries(fresh).forEach(([k, v]) => localStorage.setItem(k, v));
      } catch {
        // fallback to localStorage values already in state
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const initial = (user.name || "S").charAt(0).toUpperCase();

  function setD(k, v) {
    setDraft(f => ({ ...f, [k]: v }));
    setStatus({ msg: "", ok: false });
  }

  function startEdit() {
    setDraft({ ...user, password: "", confirm: "" });
    setEditMode(true);
    setStatus({ msg: "", ok: false });
  }

  // ── FIX: reset draft back to saved values on cancel ───────
  function cancelEdit() {
    setDraft({ ...user, password: "", confirm: "" });
    setEditMode(false);
    setStatus({ msg: "", ok: false });
  }

  // ── FIX: full validation for all fields ───────────────────
  function validate() {
    if (!draft.name.trim())      return "Full name is required.";
    if (!draft.email.trim())     return "Email address is required.";
    if (!draft.studentId.trim()) return "Student ID is required.";
    if (!draft.company.trim())   return "Workplace is required.";
    if (!/\S+@\S+\.\S+/.test(draft.email))
      return "Please enter a valid email address.";
    if (draft.password && draft.password.length < 8)
      return "Password must be at least 8 characters.";
    if (draft.password && draft.password !== draft.confirm)
      return "Passwords do not match.";
    return null;
  }

  // ── Save profile ──────────────────────────────────────────
  async function handleSave() {
    const err = validate();
    if (err) { setStatus({ msg: err, ok: false }); return; }

    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/?action=updateProfile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name:      draft.name.trim(),
          email:     draft.email.trim(),
          studentId: draft.studentId.trim(),
          company:   draft.company.trim(),
          password:  draft.password || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ msg: data.message || "Update failed. Please try again.", ok: false });
        return;
      }
      const updated = {
        name:      draft.name.trim(),
        email:     draft.email.trim(),
        studentId: draft.studentId.trim(),
        company:   draft.company.trim(),
      };
      setUser(updated);
      // ── FIX: also clear password fields after save ────────
      setDraft({ ...updated, password: "", confirm: "" });
      Object.entries(updated).forEach(([k, v]) => localStorage.setItem(k, v));
      setEditMode(false);
      setStatus({ msg: "Profile updated successfully! ✅", ok: true });
    } catch {
      setStatus({ msg: "Network error. Please check your connection.", ok: false });
    } finally {
      setSaving(false);
    }
  }

  // ── Sign out ──────────────────────────────────────────────
  async function handleSignOut() {
    try {
      await fetch(`${API_BASE}/?action=logout`, { method: "POST", credentials: "include" });
    } catch { /* silent */ }
    localStorage.clear();
    navigate("/welcome", { replace: true });
  }

  const infoRows = [
    { icon: "👤", label: "Full Name",  value: user.name      },
    { icon: "📧", label: "Email",      value: user.email     },
    { icon: "🎓", label: "Student ID", value: user.studentId },
    { icon: "🏢", label: "Workplace",  value: user.company   },
  ];

  return (
    <div css={s.page}>

      {/* Header */}
      <div css={s.header}>
        <button css={s.backBtn} onClick={() => navigate(-1)}>←</button>
        <span css={s.headerTitle}>My Profile</span>
      </div>

      {loading ? (
        <div css={s.loadingText}>Loading profile…</div>
      ) : (
        <div css={s.content}>

          {/* Avatar */}
          <div css={s.avatarCard}>
            <div css={s.avatarCircle}>{initial}</div>
            <div css={s.displayName}>{user.name || "—"}</div>
            <div css={s.emailText}>{user.email || "—"}</div>
            <span css={s.roleBadge}>Student – Part-time Worker</span>
          </div>

          {/* Personal info */}
          <div css={s.infoCard}>
            <div css={s.cardHeader}>
              <span css={s.cardTitle}>Personal Information</span>
              {!editMode
                ? <button css={s.editBtn} onClick={startEdit}>✏️ Edit</button>
                : (
                  <div css={s.btnRow}>
                    <button css={s.cancelBtn} onClick={cancelEdit}>Cancel</button>
                    <button css={s.saveBtn} onClick={handleSave} disabled={saving}>
                      {saving ? "Saving…" : "Save"}
                    </button>
                  </div>
                )
              }
            </div>

            {!editMode ? (
              infoRows.map(({ icon, label, value }) => (
                <div css={s.infoRow} key={label}>
                  <span css={s.infoLabel}>{icon} {label}</span>
                  <span css={s.infoValue}>{value || "—"}</span>
                </div>
              ))
            ) : (
              <div css={s.formGap}>
                <FormField label="Full Name *" value={draft.name}
                  onChange={e => setD("name", e.target.value)}
                  placeholder="Your full name" />
                <FormField label="Email Address *" type="email" value={draft.email}
                  onChange={e => setD("email", e.target.value)}
                  placeholder="your@email.com" />
                <FormField label="Student ID *" value={draft.studentId}
                  onChange={e => setD("studentId", e.target.value)}
                  placeholder="e.g. W25038002" />
                <FormField label="Workplace *" value={draft.company}
                  onChange={e => setD("company", e.target.value)}
                  placeholder="e.g. Coffee House Ltd" />

                {/* FIX: password section divider ────────────── */}
                <div css={s.divider}>
                  <div css={s.dividerLine} />
                  <span css={s.dividerText}>Change Password (optional)</span>
                  <div css={s.dividerLine} />
                </div>

                <FormField label="New Password" type="password" value={draft.password}
                  onChange={e => setD("password", e.target.value)}
                  placeholder="Leave blank to keep current password" />
                <FormField label="Confirm New Password" type="password" value={draft.confirm}
                  onChange={e => setD("confirm", e.target.value)}
                  placeholder="Re-enter new password" />
              </div>
            )}

            {status.msg && (
              <div css={s.statusBox(status.ok)} style={{ marginTop: 12 }}>
                {status.msg}
              </div>
            )}
          </div>

          {/* Sign out */}
          <button css={s.signOutBtn} onClick={handleSignOut}>Sign Out</button>
          <div css={s.versionText}>Quick Shift v1.0 · Student Account</div>
        </div>
      )}

      {/* Bottom Nav */}
      <nav css={s.bottomNav}>
        {[
          ["🗓️", "Home",          false, "/home"],
          ["📋", "Requests",      false, "/my-requests"],
          ["🔔", "Notifications", false, "/notifications"],
        ].map(([icon, lbl, active, path]) => (
          <div key={lbl} css={s.navItem} onClick={() => navigate(path)}>
            <span>{icon}</span>
            <span css={s.navLabel(active)}>{lbl}</span>
          </div>
        ))}
      </nav>
    </div>
  );
}