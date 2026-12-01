import { NextResponse } from "next/server";
import { BACKEND_URL, TOKEN_COOKIE, USER_COOKIE, encodeUser } from "@/lib/backend";

export async function POST(request: Request) {
    const body = await request.text();

    let res: Response;
    try {
        res = await fetch(`${BACKEND_URL}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            cache: "no-store",
        });
    } catch {
        return NextResponse.json(
            { message: "The server is not reachable. Please try again." },
            { status: 502 },
        );
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        return NextResponse.json(data, { status: res.status });
    }

    const user = {
        role: data.role as string,
        name: data.name as string,
        mustChangePassword: Boolean(data.mustChangePassword),
    };

    const response = NextResponse.json(user);
    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax" as const,
        path: "/",
        maxAge: (data.expiresInSeconds as number | undefined) ?? 7200,
    };
    response.cookies.set(TOKEN_COOKIE, data.token as string, options);
    response.cookies.set(USER_COOKIE, encodeUser(user), options);
    return response;
}