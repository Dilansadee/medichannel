import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/backend";

export async function GET() {
    const user = await getSessionUser();
    if (!user) {
        return NextResponse.json({ message: "Not signed in" }, { status: 401 });
    }
    return NextResponse.json(user);
}