import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
  },
  build: {
    chunkSizeWarningLimit: 1600,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "rapier",
              test: /node_modules[\\/]@dimforge[\\/]rapier3d-compat/,
              priority: 30,
            },
            {
              name: "three-ecosystem",
              test: /node_modules[\\/](three|@react-three)/,
              priority: 20,
            },
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|scheduler|zustand)/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
