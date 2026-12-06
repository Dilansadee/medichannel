import Link from "next/link";

export default function NotFound() {
    return (
        <main className="mx-auto max-w-md px-4 py-16 text-center">
            <p className="text-5xl font-bold text-brand-700">404</p>
            <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
            <p className="mt-2 text-slate-600">The page you are looking for does not exist or has moved.</p>
            <div className="mt-6 flex justify-center gap-2">
                <Link
                    href="/"
                    className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                >
                    Home
                </Link>
                <Link
                    href="/doctors"
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-500"
                >
                    Find a doctor
                </Link>
            </div>
        </main>
    );
}
