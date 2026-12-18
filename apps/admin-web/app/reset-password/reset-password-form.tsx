"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { resetPasswordSchema, type ResetPasswordInput } from "@attendance/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

export default function ResetPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" }
  });

  const watchedPassword = useWatch({ control: form.control, name: "password" });
  const passwordScore = watchedPassword
    ? [watchedPassword.length >= 8, /[A-Z]/.test(watchedPassword), /[0-9]/.test(watchedPassword), /[^A-Za-z0-9]/.test(watchedPassword)].filter(Boolean).length
    : 0;

  const submit = form.handleSubmit(async ({ password }) => {
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(
        updateError.code === "same_password"
          ? "Choose a password different from your current password."
          : updateError.code === "weak_password"
            ? "Choose a stronger password that meets the password requirements."
            : "Your password could not be updated. Request a new link if this recovery session has expired."
      );
      return;
    }

    const completed = await fetch("/auth/recovery/complete", { method: "POST" });
    if (!completed.ok) {
      await supabase.auth.signOut({ scope: "local" });
      window.location.replace("/forgot-password?reason=invalid_link");
      return;
    }
    await supabase.auth.signOut({ scope: "global" });
    window.location.replace("/login?reason=password_reset");
  });

  return (
    <>
      <div>
        <h1 className="text-[1.4rem] font-extrabold tracking-tight text-slate-900">Choose a new password</h1>
        <p className="mt-1 text-sm leading-5 text-slate-600">Use at least 8 characters, then sign in with your new password.</p>
      </div>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-slate-700">New password</label>
          <div className="relative">
            <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              id="new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="h-11 rounded-xl border-blue-200/90 bg-white/85 pl-11 pr-12 text-base text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-blue-100"
              {...form.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide passwords" : "Show passwords"}
              className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-800"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {watchedPassword ? (
            <div className="mt-2 flex items-center gap-2" aria-live="polite">
              <div className="grid flex-1 grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={`h-1.5 rounded-full transition-colors ${
                      passwordScore >= level
                        ? passwordScore <= 1 ? "bg-rose-500" : passwordScore === 2 ? "bg-amber-500" : "bg-emerald-500"
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                {passwordScore <= 1 ? "Weak" : passwordScore === 2 ? "Fair" : passwordScore === 3 ? "Good" : "Strong"}
              </span>
            </div>
          ) : null}
          {form.formState.errors.password ? <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">{form.formState.errors.password.message}</p> : null}
        </div>
        <div>
          <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-slate-700">Confirm new password</label>
          <div className="relative">
            <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat your new password"
              className="h-11 rounded-xl border-blue-200/90 bg-white/85 pl-11 text-base text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-blue-100"
              {...form.register("confirmPassword")}
            />
          </div>
          {form.formState.errors.confirmPassword ? <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">{form.formState.errors.confirmPassword.message}</p> : null}
        </div>
        {error ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{error}</div> : null}
        <Button type="submit" disabled={form.formState.isSubmitting} className="h-11 w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 font-semibold text-white shadow-glow hover:from-blue-700 hover:to-blue-800 disabled:opacity-60">
          {form.formState.isSubmitting ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Updating…
            </span>
          ) : (
            "Update password"
          )}
        </Button>
      </form>
      <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-4 text-xs">
        <Link href="/login" className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
          <ArrowLeft size={14} /> Back to sign in
        </Link>
        <span className="inline-flex items-center gap-1.5 text-slate-500">
          <ShieldCheck size={14} className="text-blue-600" /> Encrypted update
        </span>
      </div>
    </>
  );
}
