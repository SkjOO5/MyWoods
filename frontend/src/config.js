// API base URL helper — dynamically matches localhost or production URL
export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
