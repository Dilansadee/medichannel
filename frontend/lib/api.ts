import { BACKEND_URL, getToken } from "@/lib/backend";

/** Reads public data from the backend on the server. Returns the fallback if anything fails. */
export async function publicGet<T>(path: string, fallback: T): Promise<T> {
    try {
        const res = await fetch(`${BACKEND_URL}${path}`, { cache: "no-store" });
        if (!res.ok) return fallback;
        return (await res.json()) as T;
    } catch {
        return fallback;
    }
}

/** Reads private data on the server, using the token from the HTTP-only cookie. */
export async function authGet<T>(path: string, fallback: T): Promise<T> {
    const token = await getToken();
    if (!token) return fallback;
    try {
        const res = await fetch(`${BACKEND_URL}${path}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
        });
        if (!res.ok) return fallback;
        return (await res.json()) as T;
    } catch {
        return fallback;
    }
}