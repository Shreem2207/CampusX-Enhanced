import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  build: {
    rollupOptions: {
      output: {
        // keep the big libraries in their own files so the browser can cache them
        manualChunks(id) {
          if (id.includes("node_modules/axios")) return "axios";
          if (id.includes("node_modules/react") || id.includes("node_modules/react-dom") || id.includes("node_modules/react-router") || id.includes("node_modules/@remix-run") || id.includes("node_modules/scheduler")) {
            return "vendor";
          }
        },
      },
    },
  },

  // settings for the tests (Vitest)
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.js",
  },
});
