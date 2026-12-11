import Link from "next/link";
import { formatDate, formatMoney, formatTime } from "@/lib/format";
import type { ClinicSession } from "@/lib/types";

export default function SessionCard({ session: s }: { session: ClinicSession }) {
    const open = (s.status === "SCHEDULED" || s.status === "OPEN") && s.numbersLeft > 0;

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="font-semibold text-slate-900">{s.doctorName}</p>
                    <p className="text-sm font-medium text-teal-700">{s.specialisation}</p>
                </div>
                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                        s.type === "ONLINE"
                            ? "bg-indigo-50 text-indigo-700 ring-indigo-100"
                            : "bg-emerald-50 text-emerald-700 ring-emerald-100"
                    }`}
                >
                    {s.type === "ONLINE" ? "Online" : "Physical"}
                </span>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                {formatDate(s.sessionDate)} &middot; {formatTime(s.startTime)} - {formatTime(s.endTime)}
            </div>
            {s.roomName && <p className="mt-2 text-sm text-slate-500">Room: {s.roomName}</p>}
            {s.delayMinutes > 0 && (
                <p className="mt-2 inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-100">
                    Delayed by {s.delayMinutes} minutes
                </p>
            )}

            <div className="mt-4 flex items-center justify-between">
                <div>
                    <p className="text-lg font-bold text-slate-900">{formatMoney(s.fee)}</p>
                    <p className={`text-xs ${s.numbersLeft > 0 ? "text-slate-500" : "font-semibold text-red-600"}`}>
                        {s.numbersLeft > 0 ? `${s.numbersLeft} numbers left` : "Fully booked"}
                    </p>
                </div>

                {open ? (
                    <Link
                        href={`/book/${s.id}`}
                        className="rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
                    >
                        Book
                    </Link>
                ) : (
                    <span className="rounded-xl bg-slate-100 px-5 py-2 text-sm font-semibold text-slate-400">
                        Unavailable
                    </span>
                )}
            </div>
        </div>
    );
}