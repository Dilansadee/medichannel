import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BACKEND_URL, TOKEN_COOKIE, USER_COOKIE, encodeUser, getSessionUser } from "@/lib/backend";

export async function POST(request: Request) {
    const store = await cookies();
    const token = store.get(TOKEN_COOKIE)?.value;
    const user = await getSessionUser();
    if (!token || !user) {
        return NextResponse.json({ message: "Please sign in." }, { status: 401 });
    }

    const body = await request.text();
    let res: Response;
    try {
        res = await fetch(`${BACKEND_URL}/api/account/change-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body,
        });
    } catch {
        return NextResponse.json({ message: "Server is unreachable." }, { status: 502 });
    }

    const data = await res.json().catch(() => ({}));
    const out = NextResponse.json(data, { status: res.status });

    if (res.ok) {
        out.cookies.set(USER_COOKIE, encodeUser({ ...user, mustChangePassword: false }), {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 60 * 60 * 2,
        });
    }
    return out;
}