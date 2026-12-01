import { NextRequest, NextResponse } from "next/server";
import { BACKEND_URL, getToken } from "@/lib/backend";

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, context: Context) {
    const { path } = await context.params;
    const url = `${BACKEND_URL}/api/${path.join("/")}${request.nextUrl.search}`;

    const headers: Record<string, string> = {};
    const contentType = request.headers.get("content-type");
    if (contentType) headers["Content-Type"] = contentType;

    const token = await getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const forwardedFor = request.headers.get("x-forwarded-for");
    if (forwardedFor) headers["X-Forwarded-For"] = forwardedFor;

    const hasBody = request.method !== "GET" && request.method !== "HEAD";

    try {
        const res = await fetch(url, {
            method: request.method,
            headers,
            body: hasBody ? await request.text() : undefined,
            cache: "no-store",
        });

        if ([204, 205, 304].includes(res.status)) {
            return new NextResponse(null, { status: res.status });
        }

        return new NextResponse(await res.text(), {
            status: res.status,
            headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
        });
    } catch {
        return NextResponse.json(
            { message: "The server is not reachable. Please try again." },
            { status: 502 },
        );
    }
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;