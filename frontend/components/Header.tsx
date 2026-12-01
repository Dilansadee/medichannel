import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import NotificationBell from "@/components/NotificationBell";
import { getSessionUser } from "@/lib/backend";

const HOME: Record<string, string> = {
    CUSTOMER: "/patient",
    DOCTOR: "/doctor",
    MANAGER: "/manager",
    ADMIN: "/admin",
};

export default async function Header() {
    const user = await getSessionUser();

    return (
        <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
                <Link href="/" className="text-xl font-bold text-teal-700">
                    MediChannel
                </Link>

                <nav className="flex items-center gap-5 text-sm font-medium text-slate-700">
                    <Link href="/doctors" className="hover:text-teal-700">
                        Doctors
                    </Link>

                    {user ? (
                        <>
                            {user.mustChangePassword && (
                                <Link
                                    href="/change-password"
                                    className="rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800"
                                >
                                    Change your password
                                </Link>
                            )}
                            <NotificationBell />
                            <Link href={HOME[user.role] ?? "/portal"} className="hover:text-teal-700">
                                {user.name}
                            </Link>
                            <LogoutButton />
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="hover:text-teal-700">
                                Sign in
                            </Link>
                            <Link
                                href="/register"
                                className="rounded-lg bg-teal-600 px-4 py-2 text-white hover:bg-teal-700"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}