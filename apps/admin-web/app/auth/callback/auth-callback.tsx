"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, LoaderCircle } from "lucide-react";
import { isRecoveryCallback } from "@/lib/auth/recovery";
import { supabase } from "@/lib/supabase";

type CallbackState = "checking" | "recovery_error" | "registration_error";

export default function AuthCallback() {
  const router = useRouter();
  const started = useRef(false);
  const [state, setState] = useState<CallbackState>("checking");
  const [registrationError, setRegistrationError] = useState("Your student registration could not be activated. Contact the CBEA administrator.");

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let active = true;

    void (async () => {
      const query = new URLSearchParams(window.location.search);
      const fragment = new URLSearchParams(window.location.hash.slice(1));
      const type = query.get("type") ?? fragment.get("type");
      const code = query.get("code");
      let userId: string | undefined;

      if (isRecoveryCallback(type, code)) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code!);
        if (error || !data.user) throw new Error("invalid_recovery");
        userId = data.user.id;
      } else if (type === "recovery") {
        // Legacy implicit-flow values remain in the URL fragment, which is not
        // transmitted to the server. Clear it immediately after establishing
        // the authenticated recovery session.
        const accessToken = fragment.get("access_token");
        const refreshToken = fragment.get("refresh_token");
        if (!accessToken || !refreshToken) throw new Error("invalid_recovery");
        const { data, error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        window.history.replaceState(null, "", "/auth/callback");
        if (error || !data.user) throw new Error("invalid_recovery");
        userId = data.user.id;
      } else if (type === "signup") {
        let signupUserId: string;
        if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error || !data.user) throw new Error("invalid_signup");
          signupUserId = data.user.id;
        } else {
          const accessToken = fragment.get("access_token");
          const refreshToken = fragment.get("refresh_token");
          if (!accessToken || !refreshToken) throw new Error("invalid_signup");
          const { data, error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
          if (error || !data.user) throw new Error("invalid_signup");
          signupUserId = data.user.id;
        }
        window.history.replaceState(null, "", "/auth/callback?type=signup");

        const { data: profile } = await supabase.from("student_profiles").select("id,is_active").eq("user_id", signupUserId).maybeSingle();
        if (profile?.is_active) {
          router.replace("/");
          router.refresh();
          return;
        }
        const { data: request } = await supabase.from("student_registration_requests").select("status,reason").eq("auth_user_id", signupUserId).maybeSingle();
        throw new Error(request?.reason ?? "Your email was confirmed, but an active student profile could not be created.");
      } else {
        throw new Error("invalid_recovery");
      }

      const marked = await fetch("/auth/recovery/mark", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ userId })
      });
      if (!marked.ok) throw new Error("invalid_recovery");
      router.replace("/reset-password");
      router.refresh();
    })().catch(async (error) => {
      await supabase.auth.signOut({ scope: "local" });
      if (!active) return;
      const query = new URLSearchParams(window.location.search);
      const fragment = new URLSearchParams(window.location.hash.slice(1));
      if ((query.get("type") ?? fragment.get("type")) === "signup") {
        setRegistrationError(error instanceof Error && error.message !== "invalid_signup" ? error.message : "This confirmation link is invalid or expired. Request a new account confirmation from the CBEA office.");
        setState("registration_error");
      } else {
        setState("recovery_error");
      }
    });

    return () => { active = false; };
  }, [router]);

  return (
    <main className="clickin-auth relative flex min-h-dvh items-center justify-center overflow-hidden bg-blue-50 px-4 py-8 sm:px-6">
      <Image src="/loginregister.jpeg" alt="" fill priority sizes="100vw" className="scale-105 object-cover object-center opacity-35 blur-xl" />
      <Image src="/loginregister.jpeg" alt="" fill priority sizes="100vw" className="object-contain object-center" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-blue-50/40 via-white/15 to-blue-50/60" />
      <div className="animate-fade-up relative z-10 w-full max-w-md">
        <header className="mb-4 text-center">
          <div className="inline-flex items-center justify-center gap-3 rounded-2xl border border-white/75 bg-blue-50/75 px-4 py-2 shadow-sm backdrop-blur-md">
            <Image src="/logo.png" alt="ClickIn logo" width={44} height={44} className="h-10 w-10 rounded-xl border border-blue-100 bg-white p-1 object-contain shadow-xs" priority />
            <p className="text-2xl font-black tracking-tight text-blue-950">ClickIn</p>
          </div>
        </header>
        <div className="rounded-[1.5rem] border border-white/85 bg-white/92 p-7 text-center shadow-elevated ring-1 ring-blue-100/60 backdrop-blur-xl sm:p-8">
          {state === "checking" ? (
            <>
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                <LoaderCircle aria-label="Verifying secure link" className="animate-spin" size={28} />
              </span>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">Verifying your secure link</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">Please wait while ClickIn confirms your request.</p>
            </>
          ) : state === "registration_error" ? (
            <>
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
                <AlertTriangle size={26} />
              </span>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">Registration needs attention</h1>
              <p role="alert" className="mt-3 text-sm leading-6 text-slate-600">{registrationError}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/register" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 text-sm font-semibold text-white shadow-glow hover:from-blue-700 hover:to-blue-800">Try registration again</Link><Link href="/login" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-blue-200 bg-white px-5 text-sm font-semibold text-blue-700 hover:bg-blue-50">Back to sign in</Link></div>
            </>
          ) : (
            <>
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
                <AlertTriangle size={26} />
              </span>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">Reset link unavailable</h1>
              <p role="alert" className="mt-3 text-sm leading-6 text-slate-600">This password reset link is invalid or expired.</p>
              <Link href="/forgot-password" className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 text-sm font-semibold text-white shadow-glow hover:from-blue-700 hover:to-blue-800">Request a new link</Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
