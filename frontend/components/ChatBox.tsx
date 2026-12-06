"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SyntheticEvent } from "react";
import { subscribeLive } from "@/lib/live";
import type { ChatMessage } from "@/lib/types";

export default function ChatBox({ consultationId, myRole }: { consultationId: number; myRole: string }) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [text, setText] = useState("");
    const [error, setError] = useState("");
    const bottom = useRef<HTMLDivElement>(null);

    const load = useCallback(async () => {
        try {
            const res = await fetch(`/api/chat/${consultationId}/messages`);
            if (res.ok) setMessages(await res.json());
        } catch {
            /* ignore */
        }
    }, [consultationId]);

    useEffect(() => {
        const first = setTimeout(() => void load(), 0);
        const timer = setInterval(() => void load(), 10000);
        return () => {
            clearTimeout(first);
            clearInterval(timer);
        };
    }, [load]);

    useEffect(() => subscribeLive(["/user/queue/chat"], () => void load()), [load]);

    useEffect(() => {
        bottom.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length]);

    async function send(e: SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        const content = text.trim();
        if (!content) return;
        setError("");
        const res = await fetch(`/api/chat/${consultationId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content }),
        });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            setError(data.message ?? "Message not sent.");
            return;
        }
        setText("");
        await load();
    }

    return (
        <div className="rounded-xl border border-slate-200 bg-white">
            <div className="h-72 space-y-2 overflow-y-auto p-4">
                {messages.length === 0 && <p className="text-sm text-slate-500">No messages yet.</p>}
                {messages.map((m) => {
                    const mine = m.senderRole === myRole;
                    return (
                        <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                            <div
                                className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${
                                    mine ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-800"
                                }`}
                            >
                                <p>{m.content}</p>
                                <p className={`mt-1 text-[10px] ${mine ? "text-brand-100" : "text-slate-500"}`}>
                                    {new Date(m.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </p>
                            </div>
                        </div>
                    );
                })}
                <div ref={bottom} />
            </div>
            <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-3">
                <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={1000}
                    placeholder="Type a message"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
                <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                    Send
                </button>
            </form>
            {error && <p className="px-4 pb-3 text-sm text-red-700">{error}</p>}
        </div>
    );
}

// END OF FILE