import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [react(), tailwindcss()],
  // Avoid Windows EBUSY crashes when image assets are locked during download/export
  server: {
    // Allow ngrok tunnels to reach the dev server (fixes "Blocked request" host check)
    allowedHosts: [
      "semisoft-postbox-deflector.ngrok-free.dev",
      ".ngrok-free.dev",
      ".ngrok-free.app",
      ".ngrok.io",
    ],
    watch: {
      usePolling: true,
      ignored: ["**/public/images/**"],
    },
  },
})
