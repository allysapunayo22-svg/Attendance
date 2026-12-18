"use client";

import { useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, MapPin, RefreshCw, Search, ShieldAlert, X } from "lucide-react";
import { Badge, labelize } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchLiveAttendance } from "@/lib/queries";
import { supabase } from "@/lib/supabase";

type AttendanceRow = Awaited<ReturnType<typeof fetchLiveAttendance>>[number];

function initials(name?: string | null) {
  return (name || "ST")
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function isRowFlagged(row: AttendanceRow) {
  return row.sync_status === "requires_review" || row.status === "pending_verification";
}

export function LiveAttendanceTable() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["live-attendance"],
    queryFn: fetchLiveAttendance,
    refetchInterval: 15_000
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [eventFilter, setEventFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "verified" | "late" | "requires_review">("all");
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRow | null>(null);
  const [evidence, setEvidence] = useState<{ recordId: string; url: string | null; error: boolean } | null>(null);

  // Sync optional ?event=<eventId> URL parameter from EventsTable links
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("event");
    if (param) {
      queueMicrotask(() => setEventFilter(param));
    }
  }, []);

  // Realtime Supabase change listener
  useEffect(() => {
    const channel = supabase
      .channel("live-attendance-radar")
      .on("postgres_changes", { event: "*", schema: "public", table: "attendance_sessions" }, () => {
        void queryClient.invalidateQueries({ queryKey: ["live-attendance"] });
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Load photo signed URL when a record is selected
  useEffect(() => {
    if (selectedRecord?.time_in_photo_path) {
      const recordId = selectedRecord.id;
      void supabase.storage
        .from("attendance-evidence")
        .createSignedUrl(selectedRecord.time_in_photo_path, 120)
        .then(({ data, error }) => setEvidence({ recordId, url: data?.signedUrl ?? null, error: Boolean(error) || !data?.signedUrl }));
    }
  }, [selectedRecord]);

  const selectedEvidence = evidence?.recordId === selectedRecord?.id ? evidence : null;
  const evidenceLoading = Boolean(selectedRecord?.time_in_photo_path) && !selectedEvidence;
  const evidenceUrl = selectedEvidence?.url ?? null;
  const evidenceError = selectedEvidence?.error ?? false;

  const rawRows = useMemo(() => query.data ?? [], [query.data]);

  const eventOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of rawRows) {
      if (row.event_id && row.event?.title) {
        map.set(row.event_id, row.event.title);
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [rawRows]);

  const eventScopedRows = useMemo(() => {
    if (eventFilter === "all") return rawRows;
    return rawRows.filter((row) => row.event_id === eventFilter);
  }, [rawRows, eventFilter]);

  const counts = useMemo(() => {
    let verified = 0;
    let late = 0;
    let flagged = 0;
    for (const row of eventScopedRows) {
      if (isRowFlagged(row)) flagged += 1;
      else if (row.status === "late") late += 1;
      else if (["verified", "completed", "time_in_recorded"].includes(row.status)) verified += 1;
    }
    return { all: eventScopedRows.length, verified, late, flagged };
  }, [eventScopedRows]);

  const filteredRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return eventScopedRows.filter((row) => {
      const matchSearch =
        !term ||
        `${row.student?.full_name ?? ""} ${row.student?.student_id ?? ""} ${row.event?.title ?? ""}`
          .toLowerCase()
          .includes(term);

      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "requires_review" && isRowFlagged(row)) ||
        (statusFilter === "verified" && ["verified", "completed", "time_in_recorded"].includes(row.status) && !isRowFlagged(row)) ||
        row.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [eventScopedRows, searchTerm, statusFilter]);

  const hasFilters = Boolean(searchTerm.trim()) || eventFilter !== "all" || statusFilter !== "all";

  return (
    <div className="space-y-4">
      {query.isError ? (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
          <span>Live attendance could not be loaded.</span>
          <button className="font-bold underline" onClick={() => void query.refetch()}>Try again</button>
        </div>
      ) : null}

      {/* Controls Bar: Search, Event Filter, Status Tabs, Refresh */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by student name, ID, or event…"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/70 pl-9 text-xs focus:bg-white"
            />
          </div>

          <select
            aria-label="Filter by event"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-100 sm:max-w-[240px]"
          >
            <option value="all">All events ({rawRows.length})</option>
            {eventOptions.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.title}
              </option>
            ))}
          </select>

          {hasFilters ? (
            <button
              type="button"
              onClick={() => { setSearchTerm(""); setEventFilter("all"); setStatusFilter("all"); }}
              className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <X size={13} /> Clear
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter Tabs with Live Counts */}
          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-medium text-slate-600">
            <FilterTab active={statusFilter === "all"} onClick={() => setStatusFilter("all")} label="All" count={counts.all} tone="slate" />
            <FilterTab active={statusFilter === "verified"} onClick={() => setStatusFilter("verified")} label="Verified" count={counts.verified} tone="emerald" />
            <FilterTab active={statusFilter === "late"} onClick={() => setStatusFilter("late")} label="Late" count={counts.late} tone="amber" />
            <FilterTab active={statusFilter === "requires_review"} onClick={() => setStatusFilter("requires_review")} label="Flagged" count={counts.flagged} tone="rose" />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
            className="h-10 px-3 text-xs"
            aria-label="Refresh live attendance"
          >
            <RefreshCw size={14} className={query.isFetching ? "animate-spin" : ""} />
          </Button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        {query.isLoading ? (
          <div role="status" className="space-y-3 p-5">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="h-14 animate-pulse rounded-xl bg-slate-100" />
            ))}
            <span className="sr-only">Loading live attendance records…</span>
          </div>
        ) : null}

        {!query.isLoading && !query.isError ? (
          <div className="divide-y divide-slate-100 md:hidden">
            {filteredRows.map((row) => {
              const flagged = isRowFlagged(row);
              return (
                <button key={row.id} type="button" onClick={() => setSelectedRecord(row)} className="block w-full p-4 text-left transition hover:bg-blue-50/30">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-700 ring-1 ring-brand-100">
                        {initials(row.student?.full_name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">{row.student?.full_name ?? "Student"}</p>
                        <p className="truncate text-xs text-slate-500">{row.student?.student_id ?? "—"} · {row.event?.title ?? "Event"}</p>
                      </div>
                    </div>
                    <Badge tone={flagged ? "requires_review" : row.status}>{labelize(flagged ? "Requires Review" : row.status)}</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
                    <span className="tabular-nums">
                      Time in: {row.time_in_server_timestamp ? new Date(row.time_in_server_timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "—"}
                    </span>
                    <span className="font-bold text-brand-700">Inspect →</span>
                  </div>
                </button>
              );
            })}
            {!filteredRows.length ? <div className="p-10 text-center text-sm text-slate-500">No attendance records match your search or filter.</div> : null}
          </div>
        ) : null}

        {!query.isLoading && !query.isError ? (
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Time In</th>
                  <th className="px-5 py-3.5">Time Out</th>
                  <th className="px-5 py-3.5">GPS Offset</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map((row) => {
                  const isFlagged = isRowFlagged(row);

                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedRecord(row)}
                      className="cursor-pointer transition hover:bg-blue-50/30"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-700 ring-1 ring-brand-100">
                            {initials(row.student?.full_name)}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-slate-900">{row.student?.full_name ?? "Student"}</div>
                            <div className="text-xs font-medium text-slate-500 tabular-nums">{row.student?.student_id ?? "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="max-w-xs truncate font-medium text-slate-800">{row.event?.title ?? "—"}</div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-slate-600 tabular-nums">
                        {row.time_in_server_timestamp
                          ? new Date(row.time_in_server_timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-slate-600 tabular-nums">
                        {row.time_out_server_timestamp
                          ? new Date(row.time_out_server_timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-600 tabular-nums">
                        {row.time_in_distance != null ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-slate-700">
                            <MapPin size={11} className="text-brand-600" /> {Math.round(row.time_in_distance)} m
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={isFlagged ? "requires_review" : row.status}>
                          {labelize(isFlagged ? "Requires Review" : row.status)}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRecord(row);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-xs transition hover:border-brand-200 hover:bg-brand-50"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-sm text-slate-500">
                      No attendance records match your search or filter.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {/* Record Inspector Modal */}
      <Dialog.Root open={Boolean(selectedRecord)} onOpenChange={(open) => { if (!open) setSelectedRecord(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm" />
          {selectedRecord ? (
            <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close details"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 pr-8">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-sm font-extrabold text-white shadow-xs">
                  {initials(selectedRecord.student?.full_name)}
                </div>
                <div className="min-w-0">
                  <Dialog.Title className="truncate text-base font-extrabold text-slate-900">{selectedRecord.student?.full_name ?? "Student"}</Dialog.Title>
                  <Dialog.Description className="truncate text-xs text-slate-500">
                    {selectedRecord.student?.student_id} · {selectedRecord.event?.title}
                  </Dialog.Description>
                </div>
              </div>

              {isRowFlagged(selectedRecord) ? (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <ShieldAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">Flagged for manual verification</p>
                    <p className="mt-0.5 text-amber-800">{selectedRecord.verification_reason || "Review photo evidence and location metrics before resolving."}</p>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <span className="font-semibold text-slate-500">Verification Status</span>
                  <div className="mt-1.5">
                    <Badge tone={isRowFlagged(selectedRecord) ? "requires_review" : selectedRecord.status}>
                      {labelize(isRowFlagged(selectedRecord) ? "requires_review" : selectedRecord.status)}
                    </Badge>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <span className="font-semibold text-slate-500">GPS Offset / Accuracy</span>
                  <p className="mt-1.5 font-bold text-slate-900 tabular-nums">
                    {selectedRecord.time_in_distance != null ? `${Math.round(selectedRecord.time_in_distance)} m` : "N/A"}
                    {selectedRecord.time_in_accuracy != null ? ` (±${Math.round(selectedRecord.time_in_accuracy)} m)` : ""}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <span className="font-semibold text-slate-500">Time In</span>
                  <p className="mt-1.5 font-bold text-slate-900 tabular-nums">
                    {selectedRecord.time_in_server_timestamp ? new Date(selectedRecord.time_in_server_timestamp).toLocaleTimeString() : "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <span className="font-semibold text-slate-500">Device Check</span>
                  <p className="mt-1.5 truncate font-bold text-slate-900">
                    {selectedRecord.device_id ? "Registered Device" : "Standard Device"}
                  </p>
                </div>
              </div>

              {/* Photo evidence preview */}
              <div className="mt-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Submitted Photo Evidence</span>
                <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  {evidenceLoading ? (
                    <div role="status" className="flex aspect-video animate-pulse items-center justify-center text-xs text-slate-500">Loading photo evidence…</div>
                  ) : evidenceUrl ? (
                    <Image
                      src={evidenceUrl}
                      alt="Student Attendance Evidence"
                      width={480}
                      height={320}
                      className="aspect-video w-full object-cover"
                    />
                  ) : evidenceError ? (
                    <div role="alert" className="flex aspect-video items-center justify-center px-4 text-center text-xs text-rose-700">Photo evidence could not be loaded.</div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center text-xs text-slate-400">
                      No photo attached for this record
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
                {isRowFlagged(selectedRecord) ? (
                  <Button asChild className="h-9 text-xs">
                    <Link href="/admin/review-queue">
                      Resolve in Review Queue <ArrowRight size={14} />
                    </Link>
                  </Button>
                ) : null}
                <Button type="button" variant="outline" onClick={() => setSelectedRecord(null)} className="h-9 text-xs">
                  Close
                </Button>
              </div>
            </Dialog.Content>
          ) : null}
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function FilterTab({
  active,
  onClick,
  label,
  count,
  tone
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  tone: "slate" | "emerald" | "amber" | "rose";
}) {
  const activeColors = {
    slate: "bg-white text-slate-950 shadow-xs",
    emerald: "bg-white text-emerald-700 shadow-xs",
    amber: "bg-white text-amber-800 shadow-xs",
    rose: "bg-white text-rose-700 shadow-xs"
  }[tone];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 transition ${active ? `${activeColors} font-bold` : "hover:text-slate-900"}`}
    >
      <span>{label}</span>
      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${active ? "bg-slate-100 text-slate-700" : "bg-slate-200/70 text-slate-600"}`}>
        {count}
      </span>
    </button>
  );
}
