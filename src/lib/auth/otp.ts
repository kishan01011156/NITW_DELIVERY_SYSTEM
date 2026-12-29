import crypto from "node:crypto";
import { db } from "@/lib/db";

const OTP_EXPIRY_MINUTES = 5;
const MAX_OTP_ATTEMPTS = 5;

export interface SendOtpResult {
  sent: boolean;
  expiresInSeconds: number;
  /**
   * Returned only in non-production / mock SMS mode so you can test
   * OTP login without an external SMS gateway.
   */
  devOtp?: string;
}

/**
 * Generates and dispatches an OTP.
 * Replace the dispatch block with Twilio / MSG91 / Fast2SMS when ready.
 */
export async function issueOtp(phone: string): Promise<SendOtpResult> {
  const code = crypto.randomInt(100000, 999999).toString();
  const expiresAt = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  ).toISOString();

  await db.saveOtp({
    phone,
    code,
    expiresAt,
    attempts: 0,
  });

  // TODO: Plug in SMS provider here (e.g. Twilio / MSG91 / Fast2SMS)
  const hasSmsProvider = Boolean(process.env.SMS_PROVIDER_API_KEY);
  if (!hasSmsProvider) {
    console.info(`[DEV OTP] Phone: ${phone} -> OTP: ${code}`);
  }

  return {
    sent: true,
    expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
    ...(hasSmsProvider ? {} : { devOtp: code }),
  };
}

export async function verifyOtpCode(
  phone: string,
  code: string
): Promise<{ ok: boolean; error?: string }> {
  const record = await db.getOtp(phone);
  if (!record) {
    return { ok: false, error: "No active OTP found. Please request a new one." };
  }

  if (new Date(record.expiresAt).getTime() < Date.now()) {
    await db.deleteOtp(phone);
    return { ok: false, error: "OTP has expired. Please request a new one." };
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await db.deleteOtp(phone);
    return {
      ok: false,
      error: "Too many incorrect attempts. Please request a new OTP.",
    };
  }

  if (record.code !== code.trim()) {
    await db.incrementOtpAttempts(phone);
    return { ok: false, error: "Invalid OTP. Please try again." };
  }

  await db.deleteOtp(phone);
  return { ok: true };
}
