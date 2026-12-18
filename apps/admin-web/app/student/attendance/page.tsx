"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarCheck2, ChevronRight, Clock3, Search } from "lucide-react";
import { StudentPageHeader } from "@/components/student/StudentPageHeader";
import { StudentRefreshButton } from "@/components/student/StudentRefreshButton";
import { StudentEmpty, StudentError, StudentPageLoading } from "@/components/student/StudentStates";
import { StudentStatusBadge } from "@/components/student/StudentStatusBadge";
import { useStudentAttendance } from "@/components/student/hooks";
import { attendanceNeedsReview, formatDateTime, isResolvedAttendance } from "@/lib/student/format";
import { OfflineAttendanceQueue } from "@/components/student/pwa/OfflineAttendanceQueue";

const filters = ["all", "resolved", "review", "late", "missed"] as const;
type AttendanceFilter = (typeof filters)[number];

export default function StudentAttendancePage() {
  const query = useStudentAttendance();
  const [filter, setFilter] = useState<AttendanceFilter>("all");
  const [search, setSearch] = useState("");
  const rows = useMemo(() => query.data ?? [], [query.data]);
  const filtered = useMemo(() => {
    const value = search.trim().toLowerCase();
    return rows.filter((row) => {
      const filterMatch = filter === "all" || (filter === "resolved" && isResolvedAttendance(row.status)) || (filter === "review" && attendanceNeedsReview(row.status)) || row.status === filter;
      return filterMatch && (!value || `${row.event?.title ?? "event"} ${row.status}`.toLowerCase().includes(value));
    });
  }, [filter, rows, search]);

  if (query.isLoading) return <StudentPageLoading title="Attendance" description="Loading your server attendance history" />;
  if (query.isError) return <StudentError message="Your attendance records could not be loaded from the server." retry={() => void query.refetch()} />;

  return (
    <div className="space-y-5">
      <StudentPageHeader title="Attendance" description={`${rows.length} authoritative server record${rows.length === 1 ? "" : "s"}`} action={<StudentRefreshButton refreshing={query.isFetching} onRefresh={() => void query.refetch()} />} />
      <OfflineAttendanceQueue />
      <div className="grid grid-cols-3 gap-3"><Metric label="Total" value={rows.length} tone="blue" /><Metric label="Resolved" value={rows.filter((row) => isResolvedAttendance(row.status)).length} tone="green" /><Metric label="Review" value={rows.filter((row) => attendanceNeedsReview(row.status)).length} tone="amber" /></div>
      <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs"><label className="relative block"><span className="sr-only">Search attendance history</span><Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search event or status" className="min-h-12 w-full rounded-full border border-slate-200 bg-slate-50/80 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" /></label><div className="flex gap-2 overflow-x-auto pb-1">{filters.map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item} className={`min-h-9 shrink-0 rounded-full px-4 text-xs font-bold capitalize transition ${filter === item ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-xs" : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700"}`}>{item}</button>)}</div></div>
      {filtered.length ? <div className="space-y-3">{filtered.map((row) => <Link key={row.id} href={`/student/attendance/${row.id}`} className="group flex items-center gap-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card sm:p-5"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 transition group-hover:bg-blue-600 group-hover:text-white"><CalendarCheck2 size={21} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-extrabold text-slate-950">{row.event?.title ?? "Campus event"}</h2><StudentStatusBadge value={row.status} /></div><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500"><span className="flex items-center gap-1"><Clock3 size={13} /> Time in: {formatDateTime(row.time_in_server_timestamp ?? row.time_in_device_timestamp)}</span>{row.time_out_server_timestamp || row.time_out_device_timestamp ? <span>Time out: {formatDateTime(row.time_out_server_timestamp ?? row.time_out_device_timestamp)}</span> : null}</div></div><ChevronRight className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" size={18} /></Link>)}</div> : <StudentEmpty icon={CalendarCheck2} title="No attendance records" description={search || filter !== "all" ? "Try another search or filter." : "Authoritative records will appear after an attendance submission reaches the server."} />}
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: number; tone: "blue" | "green" | "amber" }) {
  const accent = tone === "green" ? "text-emerald-700 bg-emerald-50/50 border-emerald-100" : tone === "amber" ? "text-amber-700 bg-amber-50/50 border-amber-100" : "text-blue-700 bg-blue-50/50 border-blue-100";
  return <div className={`rounded-3xl border p-3.5 text-center shadow-xs sm:p-4 ${accent}`}><p className="text-2xl font-black tabular-nums">{value}</p><p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:text-xs">{label}</p></div>;
}
