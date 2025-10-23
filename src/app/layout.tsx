import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/layouts/AppShell";
import { Toaster } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Daily Time Tracker",
  description: "Track your daily activities and improve productivity",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#4F46E5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
