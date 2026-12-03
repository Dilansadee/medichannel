import Link from "next/link";
import SessionCard from "@/components/SessionCard";
import LiveRefresh from "@/components/LiveRefresh";
import { publicGet } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { ClinicSession, Doctor, DoctorFeedback } from "@/lib/types";

export default async function DoctorPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const [doctors, sessions, feedback] = await Promise.all([
        publicGet<Doctor[]>("/api/public/doctors", []),
        publicGet<ClinicSession[]>(`/api/public/sessions?doctorId=${encodeURIComponent(id)}`, []),
        publicGet<DoctorFeedback>(`/api/public/doctors/${encodeURIComponent(id)}/feedback`, {
            averageRating: 0,
            count: 0,
            reviews: [],
        }),
    ]);

    const doctor = doctors.find((d) => String(d.id) === id);

    if (!doctor) {
        return (
            <main className="mx-auto max-w-5xl px-4 py-10">
                <p className="text-slate-600">Doctor not found.</p>
                <Link href="/doctors" className="mt-2 inline-block text-teal-700 hover:underline">
                    Back to doctors
                </Link>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <LiveRefresh topics={["/topic/availability"]} />

            <Link href="/doctors" className="text-sm text-teal-700 hover:underline">
                &larr; All doctors
            </Link>

            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-6">
                <h1 className="text-2xl font-bold">{doctor.fullName}</h1>
                <p className="text-teal-700">{doctor.specialisation}</p>
                <p className="mt-2 text-sm text-slate-600">{doctor.qualifications}</p>
                {doctor.bio && <p className="mt-3 text-slate-700">{doctor.bio}</p>}
                <p className="mt-3 font-semibold">{formatMoney(doctor.fee)}</p>
                {feedback.count > 0 && (
                    <p className="mt-2 text-sm text-amber-600">
                        &#9733; {feedback.averageRating} ({feedback.count} reviews)
                    </p>
                )}
            </div>

            <h2 className="mt-8 text-xl font-bold">Upcoming sessions</h2>
            {sessions.length === 0 ? (
                <p className="mt-3 text-slate-500">No upcoming sessions for this doctor.</p>
            ) : (
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    {sessions.map((s) => (
                        <SessionCard key={s.id} session={s} />
                    ))}
                </div>
            )}

            {feedback.reviews.length > 0 && (
                <>
                    <h2 className="mt-8 text-xl font-bold">Patient reviews</h2>
                    <div className="mt-3 space-y-3">
                        {feedback.reviews.map((r) => (
                            <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
                                <p className="text-sm text-amber-600">{"★".repeat(r.rating)}</p>
                                {r.comment && <p className="mt-1 text-sm text-slate-700">{r.comment}</p>}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </main>
    );
}