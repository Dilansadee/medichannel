import Link from "next/link";
import { redirect } from "next/navigation";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import { formatDate, formatMoney } from "@/lib/format";

type RevenueRow = { date: string; payments: number; revenue: number };

type DoctorRow = {
    doctorId: number;
    doctorName: string;
    sessions: number;
    appointments: number;
    completed: number;
    noShows: number;
    revenue: number;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default async function ManagerReportsPage({
                                                     searchParams,
                                                 }: {
    searchParams: Promise<{ from?: string; to?: string }>;
}) {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "MANAGER" && user.role !== "ADMIN") redirect("/portal");

    const { from = "", to = "" } = await searchParams;
    const query = new URLSearchParams();
    if (DATE.test(from)) query.set("from", from);
    if (DATE.test(to)) query.set("to", to);
    const qs = query.toString();

    const [revenue, doctors] = await Promise.all([
        authGet<RevenueRow[]>(`/api/manager/reports/revenue${qs ? `?${qs}` : ""}`, []),
        authGet<DoctorRow[]>("/api/manager/reports/doctors", []),
    ]);

    const totalPayments = revenue.reduce((sum, r) => sum + Number(r.payments), 0);
    const totalRevenue = revenue.reduce((sum, r) => sum + Number(r.revenue), 0);
    const input = "mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none";

    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <Link href="/manager" className="text-sm text-brand-700 hover:underline">
                &larr; Manager dashboard
            </Link>
            <h1 className="mt-3 text-2xl font-bold">Reports</h1>

            <section className="mt-6">
                <h2 className="text-xl font-bold">Revenue</h2>
                <p className="text-sm text-slate-500">Paid appointments by session date. The default is the last 30 days.</p>

                <form className="mt-3 flex flex-wrap items-end gap-3">
                    <label className="text-sm font-medium">
                        From
                        <input type="date" name="from" defaultValue={from} className={`${input} block`} />
                    </label>
                    <label className="text-sm font-medium">
                        To
                        <input type="date" name="to" defaultValue={to} className={`${input} block`} />
                    </label>
                    <button
                        type="submit"
                        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                    >
                        Show
                    </button>
                </form>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-2xl font-bold text-brand-700">{formatMoney(totalRevenue)}</p>
                        <p className="text-sm text-slate-500">Total revenue</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-2xl font-bold text-brand-700">{totalPayments}</p>
                        <p className="text-sm text-slate-500">Payments</p>
                    </div>
                </div>

                {revenue.length === 0 ? (
                    <p className="mt-4 text-slate-500">No payments in this period.</p>
                ) : (
                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-4 py-2">Date</th>
                                <th className="px-4 py-2 text-right">Payments</th>
                                <th className="px-4 py-2 text-right">Revenue</th>
                            </tr>
                            </thead>
                            <tbody>
                            {revenue.map((r) => (
                                <tr key={r.date} className="border-t border-slate-100">
                                    <td className="px-4 py-2">{formatDate(r.date)}</td>
                                    <td className="px-4 py-2 text-right">{r.payments}</td>
                                    <td className="px-4 py-2 text-right">{formatMoney(Number(r.revenue))}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="mt-10">
                <h2 className="text-xl font-bold">Doctors</h2>
                <p className="text-sm text-slate-500">All time, cancelled sessions excluded.</p>

                {doctors.length === 0 ? (
                    <p className="mt-4 text-slate-500">No doctors yet.</p>
                ) : (
                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-4 py-2">Doctor</th>
                                <th className="px-4 py-2 text-right">Sessions</th>
                                <th className="px-4 py-2 text-right">Appointments</th>
                                <th className="px-4 py-2 text-right">Completed</th>
                                <th className="px-4 py-2 text-right">No-shows</th>
                                <th className="px-4 py-2 text-right">Revenue</th>
                            </tr>
                            </thead>
                            <tbody>
                            {doctors.map((d) => (
                                <tr key={d.doctorId} className="border-t border-slate-100">
                                    <td className="px-4 py-2 font-medium">{d.doctorName}</td>
                                    <td className="px-4 py-2 text-right">{d.sessions}</td>
                                    <td className="px-4 py-2 text-right">{d.appointments}</td>
                                    <td className="px-4 py-2 text-right">{d.completed}</td>
                                    <td className="px-4 py-2 text-right">{d.noShows}</td>
                                    <td className="px-4 py-2 text-right">{formatMoney(Number(d.revenue))}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}
