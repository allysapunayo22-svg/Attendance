"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Megaphone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Badge, labelize } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";

interface AnnouncementForm {
  title: string;
  description: string;
  importance: "normal" | "important" | "urgent";
}

const importanceOptions: Array<{ value: AnnouncementForm["importance"]; label: string; style: string }> = [
  { value: "normal", label: "Normal", style: "border-slate-200 bg-slate-50 text-slate-700" },
  { value: "important", label: "Important", style: "border-blue-200 bg-blue-50 text-blue-700" },
  { value: "urgent", label: "Urgent", style: "border-rose-200 bg-rose-50 text-rose-700" }
];

async function fetchAnnouncements() {
  const { data, error } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export default function AnnouncementsPage() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["announcements-admin"], queryFn: fetchAnnouncements });
  const form = useForm<AnnouncementForm>({ defaultValues: { title: "", description: "", importance: "normal" } });
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const importance = useWatch({ control: form.control, name: "importance" });

  const submit = form.handleSubmit(async (values) => {
    setNotice(null);
    try {
      const { data: user, error: userError } = await supabase.auth.getUser();
      if (userError || !user.user) throw userError ?? new Error("Your session has expired. Please sign in again.");
      const { data: admin, error: adminError } = await supabase.from("admin_profiles").select("id").eq("user_id", user.user.id).single();
      if (adminError || !admin) throw adminError ?? new Error("Administrator profile was not found.");
      const { error } = await supabase.from("announcements").insert({ ...values, created_by: admin.id, publish_at: new Date().toISOString() });
      if (error) throw error;
      form.reset();
      setNotice({ tone: "success", text: "Announcement published successfully." });
      await queryClient.invalidateQueries({ queryKey: ["announcements-admin"] });
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "Announcement could not be published." });
    }
  });

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5">
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-start gap-4 p-5 md:p-6">
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 sm:flex">
            <Megaphone size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">Announcements</h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Publish general or urgent notices directly to students’ ClickIn web and mobile dashboards.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <Card className="h-fit rounded-2xl border-slate-200/80 shadow-xs">
          <CardHeader className="border-b border-slate-100 p-5">
            <h2 className="text-base font-bold text-slate-950">Compose Announcement</h2>
            <p className="mt-0.5 text-xs text-slate-500">Students receive notices immediately upon publishing.</p>
          </CardHeader>
          <CardContent className="p-5">
            <form onSubmit={submit} className="space-y-4">
              {notice ? (
                <div role={notice.tone === "error" ? "alert" : "status"} className={`rounded-xl border p-3 text-sm font-medium ${notice.tone === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
                  {notice.text}
                </div>
              ) : null}
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">Title</span>
                <Input aria-invalid={Boolean(form.formState.errors.title)} placeholder="Enter announcement title…" {...form.register("title", { required: true })} />
                {form.formState.errors.title ? <span role="alert" className="mt-1 block text-xs font-medium text-rose-700">Enter an announcement title.</span> : null}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">Description</span>
                <Textarea aria-invalid={Boolean(form.formState.errors.description)} placeholder="Details for student mobile and web notification…" {...form.register("description", { required: true })} />
                {form.formState.errors.description ? <span role="alert" className="mt-1 block text-xs font-medium text-rose-700">Enter announcement details.</span> : null}
              </label>
              <div>
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">Importance</span>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Announcement importance">
                  {importanceOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={importance === option.value}
                      onClick={() => form.setValue("importance", option.value)}
                      className={`min-h-9 rounded-xl border px-3 text-xs font-bold transition ${
                        importance === option.value
                          ? `${option.style} ring-2 ring-brand-200 shadow-xs`
                          : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <Button type="submit" disabled={form.formState.isSubmitting} className="h-10 w-full rounded-xl text-xs font-semibold">
                <Send size={15} />
                <span>{form.formState.isSubmitting ? "Publishing…" : "Publish Announcement"}</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-base font-bold text-slate-950">Broadcast History</h2>
              <p className="mt-0.5 text-xs text-slate-500">{query.data?.length ?? 0} announcement{query.data?.length === 1 ? "" : "s"} sent</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {query.isError ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">Broadcast history could not be loaded. <button className="font-bold underline" onClick={() => void query.refetch()}>Try again</button></div> : null}
            {query.isLoading ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-100" />)}</div> : null}
            {(query.data ?? []).map((announcement) => (
              <div key={announcement.id} className="rounded-2xl border border-slate-200/70 bg-slate-50/50 p-4 transition hover:border-blue-200 hover:bg-blue-50/25">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={announcement.importance}>{labelize(announcement.importance)}</Badge>
                  <span className="text-xs font-medium text-slate-400 tabular-nums">{new Date(announcement.publish_at).toLocaleString()}</span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900">{announcement.title}</h3>
                <p className="mt-1 whitespace-pre-line text-xs leading-5 text-slate-600">{announcement.description}</p>
              </div>
            ))}
            {!query.isLoading && !query.isError && !query.data?.length ? (
              <div className="p-10 text-center text-sm text-slate-500">No announcements broadcasted yet.</div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
