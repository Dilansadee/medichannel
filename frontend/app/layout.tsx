import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });

export const metadata: Metadata = {
    title: "MediChannel",
    description: "Hospital channelling and appointment system",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" className={montserrat.variable}>
        <body className="flex min-h-screen flex-col font-sans antialiased" suppressHydrationWarning>
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
        </body>
        </html>
    );
}
