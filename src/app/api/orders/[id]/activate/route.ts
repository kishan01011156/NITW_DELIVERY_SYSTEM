import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await db.findOrderById(id);

  if (!existing || existing.requesterId !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (existing.status === "active") {
    return NextResponse.json({ order: existing });
  }

  const activated = await db.activateOrder(id);
  return NextResponse.json({
    message: "Order activated. Freelancers can now see your request.",
    order: activated,
  });
}
