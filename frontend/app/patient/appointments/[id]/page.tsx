import Link from "next/link";
import { redirect } from "next/navigation";
import ChatBox from "@/components/ChatBox";
import FeedbackForm from "@/components/FeedbackForm";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import type { Consultation } from "@/lib/types";

function Block({ title, text }: { title: string; text: string | null }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm font-semibold text-slate-500">{title}</p>
            <p className="mt-1 whitespace-pre-wrap text-slate-800">{text || "-"}</p>
        </div>
    );
}

export default async function PatientAppointmentPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "CUSTOMER") redirect("/portal");

    const consultation = await authGet<Consultation | null>(
        `/api/patient/appointments/${encodeURIComponent(id)}/consultation`,
        null
    );
    const ended = !!consultation?.endedAt;

    return (
        <main className="mx-auto max-w-3xl px-4 py-10">
            <Link href="/patient" className="text-sm text-brand-700 hover:underline">
                &larr; My appointments
            </Link>
            <h1 className="mb-5 mt-3 text-2xl font-bold">Consultation</h1>

            {!consultation ? (
                <p className="text-slate-600">The doctor has not started this consultation yet.</p>
            ) : (
                <div className="space-y-4">
                    {!ended && (
                        <>
                            <p className="text-sm text-slate-500">The consultation is in progress. You can chat with your doctor below.</p>
                            <ChatBox consultationId={consultation.id} myRole="CUSTOMER" />
                        </>
                    )}
                    {ended && (
                        <>
                            <Block title="Diagnosis" text={consultation.diagnosis} />
                            <Block title="Advice" text={consultation.advice} />
                            <Block title="Prescription" text={consultation.prescription} />
                            <h2 className="pt-4 text-xl font-bold">Rate your doctor</h2>
                            <FeedbackForm appointmentId={Number(id)} />
                        </>
                    )}
                </div>
            )}
        </main>
    );
}