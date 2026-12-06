import Link from "next/link";
import { redirect } from "next/navigation";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import { formatDate, formatTime } from "@/lib/format";
import type { ClinicSession, DoctorSummary } from "@/lib/types";

export default async function DoctorPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "DOCTOR") redirect("/portal");

    const [summary, sessions] = await Promise.all([
        authGet<DoctorSummary>("/api/doctor/summary", { sessionsToday: 0, patientsServed: 0, averageRating: 0 }),
        authGet<ClinicSession[]>("/api/doctor/sessions", []),
    ]);

    const cards = [
        { label: "Sessions today", value: summary.sessionsToday },
        { label: "Patients served", value: summary.patientsServed },
        { label: "Average rating", value: summary.averageRating },
    ];

    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <h1 className="text-2xl font-bold">Hello, {user.name}</h1>

            <div className="mt-4 grid grid-cols-3 gap-3">
                {cards.map((c) => (
                    <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-2xl font-bold text-brand-700">{c.value}</p>
                        <p className="text-sm text-slate-500">{c.label}</p>
                    </div>
                ))}
            </div>

            <h2 className="mt-8 text-xl font-bold">My sessions</h2>
            {sessions.length === 0 ? (
                <p className="mt-3 text-slate-500">You have no sessions.</p>
            ) : (
                <div className="mt-3 space-y-3">
                    {sessions.map((s) => (
                        <Link
                            key={s.id}
                            href={`/doctor/sessions/${s.id}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 hover:border-brand-500"
                        >
                            <div>
                                <p className="font-semibold">
                                    {formatDate(s.sessionDate)} &middot; {formatTime(s.startTime)} - {formatTime(s.endTime)}
                                </p>
                                <p className="text-sm text-slate-500">
                                    {s.type === "ONLINE" ? "Online" : `Physical${s.roomName ? ` · ${s.roomName}` : ""}`} &middot;{" "}
                                    {s.maxPatients - s.numbersLeft} booked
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