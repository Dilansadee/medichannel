"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none";

export default function CreateStaffForm() {
    const router = useRouter();
    const [role, setRole] = useState<"DOCTOR" | "MANAGER">("DOCTOR");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        const f = new FormData(e.currentTarget);

        const body =
            role === "DOCTOR"
                ? {
                    fullName: f.get("name"),
                    email: f.get("email"),
                    specialisationId: Number(f.get("specialisationId")),
                    slmcNumber: f.get("slmcNumber"),
                    qualifications: f.get("qualifications"),
                    fee: Number(f.get("fee")),
                    bio: f.get("bio"),
                    temporaryPassword: f.get("temporaryPassword"),
                }
                : {
                    displayName: f.get("name"),
                    email: f.get("email"),
                    phone: f.get("phone"),
                    temporaryPassword: f.get("temporaryPassword"),
                };

        setBusy(true);
        try {
            const res = await fetch(role === "DOCTOR" ? "/api/admin/doctors" : "/api/admin/managers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                const extra = data.errors ? " " + JSON.stringify(data.errors) : "";
                setError((data.message ?? "Could not create the account.") + extra);
                return;
            }
            router.push("/admin");
            router.refresh();
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <label className="block text-sm font-medium">
                Role
                <select value={role} onChange={(e) => setRole(e.target.value as "DOCTOR" | "MANAGER")} className={input}>
                    <option value="DOCTOR">Doctor</option>
                    <option value="MANAGER">Manager</option>
                </select>
            </label>

            <label className="block text-sm font-medium">
                Full name
                <input name="name" required className={input} />
            </label>
            <label className="block text-sm font-medium">
                Email
                <input name="email" type="email" required className={input} />
            </label>
            <label className="block text-sm font-medium">
                Temporary password (min 8)
                <input name="temporaryPassword" type="text" required minLength={8} className={input} />
            </label>

            {role === "MANAGER" && (
                <label className="block text-sm font-medium">
                    Phone
                    <input name="phone" required className={input} />
                </label>
            )}

            {role === "DOCTOR" && (
                <>
                    <div className="grid grid-cols-2 gap-4">
                        <label className="block text-sm font-medium">
                            Specialisation ID
                            <input name="specialisationId" type="number" min={1} defaultValue={1} required className={input} />
                        </label>
                        <label className="block text-sm font-medium">
                            SLMC number
                            <input name="slmcNumber" required className={input} />
                        </label>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <label className="block text-sm font-medium">
                            Qualifications
                            <input name="qualifications" required className={input} />
                        </label>
                        <label className="block text-sm font-medium">
                            Fee (LKR)
                            <input name="fee" type="number" min={0} step="0.01" defaultValue={2500} required className={input} />
                        </label>
                    </div>
                    <label className="block text-sm font-medium">
                        Bio
                        <textarea name="bio" rows={3} className={input} />
                    </label>
                </>
            )}

            {error && <p className="text-sm text-red-700">{error}</p>}

            <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-teal-600 py-2 font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
            >
                {busy ? "Creating..." : "Create account"}
            </button>
        </form>
    );
}