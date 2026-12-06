import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import { getSessionUser } from "@/lib/backend";

const HOME: Record<string, string> = {
    CUSTOMER: "/patient",
    DOCTOR: "/doctor",
    MANAGER: "/manager",
    ADMIN: "/admin",
};

export default async function PortalPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.mustChangePassword) redirect("/change-password");

    const target = HOME[user.role];
    if (target) redirect(target);

    return (
        <main className="mx-auto max-w-3xl px-4 py-16">
            <div className="rounded-2xl bg-white p-8 shadow-lg">
                <h1 className="text-2xl font-bold text-brand-700">Welcome, {user.name}</h1>
                <p className="mt-2 text-slate-600">
                    You are signed in as <span className="font-semibold">{user.role}</span>.
                </p>
                <div className="mt-6">
                    <LogoutButton />
                </div>
            </div>
        </main>
    );
}