import { redirect } from "next/navigation";
import LiveRefresh from "@/components/LiveRefresh";
import NotificationList from "@/components/NotificationList";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";

type Item = { id: number; type: string; message: string; read: boolean; createdAt: string };

export default async function NotificationsPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");

    const items = await authGet<Item[]>("/api/notifications", []);

    return (
        <main className="mx-auto max-w-3xl px-4 py-10">
            <LiveRefresh topics={["/user/queue/notifications"]} />
            <h1 className="mb-4 text-2xl font-bold">Notifications</h1>
            <NotificationList items={items} />
        </main>
    );
}

// END OF FILE