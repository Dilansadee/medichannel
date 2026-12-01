import { Client } from "@stomp/stompjs";

const BASE = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8080";
const PATHS = ["/ws", "/ws/websocket"];

export function subscribeLive(topics: string[], onMessage: () => void): () => void {
    let attempt = 0;
    let connected = false;

    const client = new Client({
        brokerURL: BASE + PATHS[0],
        reconnectDelay: 3000,
        beforeConnect: async (c) => {
            let token = "";
            try {
                const res = await fetch("/api/account/ws-token");
                if (res.ok) token = (await res.json()).token ?? "";
            } catch {
                /* anonymous */
            }
            c.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
            c.brokerURL = BASE + PATHS[attempt % PATHS.length];
        },
        onConnect: () => {
            connected = true;
            topics.forEach((t) => client.subscribe(t, () => onMessage()));
        },
        onWebSocketError: () => {
            if (!connected) attempt++;
        },
    });

    client.activate();
    return () => {
        void client.deactivate();
    };
}