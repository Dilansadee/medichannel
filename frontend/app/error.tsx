"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <main className="mx-auto max-w-md px-4 py-16 text-center">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="mt-2 text-slate-600">
                The page could not be loaded. The server may be waking up, so please try again in a moment.
            </p>
            <div className="mt-6 flex justify-center gap-2">
                <button
                    onClick={() => reset()}
                    className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                >
                    Try again
                </button>
                <Link
                    href="/"
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-teal-500"
                >
                    Home
                </Link>
            </div>
        </main>
    );
}
