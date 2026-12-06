"use client";

import { useState } from "react";

export default function FeedbackForm({ appointmentId }: { appointmentId: number }) {
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        const f = new FormData(e.currentTarget);
        const res = await fetch("/api/patient/feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                appointmentId,
                rating: Number(f.get("rating")),
                comment: f.get("comment"),
            }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            setError(data.message ?? "Could not submit feedback.");
            return;
        }
        setDone(true);
        setMessage("Thank you for your feedback!");
    }

    if (done) return <p className="text-sm text-emerald-700">{message}</p>;

    return (
        <form onSubmit={submit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <label className="block text-sm font-medium">
                Rating
                <select name="rating" defaultValue="5" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>
                    ))}
                </select>
            </label>
            <label className="block text-sm font-medium">
                Comment (optional)
                <textarea name="comment" rows={3} maxLength={500} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
            {error && <p className="text-sm text-red-700">{error}</p>}
            <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Submit feedback</button>
        </form>
    );
}