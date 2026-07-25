import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react()],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      allowedHosts: env.VITE_ALLOWED_HOSTS
        ? env.VITE_ALLOWED_HOSTS.split(",").map((host) => host.trim())
        : true,

      watch: {
        usePolling: true,
      },

      proxy: {
        "/api": {
          target:
            env.VITE_API_PROXY_TARGET ||
            `http://${env.VITE_BACKEND_SERVICE_NAME || "backend"}:${env.VITE_BACKEND_PORT || "5000"}`,
          changeOrigin: true,
        },
      },
    },
  };
});
