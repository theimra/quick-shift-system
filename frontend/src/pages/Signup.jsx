/** @jsxImportSource @emotion/react */
// src/pages/Signup.jsx
// ─── Student & Employer Registration ────────────────────────

import { useState } from "react";
import { css } from "@emotion/react";
import { useNavigate, Link } from "react-router-dom";
import AuthHeader from "../components/AuthHeader";
import FormField from "../components/FormField";
import PrimaryBtn from "../components/PrimaryBtn";
import C from "../constants/colors";

const API_BASE = "https://w25038002.nuwebspace.co.uk/quickshift/api";

const styles = {
  page: css`
    min-height: 100vh;
    background: ${C.bg};
    display: flex;
    flex-direction: column;
  `,
  content: css`
    flex: 1;
    display: flex;
    justify-content: center;
    padding: 0 20px 40px;
  `,
  card: css`
    width: 100%;
    max-width: 420px;
    background: ${C.white};
    border-radius: 22px;
    padding: 28px;
    box-shadow: 0 10px 32px rgba(79, 106, 245, 0.1);
  `,
  title: css`
    font-size: 22px;
    font-weight: 800;
    color: ${C.text};
    margin-bottom: 6px;
  `,
  subtitle: css`
    font-size: 14px;
    color: ${C.sub};
    margin-bottom: 20px;
  `,
  form: css`
    display: flex;
    flex-direction: column;
    gap: 14px;
  `,

  // ── Role Selector ─────────────────────────────────────────
  roleLabel: css`
    font-size: 13px;
    font-weight: 600;
    color: ${C.sub};
    margin-bottom: 8px;
  `,
  roleRow: css`
    display: flex;
    gap: 10px;
  `,
  roleBtn: (active) => css`
    flex: 1;
    padding: 14px 0;
    border-radius: 14px;
    text-align: center;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;
    border: ${active ? `2px solid ${C.primary}` : `1.5px solid ${C.border}`};
    background: ${active ? C.primaryLight : C.white};
    color: ${active ? C.primary : C.muted};
  `,
  roleIcon: css`
    font-size: 24px;
    margin-bottom: 4px;
    display: none;
  `,
  roleName: (active) => css`
    font-size: 13px;
    font-weight: 800;
    color: ${active ? C.primary : C.muted};
  `,
  roleDesc: css`
    font-size: 10px;
    color: ${C.muted};
    margin-top: 2px;
  `,

  // ── Divider ───────────────────────────────────────────────
  divider: css`
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 4px 0;
  `,
  dividerLine: css`
    flex: 1;
    height: 1px;
    background: ${C.border};
  `,
  dividerText: css`
    font-size: 11px;
    color: ${C.muted};
    font-weight: 600;
    white-space: nowrap;
  `,

  // ── Status / error ────────────────────────────────────────
  statusBox: css`
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13px;
    background: #fff3e0;
    border: 1px solid #ffe0b2;
    color: #bf360c;
  `,
  footer: css`
    text-align: center;
    font-size: 13px;
    color: ${C.sub};
    margin: 0;
  `,
  link: css`
    color: ${C.primary};
    font-weight: 700;
    text-decoration: none;
    &:hover { text-decoration: underline; }
  `,
};

// ─── Component ───────────────────────────────────────────────
export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole]     = useState("student");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // ── Student form state ────────────────────────────────────
  const [student, setStudent] = useState({
    name: "", email: "", studentId: "", company: "",
    password: "", confirm: "",
  });

  // ── Employer form state ───────────────────────────────────
  const [employer, setEmployer] = useState({
    name: "", businessName: "", email: "",
    phone: "", password: "", confirm: "",
  });

  function setS(k, v) { setStudent(f => ({ ...f, [k]: v })); if (status) setStatus(""); }
  function setE(k, v) { setEmployer(f => ({ ...f, [k]: v })); if (status) setStatus(""); }

  // ── Validation ────────────────────────────────────────────
  function validate() {
    if (role === "student") {
      const { name, email, studentId, company, password, confirm } = student;
      if (!name.trim() || !email.trim() || !studentId.trim() || !company.trim() || !password.trim())
        return "Please fill in all required fields.";
      if (!email.includes("@")) return "Please enter a valid email address.";
      if (password.length < 8)  return "Password must be at least 8 characters.";
      if (password !== confirm)  return "Passwords do not match.";
    } else {
      const { name, businessName, email, password, confirm } = employer;
      if (!name.trim() || !businessName.trim() || !email.trim() || !password.trim())
        return "Please fill in all required fields.";
      if (!email.includes("@")) return "Please enter a valid email address.";
      if (password.length < 8)  return "Password must be at least 8 characters.";
      if (password !== confirm)  return "Passwords do not match.";
    }
    return null;
  }

  // ── Submit ────────────────────────────────────────────────
  async function handleRegister() {
    const err = validate();
    if (err) { setStatus(err); return; }

    setLoading(true);
    const payload = role === "student"
      ? { role, ...student }
      : { role, ...employer };

    try {
      const res = await fetch(`${API_BASE}/?action=register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) { setStatus(data.message || "Registration failed."); return; }
      navigate("/login", { replace: true });
    } catch {
      setStatus("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div css={styles.page}>
      <AuthHeader />

      <main css={styles.content}>
        <div css={styles.card}>
          <h2 css={styles.title}>Create Account ✏️</h2>
          <p css={styles.subtitle}>Register to start managing your shifts.</p>

          <div css={styles.form}>

            {/* ── Role Selector ───────────────────────────── */}
            <div>
              <div css={styles.roleLabel}>I am a…</div>
              <div css={styles.roleRow}>
                {[
                  ["student",  "", "Student",  "Part-time worker"],
                  ["employer", "", "Employer", "Business owner"],
                ].map(([r, icon, label, desc]) => (
                  <div
                    key={r}
                    css={styles.roleBtn(role === r)}
                    onClick={() => { setRole(r); setStatus(""); }}
                  >
                    <div css={styles.roleIcon}>{icon}</div>
                    <div css={styles.roleName(role === r)}>
                      {label}{role === r ? " ✓" : ""}
                    </div>
                    <div css={styles.roleDesc}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Divider ─────────────────────────────────── */}
            <div css={styles.divider}>
              <div css={styles.dividerLine} />
              <span css={styles.dividerText}>
                {role === "student" ? "Student Details" : "Business Details"}
              </span>
              <div css={styles.dividerLine} />
            </div>

            {/* ── Student Fields ───────────────────────────── */}
            {role === "student" && (
              <>
                <FormField
                  label="Full Name"
                  value={student.name}
                  onChange={e => setS("name", e.target.value)}
                  placeholder="e.g. Sarah Johnson"
                  disabled={loading}
                />
                <FormField
                  label="Email Address"
                  type="email"
                  value={student.email}
                  onChange={e => setS("email", e.target.value)}
                  placeholder="your@email.com"
                  disabled={loading}
                />
                <FormField
                  label="Student ID"
                  value={student.studentId}
                  onChange={e => setS("studentId", e.target.value)}
                  placeholder="e.g. W25038002"
                  disabled={loading}
                />
                <FormField
                  label="Company / Restaurant Name"
                  value={student.company}
                  onChange={e => setS("company", e.target.value)}
                  placeholder="e.g. Coffee House Ltd"
                  disabled={loading}
                />
                <FormField
                  label="Password"
                  type="password"
                  value={student.password}
                  onChange={e => setS("password", e.target.value)}
                  placeholder="Minimum 8 characters"
                  disabled={loading}
                />
                <FormField
                  label="Confirm Password"
                  type="password"
                  value={student.confirm}
                  onChange={e => setS("confirm", e.target.value)}
                  placeholder="Re-enter your password"
                  disabled={loading}
                />
              </>
            )}

            {/* ── Employer Fields ──────────────────────────── */}
            {role === "employer" && (
              <>
                <FormField
                  label="Your Full Name"
                  value={employer.name}
                  onChange={e => setE("name", e.target.value)}
                  placeholder="e.g. John Smith"
                  disabled={loading}
                />
                <FormField
                  label="Business / Restaurant Name"
                  value={employer.businessName}
                  onChange={e => setE("businessName", e.target.value)}
                  placeholder="e.g. Coffee House Ltd"
                  disabled={loading}
                />
                <FormField
                  label="Business Email Address"
                  type="email"
                  value={employer.email}
                  onChange={e => setE("email", e.target.value)}
                  placeholder="business@email.com"
                  disabled={loading}
                />
                <FormField
                  label="Phone Number (Optional)"
                  type="tel"
                  value={employer.phone}
                  onChange={e => setE("phone", e.target.value)}
                  placeholder="e.g. 07700 900123"
                  disabled={loading}
                />
                <FormField
                  label="Password"
                  type="password"
                  value={employer.password}
                  onChange={e => setE("password", e.target.value)}
                  placeholder="Minimum 8 characters"
                  disabled={loading}
                />
                <FormField
                  label="Confirm Password"
                  type="password"
                  value={employer.confirm}
                  onChange={e => setE("confirm", e.target.value)}
                  placeholder="Re-enter your password"
                  disabled={loading}
                />
              </>
            )}

            {status && <div css={styles.statusBox}>{status}</div>}

            <PrimaryBtn
              label={loading
                ? "Creating Account…"
                : role === "student"
                ? "Create Student Account"
                : "Create Employer Account"}
              onClick={handleRegister}
              loading={loading}
            />

            <p css={styles.footer}>
              Already have an account?{" "}
              <Link css={styles.link} to="/login">Login</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}