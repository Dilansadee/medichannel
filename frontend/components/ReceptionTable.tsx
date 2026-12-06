"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type ReceptionRow = {
    id?: number;
    appointmentId?: number;
    appointmentNumber: number;
    bookingRef?: string;
    reason?: string;
    status: string;
    paymentStatus: string;
};

export default function ReceptionTable({ rows }: { rows: ReceptionRow[] }) {
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function run(path: string, body?: object) {
        setError("");
        setBusy(true);
        try {
            const res = await fetch(path, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: body ? JSON.stringify(body) : undefined,
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message ?? "Action failed.");
                return;
            }
            router.refresh();
        } finally {
            setBusy(false);
        }
    }

    if (rows.length === 0) {
        return <p className="mt-3 text-slate-500">No appointments yet.</p>;
    }

    const btn = "rounded-md px-2 py-1 text-xs font-semibold text-white disabled:opacity-50";

    return (
        <div className="mt-3">
            {error && <p className="mb-2 text-sm text-red-700">{error}</p>}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                    <tr>
                        <th className="px-4 py-2">No.</th>
                        <th className="px-4 py-2">Ref</th>
                        <th className="px-4 py-2">Reason</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2">Payment</th>
                        <th className="px-4 py-2"></th>
                    </tr>
                    </thead>
                    <tbody>
                    {rows.map((r) => {
                        const id = r.appointmentId ?? r.id;
                        const active = r.status !== "CANCELLED" && r.status !== "NO_SHOW";
                        return (
                            <tr key={id} className="border-t border-slate-100">
                                <td className="px-4 py-2 font-bold text-brand-700">{r.appointmentNumber}</td>
                                <td className="px-4 py-2 text-slate-600">{r.bookingRef ?? "-"}</td>
                                <td className="px-4 py-2 text-slate-700">{r.reason ?? "-"}</td>
                                <td className="px-4 py-2">{r.status.replace("_", " ")}</td>
                                <td className="px-4 py-2">{r.paymentStatus}</td>
                                <td className="px-4 py-2">
                                    <div className="flex justify-end gap-2">
                                        {r.status === "BOOKED" && (
                                            <button
                                                disabled={busy}
                                                onClick={() => run(`/api/manager/appointments/${id}/arrived`)}
                                                className={`${btn} bg-indigo-600 hover:bg-indigo-700`}
                                            >
                                                Arrived
                                            </button>
                                        )}
                                        {active && r.paymentStatus !== "PAID" && (
                                            <>
                                                <button
                                                    disabled={busy}
                                                    onClick={() => run(`/api/manager/appointments/${id}/pay`, { method: "CASH" })}
                                                    className={`${btn} bg-brand-600 hover:bg-brand-700`}
                                                >
                                                    Pay cash
                                                </button>
                                                <button
                                                    disabled={busy}
                                                    onClick={() => run(`/api/manager/appointments/${id}/pay`, { method: "CARD" })}
                                                    className={`${btn} bg-slate-700 hover:bg-slate-800`}
                                                >
                                                    Pay card
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}