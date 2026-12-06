"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const STRONG = /^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,64}$/;

type UserRow = {
    id: number;
    email: string;
    role: string;
    name: string;
    active: boolean;
    locked: boolean;
    mustChangePassword: boolean;
};

export default function UserTable({ users }: { users: UserRow[] }) {
    const router = useRouter();
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function call(path: string, method: string, body?: object) {
        setError("");
        setMessage("");
        const res = await fetch(path, {
            method,
            headers: { "Content-Type": "application/json" },
            body: body ? JSON.stringify(body) : undefined,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            setError(data.message ?? "Action failed.");
            return;
        }
        setMessage(data.message ?? "Done.");
        router.refresh();
    }

    const [resetFor, setResetFor] = useState<UserRow | null>(null);
    const [resetError, setResetError] = useState("");

    async function submitReset(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!resetFor) return;
        const f = new FormData(e.currentTarget);
        const pw = String(f.get("password") ?? "");
        if (pw !== f.get("confirm")) {
            setResetError("The passwords do not match.");
            return;
        }
        if (!STRONG.test(pw)) {
            setResetError("Use at least 8 characters with a letter, a number and a symbol.");
            return;
        }
        const target = resetFor;
        setResetFor(null);
        await call(`/api/admin/users/${target.id}/reset-password`, "POST", { newPassword: pw });
    }

    function openReset(u: UserRow) {
        setResetError("");
        setResetFor(u);
    }

    return (
        <div>
            {message && <p className="mb-2 text-sm text-emerald-700">{message}</p>}
            {error && <p className="mb-2 text-sm text-red-700">{error}</p>}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                    <tr>
                        <th className="px-4 py-2">ID</th>
                        <th className="px-4 py-2">Name</th>
                        <th className="px-4 py-2">Email</th>
                        <th className="px-4 py-2">Role</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2"></th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map((u) => (
                        <tr key={u.id} className="border-t border-slate-100">
                            <td className="px-4 py-2">{u.id}</td>
                            <td className="px-4 py-2">{u.name}</td>
                            <td className="px-4 py-2 text-slate-600">{u.email}</td>
                            <td className="px-4 py-2">{u.role}</td>
                            <td className="px-4 py-2">
                                <span className={u.active ? "text-emerald-700" : "text-red-700"}>{u.active ? "Active" : "Disabled"}</span>
                                {u.locked && <span className="ml-2 text-amber-700">Locked</span>}
                                {u.mustChangePassword && <span className="ml-2 text-slate-500">Temp password</span>}
                            </td>
                            <td className="px-4 py-2">
                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => call(`/api/admin/users/${u.id}/active?value=${!u.active}`, "PATCH")}
                                        className="text-xs font-medium text-brand-700 hover:underline"
                                    >
                                        {u.active ? "Disable" : "Enable"}
                                    </button>
                                    <button onClick={() => openReset(u)} className="text-xs font-medium text-amber-700 hover:underline">
                                        Reset password
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {resetFor && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4"
                    onClick={() => setResetFor(null)}
                >
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="reset-title"
                        onSubmit={submitReset}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.key === "Escape" && setResetFor(null)}
                        className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow-xl"
                    >
                        <div>
                            <h2 id="reset-title" className="text-lg font-bold">Reset password</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {resetFor.email} must change this temporary password at the next sign-in.
                            </p>
                        </div>
                        <label className="block text-sm font-medium">
                            Temporary password
                            <input name="password" type="password" required minLength={8} maxLength={64} autoFocus
                                   autoComplete="new-password" className={input} />
                        </label>
                        <label className="block text-sm font-medium">
                            Confirm password
                            <input name="confirm" type="password" required minLength={8} maxLength={64}
                                   autoComplete="new-password" className={input} />
                        </label>
                        <p className="text-xs text-slate-500">At least 8 characters with a letter, a number and a symbol.</p>
                        {resetError && <p className="text-sm text-red-700">{resetError}</p>}
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setResetFor(null)}
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-slate-400"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                            >
                                Reset password
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none";