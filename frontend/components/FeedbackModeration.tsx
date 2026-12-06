"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type FeedbackRow = {
    id: number;
    doctorId: number;
    doctorName: string;
    rating: number;
    comment: string | null;
    status: string;
    createdAt: string;
};

export default function FeedbackModeration({ feedback }: { feedback: FeedbackRow[] }) {
    const router = useRouter();
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState<number | null>(null);

    async function setStatus(f: FeedbackRow, value: "APPROVED" | "HIDDEN") {
        setError("");
        setBusyId(f.id);
        try {
            const res = await fetch(`/api/manager/feedback/${f.id}/status?value=${value}`, { method: "PATCH" });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setError(data.message ?? "Could not update the feedback.");
                return;
            }
            router.refresh();
        } finally {
            setBusyId(null);
        }
    }

    if (feedback.length === 0) {
        return <p className="text-slate-500">No feedback here.</p>;
    }

    return (
        <div>
            {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
            <div className="space-y-3">
                {feedback.map((f) => (
                    <div key={f.id} className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="font-semibold">{f.doctorName}</p>
                                <p className="text-amber-500" aria-label={`${f.rating} out of 5`}>
                                    {"★".repeat(f.rating)}
                                    <span className="text-slate-300">{"★".repeat(5 - f.rating)}</span>
                                </p>
                                <p className="text-xs text-slate-500">
                                    {new Date(f.createdAt).toLocaleDateString("en-GB")}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                {f.status !== "APPROVED" && (
                                    <button
                                        onClick={() => setStatus(f, "APPROVED")}
                                        disabled={busyId === f.id}
                                        className="rounded-lg bg-brand-600 px-3 py-1 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                                    >
                                        Approve
                                    </button>
                                )}
                                {f.status !== "HIDDEN" && (
                                    <button
                                        onClick={() => setStatus(f, "HIDDEN")}
                                        disabled={busyId === f.id}
                                        className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold hover:border-red-400 disabled:opacity-50"
                                    >
                                        Hide
                                    </button>
                                )}
                            </div>
                        </div>
                        {f.comment && <p className="mt-2 text-sm text-slate-700">{f.comment}</p>}
                    </div>
                ))}
            </div>
        </div>
    );
}
