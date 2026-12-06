"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none";

export default function RegisterPage() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        const form = new FormData(e.currentTarget);
        const body = Object.fromEntries(form.entries());

        if (body.password !== body.confirm) {
            setError("Passwords do not match.");
            return;
        }
        delete body.confirm;

        setBusy(true);
        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message ?? "Registration failed.");
                return;
            }
            router.push("/login?registered=1");
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="mx-auto max-w-lg px-4 py-10">
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-slate-500">Patient registration</p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6">
                <label className="block text-sm font-medium">
                    Full name
                    <input name="fullName" required className={input} />
                </label>
                <label className="block text-sm font-medium">
                    NIC
                    <input name="nic" required className={input} />
                </label>
                <div className="grid grid-cols-2 gap-4">
                    <label className="block text-sm font-medium">
                        Date of birth
                        <input name="dateOfBirth" type="date" required className={input} />
                    </label>
                    <label className="block text-sm font-medium">
                        Gender
                        <select name="gender" required className={input} defaultValue="MALE">
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                        </select>
                    </label>
                </div>
                <label className="block text-sm font-medium">
                    Phone
                    <input name="phone" required className={input} />
                </label>
                <label className="block text-sm font-medium">
                    Email
                    <input name="email" type="email" required className={input} />
                </label>
                <label className="block text-sm font-medium">
                    Address
                    <input name="address" required className={input} />
                </label>
                <div className="grid grid-cols-2 gap-4">
                    <label className="block text-sm font-medium">
                        Password
                        <input name="password" type="password" required minLength={8} className={input} />
                    </label>
                    <label className="block text-sm font-medium">
                        Confirm password
                        <input name="confirm" type="password" required minLength={8} className={input} />
                    </label>
                </div>

                {error && <p className="text-sm text-red-700">{error}</p>}

                <button
                    type="submit"
                    disabled={busy}
                    className="w-full rounded-lg bg-brand-600 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                    {busy ? "Creating..." : "Register"}
                </button>
                <p className="text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link href="/login" className="text-brand-700 hover:underline">
                        Log in
                    </Link>
                </p>
            </form>
        </main>
    );
}