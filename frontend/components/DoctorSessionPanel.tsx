"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { QueueItem } from "@/lib/types";

type Props = {
    sessionId: number;
    status: string;
    currentNumber: number;
    queue: QueueItem[];
};

export default function DoctorSessionPanel({ sessionId, status, currentNumber, queue }: Props) {
    const router = useRouter();
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    // keeps the queue fresh while the session is running
    useEffect(() => {
        if (status !== "IN_PROGRESS") return;
        const timer = setInterval(() => router.refresh(), 5000);
        return () => clearInterval(timer);
    }, [status, router]);

    async function call(path: string) {
        setError("");
        setMessage("");
        setBusy(true);
        try {
            const res = await fetch(path, { method: "POST" });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message ?? "Action failed.");
                return;
            }
            setMessage(data.message ?? "Done.");
            router.refresh();
        } finally {
            setBusy(false);
        }
    }

    const canStart = status === "SCHEDULED" || status === "OPEN";
    const running = status === "IN_PROGRESS";
    const base = `/api/doctor/sessions/${sessionId}`;

    const button = "rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";

    return (
        <div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Now serving</p>
                <p className="text-4xl font-bold text-brand-700">{currentNumber || "-"}</p>

                <div className="mt-4 flex flex-wrap gap-3">
                    {canStart && (
                        <button disabled={busy} onClick={() => call(`${base}/start`)} className={`${button} bg-brand-600 hover:bg-brand-700`}>
                            Start session
                        </button>
                    )}
                    {running && (
                        <>
                            <button disabled={busy} onClick={() => call(`${base}/next`)} className={`${button} bg-indigo-600 hover:bg-indigo-700`}>
                                Call next patient
                            </button>
                            <button
                                disabled={busy}
                                onClick={() => window.confirm("End this session?") && call(`${base}/end`)}
                                className={`${button} bg-red-600 hover:bg-red-700`}
                            >
                                End session
                            </button>
                        </>
                    )}
                </div>

                {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
                {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
            </div>

            <h2 className="mt-8 text-xl font-bold">Queue</h2>
            {queue.length === 0 ? (
                <p className="mt-3 text-slate-500">No patients have booked this session yet.</p>
            ) : (
                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                        <tr>
                            <th className="px-4 py-2">No.</th>
                            <th className="px-4 py-2">Reason</th>
                            <th className="px-4 py-2">Status</th>
                            <th className="px-4 py-2">Payment</th>
                            <th className="px-4 py-2"></th>
                        </tr>
                        </thead>
                        <tbody>
                        {queue.map((q) => (
                            <tr key={q.appointmentId} className="border-t border-slate-100">
                                <td className="px-4 py-2 font-bold text-brand-700">{q.appointmentNumber}</td>
                                <td className="px-4 py-2 text-slate-700">{q.reason}</td>
                                <td className="px-4 py-2">{q.status.replace("_", " ")}</td>
                                <td className="px-4 py-2">{q.paymentStatus}</td>
                                <td className="px-4 py-2 text-right">
                                    {(q.status === "IN_CONSULTATION" || q.status === "COMPLETED") && (
                                        <Link
                                            href={`/doctor/appointments/${q.appointmentId}`}
                                            className="mr-3 text-xs font-medium text-brand-700 hover:underline"
                                        >
                                            Consultation
                                        </Link>
                                    )}
                                    {(q.status === "BOOKED" || q.status === "ARRIVED") && (
                                        <button
                                            disabled={busy}
                                            onClick={() => call(`/api/doctor/appointments/${q.appointmentId}/no-show`)}
                                            className="text-xs font-medium text-red-700 hover:underline disabled:opacity-50"
                                        >
                                            No-show
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

// END OF FILE