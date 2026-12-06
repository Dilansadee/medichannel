"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none";

export default function ChangePasswordPage() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        const f = new FormData(e.currentTarget);
        if (f.get("newPassword") !== f.get("confirm")) {
            setError("New passwords do not match.");
            return;
        }

        setBusy(true);
        try {
            const res = await fetch("/api/account/change-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    currentPassword: f.get("currentPassword"),
                    newPassword: f.get("newPassword"),
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                const extra = data.errors ? " " + JSON.stringify(data.errors) : "";
                setError((data.message ?? "Could not change the password.") + extra);
                return;
            }
            router.push("/portal");
            router.refresh();
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="mx-auto max-w-md px-4 py-10">
            <h1 className="text-2xl font-bold">Change password</h1>
            <p className="mt-1 text-sm text-slate-500">Use at least 8 characters with a letter, a number and a symbol.</p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6">
                <label className="block text-sm font-medium">
                    Current password
                    <input name="currentPassword" type="password" required className={input} />
                </label>
                <label className="block text-sm font-medium">
                    New password
                    <input name="newPassword" type="password" required minLength={8} className={input} />
                </label>
                <label className="block text-sm font-medium">
                    Confirm new password
                    <input name="confirm" type="password" required minLength={8} className={input} />
                </label>

                {error && <p className="text-sm text-red-700">{error}</p>}

                <button
                    type="submit"
                    disabled={busy}
                    className="w-full rounded-lg bg-teal-600 py-2 font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                    {busy ? "Saving..." : "Change password"}
                </button>
            </form>
        </main>
    );
}