import Link from "next/link";
import { redirect } from "next/navigation";
import SessionForm from "@/components/SessionForm";
import { publicGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";

type DoctorOption = { id: number; fullName: string; specialisation?: string };

export default async function NewSessionPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "MANAGER" && user.role !== "ADMIN") redirect("/portal");

    const doctors = await publicGet<DoctorOption[]>("/api/public/doctors", []);

    return (
        <main className="mx-auto max-w-2xl px-4 py-10">
            <Link href="/manager" className="text-sm text-brand-700 hover:underline">
                &larr; Manager dashboard
            </Link>
            <h1 className="mb-6 mt-3 text-2xl font-bold">New session</h1>
            <SessionForm doctors={doctors} />
        </main>
    );
}