/** @jsxImportSource @emotion/react */
// src/components/AuthHeader.jsx
// ─── Logo header shown on Login and Signup pages ────────────

import { css } from "@emotion/react";
import C from "../constants/colors";

const styles = {
  header: css`
    padding: 20px 24px;
    display: flex;
    align-items: center;
  `,
  logoGroup: css`
    display: flex;
    align-items: center;
    gap: 10px;
  `,
  logoIcon: css`
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: ${C.primary};
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 3px 10px rgba(79, 106, 245, 0.35);
    font-size: 20px;
  `,
  logoText: css`
    font-size: 20px;
    font-weight: 800;
    color: ${C.text};
  `,
};

export default function AuthHeader() {
  return (
    <header css={styles.header}>
      <div css={styles.logoGroup}>
        <div css={styles.logoIcon}>⚡</div>
        <span css={styles.logoText}>Quick Shift</span>
      </div>
    </header>
  );
}