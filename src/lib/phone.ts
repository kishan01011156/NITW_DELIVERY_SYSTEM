/**
 * Normalizes phone numbers to a consistent E.164-like format.
 * 10-digit Indian numbers default to +91XXXXXXXXXX.
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+${digits}`;
  }
  if (raw.trim().startsWith("+") && digits.length >= 10) {
    return `+${digits}`;
  }
  return digits ? `+${digits}` : "";
}

export function isValidPhone(raw: string): boolean {
  const normalized = normalizePhone(raw);
  return /^\+\d{10,15}$/.test(normalized);
}
