"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SessionActions({ sessionId, status }: { sessionId: number; status: string }) {
    const router = useRouter();
    const [minutes, setMinutes] = useState(15);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function run(path: string, method: string) {
        setError("");
        setMessage("");
        setBusy(true);
        try {
            const res = await fetch(path, { method });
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

    if (status === "CANCELLED" || status === "COMPLETED") {
        return <p className="text-sm text-slate-500">This session is {status.toLowerCase()}.</p>;
    }

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-end gap-3">
                <label className="text-sm font-medium">
                    Delay (minutes)
                    <input
                        type="number"
                        min={1}
                        max={240}
                        value={minutes}
                        onChange={(e) => setMinutes(Number(e.target.value))}
                        className="ml-2 w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm"
                    />
                </label>
                <button
                    disabled={busy}
                    onClick={() => run(`/api/manager/sessions/${sessionId}/delay?minutes=${minutes}`, "PATCH")}
                    className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                    Apply delay
                </button>
                <button
                    disabled={busy}
                    onClick={() =>
                        window.confirm("Cancel this session and all its appointments?") &&
                        run(`/api/manager/sessions/${sessionId}/cancel`, "POST")
                    }
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                    Cancel session
                </button>
            </div>
            {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
            {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
        </div>
    );
}