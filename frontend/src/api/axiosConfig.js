import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const csrfCookie = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("XSRF-TOKEN="));
  if (csrfCookie && !["get", "head", "options"].includes(config.method?.toLowerCase())) {
    config.headers["X-XSRF-TOKEN"] = decodeURIComponent(csrfCookie.slice("XSRF-TOKEN=".length));
  }
  return config;
});

export default api;
