"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Item = { id: number; type: string; message: string; read: boolean; createdAt: string };

async function send(path: string) {
    let res = await fetch(path, { method: "PATCH" });
    if (res.status === 405) res = await fetch(path, { method: "POST" });
    if (res.status === 405) res = await fetch(path, { method: "PUT" });
    return res;
}

export default function NotificationList({ items }: { items: Item[] }) {
    const router = useRouter();
    const [error, setError] = useState("");

    async function mark(path: string) {
        setError("");
        const res = await send(path);
        if (!res.ok) {
            setError("Could not update the notification.");
            return;
        }
        router.refresh();
    }

    const unread = items.filter((i) => !i.read).length;

    return (
        <div>
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{unread} unread</p>
                {unread > 0 && (
                    <button onClick={() => mark("/api/notifications/read-all")} className="text-sm font-medium text-brand-700 hover:underline">
                        Mark all as read
                    </button>
                )}
            </div>
            {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

            <div className="mt-3 space-y-2">
                {items.length === 0 && <p className="text-slate-500">No notifications yet.</p>}
                {items.map((n) => (
                    <div
                        key={n.id}
                        className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
                            n.read ? "border-slate-200 bg-white" : "border-brand-300 bg-brand-50"
                        }`}
                    >
                        <div>
                            <p className="text-sm text-slate-800">{n.message}</p>
                            <p className="mt-1 text-xs text-slate-500">
                                {n.type.replaceAll("_", " ")} &middot; {new Date(n.createdAt).toLocaleString()}
                            </p>
                        </div>
                        {!n.read && (
                            <button onClick={() => mark(`/api/notifications/${n.id}/read`)} className="shrink-0 text-xs font-medium text-brand-700 hover:underline">
                                Mark read
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}