/** @jsxImportSource @emotion/react */
// src/pages/employer/EmployerProfile.jsx
// ─── Employer Profile Page ───────────────────────────────────

import { useState, useEffect } from "react";
import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import FormField from "../../components/FormField";
import C from "../../constants/colors";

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
  body: css`
    flex: 1; overflow-y: auto;
    padding: 16px 16px 100px;
    display: flex; flex-direction: column; gap: 14px;
    @media (min-width: 900px) {
      display: grid; grid-template-columns: 340px 1fr;
      gap: 20px; padding: 24px; align-items: start;
    }
  `,
  leftCol: css`
    display: flex; flex-direction: column; gap: 14px;
    @media (min-width: 900px) { grid-column: 1; }
  `,
  rightCol: css`
    display: flex; flex-direction: column; gap: 14px;
    @media (min-width: 900px) { grid-column: 2; }
  `,
  avatarCard: css`
    background: ${C.white}; border-radius: 18px;
    padding: 24px 16px; text-align: center;
    box-shadow: 0 4px 14px rgba(79,106,245,0.09);
  `,
  avatarCircle: css`
    width: 76px; height: 76px; border-radius: 20px;
    background: ${C.primary}; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 30px; font-weight: 800; margin: 0 auto 12px;
    box-shadow: 0 4px 14px rgba(79,106,245,0.3);
  `,
  displayName: css`font-size: 16px; font-weight: 800; color: ${C.text}; margin-bottom: 4px;`,
  businessText: css`font-size: 13px; color: ${C.sub}; margin-bottom: 4px;`,
  emailText: css`font-size: 12px; color: ${C.muted}; margin-bottom: 10px;`,
  roleBadge: css`
    display: inline-block; padding: 4px 14px; border-radius: 20px;
    font-size: 11px; font-weight: 700;
    background: ${C.primaryLight}; color: ${C.primary};
  `,
  statsRow: css`display: flex; gap: 10px;`,
  statCard: (color, bg) => css`
    flex: 1; background: ${bg}; border-radius: 14px;
    padding: 12px 8px; text-align: center; border: 1.5px solid ${color};
  `,
  statNum: (color) => css`font-size: 22px; font-weight: 800; color: ${color};`,
  statLabel: css`font-size: 10px; color: ${C.sub}; margin-top: 2px; font-weight: 600;`,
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
  staffCard: css`
    background: ${C.white}; border-radius: 18px;
    padding: 16px; box-shadow: 0 4px 14px rgba(79,106,245,0.09);
  `,
  staffItem: css`
    display: flex; align-items: center; gap: 12px;
    padding: 12px 0; border-bottom: 1px solid #f4f4f4;
    &:last-of-type { border-bottom: none; }
  `,
  staffAvatar: css`
    width: 42px; height: 42px; border-radius: 14px;
    background: ${C.primaryLight}; color: ${C.primary};
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; font-weight: 800; flex-shrink: 0;
    border: 1.5px solid ${C.primary};
  `,
  staffInfo: css`flex: 1; min-width: 0;`,
  staffName: css`
    font-size: 13px; font-weight: 800; color: ${C.text};
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  `,
  staffId: css`font-size: 11px; color: ${C.sub}; margin-top: 2px;`,
  staffEmail: css`
    font-size: 11px; color: ${C.muted}; margin-top: 1px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  `,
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
    position: sticky; bottom: 0;
    display: flex; justify-content: space-around;
    padding: 10px 0 14px; background: ${C.white};
    border-top: 1px solid ${C.border}; z-index: 100;
    @media (min-width: 900px) { gap: 60px; justify-content: center; padding: 12px 0 16px; }
  `,
  navItem: css`display: flex; flex-direction: column; align-items: center; gap: 2px; cursor: pointer; font-size: 22px;`,
  navLabel: (active) => css`font-size: 10px; font-weight: ${active?"800":"normal"}; color: ${active?C.primary:C.muted};`,
};

export default function EmployerProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name:         localStorage.getItem("name")         || "",
    email:        localStorage.getItem("email")        || "",
    businessName: localStorage.getItem("businessName") || "",
    phone:        localStorage.getItem("phone")        || "",
  });

  const [draft,           setDraft]           = useState({ ...user, password: "", confirm: "" });
  const [editMode,        setEditMode]        = useState(false);
  const [status,          setStatus]          = useState({ msg: "", ok: false });
  const [saving,          setSaving]          = useState(false);
  const [staff,           setStaff]           = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [shiftsThisMonth, setShiftsThisMonth] = useState(0);

  const initial   = (user.businessName || user.name || "E").charAt(0).toUpperCase();
  const monthName = new Date().toLocaleString("en-GB", { month: "long" });

  // ── Fetch profile + staff + shifts ────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const meRes = await fetch(`${API_BASE}/?action=me`, { credentials: "include" });
        if (meRes.status === 401) { navigate("/login", { replace: true }); return; }
        const meData = await meRes.json();
        const fresh = {
          name:         meData.name         ?? "",
          email:        meData.email        ?? "",
          businessName: meData.businessName ?? "",
          phone:        meData.phone        ?? "",
        };
        setUser(fresh);
        setDraft({ ...fresh, password: "", confirm: "" });
        Object.entries(fresh).forEach(([k, v]) => localStorage.setItem(k, v));
      } catch { /* fallback to localStorage */ }

      try {
        const staffRes  = await fetch(`${API_BASE}/?action=getStudents`, { credentials: "include" });
        const staffData = await staffRes.json();
        setStaff(Array.isArray(staffData) ? staffData : []);
      } catch {
        // FIX: removed MOCK_STAFF — show empty state instead
        setStaff([]);
      }

      try {
        const shiftsRes  = await fetch(`${API_BASE}/?action=getShifts&all=1`, { credentials: "include" });
        const shiftsData = await shiftsRes.json();
        if (Array.isArray(shiftsData)) {
          const m = new Date().getMonth();
          const y = new Date().getFullYear();
          setShiftsThisMonth(
            shiftsData.filter(s => {
              const d = new Date(s.date);
              return d.getMonth() === m && d.getFullYear() === y;
            }).length
          );
        }
      } catch { setShiftsThisMonth(0); }

      setLoading(false);
    })();
  }, [navigate]);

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

  // ── FIX: full validation ──────────────────────────────────
  function validate() {
    if (!draft.name.trim())         return "Full name is required.";
    if (!draft.businessName.trim()) return "Business name is required.";
    if (!draft.email.trim())        return "Email address is required.";
    if (!/\S+@\S+\.\S+/.test(draft.email))
      return "Please enter a valid email address.";
    if (draft.password && draft.password.length < 8)
      return "Password must be at least 8 characters.";
    if (draft.password && draft.password !== draft.confirm)
      return "Passwords do not match.";
    return null;
  }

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
          name:         draft.name.trim(),
          email:        draft.email.trim(),
          businessName: draft.businessName.trim(),
          phone:        draft.phone.trim(),
          password:     draft.password || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ msg: data.message || "Update failed. Please try again.", ok: false });
        return;
      }
      const updated = {
        name:         draft.name.trim(),
        email:        draft.email.trim(),
        businessName: draft.businessName.trim(),
        phone:        draft.phone.trim(),
      };
      setUser(updated);
      // ── FIX: also clear password fields after save ────────
      setDraft({ ...updated, password: "", confirm: "" });
      Object.entries(updated).forEach(([k, v]) => localStorage.setItem(k, v));
      setEditMode(false);
      setStatus({ msg: "Profile updated successfully! ✅", ok: true });
    } catch {
      setStatus({ msg: "Network error. Please check your connection.", ok: false });
    } finally { setSaving(false); }
  }

  async function handleSignOut() {
    try {
      await fetch(`${API_BASE}/?action=logout`, { method: "POST", credentials: "include" });
    } catch { /* silent */ }
    localStorage.clear();
    navigate("/welcome", { replace: true });
  }

  const infoRows = [
    { icon: "👤", label: "Full Name",     value: user.name               },
    { icon: "🏢", label: "Business Name", value: user.businessName       },
    { icon: "📧", label: "Email",         value: user.email              },
    { icon: "📞", label: "Phone",         value: user.phone || "Not set" },
  ];

  if (loading) {
    return (
      <div css={s.page}>
        <div css={s.header}>
          <button css={s.backBtn} onClick={() => navigate(-1)}>←</button>
          <span css={s.headerTitle}>My Profile</span>
        </div>
        <div css={s.loadingText}>Loading profile…</div>
      </div>
    );
  }

  return (
    <div css={s.page}>

      <div css={s.header}>
        <button css={s.backBtn} onClick={() => navigate(-1)}>←</button>
        <span css={s.headerTitle}>My Profile</span>
      </div>

      <div css={s.body}>

        {/* LEFT COLUMN */}
        <div css={s.leftCol}>
          <div css={s.avatarCard}>
            <div css={s.avatarCircle}>{initial}</div>
            <div css={s.displayName}>{user.name || "—"}</div>
            <div css={s.businessText}>🏢 {user.businessName || "—"}</div>
            <div css={s.emailText}>{user.email || "—"}</div>
            <span css={s.roleBadge}>Employer Account</span>
          </div>

          <div css={s.statsRow}>
            <div css={s.statCard(C.primary, C.primaryLight)}>
              <div css={s.statNum(C.primary)}>{shiftsThisMonth}</div>
              <div css={s.statLabel}>Shifts in {monthName}</div>
            </div>
          </div>

          <button css={s.signOutBtn} onClick={handleSignOut}>Sign Out</button>
          <div css={s.versionText}>Quick Shift v1.0 · Employer Account</div>
        </div>

        {/* RIGHT COLUMN */}
        <div css={s.rightCol}>

          {/* Business Info */}
          <div css={s.infoCard}>
            <div css={s.cardHeader}>
              <span css={s.cardTitle}>Business Information</span>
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
                <FormField label="Business Name *" value={draft.businessName}
                  onChange={e => setD("businessName", e.target.value)}
                  placeholder="e.g. Coffee House Ltd" />
                <FormField label="Email Address *" type="email" value={draft.email}
                  onChange={e => setD("email", e.target.value)}
                  placeholder="business@email.com" />
                <FormField label="Phone Number" type="tel" value={draft.phone}
                  onChange={e => setD("phone", e.target.value)}
                  placeholder="e.g. 07700 900123" />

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

          {/* Staff List */}
          <div css={s.staffCard}>
            <div css={s.cardHeader}>
              <span css={s.cardTitle}>👥 My Staff ({staff.length})</span>
            </div>
            {staff.length === 0 ? (
              <div style={{ fontSize: 13, color: C.muted, textAlign: "center", padding: 16 }}>
                No students registered yet.
              </div>
            ) : (
              staff.map(member => (
                <div key={member.user_id} css={s.staffItem}>
                  <div css={s.staffAvatar}>
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div css={s.staffInfo}>
                    <div css={s.staffName}>{member.name}</div>
                    <div css={s.staffId}>🎓 {member.student_id}</div>
                    <div css={s.staffEmail}>📧 {member.email}</div>
                  </div>
                  <div style={{ width:8, height:8, borderRadius:"50%", background:C.green, flexShrink:0 }} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <nav css={s.bottomNav}>
        {[
          ["🏠", "Home",     false, "/employer/home"],
          ["📅", "Shifts",   false, "/employer/shifts"],
          ["📋", "Requests", false, "/employer/requests"],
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