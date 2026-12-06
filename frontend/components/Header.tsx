import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import NotificationBell from "@/components/NotificationBell";
import { LogoMark, MenuIcon } from "@/components/Icons";
import { getSessionUser } from "@/lib/backend";

const HOME: Record<string, string> = {
    CUSTOMER: "/patient",
    DOCTOR: "/doctor",
    MANAGER: "/manager",
    ADMIN: "/admin",
};

/** Extra links for each role, so staff do not have to go back to their dashboard every time. */
const ROLE_LINKS: Record<string, { href: string; label: string }[]> = {
    CUSTOMER: [{ href: "/patient", label: "My appointments" }],
    DOCTOR: [{ href: "/doctor", label: "My sessions" }],
    MANAGER: [
        { href: "/manager", label: "Sessions" },
        { href: "/manager/reports", label: "Reports" },
        { href: "/manager/feedback", label: "Feedback" },
        { href: "/manager/notices", label: "Notices" },
    ],
    ADMIN: [
        { href: "/admin", label: "Users" },
        { href: "/admin/audit", label: "Audit log" },
        { href: "/manager", label: "Manager view" },
    ],
};

const link = "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700";

export default async function Header() {
    const user = await getSessionUser();
    const links = [{ href: "/doctors", label: "Find a doctor" }, ...(user ? ROLE_LINKS[user.role] ?? [] : [])];

    const account = user ? (
        <>
            {user.mustChangePassword && (
                <Link
                    href="/change-password"
                    className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-800"
                >
                    Change your password
                </Link>
            )}
            <NotificationBell />
            <Link href={HOME[user.role] ?? "/portal"} className="text-sm font-semibold text-brand-700 hover:underline">
                {user.name}
            </Link>
            <LogoutButton />
        </>
    ) : (
        <>
            <Link href="/register" className={link}>
                Register
            </Link>
            <Link
                href="/login"
                className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
                Sign in
            </Link>
        </>
    );

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
                <Link href="/" className="flex items-center gap-2">
                    <LogoMark />
                    <span className="text-xl font-extrabold tracking-tight text-brand-700">
                        Medi<span className="text-accent-600">Channel</span>
                    </span>
                </Link>

                {/* Desktop */}
                <nav className="hidden items-center gap-1 md:flex">
                    {links.map((l) => (
                        <Link key={l.href} href={l.href} className={link}>
                            {l.label}
                        </Link>
                    ))}
                </nav>
                <div className="hidden items-center gap-4 md:flex">{account}</div>

                {/* Mobile: a native disclosure, so it works without JavaScript */}
                <details className="group relative md:hidden">
                    <summary
                        className="flex cursor-pointer list-none items-center rounded-lg p-2 text-brand-700 hover:bg-brand-50 [&::-webkit-details-marker]:hidden"
                        aria-label="Menu"
                    >
                        <MenuIcon className="h-7 w-7" />
                    </summary>
                    <div className="absolute right-0 mt-2 flex w-64 flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                        {links.map((l) => (
                            <Link key={l.href} href={l.href} className={link}>
                                {l.label}
                            </Link>
                        ))}
                        <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-slate-100 px-3 pt-3">
                            {account}
                        </div>
                    </div>
                </details>
            </div>
        </header>
    );
}
