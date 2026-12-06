import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import path from "node:path";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: path.join(rootDir, "client"),
  server: {
    port: 5173,
    proxy: { "/api/": "http://localhost:3001" },
    fs: { allow: [rootDir] },
  },
  build: { outDir: path.join(rootDir, "dist", "client"), emptyOutDir: true },
});
