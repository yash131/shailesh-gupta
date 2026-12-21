import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  envPrefix: ["VITE_", "NEXT_PUBLIC_CONTACT_EMAIL"],
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/three/build/three.core")) return "three-core";
          if (id.includes("/three/build/three.module")) return "three-renderer";
          if (id.includes("/node_modules/postprocessing/")) return "effects";
        },
      },
    },
  },
});
