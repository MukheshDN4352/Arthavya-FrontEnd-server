import axios  from "axios";

// VITE_API_URL is optional — if unset, falls back to the existing behavior
// (relative "/api" in production, since this app's backend also serves the
// built frontend from the same origin; localhost:5000/api in dev). Setting
// VITE_API_URL lets a deployment point at a different origin (e.g. a
// separately-hosted API) without editing this file.
const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    (import.meta.env.MODE === "development" ? "http://localhost:5000/api" : "/api");

export const axiosInstance=axios.create({
    baseURL:API_BASE_URL,
    withCredentials:true
})