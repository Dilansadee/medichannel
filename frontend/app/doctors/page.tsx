import Link from "next/link";
import DoctorAvatar from "@/components/DoctorAvatar";
import DoctorSearch from "@/components/DoctorSearch";
import { publicGet } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { ClinicSession, Doctor, Specialisation } from "@/lib/types";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TYPES = ["PHYSICAL", "ONLINE"];

export default async function DoctorsPage({
                                              searchParams,
                                          }: {
    searchParams: Promise<{ name?: string; specialisationId?: string; date?: string; type?: string }>;
}) {
    const { name = "", specialisationId = "", date: rawDate = "", type: rawType = "" } = await searchParams;
    const date = DATE.test(rawDate) ? rawDate : "";
    const type = TYPES.includes(rawType) ? rawType : "";

    const query = new URLSearchParams();
    if (name) query.set("name", name);
    if (specialisationId) query.set("specialisationId", specialisationId);

    const sessionQuery = new URLSearchParams();
    if (date) sessionQuery.set("date", date);
    if (type) sessionQuery.set("type", type);

    const [doctors, specialisations, sessions] = await Promise.all([
        publicGet<Doctor[]>(`/api/public/doctors?${query.toString()}`, []),
        publicGet<Specialisation[]>("/api/public/specialisations", []),
        publicGet<ClinicSession[]>(`/api/public/sessions?${sessionQuery.toString()}`, []),
    ]);

    // Next open session for each doctor (the list is already sorted by date and time)
    const nextSession = new Map<number, ClinicSession>();
    for (const s of sessions) {
        if ((s.status === "SCHEDULED" || s.status === "OPEN") && s.numbersLeft > 0 && !nextSession.has(s.doctorId)) {
            nextSession.set(s.doctorId, s);
        }
    }

    // A date or type filter only keeps doctors who have a matching session
    const shown = date || type ? doctors.filter((d) => sessions.some((s) => s.doctorId === d.id)) : doctors;

    return (
        <main className="mx-auto max-w-6xl px-4 py-8">
            <h1 className="text-2xl font-extrabold text-slate-900">Find a doctor</h1>
            <p className="mt-1 text-slate-500">Search by name, specialisation, date or consultation type.</p>

            <div className="mt-5">
                <DoctorSearch
                    specialisations={specialisations}
                    name={name}
                    specialisationId={specialisationId}
                    date={date}
                    type={type}
                />
            </div>

            <p className="mt-6 text-sm text-slate-500">
                {shown.length} {shown.length === 1 ? "doctor" : "doctors"} found
                {date && <> with sessions on {formatDate(date)}</>}
            </p>

            {shown.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                    No doctors match your search. Try another name, specialisation or date.
                </div>
            ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {shown.map((d) => {
                        const next = nextSession.get(d.id);
                        return (
                            <Link
                                key={d.id}
                                href={`/doctors/${d.id}`}
                                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
                            >
                                <div className="flex items-center gap-4">
                                    <DoctorAvatar name={d.fullName} />
                                    <div className="min-w-0">
                                        <p className="truncate text-lg font-bold text-slate-900">{d.fullName}</p>
                                        <p className="text-sm font-semibold text-brand-600">{d.specialisation}</p>
                                    </div>
                                </div>
                                <p className="mt-3 line-clamp-2 text-sm text-slate-600">{d.qualifications}</p>
                                <div className="mt-auto flex items-end justify-between gap-2 pt-4">
                                    <div>
                                        <p className="text-xs text-slate-500">Doctor fee</p>
                                        <p className="font-bold text-slate-900">{formatMoney(d.fee)}</p>
                                    </div>
                                    {next ? (
                                        <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
                                            Next: {formatDate(next.sessionDate)}
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                                            No open sessions
                                        </span>
                                    )}
                                </div>
                                <span className="mt-4 rounded-xl bg-brand-600 py-2.5 text-center text-sm font-bold text-white group-hover:bg-brand-700">
                                    Channel now
                                </span>
                            </Link>
                        );
                    })}
                </div>
            )}
        </main>
    );
}
