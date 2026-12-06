export default function Loading() {
    return (
        <main className="mx-auto max-w-5xl px-4 py-10" aria-busy="true" aria-live="polite">
            <p className="sr-only">Loading...</p>
            <div className="h-7 w-48 animate-pulse rounded-lg bg-slate-200" />
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-200" />
                ))}
            </div>
            <div className="mt-8 space-y-3">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-200" />
                ))}
            </div>
            <p className="mt-6 text-sm text-slate-500">
                Loading... The server can take up to a minute to wake up after being idle.
            </p>
        </main>
    );
}
