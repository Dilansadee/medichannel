import Link from "next/link";
import DoctorSearch from "@/components/DoctorSearch";
import SessionCard from "@/components/SessionCard";
import {
    BellIcon, CalendarIcon, ChatIcon, MegaphoneIcon, QueueIcon, SearchIcon, StethoscopeIcon, UserPlusIcon, VideoIcon,
} from "@/components/Icons";
import { publicGet } from "@/lib/api";
import { getSessionUser } from "@/lib/backend";
import type { ClinicSession, Notice, Specialisation } from "@/lib/types";

const HOME: Record<string, string> = {
    CUSTOMER: "/patient",
    DOCTOR: "/doctor",
    MANAGER: "/manager",
    ADMIN: "/admin",
};

const SERVICES = [
    { title: "Doctor channelling", text: "Book a number at the hospital", href: "/doctors?type=PHYSICAL", Icon: StethoscopeIcon },
    { title: "Online consultation", text: "Chat with your doctor from home", href: "/doctors?type=ONLINE", Icon: VideoIcon },
    { title: "Live queue", text: "See the number now being served", href: "/patient", Icon: QueueIcon },
];

const QUICK = [
    { label: "Find a doctor", href: "/doctors", Icon: SearchIcon },
    { label: "My appointments", href: "/patient", Icon: CalendarIcon },
    { label: "Now serving", href: "/patient", Icon: QueueIcon },
    { label: "Online consultation", href: "/doctors?type=ONLINE", Icon: ChatIcon },
    { label: "Notifications", href: "/notifications", Icon: BellIcon },
    { label: "Register", href: "/register", Icon: UserPlusIcon },
];

export default async function HomePage() {
    const [user, specialisations, sessions, notices] = await Promise.all([
        getSessionUser(),
        publicGet<Specialisation[]>("/api/public/specialisations", []),
        publicGet<ClinicSession[]>("/api/public/sessions", []),
        publicGet<Notice[]>("/api/public/notices", []),
    ]);

    const upcoming = sessions
        .filter((s) => (s.status === "SCHEDULED" || s.status === "OPEN") && s.numbersLeft > 0)
        .slice(0, 6);

    return (
        <main className="mx-auto max-w-6xl px-4 py-8">
            {/* Hero */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-6 py-10 text-white sm:px-10 sm:py-14">
                <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent-500/30 blur-2xl" aria-hidden="true" />
                <div className="absolute -bottom-20 right-24 h-56 w-56 rounded-full bg-white/10" aria-hidden="true" />
                <div className="relative max-w-xl">
                    <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                        Hospital channelling made simple
                    </p>
                    <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                        Channel your doctor in minutes
                    </h1>
                    <p className="mt-3 text-brand-100">
                        Book a number, follow the queue live from your phone and consult online when you cannot come in.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link href="/doctors" className="rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold shadow hover:bg-accent-600">
                            Find a doctor
                        </Link>
                        {user ? (
                            <Link href={HOME[user.role] ?? "/portal"} className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 hover:bg-brand-50">
                                Go to my dashboard
                            </Link>
                        ) : (
                            <Link href="/register" className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 hover:bg-brand-50">
                                Create an account
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* Services */}
            <section className="mt-6 grid gap-3 sm:grid-cols-3">
                {SERVICES.map(({ title, text, href, Icon }, i) => (
                    <Link
                        key={title}
                        href={href}
                        className={`flex items-center gap-4 rounded-2xl p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                            i === 0 ? "bg-brand-600 text-white" : "border border-slate-200 bg-white text-slate-900"
                        }`}
                    >
                        <span className={`rounded-xl p-3 ${i === 0 ? "bg-white/15" : "bg-brand-50 text-brand-600"}`}>
                            <Icon className="h-7 w-7" />
                        </span>
                        <span>
                            <span className="block font-bold">{title}</span>
                            <span className={`block text-sm ${i === 0 ? "text-brand-100" : "text-slate-500"}`}>{text}</span>
                        </span>
                    </Link>
                ))}
            </section>

            {/* Search */}
            <section className="mt-6">
                <DoctorSearch specialisations={specialisations} />
            </section>

            {/* Quick access */}
            <section className="mt-10">
                <h2 className="text-xl font-bold text-slate-900">Quick access</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {QUICK.map(({ label, href, Icon }) => (
                        <Link
                            key={label}
                            href={href}
                            className="flex flex-col items-center gap-3 rounded-2xl bg-brand-50 px-3 py-6 text-center text-sm font-semibold text-brand-800 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                        >
                            <Icon className="h-8 w-8 text-brand-600" />
                            {label}
                        </Link>
                    ))}
                </div>
            </section>

            {/* Upcoming sessions */}
            {upcoming.length > 0 && (
                <section className="mt-10">
                    <div className="flex items-end justify-between gap-3">
                        <h2 className="text-xl font-bold text-slate-900">Sessions open for booking</h2>
                        <Link href="/doctors" className="text-sm font-semibold text-brand-700 hover:underline">
                            See all doctors &rarr;
                        </Link>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {upcoming.map((s) => (
                            <SessionCard key={s.id} session={s} />
                        ))}
                    </div>
                </section>
            )}

            {/* Notices */}
            {notices.length > 0 && (
                <section className="mt-10">
                    <h2 className="text-xl font-bold text-slate-900">Notices</h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {notices.slice(0, 4).map((n) => (
                            <div key={n.id} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-5">
                                <MegaphoneIcon className="h-6 w-6 shrink-0 text-accent-600" />
                                <div>
                                    <p className="font-semibold text-slate-900">{n.title}</p>
                                    <p className="mt-1 text-sm text-slate-600">{n.body}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
}
