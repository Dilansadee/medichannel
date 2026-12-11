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

const LINK = "rounded-lg px-3 py-2 text-slate-200 hover:bg-white/10 hover:text-white";

export default async function Header() {
    const user = await getSessionUser();

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-900/80 backdrop-blur">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
                <Link href="/" className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-lg font-bold text-white shadow-sm">
                        +
                    </span>
                    <span className="text-xl font-bold tracking-tight text-white">
                        Medi<span className="text-teal-400">Channel</span>
                    </span>
                </Link>

                <nav className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-200 sm:gap-3">
                    <Link href="/doctors" className={LINK}>
                        Doctors
                    </Link>

                    {user ? (
                        <>
                            {user.mustChangePassword && (
                                <Link
                                    href="/change-password"
                                    className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200"
                                >
                                    Change your password
                                </Link>
                            )}
                            <NotificationBell />
                            <Link href={HOME[user.role] ?? "/portal"} className={LINK}>
                                {user.name}
                            </Link>
                            <LogoutButton />
                        </>
                    ) : (
                        <>
                            <Link href="/login" className={LINK}>
                                Sign in
                            </Link>
                            <Link
                                href="/register"
                                className="rounded-lg bg-teal-500 px-4 py-2 font-semibold text-white shadow-sm hover:bg-teal-400"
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