import { BACKEND_URL } from "@/lib/backend";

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