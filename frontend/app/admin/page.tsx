import Link from "next/link";
import { redirect } from "next/navigation";
import UserTable from "@/components/UserTable";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";

type UserRow = {
    id: number;
    email: string;
    role: string;
    name: string;
    active: boolean;
    locked: boolean;
    mustChangePassword: boolean;
};

export default async function AdminPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "ADMIN") redirect("/portal");

    const users = await authGet<UserRow[]>("/api/admin/users", []);

    return (
        <main className="mx-auto max-w-6xl px-4 py-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">Admin &middot; Users</h1>
                <div className="flex gap-2">
                    <Link href="/admin/create" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                        Create staff
                    </Link>
                    <Link href="/admin/audit" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-500">
                        Audit log
                    </Link>
                    <Link href="/manager" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-500">
                        Manager view
                    </Link>
                </div>
            </div>
            <div className="mt-5">
                <UserTable users={users} />
            </div>
        </main>
    );
}