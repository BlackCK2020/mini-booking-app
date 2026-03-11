import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mini Booking App",
  description: "Reserve resources without conflicts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <nav className="border-b border-gray-200 bg-white px-6 py-4">
          <a
            href="/"
            className="text-sm font-semibold text-gray-800 hover:text-blue-600 transition-colors"
          >
            📅 Mini Booking App
          </a>
        </nav>
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}
