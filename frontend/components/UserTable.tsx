"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type UserRow = {
    id: number;
    email: string;
    role: string;
    name: string;
    active: boolean;
    locked: boolean;
    mustChangePassword: boolean;
};

const ROLE_STYLE: Record<string, string> = {
    ADMIN: "bg-purple-50 text-purple-700 ring-purple-100",
    MANAGER: "bg-sky-50 text-sky-700 ring-sky-100",
    DOCTOR: "bg-teal-50 text-teal-700 ring-teal-100",
    CUSTOMER: "bg-slate-100 text-slate-700 ring-slate-200",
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

    function reset(u: UserRow) {
        const pw = window.prompt(`New temporary password for ${u.email} (min 8 characters):`);
        if (!pw) return;
        call(`/api/admin/users/${u.id}/reset-password`, "POST", { newPassword: pw });
    }

    return (
        <div>
            {message && (
                <p className="mb-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">
                    {message}
                </p>
            )}
            {error && (
                <p className="mb-3 rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="px-4 py-3 font-semibold">ID</th>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Role</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3"></th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map((u) => (
                        <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="px-4 py-3 text-slate-500">{u.id}</td>
                            <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                            <td className="px-4 py-3 text-slate-600">{u.email}</td>
                            <td className="px-4 py-3">
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                                        ROLE_STYLE[u.role] ?? ROLE_STYLE.CUSTOMER
                                    }`}
                                >
                                    {u.role}
                                </span>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex flex-wrap gap-1.5">
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                                            u.active
                                                ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                                                : "bg-red-50 text-red-700 ring-red-100"
                                        }`}
                                    >
                                        {u.active ? "Active" : "Disabled"}
                                    </span>
                                    {u.locked && (
                                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-100">
                                            Locked
                                        </span>
                                    )}
                                    {u.mustChangePassword && (
                                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                                            Temp password
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex justify-end gap-2">
                                    <button
                                        onClick={() => call(`/api/admin/users/${u.id}/active?value=${!u.active}`, "PATCH")}
                                        className="rounded-lg border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                                    >
                                        {u.active ? "Disable" : "Enable"}
                                    </button>
                                    <button
                                        onClick={() => reset(u)}
                                        className="rounded-lg border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                                    >
                                        Reset password
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}