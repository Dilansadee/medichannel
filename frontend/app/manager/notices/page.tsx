import Link from "next/link";
import { redirect } from "next/navigation";
import NoticePanel from "@/components/NoticePanel";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";

type NoticeRow = { id: number; title: string; body: string; published: boolean };

export default async function ManagerNoticesPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "MANAGER" && user.role !== "ADMIN") redirect("/portal");

    const notices = await authGet<NoticeRow[]>("/api/manager/notices", []);

    return (
        <main className="mx-auto max-w-3xl px-4 py-10">
            <Link href="/manager" className="text-sm text-brand-700 hover:underline">
                &larr; Manager dashboard
            </Link>
            <h1 className="mb-6 mt-3 text-2xl font-bold">Notices</h1>
            <NoticePanel notices={notices} />
        </main>
    );
}