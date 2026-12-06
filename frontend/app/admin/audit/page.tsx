import Link from "next/link";
import { redirect } from "next/navigation";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";

type Audit = {
    id: number;
    userId: number | null;
    action: string;
    details: string | null;
    ipAddress: string | null;
    createdAt: string;
};

export default async function AuditPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "ADMIN") redirect("/portal");

    const logs = await authGet<Audit[]>("/api/admin/audit", []);

    return (
        <main className="mx-auto max-w-6xl px-4 py-10">
            <Link href="/admin" className="text-sm text-brand-700 hover:underline">
                &larr; Users
            </Link>
            <h1 className="mb-4 mt-3 text-2xl font-bold">Audit log</h1>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                    <tr>
                        <th className="px-4 py-2">Time</th>
                        <th className="px-4 py-2">User</th>
                        <th className="px-4 py-2">Action</th>
                        <th className="px-4 py-2">Details</th>
                        <th className="px-4 py-2">IP</th>
                    </tr>
                    </thead>
                    <tbody>
                    {logs.map((l) => (
                        <tr key={l.id} className="border-t border-slate-100">
                            <td className="whitespace-nowrap px-4 py-2 text-slate-600">{new Date(l.createdAt).toLocaleString()}</td>
                            <td className="px-4 py-2">{l.userId ?? "-"}</td>
                            <td className="px-4 py-2 font-medium">{l.action}</td>
                            <td className="px-4 py-2 text-slate-600">{l.details ?? "-"}</td>
                            <td className="px-4 py-2 text-slate-600">{l.ipAddress ?? "-"}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                {logs.length === 0 && <p className="p-4 text-slate-500">No audit entries.</p>}
            </div>
        </main>
    );
}