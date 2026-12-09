import axios from "axios";
import { useAuth } from "@/stores/auth";

// Production fallback URL
export const API_URL = import.meta.env.VITE_API_URL || "https://api.loja.nogs.systems/api/v1";
export const BACKEND_URL = API_URL.replace(/\/api\/v1\/?$/, "");

export function resolveAssetUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (path.startsWith("/storage")) {
    return `${BACKEND_URL}${path}`;
  }
  return path;
}

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    // In a real multi-tenant scenario, we might pass the domain or ID via header
    // 'X-Tenant-Domain': window.location.hostname
  },
});

api.interceptors.request.use((config) => {
  const token = useAuth.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        useAuth.getState().logout();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);
