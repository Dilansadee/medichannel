"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function NotificationBell() {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let active = true;
        async function load() {
            try {
                const res = await fetch("/api/notifications/unread-count");
                if (!res.ok) return;
                const data = await res.json();
                const n =
                    typeof data === "number"
                        ? data
                        : (Object.values(data).find((v) => typeof v === "number") as number | undefined) ?? 0;
                if (active) setCount(n);
            } catch {
                /* ignore */
            }
        }
        load();
        const timer = setInterval(load, 15000);
        return () => {
            active = false;
            clearInterval(timer);
        };
    }, []);

    return (
        <Link href="/notifications" className="relative text-sm text-slate-700 hover:text-teal-700">
            Notifications
            {count > 0 && (
                <span className="absolute -right-4 -top-2 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
          {count}
        </span>
            )}
        </Link>
    );
}