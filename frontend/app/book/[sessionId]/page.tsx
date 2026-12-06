import Link from "next/link";
import { redirect } from "next/navigation";
import BookForm from "@/components/BookForm";
import { publicGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import { formatDate, formatMoney, formatTime } from "@/lib/format";
import type { ClinicSession } from "@/lib/types";

export default async function BookPage({ params }: { params: Promise<{ sessionId: string }> }) {
    const { sessionId } = await params;

    const user = await getSessionUser();
    if (!user) redirect("/login");

    const sessions = await publicGet<ClinicSession[]>("/api/public/sessions", []);
    const session = sessions.find((s) => String(s.id) === sessionId);

    return (
        <main className="mx-auto max-w-xl px-4 py-10">
            <h1 className="text-2xl font-bold">Book an appointment</h1>

            {!session ? (
                <p className="mt-4 text-slate-600">
                    This session was not found.{" "}
                    <Link href="/doctors" className="text-brand-700 hover:underline">
                        Back to doctors
                    </Link>
                </p>
            ) : user.role !== "CUSTOMER" ? (
                <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-amber-800">
                    Only patient accounts can book appointments.
                </p>
            ) : (
                <>
                    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
                        <p className="font-semibold">{session.doctorName}</p>
                        <p className="text-sm text-brand-700">{session.specialisation}</p>
                        <p className="mt-2 text-sm text-slate-700">
                            {formatDate(session.sessionDate)} &middot; {formatTime(session.startTime)} -{" "}
                            {formatTime(session.endTime)} &middot; {session.type === "ONLINE" ? "Online" : "Physical"}
                        </p>
                        <p className="mt-2 font-semibold">{formatMoney(session.fee)}</p>
                    </div>

                    <div className="mt-4">
                        <BookForm sessionId={session.id} />
                    </div>
                </>
            )}
        </main>
    );
}