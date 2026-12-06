import Link from "next/link";
import { redirect } from "next/navigation";
import CancelButton from "@/components/CancelButton";
import LiveRefresh from "@/components/LiveRefresh";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import { formatDate } from "@/lib/format";
import type { Appointment, PatientSummary } from "@/lib/types";

const STATUS_STYLE: Record<string, string> = {
    BOOKED: "bg-blue-100 text-blue-700",
    ARRIVED: "bg-indigo-100 text-indigo-700",
    IN_CONSULTATION: "bg-amber-100 text-amber-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
    NO_SHOW: "bg-slate-200 text-slate-600",
    CANCELLED: "bg-red-100 text-red-700",
};

export default async function PatientPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "CUSTOMER") redirect("/portal");

    const [summary, appointments] = await Promise.all([
        authGet<PatientSummary>("/api/patient/summary", {
            upcoming: 0,
            completed: 0,
            cancelled: 0,
            unreadNotifications: 0,
        }),
        authGet<Appointment[]>("/api/patient/appointments", []),
    ]);

    const cards = [
        { label: "Upcoming", value: summary.upcoming },
        { label: "Completed", value: summary.completed },
        { label: "Cancelled", value: summary.cancelled },
        { label: "Notifications", value: summary.unreadNotifications },
    ];

    const topics = [
        "/user/queue/notifications",
        ...appointments
            .map((a) => (a as unknown as { sessionId?: number }).sessionId)
            .filter((id): id is number => typeof id === "number")
            .map((id) => `/topic/sessions/${id}`),
    ];

    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <LiveRefresh topics={topics} />
            <h1 className="text-2xl font-bold">Hello, {user.name}</h1>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {cards.map((c) => (
                    <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-2xl font-bold text-brand-700">{c.value}</p>
                        <p className="text-sm text-slate-500">{c.label}</p>
                    </div>
                ))}
            </div>

            <h2 className="mt-8 text-xl font-bold">My appointments</h2>
            {appointments.length === 0 ? (
                <p className="mt-3 text-slate-500">You have no appointments yet.</p>
            ) : (
                <div className="mt-3 space-y-3">
                    {appointments.map((a) => {
                        const canCancel = a.status === "BOOKED" && a.paymentStatus === "PENDING";
                        const hasDetails = a.status === "IN_CONSULTATION" || a.status === "COMPLETED";
                        return (
                            <div key={a.id} className="rounded-xl border border-slate-200 bg-white p-5">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="font-semibold">{a.doctorName}</p>
                                        <p className="text-sm text-slate-600">
                                            {formatDate(a.sessionDate)} &middot; about {a.estimatedTime.slice(0, 5)} &middot;{" "}
                                            {a.type === "ONLINE" ? "Online" : "Physical"}
                                            {a.roomName ? ` · ${a.roomName}` : ""}
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            STATUS_STYLE[a.status] ?? "bg-slate-100 text-slate-600"
                                        }`}
                                    >
                    {a.status.replace("_", " ")}
                  </span>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                    <div className="text-sm text-slate-700">
                                        <p>
                                            Your number: <span className="text-lg font-bold text-brand-700">{a.appointmentNumber}</span>
                                            {" · "}Now serving: <span className="font-semibold">{a.nowServing || "-"}</span>
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Ref {a.bookingRef} &middot; Payment {a.paymentStatus}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {hasDetails && (
                                            <Link
                                                href={`/patient/appointments/${a.id}`}
                                                className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700"
                                            >
                                                {a.status === "IN_CONSULTATION" ? "Open consultation" : "View details"}
                                            </Link>
                                        )}
                                        {canCancel && <CancelButton appointmentId={a.id} />}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </main>
    );
}

// END OF FILE