import { Suspense } from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { RequestOrderClient } from "@/components/RequestOrderClient";

async function RequestOrderGate() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const orders = await db.listOrdersByRequester(user.id);
  return <RequestOrderClient user={user} initialOrders={orders} />;
}

export default function RequestOrderPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          </div>
        }
      >
        <RequestOrderGate />
      </Suspense>
    </div>
  );
}
