import Link from "next/link";
import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth/session";

async function HeroActions() {
  const user = await getSessionUser();

  if (user) {
    return (
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Link
          href="/request-order"
          className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Request a Parcel Delivery
        </Link>
        <Link
          href="/freelance"
          className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
        >
          Deliver as a Freelancer
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 flex flex-wrap items-center gap-4">
      <Link
        href="/login"
        className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
      >
        Login / Register with Phone
      </Link>
      <a
        href="#how-it-works"
        className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
      >
        How It Works
      </a>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12 lg:p-16">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            NIT Warangal · Main Gate to Hostel Room
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Skip the Main Gate walk. Get your parcels at your room door.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            Gate2Room connects NITW students who have parcels arriving at the
            Main Gate with fellow students heading back to the hostels. Request
            a delivery in seconds—or pick up parcels on your way back and earn
            extra pocket money.
          </p>

          <Suspense
            fallback={
              <div className="mt-8 h-11 w-64 animate-pulse rounded-xl bg-slate-100" />
            }
          >
            <HeroActions />
          </Suspense>
        </div>

        {/* Subtle decorative campus route card */}
        <div className="mt-10 grid gap-4 border-t border-slate-100 pt-8 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              1. Register Once
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              Phone + OTP &amp; Hostel Room
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Your hostel and room number are saved as your default delivery
              address.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              2. Request &amp; Prioritize
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              Add Courier &amp; Priority Tip
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Draft your parcel request, edit anytime while inactive, and boost
              pay for urgent deliveries.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              3. Student-to-Student
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              Be a Requester or Freelancer
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Every registered student can both request deliveries and deliver
              for others.
            </p>
          </div>
        </div>
      </section>

      {/* About / How It Works */}
      <section id="how-it-works" className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">
            For Parcel Requesters
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Stuck in labs, classes, or just don&apos;t want to walk all the way
            to the Main Gate in the heat? Create a parcel order with your
            courier provider and tentative arrival date. Review your details,
            add an optional priority tip if you need it fast, and activate your
            order when you&apos;re ready for freelancers to pick it up.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">
            For Student Freelancers
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Already near the Main Gate or heading back to your hostel block?
            Browse active parcel requests from fellow students, pick up orders
            along your route, and earn the delivery fee plus priority tips
            directly.
          </p>
        </div>
      </section>
    </div>
  );
}
