import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { issueOtp } from "@/lib/auth/otp";
import { isValidPhone, normalizePhone } from "@/lib/phone";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      phone?: string;
      name?: string;
      hostel?: string;
      roomNo?: string;
      profilePhoto?: string | null;
    };

    const rawPhone = body.phone ?? "";
    if (!isValidPhone(rawPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    const phone = normalizePhone(rawPhone);
    const hostel = (body.hostel ?? "").trim();
    const roomNo = (body.roomNo ?? "").trim();
    const name = (body.name ?? "").trim();
    const profilePhoto = body.profilePhoto ?? null;

    if (!hostel) {
      return NextResponse.json(
        { error: "Please select your hostel." },
        { status: 400 }
      );
    }

    if (!roomNo) {
      return NextResponse.json(
        { error: "Please enter your room number." },
        { status: 400 }
      );
    }

    if (profilePhoto && profilePhoto.length > 2_500_000) {
      return NextResponse.json(
        { error: "Profile photo is too large. Please upload an image under 1.5 MB." },
        { status: 400 }
      );
    }

    const existing = await db.findStudentByPhone(phone);
    if (existing) {
      return NextResponse.json(
        { error: "This phone number is already registered. Please login instead." },
        { status: 409 }
      );
    }

    const student = await db.createStudent({
      phone,
      name: name || undefined,
      hostel,
      roomNo,
      profilePhoto,
    });

    const otpResult = await issueOtp(phone);

    return NextResponse.json(
      {
        message: "Registration successful. OTP sent to your phone.",
        student,
        otp: otpResult,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to register right now. Please try again." },
      { status: 500 }
    );
  }
}
