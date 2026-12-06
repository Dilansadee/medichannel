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
        const pw = window.prompt(`New temporary password for ${u.email} (min 8 characters, with a letter, a number and a symbol):`);
        if (!pw) return;
        call(`/api/admin/users/${u.id}/reset-password`, "POST", { newPassword: pw });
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
                                        className="text-xs font-medium text-teal-700 hover:underline"
                                    >
                                        {u.active ? "Disable" : "Enable"}
                                    </button>
                                    <button onClick={() => reset(u)} className="text-xs font-medium text-amber-700 hover:underline">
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