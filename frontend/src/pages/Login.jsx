/** @jsxImportSource @emotion/react */
// src/pages/Login.jsx
// ─── Student / Employer Login ────────────────────────────────

import { useState } from "react";
import { css } from "@emotion/react";
import { useNavigate, Link } from "react-router-dom";
import AuthHeader from "../components/AuthHeader";
import FormField  from "../components/FormField";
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
    align-items: center;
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

  // ── Role tab selector ─────────────────────────────────────
  roleRow: css`
    display: flex;
    background: ${C.bg};
    border-radius: 12px;
    padding: 4px;
    gap: 4px;
    margin-bottom: 6px;
  `,
  roleTab: (active) => css`
    flex: 1;
    padding: 9px 0;
    border-radius: 10px;
    text-align: center;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;
    background: ${active ? C.white : "transparent"};
    color: ${active ? C.primary : C.muted};
    box-shadow: ${active ? "0 2px 8px rgba(79,106,245,0.12)" : "none"};
  `,

  form: css`
    display: flex;
    flex-direction: column;
    gap: 14px;
  `,
  forgotPassword: css`
    font-size: 12px;
    font-weight: 600;
    color: ${C.primary};
    text-align: right;
    cursor: pointer;
    margin-top: -6px;
    &:hover { text-decoration: underline; }
  `,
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

export default function Login() {
  const navigate = useNavigate();

  const [role,    setRole]    = useState("student");
  const [form,    setForm]    = useState({ email: "", password: "" });
  const [status,  setStatus]  = useState("");
  const [loading, setLoading] = useState(false);

  function set(key, value) {
    setForm(f => ({ ...f, [key]: value }));
    if (status) setStatus("");
  }

  async function handleLogin() {
    if (!form.email.trim() || !form.password.trim()) {
      setStatus("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/?action=login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email:    form.email,
          password: form.password,
          role,                    // tells PHP which role tab was selected
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus(data.message || "Login failed. Please try again.");
        return;
      }

      // ── Save shared fields ──────────────────────────────
      localStorage.setItem("userID", String(data.userID));
      localStorage.setItem("name",   data.name  ?? "");
      localStorage.setItem("email",  data.email ?? "");
      localStorage.setItem("role",   data.role  ?? "");

      // ── Save student-specific fields ────────────────────
      if (data.role === "student") {
        localStorage.setItem("studentId", data.studentId ?? "");
        localStorage.setItem("company",   data.company   ?? "");
      }

      // ── Save employer-specific fields ───────────────────
      if (data.role === "employer") {
        localStorage.setItem("businessName", data.businessName ?? "");
        localStorage.setItem("phone",        data.phone        ?? "");
      }

      // ── Role-based redirect ─────────────────────────────
      if (data.role === "employer") {
        navigate("/employer/home", { replace: true });
      } else {
        navigate("/home", { replace: true });
      }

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
          <h2 css={styles.title}>Welcome Back 👋</h2>
          <p css={styles.subtitle}>Login to your account.</p>

          <div css={styles.form}>

            {/* ── Role Tab Selector ──────────────────────── */}
            <div css={styles.roleRow}>
              {[["student", "Student"], ["employer", "Employer"]].map(([r, lbl]) => (
                <div key={r} css={styles.roleTab(role === r)}
                  onClick={() => { setRole(r); setStatus(""); }}>
                  {lbl}
                </div>
              ))}
            </div>

            <FormField
              label="Email Address"
              type="email"
              value={form.email}
              onChange={e => set("email", e.target.value)}
              placeholder={role === "employer" ? "business@email.com" : "your@email.com"}
              disabled={loading}
            />

            <FormField
              label="Password"
              type="password"
              value={form.password}
              onChange={e => set("password", e.target.value)}
              placeholder="Enter your password"
              disabled={loading}
            />

            <span css={styles.forgotPassword}>Forgot Password?</span>

            {status && <div css={styles.statusBox}>{status}</div>}

            <PrimaryBtn
              label={loading
                ? "Logging in…"
                : role === "student" ? "Login as Student" : "Login as Employer"}
              onClick={handleLogin}
              loading={loading}
            />

            <p css={styles.footer}>
              Don't have an account?{" "}
              <Link css={styles.link} to="/signup">Sign Up</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}