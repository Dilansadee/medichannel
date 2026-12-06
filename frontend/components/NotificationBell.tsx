"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { subscribeLive } from "@/lib/live";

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
        const first = setTimeout(() => void load(), 0);
        const timer = setInterval(() => void load(), 60000);
        const off = subscribeLive(["/user/queue/notifications"], () => void load());
        return () => {
            active = false;
            clearTimeout(first);
            clearInterval(timer);
            off();
        };
    }, []);

    return (
        <Link href="/notifications" className="relative text-sm text-slate-700 hover:text-brand-700">
            Notifications
            {count > 0 && (
                <span className="absolute -right-4 -top-2 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
          {count}
        </span>
            )}
        </Link>
    );
}

// END OF FILE