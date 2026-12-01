import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
    title: "MediChannel",
    description: "Hospital channelling and appointment system",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
        <body className="min-h-screen antialiased" suppressHydrationWarning>ෂ්
        <Header />
        {children}
        </body>
        </html>
    );
}