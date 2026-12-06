import Link from "next/link";
import { redirect } from "next/navigation";
import DoctorSessionPanel from "@/components/DoctorSessionPanel";
import LiveRefresh from "@/components/LiveRefresh";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import { formatDate, formatTime } from "@/lib/format";
import type { ClinicSession, QueueItem } from "@/lib/types";

export default async function DoctorSessionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "DOCTOR") redirect("/portal");

    const [sessions, queue] = await Promise.all([
        authGet<ClinicSession[]>("/api/doctor/sessions", []),
        authGet<QueueItem[]>(`/api/doctor/sessions/${encodeURIComponent(id)}/queue`, []),
    ]);
    const session = sessions.find((s) => String(s.id) === id);

    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <LiveRefresh topics={[`/topic/sessions/${id}`]} />

            <Link href="/doctor" className="text-sm text-brand-700 hover:underline">
                &larr; My sessions
            </Link>

            {!session ? (
                <p className="mt-4 text-slate-600">Session not found.</p>
            ) : (
                <>
                    <h1 className="mt-3 text-2xl font-bold">
                        {formatDate(session.sessionDate)} &middot; {formatTime(session.startTime)} - {formatTime(session.endTime)}
                    </h1>
                    <p className="mb-6 text-slate-500">
                        {session.type === "ONLINE" ? "Online" : `Physical${session.roomName ? ` · ${session.roomName}` : ""}`} &middot;{" "}
                        {session.status.replace("_", " ")}
                    </p>

                    <DoctorSessionPanel
                        sessionId={session.id}
                        status={session.status}
                        currentNumber={session.currentNumber}
                        queue={queue}
                    />
                </>
            )}
        </main>
    );
}