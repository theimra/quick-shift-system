/** @jsxImportSource @emotion/react */
// src/components/PrimaryBtn.jsx
// ─── Reusable primary button (solid + outline variant) ──────

import { css } from "@emotion/react";
import C from "../constants/colors";

const base = css`
  width: 100%;
  padding: 13px 0;
  border-radius: 14px;
  border: none;
  font-size: 15px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  margin-bottom: 10px;
  transition: opacity 0.2s ease, transform 0.15s ease, box-shadow 0.15s ease;
  user-select: none;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  &:active:not(:disabled) {
    transform: scale(0.98);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const solid = css`
  background: ${C.primary};
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(79, 106, 245, 0.3);

  &:hover:not(:disabled) {
    box-shadow: 0 6px 18px rgba(79, 106, 245, 0.4);
  }
`;

const outline = css`
  background: transparent;
  color: ${C.primary};
  border: 2px solid ${C.primary} !important;
  box-shadow: none;
`;

export default function PrimaryBtn({ label, onClick, loading = false, variant = "solid" }) {
  return (
    <button
      type="button"
      css={[base, variant === "outline" ? outline : solid]}
      onClick={onClick}
      disabled={loading}
    >
      {label}
    </button>
  );
}