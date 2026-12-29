import type { Metadata } from "next";
import { Suspense } from "react";
import { NavbarWrapper } from "@/components/NavbarWrapper";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gate2Room · NITW Hostel Parcel Delivery",
  description:
    "Peer-to-peer parcel delivery from NIT Warangal Main Gate straight to your hostel room.",
};

function NavbarSkeleton() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white/90 backdrop-blur" />
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 font-sans text-slate-900">
        <Suspense fallback={<NavbarSkeleton />}>
          <NavbarWrapper />
        </Suspense>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          Gate2Room · NIT Warangal Campus Parcel Delivery · Built for Students
        </footer>
      </body>
    </html>
  );
}
