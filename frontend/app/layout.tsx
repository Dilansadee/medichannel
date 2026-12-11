import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
    title: "MediChannel",
    description: "Hospital channelling and appointment system",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" className={inter.variable}>
        <body className="flex min-h-screen flex-col font-sans antialiased" suppressHydrationWarning>
        <Header />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
            MediChannel &middot; University project &middot; All patient data is fictional
        </footer>
        </body>
        </html>
    );
}