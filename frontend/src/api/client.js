import axios from "axios";

/**
 * Uses relative /api paths in development so Vite proxies requests to the
 * Flask backend via the Docker Compose service name (see VITE_API_PROXY_TARGET).
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiClient;
