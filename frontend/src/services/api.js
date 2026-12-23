import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("foodtox_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Small helper so components can show a friendly message instead of a
// raw Axios/Network error whenever the FastAPI server isn't reachable.
export function apiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (err?.response?.data?.detail) {
    const detail = err.response.data.detail;
    return typeof detail === "string" ? detail : fallback;
  }
  if (err?.code === "ERR_NETWORK") {
    return "Can't reach the API server. Is the FastAPI backend running on port 8000?";
  }
  return fallback;
}

export default api;
