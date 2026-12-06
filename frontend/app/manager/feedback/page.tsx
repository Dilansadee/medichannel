import Link from "next/link";
import { redirect } from "next/navigation";
import FeedbackModeration, { type FeedbackRow } from "@/components/FeedbackModeration";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";

const STATUSES = ["PENDING", "APPROVED", "HIDDEN"] as const;

export default async function ManagerFeedbackPage({
                                                      searchParams,
                                                  }: {
    searchParams: Promise<{ status?: string }>;
}) {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "MANAGER" && user.role !== "ADMIN") redirect("/portal");

    const { status: requested = "PENDING" } = await searchParams;
    const status = (STATUSES as readonly string[]).includes(requested) ? requested : "PENDING";

    const feedback = await authGet<FeedbackRow[]>(`/api/manager/feedback?status=${status}`, []);

    return (
        <main className="mx-auto max-w-3xl px-4 py-10">
            <Link href="/manager" className="text-sm text-brand-700 hover:underline">
                &larr; Manager dashboard
            </Link>
            <h1 className="mt-3 text-2xl font-bold">Patient feedback</h1>
            <p className="text-sm text-slate-500">Reviews appear on the doctor&apos;s public page only after approval.</p>

            <div className="mt-4 flex gap-2">
                {STATUSES.map((s) => (
                    <Link
                        key={s}
                        href={`/manager/feedback?status=${s}`}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            s === status ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                    >
                        {s.charAt(0) + s.slice(1).toLowerCase()}
                    </Link>
                ))}
            </div>

            <div className="mt-5">
                <FeedbackModeration feedback={feedback} />
            </div>
        </main>
    );
}
