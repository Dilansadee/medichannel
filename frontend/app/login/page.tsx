"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function submit(e: FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setError(data.message ?? "Login failed. Please try again.");
                return;
            }
            router.push("/portal");
            router.refresh();
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gradient-to-br from-teal-50 via-white to-sky-50 px-4 py-10">
            <form
                onSubmit={submit}
                className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-teal-900/5 sm:p-10"
            >
                <div className="flex flex-col items-center text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 text-3xl font-bold text-white shadow-md">
                        +
                    </span>
                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                        Welcome back
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">Sign in to your MediChannel account</p>
                </div>

                {error && (
                    <p className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <label className="mt-6 block text-sm font-medium text-slate-700">
                    Email
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900"
                    />
                </label>

                <label className="mt-4 block text-sm font-medium text-slate-700">
                    Password
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900"
                    />
                </label>

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 w-full rounded-xl bg-teal-600 px-4 py-3 font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60"
                >
                    {loading ? "Signing in..." : "Sign in"}
                </button>

                <p className="mt-5 text-center text-sm text-slate-500">
                    New patient?{" "}
                    <Link href="/register" className="font-semibold text-teal-700 hover:underline">
                        Create an account
                    </Link>
                </p>
            </form>
        </main>
    );
}