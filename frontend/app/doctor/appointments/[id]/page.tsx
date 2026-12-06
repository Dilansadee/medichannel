import Link from "next/link";
import { redirect } from "next/navigation";
import ChatBox from "@/components/ChatBox";
import ConsultationEditor from "@/components/ConsultationEditor";
import { authGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import type { Consultation } from "@/lib/types";

export default async function DoctorConsultationPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "DOCTOR") redirect("/portal");

    const consultation = await authGet<Consultation | null>(
        `/api/doctor/appointments/${encodeURIComponent(id)}/consultation`,
        null
    );

    return (
        <main className="mx-auto max-w-3xl px-4 py-10">
            <Link href="/doctor" className="text-sm text-brand-700 hover:underline">
                &larr; My sessions
            </Link>
            <h1 className="mb-5 mt-3 text-2xl font-bold">Consultation</h1>

            <ConsultationEditor appointmentId={Number(id)} consultation={consultation} />

            {consultation && !consultation.endedAt && (
                <>
                    <h2 className="mb-3 mt-8 text-xl font-bold">Chat with patient</h2>
                    <ChatBox consultationId={consultation.id} myRole="DOCTOR" />
                </>
            )}
        </main>
    );
}