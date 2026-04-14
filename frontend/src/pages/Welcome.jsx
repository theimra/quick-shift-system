/** @jsxImportSource @emotion/react */
// src/pages/Welcome.jsx
// ─── Splash / Welcome screen ─────────────────────────────────

import { css } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import PrimaryBtn from "../components/PrimaryBtn";
import C from "../constants/colors";

const styles = {
  page: css`
    min-height: 100vh;
    background: ${C.bg};
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 32px 28px;
  `,
  logoBox: css`
    width: 90px;
    height: 90px;
    border-radius: 26px;
    background: ${C.primary};
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 22px;
    box-shadow: 0 10px 30px rgba(79, 106, 245, 0.4);
    font-size: 44px;
  `,
  title: css`
    font-size: 28px;
    font-weight: 800;
    color: ${C.text};
    margin-bottom: 10px;
  `,
  subtitle: css`
    font-size: 14px;
    color: ${C.sub};
    text-align: center;
    line-height: 1.6;
    max-width: 260px;
    margin-bottom: 52px;
  `,
  btnGroup: css`
    width: 100%;
    max-width: 340px;
  `,
};

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div css={styles.page}>
      <div css={styles.logoBox}>⚡</div>

      <h1 css={styles.title}>Quick Shift</h1>

      <p css={styles.subtitle}>
        Smart shift management for part-time students
      </p>

      <div css={styles.btnGroup}>
        <PrimaryBtn
          label="Login"
          onClick={() => navigate("/login")}
        />
        <PrimaryBtn
          label="Create Account"
          onClick={() => navigate("/signup")}
          variant="outline"
        />
      </div>
    </div>
  );
}