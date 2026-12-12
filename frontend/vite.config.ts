
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDirectory = path.dirname(
  fileURLToPath(import.meta.url)
);

export default defineConfig({

  devtools: {
    apply: "serve",
  },

  plugins: [react()],

  server: {

    // Listen on all network interfaces.
    host: "0.0.0.0",

    port: 5173,

    // HTTPS configuration
    https: {
      key: fs.readFileSync(
        path.resolve(projectDirectory, "certs/dev-key.pem")
      ),

      cert: fs.readFileSync(
        path.resolve(projectDirectory, "certs/dev-cert.pem")
      ),
    },

    // Proxy API requests to Spring Boot inside WSL.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8080",
        changeOrigin: true,
      },
    },
  },
});
