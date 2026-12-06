"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Consultation } from "@/lib/types";

const area = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none";

export default function ConsultationEditor({
                                               appointmentId,
                                               consultation,
                                           }: {
    appointmentId: number;
    consultation: Consultation | null;
}) {
    const router = useRouter();
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function call(path: string, method: string, body?: object) {
        setError("");
        setMessage("");
        setBusy(true);
        try {
            const res = await fetch(path, {
                method,
                headers: { "Content-Type": "application/json" },
                body: body ? JSON.stringify(body) : undefined,
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message ?? "Action failed.");
                return false;
            }
            setMessage(data.message ?? "Saved.");
            router.refresh();
            return true;
        } finally {
            setBusy(false);
        }
    }

    if (!consultation) {
        return (
            <button
                disabled={busy}
                onClick={() => call(`/api/doctor/appointments/${appointmentId}/consultation`, "POST")}
                className="rounded-lg bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
                Start consultation
            </button>
        );
    }

    const ended = !!consultation.endedAt;

    function save(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        call(`/api/doctor/consultations/${consultation!.id}/notes`, "PUT", {
            diagnosis: f.get("diagnosis"),
            advice: f.get("advice"),
            prescription: f.get("prescription"),
        });
    }

    return (
        <form onSubmit={save} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <label className="block text-sm font-medium">
                Diagnosis
                <textarea name="diagnosis" rows={3} maxLength={2000} defaultValue={consultation.diagnosis ?? ""} disabled={ended} className={area} />
            </label>
            <label className="block text-sm font-medium">
                Advice
                <textarea name="advice" rows={3} maxLength={2000} defaultValue={consultation.advice ?? ""} disabled={ended} className={area} />
            </label>
            <label className="block text-sm font-medium">
                Prescription
                <textarea name="prescription" rows={4} maxLength={2000} defaultValue={consultation.prescription ?? ""} disabled={ended} className={area} />
            </label>

            {ended ? (
                <p className="text-sm text-slate-500">This consultation has ended.</p>
            ) : (
                <div className="flex gap-3">
                    <button disabled={busy} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
                        Save notes
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                            window.confirm("End this consultation? Notes cannot be edited afterwards.") &&
                            call(`/api/doctor/consultations/${consultation.id}/end`, "POST")
                        }
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        End consultation
                    </button>
                </div>
            )}
            {message && <p className="text-sm text-emerald-700">{message}</p>}
            {error && <p className="text-sm text-red-700">{error}</p>}
        </form>
    );
}