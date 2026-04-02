import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralized logout
function forceLogout() {
  const isAdmin = localStorage.getItem("nexivaAdminSession") === "true";

  localStorage.removeItem("token");
  localStorage.removeItem("doctorSession");
  localStorage.removeItem("hospitalSession");
  localStorage.removeItem("nexivaAdminSession");

  if (isAdmin) {
    window.location.href = "/admin/login";
  } else {
    window.location.href = "/login";
  }
}

// Handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;

    // 503 = DB temporarily unavailable — retry once
    if (status === 503 && !error.config._retried503) {
      error.config._retried503 = true;
      await new Promise((r) => setTimeout(r, 2000));
      return api(error.config);
    }

    // 401 = token invalid/expired
    // Skip for login endpoints — 401 there means wrong credentials, not expired token
    const url = error.config?.url || "";
    const isLoginRoute = url.includes("/auth/login") || url.includes("/auth/admin/login");

    if (status === 401 && !isLoginRoute) {
      const token = localStorage.getItem("token");

      // Retry once if token exists (transient error)
      if (token && !error.config._auth_retried) {
        error.config._auth_retried = true;
        await new Promise((r) => setTimeout(r, 1000));
        return api(error.config);
      }

      // After retry still 401, or no token — force logout
      forceLogout();
      return new Promise(() => {}); // prevent further .catch() execution
    }

    // 403 = role mismatch — DON'T logout, just reject
    // This prevents logout when e.g. a valid hospital token hits a doctor-only route
    return Promise.reject(error);
  }
);

export default api;
