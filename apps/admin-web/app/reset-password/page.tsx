import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ShieldCheck } from "lucide-react";
import { RECOVERY_COOKIE_NAME } from "@/lib/auth/recovery";
import ResetPasswordForm from "./reset-password-form";

export default async function ResetPasswordPage() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => undefined } }
  );
  const { data } = await supabase.auth.getUser();
  const recoveryUserId = cookieStore.get(RECOVERY_COOKIE_NAME)?.value;
  const validRecovery = Boolean(data.user && recoveryUserId === data.user.id);

  return (
    <main className="clickin-auth relative flex min-h-dvh items-center justify-center overflow-hidden bg-blue-50 px-4 py-8 sm:px-6">
      <Image src="/loginregister.jpeg" alt="" fill priority sizes="100vw" className="scale-105 object-cover object-center opacity-35 blur-xl" />
      <Image src="/loginregister.jpeg" alt="" fill priority sizes="100vw" className="object-contain object-center" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-blue-50/40 via-white/15 to-blue-50/60" />
      <Link href="/" className="fixed left-4 top-4 z-20 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/75 bg-white/80 px-3.5 text-xs font-bold text-blue-950 shadow-sm backdrop-blur-md transition hover:bg-white sm:left-6 sm:top-6">
        <ArrowLeft size={14} /> Home
      </Link>

      <div className="animate-fade-up relative z-10 w-full max-w-sm">
        <header className="mb-4 text-center">
          <div className="inline-flex items-center justify-center gap-3 rounded-2xl border border-white/75 bg-blue-50/75 px-4 py-2 shadow-sm backdrop-blur-md">
            <Image src="/logo.png" alt="ClickIn logo" width={52} height={52} className="h-12 w-12 rounded-xl border border-blue-100 bg-white p-1.5 object-contain shadow-xs" priority />
            <p className="text-2xl font-black tracking-tight text-blue-950">ClickIn</p>
          </div>
          <p className="mt-2 text-xs font-semibold text-blue-950/80">Caraga State University · Password Reset</p>
        </header>

        <section className="rounded-[1.5rem] border border-white/85 bg-white/92 p-5 shadow-elevated ring-1 ring-blue-100/60 backdrop-blur-xl sm:p-6">
          {validRecovery ? (
            <ResetPasswordForm />
          ) : (
            <div className="py-2 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
                <AlertTriangle size={22} />
              </span>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">Reset link unavailable</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                This password reset session is invalid or expired. Request a new link to continue.
              </p>
              <Link
                href="/forgot-password"
                className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 text-sm font-semibold text-white shadow-glow transition hover:from-blue-700 hover:to-blue-800"
              >
                Request a new link
              </Link>
              <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3.5 text-xs">
                <Link href="/login" className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
                  <ArrowLeft size={14} /> Back to sign in
                </Link>
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <ShieldCheck size={14} className="text-blue-600" /> Secure recovery
                </span>
              </div>
            </div>
          )}
        </section>

        <p className="mx-auto mt-3 w-fit rounded-full border border-white/60 bg-white/75 px-3.5 py-1.5 text-center text-xs leading-5 text-blue-950/80 shadow-xs backdrop-blur-md">
          Need help with your account? Contact your school administrator.
        </p>
      </div>
    </main>
  );
}
