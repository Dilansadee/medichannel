"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type Booked = {
    bookingRef: string;
    appointmentNumber: number;
    estimatedTime: string;
    sessionDate: string;
    doctorName: string;
};

export default function BookForm({ sessionId }: { sessionId: number }) {
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [booked, setBooked] = useState<Booked | null>(null);

    async function submit(e: FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/patient/appointments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId, reason }),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                const fields = data.errors ? Object.values(data.errors).join(", ") : "";
                setError(fields || data.message || "Booking failed. Please try again.");
                return;
            }
            setBooked(data as Booked);
        } finally {
            setLoading(false);
        }
    }

    if (booked) {
        return (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                <h2 className="text-lg font-bold text-emerald-800">Booking confirmed</h2>
                <p className="mt-3 text-sm text-slate-700">
                    Your number: <span className="text-2xl font-bold text-emerald-700">{booked.appointmentNumber}</span>
                </p>
                <p className="mt-1 text-sm text-slate-700">
                    Booking reference: <span className="font-mono font-semibold">{booked.bookingRef}</span>
                </p>
                <p className="mt-1 text-sm text-slate-700">
                    Estimated time: {booked.estimatedTime.slice(0, 5)} on {booked.sessionDate}
                </p>
                <Link href="/portal" className="mt-4 inline-block text-sm font-medium text-teal-700 hover:underline">
                    Go to my account
                </Link>
            </div>
        );
    }

    return (
        <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-6">
            {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <label className="block text-sm font-medium text-slate-700">
                Reason for visit
                <textarea
                    required
                    maxLength={500}
                    rows={4}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-teal-600"
                />
            </label>

            <button
                type="submit"
                disabled={loading}
                className="mt-4 w-full rounded-lg bg-teal-600 px-4 py-2 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
            >
                {loading ? "Booking..." : "Confirm booking"}
            </button>
        </form>
    );
}