import Link from "next/link";
import { CalendarIcon } from "@/components/Icons";
import { formatDate, formatMoney, formatTime } from "@/lib/format";
import type { ClinicSession } from "@/lib/types";

export default function SessionCard({ session: s }: { session: ClinicSession }) {
    const open = (s.status === "SCHEDULED" || s.status === "OPEN") && s.numbersLeft > 0;
    const booked = s.maxPatients - s.numbersLeft;
    const percent = s.maxPatients > 0 ? Math.round((booked / s.maxPatients) * 100) : 100;

    return (
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="font-bold text-slate-900">{s.doctorName}</p>
                    <p className="text-sm font-semibold text-brand-600">{s.specialisation}</p>
                </div>
                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        s.type === "ONLINE" ? "bg-brand-50 text-brand-700" : "bg-accent-50 text-accent-700"
                    }`}
                >
                    {s.type === "ONLINE" ? "Online" : "At hospital"}
                </span>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <CalendarIcon className="h-5 w-5 shrink-0 text-brand-600" />
                <div className="text-sm">
                    <p className="font-semibold text-slate-800">{formatDate(s.sessionDate)}</p>
                    <p className="text-slate-500">
                        {formatTime(s.startTime)} - {formatTime(s.endTime)}
                        {s.roomName && <> &middot; {s.roomName}</>}
                    </p>
                </div>
            </div>
            {s.delayMinutes > 0 && (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-800">
                    Delayed by {s.delayMinutes} minutes
                </p>
            )}

            <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500">
                    <span>{s.numbersLeft > 0 ? `${s.numbersLeft} numbers left` : "Fully booked"}</span>
                    <span>
                        {booked}/{s.maxPatients}
                    </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className={`h-full rounded-full ${percent >= 80 ? "bg-amber-500" : "bg-accent-500"}`}
                        style={{ width: `${percent}%` }}
                    />
                </div>
            </div>

            <div className="mt-auto flex items-center justify-between pt-4">
                <p className="font-bold text-slate-900">{formatMoney(s.fee)}</p>
                {open ? (
                    <Link
                        href={`/book/${s.id}`}
                        className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-bold text-white hover:bg-brand-700"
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
