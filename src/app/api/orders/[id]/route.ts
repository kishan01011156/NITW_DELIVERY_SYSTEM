import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { MAX_PRIORITY_TIP } from "@/lib/constants";

export async function PATCH(
  request: Request,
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
    return NextResponse.json(
      { error: "Active orders are locked and cannot be edited." },
      { status: 409 }
    );
  }

  try {
    const body = (await request.json()) as {
      parcelName?: string;
      tentativeDate?: string;
      courierProvider?: string;
      deliveryAddress?: string;
      priorityTip?: number;
    };

    const parcelName = body.parcelName?.trim();
    const tentativeDate = body.tentativeDate?.trim();
    const courierProvider = body.courierProvider?.trim();
    const deliveryAddress = body.deliveryAddress?.trim();

    if (parcelName !== undefined && !parcelName) {
      return NextResponse.json(
        { error: "Parcel name cannot be empty." },
        { status: 400 }
      );
    }

    let priorityTip: number | undefined;
    if (body.priorityTip !== undefined) {
      const parsed = Number(body.priorityTip);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > MAX_PRIORITY_TIP) {
        return NextResponse.json(
          { error: `Priority tip must be between ₹0 and ₹${MAX_PRIORITY_TIP}.` },
          { status: 400 }
        );
      }
      priorityTip = Math.round(parsed);
    }

    const updated = await db.updateOrder(id, {
      parcelName,
      tentativeDate,
      courierProvider,
      deliveryAddress,
      priorityTip,
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "ORDER_ALREADY_ACTIVE") {
      return NextResponse.json(
        { error: "Active orders are locked and cannot be edited." },
        { status: 409 }
      );
    }
    console.error("Update order error:", err);
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}
