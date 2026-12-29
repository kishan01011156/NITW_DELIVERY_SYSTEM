import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { issueOtp } from "@/lib/auth/otp";
import { isValidPhone, normalizePhone } from "@/lib/phone";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { phone?: string };
    const rawPhone = body.phone ?? "";

    if (!isValidPhone(rawPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    const phone = normalizePhone(rawPhone);
    const student = await db.findStudentByPhone(phone);

    if (!student) {
      return NextResponse.json(
        { error: "Phone number is not registered. Please register first." },
        { status: 404 }
      );
    }

    const otpResult = await issueOtp(phone);

    return NextResponse.json({
      message: "OTP sent to your registered phone number.",
      phone,
      otp: otpResult,
    });
  } catch (err) {
    console.error("Send OTP error:", err);
    return NextResponse.json(
      { error: "Failed to send OTP. Please try again." },
      { status: 500 }
    );
  }
}
