"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, ChevronRight, Keyboard, MapPin, RefreshCw, Search, ShieldAlert, X, ZoomIn } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, labelize } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

async function fetchReviewQueue() {
  const { data, error } = await supabase
    .from("attendance_sessions")
    .select("*, student:student_profiles(full_name,student_id), event:events(title), reviews:attendance_reviews(*)")
    .or("status.eq.pending_verification,sync_status.eq.requires_review")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data ?? [];
}

type Decision = "approve" | "reject" | "late" | "excuse";

function EvidenceImage({ path, onZoom }: { path: string | null; onZoom: (url: string) => void }) {
  const [signedImage, setSignedImage] = useState<{ path: string; url: string | null } | null>(null);
  useEffect(() => {
    if (path) {
      void supabase.storage
        .from("attendance-evidence")
        .createSignedUrl(path, 120)
        .then(({ data }) => setSignedImage({ path, url: data?.signedUrl ?? null }));
    }
  }, [path]);
  const url = signedImage?.path === path ? signedImage.url : null;
  if (!path) return <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">No photo evidence submitted</div>;
  if (!url) return <div className="aspect-[4/3] animate-pulse rounded-2xl bg-slate-100" aria-label="Loading evidence photo" />;
  return (
    <button
      type="button"
      onClick={() => onZoom(url)}
      className="group relative block w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950/5 text-left focus:outline-none focus:ring-2 focus:ring-brand-300"
      aria-label="Inspect full-size evidence photo"
    >
      <Image src={url} alt="Student attendance evidence" width={720} height={540} className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-950/75 px-3 py-1.5 text-xs font-bold text-white shadow-sm backdrop-blur-md transition group-hover:bg-slate-950">
        <ZoomIn size={14} /> Zoom photo
      </span>
    </button>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-slate-900 tabular-nums">{value}</p>
    </div>
  );
}

export function AttendanceReviewQueue() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["attendance-review"], queryFn: fetchReviewQueue });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [decision, setDecision] = useState<Decision | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const rows = useMemo(() => query.data ?? [], [query.data]);
  const filtered = useMemo(() => {
    const term = filter.trim().toLowerCase();
    return term
      ? rows.filter((row) => `${row.student?.full_name} ${row.student?.student_id} ${row.event?.title} ${row.verification_reason}`.toLowerCase().includes(term))
      : rows;
  }, [filter, rows]);

  const selected = rows.find((row) => row.id === selectedId) ?? filtered[0] ?? null;
  const selectedIndex = selected ? filtered.findIndex((row) => row.id === selected.id) : -1;

  // Keyboard shortcuts for high-speed review (disabled when typing or modal open)
  useEffect(() => {
    if (!filtered.length || decision || zoomUrl) return;
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (!target || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === "j" || event.key === "ArrowDown") {
        event.preventDefault();
        const nextIndex = Math.min(filtered.length - 1, Math.max(0, selectedIndex + 1));
        setSelectedId(filtered[nextIndex]?.id ?? null);
      } else if (key === "k" || event.key === "ArrowUp") {
        event.preventDefault();
        const prevIndex = Math.max(0, selectedIndex - 1);
        setSelectedId(filtered[prevIndex]?.id ?? null);
      } else if (key === "a" && selected) {
        event.preventDefault();
        setDecision("approve");
      } else if (key === "l" && selected) {
        event.preventDefault();
        setDecision("late");
      } else if (key === "e" && selected) {
        event.preventDefault();
        setDecision("excuse");
      } else if (key === "r" && selected) {
        event.preventDefault();
        setDecision("reject");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filtered, selected, selectedIndex, decision, zoomUrl]);

  async function submitDecision() {
    if (!selected || !decision || (decision === "reject" && !notes.trim())) return;
    setSubmitting(true);
    setNotice(null);
    const { error } = await supabase.functions.invoke("review-attendance", {
      body: {
        attendanceId: selected.id,
        decision,
        notes: notes.trim(),
        rejectionReason: decision === "reject" ? notes.trim() : undefined
      }
    });
    setSubmitting(false);
    if (error) {
      setNotice({ tone: "error", text: error.message });
      return;
    }
    const currentIndex = filtered.findIndex((row) => row.id === selected.id);
    const next = filtered[currentIndex + 1] ?? filtered[currentIndex - 1] ?? null;
    setSelectedId(next?.id ?? null);
    setDecision(null);
    setNotes("");
    setNotice({ tone: "success", text: "Decision saved. The next record is ready." });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["attendance-review"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] }),
      queryClient.invalidateQueries({ queryKey: ["sidebar-pending-reviews"] })
    ]);
  }

  if (query.isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-[340px_1fr_280px]">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
        ))}
      </div>
    );
  }
  if (query.isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-3">
          <p className="font-bold">Review queue could not be loaded.</p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            <RefreshCw size={16} /> Try again
          </Button>
        </CardContent>
      </Card>
    );
  }
  if (!rows.length) {
    return (
      <Card className="rounded-3xl border-slate-200/80 shadow-xs">
        <CardContent className="py-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
            <Check size={28} />
          </span>
          <h2 className="mt-4 text-xl font-black text-slate-900">Review queue is clear</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            All student check-ins passed automatic verification. Flagged, outside-zone, or suspicious records will appear here for manual review.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild className="rounded-xl px-5 font-bold">
              <Link href="/admin/live-attendance">View live attendance →</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl border-slate-200 font-bold">
              <Link href="/admin">Back to Dashboard</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {notice ? (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold",
            notice.tone === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"
          )}
        >
          <span>{notice.text}</span>
          <button aria-label="Dismiss message" onClick={() => setNotice(null)}>
            <X size={16} />
          </button>
        </div>
      ) : null}

      <div className="grid min-h-[650px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs lg:grid-cols-[340px_minmax(0,1fr)_280px]">
        {/* Left Queue List */}
        <aside className="flex flex-col border-b border-slate-200 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-100 p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-slate-950">Queue</h2>
              <div className="flex items-center gap-2">
                {selectedIndex >= 0 ? (
                  <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                    {selectedIndex + 1} / {filtered.length}
                  </span>
                ) : null}
                <Badge tone="requires_review">{rows.length} open</Badge>
              </div>
            </div>
            <div className="relative mt-3">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                className="pl-9"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Find student or event"
                aria-label="Filter review queue"
              />
            </div>
          </div>
          <div className="max-h-[360px] flex-1 overflow-y-auto lg:max-h-[590px]">
            {filtered.map((row) => (
              <button
                key={row.id}
                onClick={() => setSelectedId(row.id)}
                className={cn(
                  "flex w-full items-start gap-3 border-b border-slate-100 p-4 text-left transition",
                  selected?.id === row.id ? "border-l-3 border-l-brand-600 bg-blue-50/70 shadow-xs" : "hover:bg-slate-50"
                )}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/70">
                  <AlertTriangle size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900">{row.student?.full_name ?? "Student"}</span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">{row.event?.title ?? "Event"}</span>
                  <span className="mt-1 block truncate text-xs font-medium text-amber-700">{row.verification_reason || "Verification required"}</span>
                </span>
                <ChevronRight size={16} className="mt-2 shrink-0 text-slate-400" />
              </button>
            ))}
            {!filtered.length ? <p className="p-6 text-center text-sm text-slate-500">No records match this filter.</p> : null}
          </div>
        </aside>

        {/* Center Evidence Inspector */}
        {selected ? (
          <main className="min-w-0 p-5 lg:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700">Evidence review</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{selected.student?.full_name ?? "Student"}</h2>
                <p className="mt-1 text-sm text-slate-500 tabular-nums">
                  {selected.student?.student_id} · {selected.event?.title}
                </p>
              </div>
              <Badge tone={selected.status}>{labelize(selected.status)}</Badge>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-2">
              <EvidenceImage path={selected.time_in_photo_path} onZoom={setZoomUrl} />
              <div className="space-y-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex gap-2.5">
                    <ShieldAlert className="mt-0.5 shrink-0 text-amber-700" size={18} />
                    <div>
                      <p className="font-bold text-amber-950">Why this was flagged</p>
                      <p className="mt-1 text-sm leading-5 text-amber-800">{selected.verification_reason || "Automatic verification could not complete."}</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Detail label="Distance" value={selected.time_in_distance != null ? `${Math.round(selected.time_in_distance)} m` : "Not available"} />
                  <Detail label="GPS accuracy" value={selected.time_in_accuracy != null ? `±${Math.round(selected.time_in_accuracy)} m` : "Not available"} />
                  <Detail label="QR evidence" value={selected.time_in_qr_token ? "Submitted" : "Not submitted"} />
                  <Detail label="Offline" value={selected.is_offline_submission ? "Yes" : "No"} />
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <MapPin size={16} className="text-brand-700" /> Verification signals
              </p>
              <p className="mt-2 text-sm text-slate-600">
                <span className="font-semibold text-slate-700">Device:</span> {selected.device_id ?? "Not available"}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                <span className="font-semibold text-slate-700">Flags:</span> {selected.suspicious_flags?.map(labelize).join(", ") || "No additional flags"}
              </p>
            </div>
          </main>
        ) : null}

        {/* Right Decision Rail */}
        <aside className="flex flex-col justify-between border-t border-slate-200 bg-slate-50/80 p-5 lg:border-l lg:border-t-0">
          <div>
            <h2 className="font-extrabold text-slate-950">Decision</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">Review the evidence before resolving this record.</p>
            <div className="mt-5 space-y-2.5">
              <Button className="w-full justify-between" onClick={() => setDecision("approve")}>
                <span className="inline-flex items-center gap-2"><Check size={16} /> Approve</span>
                <kbd className="hidden rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold sm:inline">A</kbd>
              </Button>
              <Button variant="outline" className="w-full justify-between" onClick={() => setDecision("late")}>
                <span>Mark late</span>
                <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 sm:inline">L</kbd>
              </Button>
              <Button variant="outline" className="w-full justify-between" onClick={() => setDecision("excuse")}>
                <span>Mark excused</span>
                <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 sm:inline">E</kbd>
              </Button>
              <Button variant="destructive" className="w-full justify-between" onClick={() => setDecision("reject")}>
                <span>Reject</span>
                <kbd className="hidden rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold sm:inline">R</kbd>
              </Button>
            </div>
            <p className="mt-5 text-xs leading-5 text-slate-500">Decisions are recorded in the audit trail. Rejections require a reason.</p>
          </div>

          <div className="mt-6 hidden rounded-xl border border-slate-200/80 bg-white p-3 text-[11px] text-slate-500 lg:block">
            <p className="flex items-center gap-1.5 font-bold text-slate-700">
              <Keyboard size={13} className="text-brand-600" /> Keyboard shortcuts
            </p>
            <p className="mt-1.5 leading-5">
              Use <kbd className="rounded bg-slate-100 px-1 font-bold text-slate-700">J</kbd> / <kbd className="rounded bg-slate-100 px-1 font-bold text-slate-700">K</kbd> to step through the queue, and <kbd className="rounded bg-slate-100 px-1 font-bold text-slate-700">A</kbd> <kbd className="rounded bg-slate-100 px-1 font-bold text-slate-700">L</kbd> <kbd className="rounded bg-slate-100 px-1 font-bold text-slate-700">E</kbd> <kbd className="rounded bg-slate-100 px-1 font-bold text-slate-700">R</kbd> to decide.
            </p>
          </div>
        </aside>
      </div>

      {/* Decision Confirmation Modal */}
      <Dialog.Root open={Boolean(decision)} onOpenChange={(open) => { if (!open) { setDecision(null); setNotes(""); setNotice(null); } }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <Dialog.Title className="text-xl font-black text-slate-950">Confirm {decision ? labelize(decision) : "decision"}</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm leading-6 text-slate-600">
              This updates {selected?.student?.full_name ?? "the student"}’s attendance record and adds an audit entry.
            </Dialog.Description>
            <label className="mt-5 block text-sm font-bold text-slate-700" htmlFor="decision-notes">
              {decision === "reject" ? "Reason (required)" : "Administrator notes (optional)"}
            </label>
            <textarea
              id="decision-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="mt-2 min-h-28 w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
              placeholder={decision === "reject" ? "Explain why this attendance cannot be accepted…" : "Add context for the audit trail…"}
            />
            {notice?.tone === "error" && decision ? <p role="alert" className="mt-2 text-sm text-rose-700">{notice.text}</p> : null}
            <div className="mt-5 flex justify-end gap-3">
              <Dialog.Close asChild><Button variant="outline">Cancel</Button></Dialog.Close>
              <Button variant={decision === "reject" ? "destructive" : "default"} disabled={submitting || (decision === "reject" && !notes.trim())} onClick={() => void submitDecision()}>
                {submitting ? "Saving…" : "Confirm decision"}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Evidence Lightbox Modal */}
      <Dialog.Root open={Boolean(zoomUrl)} onOpenChange={(open) => { if (!open) setZoomUrl(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl border border-white/15 bg-slate-950 p-3 shadow-2xl">
            <Dialog.Title className="sr-only">Full-size attendance evidence photo</Dialog.Title>
            <Dialog.Description className="sr-only">Zoomed view of submitted student attendance evidence.</Dialog.Description>
            <button
              type="button"
              onClick={() => setZoomUrl(null)}
              aria-label="Close photo preview"
              className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/80 text-white ring-1 ring-white/20 transition hover:bg-slate-900"
            >
              <X size={20} />
            </button>
            {zoomUrl ? (
              <Image src={zoomUrl} alt="Zoomed student attendance evidence" width={1280} height={960} className="max-h-[82vh] w-full rounded-2xl object-contain" />
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
