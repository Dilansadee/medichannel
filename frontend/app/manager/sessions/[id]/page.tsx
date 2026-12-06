import Link from "next/link";
import { redirect } from "next/navigation";
import ReceptionTable, { type ReceptionRow } from "@/components/ReceptionTable";
import SessionActions from "@/components/SessionActions";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import { formatDate, formatTime } from "@/lib/format";
import type { ClinicSession } from "@/lib/types";

export default async function ManagerSessionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "MANAGER" && user.role !== "ADMIN") redirect("/portal");

    const [sessions, rows] = await Promise.all([
        authGet<ClinicSession[]>("/api/manager/sessions", []),
        authGet<ReceptionRow[]>(`/api/manager/sessions/${encodeURIComponent(id)}/appointments`, []),
    ]);
    const session = sessions.find((s) => String(s.id) === id);

    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <Link href="/manager" className="text-sm text-brand-700 hover:underline">
                &larr; Manager dashboard
            </Link>

            {!session ? (
                <p className="mt-4 text-slate-600">Session not found.</p>
            ) : (
                <>
                    <h1 className="mt-3 text-2xl font-bold">
                        {session.doctorName} &middot; {formatDate(session.sessionDate)}
                    </h1>
                    <p className="mb-5 text-slate-500">
                        {formatTime(session.startTime)} - {formatTime(session.endTime)} &middot;{" "}
                        {session.type === "ONLINE" ? "Online" : `Physical${session.roomName ? ` · ${session.roomName}` : ""}`} &middot;{" "}
                        {session.status.replace("_", " ")} &middot; now serving {session.currentNumber || "-"}
                    </p>

                    <SessionActions sessionId={session.id} status={session.status} />

                    <h2 className="mt-8 text-xl font-bold">Reception</h2>
                    <ReceptionTable rows={rows} />
                </>
            )}
        </main>
    );
}