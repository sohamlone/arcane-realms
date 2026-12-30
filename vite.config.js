import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { cpSync } from "node:fs";
cpSync("node_modules/@mediapipe/hands", "public/hands", { recursive: true });
cpSync("node_modules/@mediapipe/selfie_segmentation", "public/person", {
  recursive: true,
});
export default defineConfig({
  server: { host: "127.0.0.1", port: 5173 },
  plugins: [tailwindcss()],
});
