"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { NITW_HOSTELS } from "@/lib/constants";

type AuthMode = "login" | "register";
type LoginStep = "phone" | "otp";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [loginStep, setLoginStep] = useState<LoginStep>("phone");

  // Shared phone + OTP state
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // Registration-only fields
  const [name, setName] = useState("");
  const [hostel, setHostel] = useState<string>(NITW_HOSTELS[0]);
  const [customHostel, setCustomHostel] = useState("");
  const [roomNo, setRoomNo] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  function resetMessages() {
    setError(null);
    setInfo(null);
  }

  function switchMode(next: AuthMode) {
    setMode(next);
    setLoginStep("phone");
    setOtpCode("");
    setDevOtpHint(null);
    resetMessages();
  }

  function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WebP).");
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setError("Profile photo must be smaller than 1.5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfilePhoto(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSendOtp(e: FormEvent) {
    e.preventDefault();
    resetMessages();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not send OTP.");
        return;
      }

      setLoginStep("otp");
      setDevOtpHint(data.otp?.devOtp ?? null);
      setInfo(`OTP sent to ${data.phone}. Valid for 5 minutes.`);
    } catch {
      setError("Network error while sending OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    resetMessages();
    setLoading(true);

    const resolvedHostel = hostel === "__other__" ? customHostel.trim() : hostel;

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          name: name.trim() || undefined,
          hostel: resolvedHostel,
          roomNo,
          profilePhoto,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }

      setMode("login");
      setLoginStep("otp");
      setDevOtpHint(data.otp?.devOtp ?? null);
      setInfo("Registered! Enter the OTP sent to your phone to sign in.");
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    resetMessages();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otpCode }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "OTP verification failed.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    resetMessages();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not resend OTP.");
        return;
      }
      setDevOtpHint(data.otp?.devOtp ?? null);
      setInfo("A new OTP has been sent to your phone.");
    } catch {
      setError("Network error while resending OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      {/* Mode Switcher */}
      <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            mode === "login"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Login with OTP
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            mode === "register"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Register
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {info && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {info}
        </div>
      )}

      {devOtpHint && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <span className="font-semibold">Dev OTP Preview:</span>{" "}
          <span className="font-mono text-sm font-bold tracking-widest">
            {devOtpHint}
          </span>{" "}
          (SMS provider not connected yet)
        </div>
      )}

      {mode === "login" && loginStep === "phone" && (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label
              htmlFor="login-phone"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Registered Phone Number
            </label>
            <input
              id="login-phone"
              type="tel"
              required
              placeholder="e.g. 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              We&apos;ll send a 6-digit OTP to verify your number.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>
      )}

      {mode === "login" && loginStep === "otp" && (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="login-otp"
                className="block text-sm font-medium text-slate-700"
              >
                Enter 6-Digit OTP
              </label>
              <button
                type="button"
                onClick={() => {
                  setLoginStep("phone");
                  setOtpCode("");
                  setDevOtpHint(null);
                  resetMessages();
                }}
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                Change number
              </button>
            </div>
            <input
              id="login-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading || otpCode.length !== 6}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify & Login"}
          </button>

          <button
            type="button"
            onClick={handleResendOtp}
            disabled={loading}
            className="w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Resend OTP
          </button>
        </form>
      )}

      {mode === "register" && (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label
              htmlFor="reg-phone"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Phone Number <span className="text-rose-500">*</span>
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              placeholder="e.g. 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="reg-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Full Name <span className="text-xs text-slate-400">(Optional)</span>
            </label>
            <input
              id="reg-name"
              type="text"
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-hostel"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Hostel <span className="text-rose-500">*</span>
              </label>
              <select
                id="reg-hostel"
                value={hostel}
                onChange={(e) => setHostel(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                {NITW_HOSTELS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
                <option value="__other__">Other Hostel</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="reg-room"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Room No <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-room"
                type="text"
                required
                placeholder="e.g. 214"
                value={roomNo}
                onChange={(e) => setRoomNo(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          {hostel === "__other__" && (
            <div>
              <label
                htmlFor="reg-custom-hostel"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Specify Hostel Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-custom-hostel"
                type="text"
                required
                placeholder="Enter your hostel name"
                value={customHostel}
                onChange={(e) => setCustomHostel(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Profile Photo{" "}
              <span className="text-xs text-slate-400">(Optional)</span>
            </label>
            <div className="flex items-center gap-4">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Preview"
                  className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
                  Photo
                </div>
              )}
              <div className="flex flex-1 items-center gap-2">
                <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
                  Choose Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {profilePhoto && (
                  <button
                    type="button"
                    onClick={() => setProfilePhoto(null)}
                    className="text-xs font-medium text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Register & Send OTP"}
          </button>
        </form>
      )}
    </div>
  );
}
