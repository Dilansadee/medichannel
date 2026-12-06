"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type NoticeRow = { id: number; title: string; body: string; published: boolean };

export default function NoticePanel({ notices }: { notices: NoticeRow[] }) {
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function create(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        const form = e.currentTarget;
        const f = new FormData(form);
        setBusy(true);
        try {
            const res = await fetch("/api/manager/notices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: f.get("title"), body: f.get("body") }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message ?? "Could not save the notice.");
                return;
            }
            form.reset();
            router.refresh();
        } finally {
            setBusy(false);
        }
    }

    async function toggle(n: NoticeRow) {
        setError("");
        const res = await fetch(`/api/manager/notices/${n.id}/published?value=${!n.published}`, { method: "PATCH" });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            setError(data.message ?? "Could not update the notice.");
            return;
        }
        router.refresh();
    }

    const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none";

    return (
        <div>
            <form onSubmit={create} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
                <label className="block text-sm font-medium">
                    Title
                    <input name="title" required maxLength={150} className={input} />
                </label>
                <label className="block text-sm font-medium">
                    Message
                    <textarea name="body" required rows={3} maxLength={5000} className={input} />
                </label>
                <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                    Add notice
                </button>
            </form>

            {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

            <div className="mt-6 space-y-3">
                {notices.length === 0 && <p className="text-slate-500">No notices yet.</p>}
                {notices.map((n) => (
                    <div key={n.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
                        <div>
                            <p className="font-semibold">{n.title}</p>
                            <p className="mt-1 text-sm text-slate-600">{n.body}</p>
                        </div>
                        <button
                            onClick={() => toggle(n)}
                            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                n.published ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
                            }`}
                        >
                            {n.published ? "Published (click to hide)" : "Hidden (click to publish)"}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}