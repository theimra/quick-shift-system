/** @jsxImportSource @emotion/react */
// src/components/FormField.jsx
// ─── Reusable labelled input field ──────────────────────────

import { css } from "@emotion/react";
import C from "../constants/colors";

const styles = {
  wrapper: css`
    display: flex;
    flex-direction: column;
    gap: 6px;
  `,
  label: css`
    font-size: 13px;
    font-weight: 600;
    color: ${C.sub};
  `,
  input: css`
    padding: 11px 14px;
    border-radius: 12px;
    border: 1.5px solid ${C.border};
    background: ${C.bg};
    color: ${C.text};
    font-size: 14px;
    font-family: inherit;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;

    &::placeholder {
      color: ${C.muted};
    }

    &:focus {
      border-color: ${C.primary};
      box-shadow: 0 0 0 4px rgba(79, 106, 245, 0.12);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,
};

export default function FormField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  disabled = false,
}) {
  return (
    <div css={styles.wrapper}>
      <span css={styles.label}>{label}</span>
      <input
        css={styles.input}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
      />
    </div>
  );
}