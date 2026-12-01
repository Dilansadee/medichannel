"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CancelButton({ appointmentId }: { appointmentId: number }) {
    const router = useRouter();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function cancel() {
        if (!window.confirm("Cancel this appointment?")) return;
        setError("");
        setLoading(true);
        try {
            const res = await fetch(`/api/patient/appointments/${appointmentId}/cancel`, { method: "POST" });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message ?? "Could not cancel.");
                return;
            }
            router.refresh();
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <button
                onClick={cancel}
                disabled={loading}
                className="rounded-lg border border-red-300 px-3 py-1 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
            >
                {loading ? "Cancelling..." : "Cancel"}
            </button>
            {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        </div>
    );
}