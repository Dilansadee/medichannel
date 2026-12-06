import Link from "next/link";
import { redirect } from "next/navigation";
import CreateStaffForm from "@/components/CreateStaffForm";
import { getSessionUser } from "@/lib/backend";

export default async function CreateStaffPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.role !== "ADMIN") redirect("/portal");

    return (
        <main className="mx-auto max-w-xl px-4 py-10">
            <Link href="/admin" className="text-sm text-brand-700 hover:underline">
                &larr; Users
            </Link>
            <h1 className="mb-6 mt-3 text-2xl font-bold">Create staff account</h1>
            <CreateStaffForm />
        </main>
    );
}