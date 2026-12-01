import { cookies } from "next/headers";

export const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";
export const TOKEN_COOKIE = "mc_token";
export const USER_COOKIE = "mc_user";

export type SessionUser = {
    role: string;
    name: string;
    mustChangePassword: boolean;
};

export function encodeUser(user: SessionUser): string {
    return Buffer.from(JSON.stringify(user)).toString("base64url");
}

export async function getToken(): Promise<string | null> {
    const store = await cookies();
    return store.get(TOKEN_COOKIE)?.value ?? null;
}

export async function getSessionUser(): Promise<SessionUser | null> {
    const store = await cookies();
    const token = store.get(TOKEN_COOKIE)?.value;
    const raw = store.get(USER_COOKIE)?.value;
    if (!token || !raw) return null;
    try {
        return JSON.parse(Buffer.from(raw, "base64url").toString()) as SessionUser;
    } catch {
        return null;
    }
}