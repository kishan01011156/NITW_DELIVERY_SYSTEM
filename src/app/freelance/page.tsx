import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";

async function FreelanceGate() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
      <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
        Freelancer Portal · Coming Next
      </span>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">
        Deliver Parcels &amp; Earn on Campus
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
        Hi {user.name || user.phone}! Once we connect the database and enable the
        freelancer feed, all active parcel requests from students will appear
        here sorted by priority pay.
      </p>
      <div className="mt-6">
        <Link
          href="/request-order"
          className="inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Go to Request Order
        </Link>
      </div>
    </div>
  );
}

export default function FreelancePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <FreelanceGate />
      </Suspense>
    </div>
  );
}
