import Link from "next/link";
import SessionCard from "@/components/SessionCard";
import { publicGet } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ClinicSession, Notice } from "@/lib/types";

export default async function Home() {
    const [notices, sessions] = await Promise.all([
        publicGet<Notice[]>("/api/public/notices", []),
        publicGet<ClinicSession[]>("/api/public/sessions", []),
    ]);

    return (
        <main>
            <section className="bg-teal-700 px-4 py-16 text-center text-white">
                <h1 className="text-4xl font-bold">Channel your doctor in minutes</h1>
                <p className="mx-auto mt-3 max-w-xl text-teal-100">
                    Find a specialist, book a physical or online session and follow your queue live.
                </p>
                <Link
                    href="/doctors"
                    className="mt-6 inline-block rounded-lg bg-white px-6 py-2 font-semibold text-teal-700 hover:bg-teal-50"
                >
                    Find a doctor
                </Link>
            </section>

            <div className="mx-auto max-w-5xl px-4 py-10">
                {notices.length > 0 && (
                    <section className="mb-10">
                        <h2 className="text-xl font-bold">Hospital notices</h2>
                        <div className="mt-3 space-y-3">
                            {notices.slice(0, 3).map((n) => (
                                <div key={n.id} className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                                    <p className="font-semibold text-amber-900">{n.title}</p>
                                    <p className="mt-1 text-sm text-amber-800">{n.body}</p>
                                    <p className="mt-2 text-xs text-amber-700">{formatDate(n.createdAt.slice(0, 10))}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                <section>
                    <h2 className="text-xl font-bold">Upcoming sessions</h2>
                    {sessions.length === 0 ? (
                        <p className="mt-3 text-slate-500">No upcoming sessions right now.</p>
                    ) : (
                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                            {sessions.slice(0, 6).map((s) => (
                                <SessionCard key={s.id} session={s} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}