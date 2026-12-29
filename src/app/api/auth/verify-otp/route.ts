import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyOtpCode } from "@/lib/auth/otp";
import { createSessionCookie } from "@/lib/auth/session";
import { isValidPhone, normalizePhone } from "@/lib/phone";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { phone?: string; code?: string };
    const rawPhone = body.phone ?? "";
    const code = (body.code ?? "").trim();

    if (!isValidPhone(rawPhone)) {
      return NextResponse.json(
        { error: "Invalid phone number." },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Please enter the 6-digit OTP." },
        { status: 400 }
      );
    }

    const phone = normalizePhone(rawPhone);
    const student = await db.findStudentByPhone(phone);
    if (!student) {
      return NextResponse.json(
        { error: "Account not found. Please register first." },
        { status: 404 }
      );
    }

    const verification = await verifyOtpCode(phone, code);
    if (!verification.ok) {
      return NextResponse.json(
        { error: verification.error ?? "Invalid OTP." },
        { status: 401 }
      );
    }

    await createSessionCookie(student.id, student.role);

    return NextResponse.json({
      message: "Logged in successfully.",
      user: student,
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json(
      { error: "Failed to verify OTP. Please try again." },
      { status: 500 }
    );
  }
}
