import Link from "next/link";
import { publicGet } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { Doctor, Specialisation } from "@/lib/types";

function initials(fullName: string) {
    return fullName
        .replace(/^dr\.?\s*/i, "")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("");
}

export default async function DoctorsPage({
                                              searchParams,
                                          }: {
    searchParams: Promise<{ name?: string; specialisationId?: string }>;
}) {
    const { name = "", specialisationId = "" } = await searchParams;

    const query = new URLSearchParams();
    if (name) query.set("name", name);
    if (specialisationId) query.set("specialisationId", specialisationId);

    const [doctors, specialisations] = await Promise.all([
        publicGet<Doctor[]>(`/api/public/doctors?${query.toString()}`, []),
        publicGet<Specialisation[]>("/api/public/specialisations", []),
    ]);

    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <h1 className="text-3xl font-bold tracking-tight text-white">Find a doctor</h1>
            <p className="mt-1 text-slate-400">Search by name or specialisation and book a session.</p>

            <form
                method="get"
                className="mt-6 flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg shadow-black/20"
            >
                <input
                    name="name"
                    defaultValue={name}
                    placeholder="Doctor name"
                    className="min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5"
                />
                <select
                    name="specialisationId"
                    defaultValue={specialisationId}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5"
                >
                    <option value="">All specialisations</option>
                    {specialisations.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name}
                        </option>
                    ))}
                </select>
                <button className="rounded-xl bg-teal-600 px-6 py-2.5 font-semibold text-white shadow-sm hover:bg-teal-700">
                    Search
                </button>
            </form>

            {doctors.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-slate-600 bg-slate-800/50 p-10 text-center text-slate-400">
                    No doctors found.
                </div>
            ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {doctors.map((d) => (
                        <Link
                            key={d.id}
                            href={`/doctors/${d.id}`}
                            className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-xl"
                        >
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-teal-200 text-lg font-bold text-teal-800">
                                {initials(d.fullName)}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-lg font-semibold text-slate-900 group-hover:text-teal-700">
                                    {d.fullName}
                                </p>
                                <span className="mt-1 inline-block rounded-full bg-teal-50 px-3 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-100">
                                    {d.specialisation}
                                </span>
                                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{d.qualifications}</p>
                                <p className="mt-3 font-semibold text-slate-900">{formatMoney(d.fee)}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </main>
    );
}