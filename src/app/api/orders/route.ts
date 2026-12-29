import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { DEFAULT_BASE_DELIVERY_FEE, MAX_PRIORITY_TIP } from "@/lib/constants";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await db.listOrdersByRequester(user.id);
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      parcelName?: string;
      tentativeDate?: string;
      courierProvider?: string;
      deliveryAddress?: string;
      priorityTip?: number;
    };

    const parcelName = (body.parcelName ?? "").trim();
    const tentativeDate = (body.tentativeDate ?? "").trim();
    const courierProvider = (body.courierProvider ?? "").trim();
    const defaultAddress = `${user.hostel}, Room ${user.roomNo}`;
    const deliveryAddress = (body.deliveryAddress ?? "").trim() || defaultAddress;
    const priorityTip = Number(body.priorityTip ?? 0);

    if (!parcelName) {
      return NextResponse.json(
        { error: "Parcel name is required." },
        { status: 400 }
      );
    }

    if (!tentativeDate) {
      return NextResponse.json(
        { error: "Tentative delivery date is required." },
        { status: 400 }
      );
    }

    if (!courierProvider) {
      return NextResponse.json(
        { error: "Courier provider is required." },
        { status: 400 }
      );
    }

    if (
      Number.isNaN(priorityTip) ||
      priorityTip < 0 ||
      priorityTip > MAX_PRIORITY_TIP
    ) {
      return NextResponse.json(
        { error: `Priority tip must be between ₹0 and ₹${MAX_PRIORITY_TIP}.` },
        { status: 400 }
      );
    }

    const order = await db.createOrder({
      requesterId: user.id,
      parcelName,
      tentativeDate,
      courierProvider,
      deliveryAddress,
      basePrice: DEFAULT_BASE_DELIVERY_FEE,
      priorityTip: Math.round(priorityTip),
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json(
      { error: "Failed to create parcel order." },
      { status: 500 }
    );
  }
}
