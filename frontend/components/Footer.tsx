import Link from "next/link";
import { LogoMark } from "@/components/Icons";

export default function Footer() {
    return (
        <footer className="mt-16 bg-brand-900 text-brand-100">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
                <div>
                    <div className="flex items-center gap-2">
                        <LogoMark className="h-8 w-8" />
                        <span className="text-lg font-extrabold text-white">MediChannel</span>
                    </div>
                    <p className="mt-3 text-sm text-brand-200">
                        Channel a doctor, follow the queue live and consult online from anywhere.
                    </p>
                </div>
                <div>
                    <p className="font-semibold text-white">Patients</p>
                    <ul className="mt-3 space-y-2 text-sm">
                        <li><Link href="/doctors" className="hover:text-white">Find a doctor</Link></li>
                        <li><Link href="/register" className="hover:text-white">Create an account</Link></li>
                        <li><Link href="/patient" className="hover:text-white">My appointments</Link></li>
                    </ul>
                </div>
                <div>
                    <p className="font-semibold text-white">Staff</p>
                    <ul className="mt-3 space-y-2 text-sm">
                        <li><Link href="/login" className="hover:text-white">Staff sign in</Link></li>
                    </ul>
                </div>
            </div>
            <div className="border-t border-brand-800 py-4 text-center text-xs text-brand-300">
                &copy; {new Date().getFullYear()} MediChannel
            </div>
        </footer>
    );
}
