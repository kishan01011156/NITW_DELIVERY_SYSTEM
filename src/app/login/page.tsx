import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          NITW Student Portal
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Gate2Room Login
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          Sign in with your phone number and OTP, or register with your hostel
          and room details.
        </p>
      </div>

      <AuthForm />
    </div>
  );
}
