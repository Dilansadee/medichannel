import Link from "next/link";
import { formatDate, formatMoney, formatTime } from "@/lib/format";
import type { ClinicSession } from "@/lib/types";

export default function SessionCard({ session: s }: { session: ClinicSession }) {
    const open = (s.status === "SCHEDULED" || s.status === "OPEN") && s.numbersLeft > 0;

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="font-semibold text-slate-900">{s.doctorName}</p>
                    <p className="text-sm text-teal-700">{s.specialisation}</p>
                </div>
                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        s.type === "ONLINE" ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"
                    }`}
                >
          {s.type === "ONLINE" ? "Online" : "Physical"}
        </span>
            </div>

            <p className="mt-3 text-sm text-slate-700">
                {formatDate(s.sessionDate)} &middot; {formatTime(s.startTime)} - {formatTime(s.endTime)}
            </p>
            {s.roomName && <p className="text-sm text-slate-500">Room: {s.roomName}</p>}
            {s.delayMinutes > 0 && (
                <p className="mt-1 text-sm font-medium text-amber-700">Delayed by {s.delayMinutes} minutes</p>
            )}

            <div className="mt-4 flex items-center justify-between">
                <div>
                    <p className="font-semibold text-slate-900">{formatMoney(s.fee)}</p>
                    <p className="text-xs text-slate-500">
                        {s.numbersLeft > 0 ? `${s.numbersLeft} numbers left` : "Fully booked"}
                    </p>
                </div>

                {open ? (
                    <Link
                        href={`/book/${s.id}`}
                        className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                    >
                        Book
                    </Link>
                ) : (
                    <span className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400">
            Unavailable
          </span>
                )}
            </div>
        </div>
    );
}