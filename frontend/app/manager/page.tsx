import Link from "next/link";
import { redirect } from "next/navigation";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import { formatDate, formatMoney, formatTime } from "@/lib/format";
import type { ClinicSession } from "@/lib/types";

function label(key: string) {
    return key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

export default async function ManagerPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "MANAGER" && user.role !== "ADMIN") redirect("/portal");

    const [dashboard, sessions] = await Promise.all([
        authGet<Record<string, unknown>>("/api/manager/dashboard", {}),
        authGet<ClinicSession[]>("/api/manager/sessions", []),
    ]);

    const cards = Object.entries(dashboard).filter(
        ([, v]) => typeof v === "number" || typeof v === "string"
    );
    const byStatus = Array.isArray(dashboard.appointmentsByStatus)
        ? (dashboard.appointmentsByStatus as { status: string; count: number }[])
        : [];

    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">Manager dashboard</h1>
                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/manager/sessions/new"
                        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                    >
                        New session
                    </Link>
                    <Link
                        href="/manager/notices"
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-500"
                    >
                        Notices
                    </Link>
                    <Link
                        href="/manager/reports"
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-500"
                    >
                        Reports
                    </Link>
                    <Link
                        href="/manager/feedback"
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-500"
                    >
                        Feedback
                    </Link>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {cards.map(([key, value]) => (
                    <div key={key} className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-2xl font-bold text-brand-700">
                            {key.toLowerCase().includes("revenue") ? formatMoney(Number(value)) : String(value)}
                        </p>
                        <p className="text-sm text-slate-500">{label(key)}</p>
                    </div>
                ))}
            </div>

            {byStatus.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-sm font-semibold text-slate-700">Appointments by status</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {byStatus.map((s) => (
                            <span key={s.status} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                                {s.status.replaceAll("_", " ")} &middot; {s.count}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <h2 className="mt-8 text-xl font-bold">Sessions</h2>
            {sessions.length === 0 ? (
                <p className="mt-3 text-slate-500">No sessions found.</p>
            ) : (
                <div className="mt-3 space-y-3">
                    {sessions.map((s) => (
                        <Link
                            key={s.id}
                            href={`/manager/sessions/${s.id}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 hover:border-brand-500"
                        >
                            <div>
                                <p className="font-semibold">
                                    {s.doctorName} &middot; {formatDate(s.sessionDate)} &middot; {formatTime(s.startTime)} - {formatTime(s.endTime)}
                                </p>
                                <p className="text-sm text-slate-500">
                                    {s.type === "ONLINE" ? "Online" : `Physical${s.roomName ? ` · ${s.roomName}` : ""}`} &middot;{" "}
                                    {s.maxPatients - s.numbersLeft}/{s.maxPatients} booked
                                </p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {s.status.replace("_", " ")}
              </span>
                        </Link>
                    ))}
                </div>
            )}
        </main>
    );
}