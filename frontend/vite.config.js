import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // ── Base path for NUWebSpace deployment ───────────────────
  // When built, all asset paths will be relative to /quickshift/
  // This ensures CSS, JS and images load correctly on NUWebSpace
  base: "/quickshift/",

  plugins: [
    react({
      jsxImportSource: "@emotion/react",
      babel: {
        plugins: ["@emotion/babel-plugin"],
      },
    }),
  ],
});