import Link from "next/link";
import { publicGet } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { Doctor, Specialisation } from "@/lib/types";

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
            <h1 className="text-2xl font-bold">Find a doctor</h1>

            <form method="get" className="mt-4 flex flex-wrap gap-3">
                <input
                    name="name"
                    defaultValue={name}
                    placeholder="Doctor name"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-teal-600"
                />
                <select
                    name="specialisationId"
                    defaultValue={specialisationId}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-teal-600"
                >
                    <option value="">All specialisations</option>
                    {specialisations.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name}
                        </option>
                    ))}
                </select>
                <button className="rounded-lg bg-teal-600 px-5 py-2 font-semibold text-white hover:bg-teal-700">
                    Search
                </button>
            </form>

            {doctors.length === 0 ? (
                <p className="mt-8 text-slate-500">No doctors found.</p>
            ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {doctors.map((d) => (
                        <Link
                            key={d.id}
                            href={`/doctors/${d.id}`}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-500"
                        >
                            <p className="text-lg font-semibold text-slate-900">{d.fullName}</p>
                            <p className="text-sm text-teal-700">{d.specialisation}</p>
                            <p className="mt-2 text-sm text-slate-600">{d.qualifications}</p>
                            <p className="mt-3 font-semibold text-slate-900">{formatMoney(d.fee)}</p>
                        </Link>
                    ))}
                </div>
            )}
        </main>
    );
}