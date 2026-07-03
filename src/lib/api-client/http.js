// Thin fetch wrapper used by the generated-style API hooks.
// Reads the JWT from localStorage (set by AuthProvider in @/lib/auth) and
// attaches it as the Authorization header on every request.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080";
// Uploaded media (post images, avatars, story media) is stored on the
// backend and served back as a path relative to the backend origin, e.g.
// "/uploads/xxx.jpg". The frontend runs on its own dev-server origin
// (e.g. http://localhost:5173), so using that path directly as an <img>
// src resolves against the *frontend* origin and 404s — which is why
// uploaded photos, avatars, and story media appeared broken/invisible.
// This helper turns any backend-relative media path into an absolute
// URL pointing at the API origin. Already-absolute URLs (http/https/blob/data)
// are returned unchanged.
export function resolveMediaUrl(url) {
    if (!url)
        return undefined;
    if (/^(https?:|blob:|data:)/i.test(url))
        return url;
    return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}
export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
        this.name = "ApiError";
    }
}
function buildQueryString(params) {
    if (!params)
        return "";
    const usable = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
    if (usable.length === 0)
        return "";
    const search = new URLSearchParams();
    for (const [key, value] of usable) {
        search.set(key, String(value));
    }
    return `?${search.toString()}`;
}
export async function apiRequest(path, options = {}) {
    const { method = "GET", data, params } = options;
    const authHeader = localStorage.getItem("Authorization");
    const headers = {
        "Content-Type": "application/json",
    };
    if (authHeader)
        headers["Authorization"] = authHeader;
    const res = await fetch(`${API_BASE_URL}${path}${buildQueryString(params)}`, {
        method,
        headers,
        body: data !== undefined ? JSON.stringify(data) : undefined,
    });
    if (!res.ok) {
        let message = res.statusText || "Request failed";
        try {
            const body = await res.json();
            message = body?.message || body?.error || message;
        }
        catch {
            // ignore, body may not be JSON
        }
        throw new ApiError(message, res.status);
    }
    if (res.status === 204) {
        return undefined;
    }
    const text = await res.text();
    if (!text)
        return undefined;
    return JSON.parse(text);
}
