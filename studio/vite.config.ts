import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  base: "./",
  build: { manifest: true },
  plugins: [
    react(),
    {
      name: "production-policy",
      transformIndexHtml(html) {
        return html.replace(
          "<!-- production-csp -->",
          command === "build"
            ? `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'" />`
            : "",
        );
      },
    },
  ],
}));
