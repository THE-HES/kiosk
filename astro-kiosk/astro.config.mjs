import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import node from "@astrojs/node";

// Astro config for the H.E.S. Kiosk
// - SSR mode (node adapter) so we can run server endpoints for /api/ask
// - React integration for interactive components (keyboard, attractor, etc.)
export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [react()],
  server: { port: 4321, host: true },
});
