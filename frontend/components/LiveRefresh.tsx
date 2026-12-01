"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { subscribeLive } from "@/lib/live";

export default function LiveRefresh({ topics }: { topics: string[] }) {
    const router = useRouter();
    const key = topics.join("|");

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const off = subscribeLive(key ? key.split("|") : [], () => {
            clearTimeout(timer);
            timer = setTimeout(() => router.refresh(), 300);
        });
        return () => {
            clearTimeout(timer);
            off();
        };
    }, [key, router]);

    return null;
}