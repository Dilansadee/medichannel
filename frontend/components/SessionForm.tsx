"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type DoctorOption = { id: number; fullName: string; specialisation?: string };

const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none";

export default function SessionForm({ doctors }: { doctors: DoctorOption[] }) {
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const today = new Date().toISOString().slice(0, 10);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        const f = new FormData(e.currentTarget);
        const roomId = String(f.get("roomId") ?? "").trim();

        const body = {
            doctorId: Number(f.get("doctorId")),
            roomId: roomId ? Number(roomId) : null,
            sessionDate: f.get("sessionDate"),
            startTime: f.get("startTime"),
            endTime: f.get("endTime"),
            type: f.get("type"),
            maxPatients: Number(f.get("maxPatients")),
            minutesPerPatient: Number(f.get("minutesPerPatient")),
            fee: Number(f.get("fee")),
        };

        setBusy(true);
        try {
            const res = await fetch("/api/manager/sessions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                const extra = data.errors ? " " + JSON.stringify(data.errors) : "";
                setError((data.message ?? "Could not create the session.") + extra);
                return;
            }
            router.push("/manager");
            router.refresh();
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <label className="block text-sm font-medium">
                Doctor
                <select name="doctorId" required className={input} defaultValue="">
                    <option value="" disabled>Select a doctor</option>
                    {doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                            {d.fullName}{d.specialisation ? ` (${d.specialisation})` : ""}
                        </option>
                    ))}
                </select>
            </label>

            <div className="grid grid-cols-2 gap-4">
                <label className="block text-sm font-medium">
                    Type
                    <select name="type" className={input} defaultValue="PHYSICAL">
                        <option value="PHYSICAL">Physical</option>
                        <option value="ONLINE">Online</option>
                    </select>
                </label>
                <label className="block text-sm font-medium">
                    Room ID (physical only)
                    <input name="roomId" type="number" min={1} className={input} placeholder="e.g. 1" />
                </label>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <label className="block text-sm font-medium">
                    Date
                    <input name="sessionDate" type="date" min={today} required className={input} />
                </label>
                <label className="block text-sm font-medium">
                    Start
                    <input name="startTime" type="time" required className={input} />
                </label>
                <label className="block text-sm font-medium">
                    End
                    <input name="endTime" type="time" required className={input} />
                </label>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <label className="block text-sm font-medium">
                    Max patients (1-60)
                    <input name="maxPatients" type="number" min={1} max={60} defaultValue={20} required className={input} />
                </label>
                <label className="block text-sm font-medium">
                    Minutes / patient (5-30)
                    <input name="minutesPerPatient" type="number" min={5} max={30} defaultValue={10} required className={input} />
                </label>
                <label className="block text-sm font-medium">
                    Fee (LKR)
                    <input name="fee" type="number" min={0} step="0.01" defaultValue={2500} required className={input} />
                </label>
            </div>

            {error && <p className="text-sm text-red-700">{error}</p>}

            <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-teal-600 py-2 font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
            >
                {busy ? "Creating..." : "Create session"}
            </button>
        </form>
    );
}