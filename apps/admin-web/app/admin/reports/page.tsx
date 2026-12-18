"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, ChevronDown, Download, X } from "lucide-react";
import { CourseReportChart, type CourseBreakdownPoint } from "@/components/admin/CourseReportChart";
import { Badge, labelize } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fetchAttendanceReport } from "@/lib/queries";
import { downloadCsv, downloadPdf } from "@/lib/export";

function localDateKey(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function displayDate(value?: string | null) {
  return value ? new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—";
}

export default function ReportsPage() {
  const query = useQuery({ queryKey: ["reports-attendance"], queryFn: fetchAttendanceReport });
  const [eventFilter, setEventFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const options = useMemo(() => {
    const data = query.data ?? [];
    return {
      events: Array.from(new Set(data.map((row) => row.event?.title).filter((value): value is string => Boolean(value)))).sort(),
      courses: Array.from(new Set(data.map((row) => row.student?.course?.code).filter((value): value is string => Boolean(value)))).sort(),
      sections: Array.from(new Set(data.map((row) => row.student?.section?.name).filter((value): value is string => Boolean(value)))).sort()
    };
  }, [query.data]);

  const sourceRows = useMemo(() => (query.data ?? []).filter((row) => {
    const rowDate = localDateKey(row.time_in_server_timestamp);
    return (eventFilter === "all" || row.event?.title === eventFilter)
      && (courseFilter === "all" || row.student?.course?.code === courseFilter)
      && (sectionFilter === "all" || row.student?.section?.name === sectionFilter)
      && (!dateFrom || rowDate >= dateFrom)
      && (!dateTo || rowDate <= dateTo);
  }), [query.data, eventFilter, courseFilter, sectionFilter, dateFrom, dateTo]);

  const rows = sourceRows.map((row) => ({
    event: row.event?.title ?? "",
    student: row.student?.full_name ?? "",
    student_id: row.student?.student_id ?? "",
    course: row.student?.course?.code ?? "",
    section: row.student?.section?.name ?? "",
    time_in: displayDate(row.time_in_server_timestamp),
    time_out: displayDate(row.time_out_server_timestamp),
    distance_meters: row.time_in_distance ?? "",
    status: row.status,
    flags: row.suspicious_flags?.join("; ") ?? ""
  }));

  const verifiedCount = rows.filter((row) => row.status === "verified" || row.status === "completed").length;
  const lateCount = rows.filter((row) => row.status === "late").length;
  const reviewCount = rows.filter((row) => row.status === "pending_verification" || row.status === "rejected" || Boolean(row.flags)).length;

  const courseBreakdown = useMemo<CourseBreakdownPoint[]>(() => {
    const map = new Map<string, CourseBreakdownPoint>();
    for (const row of sourceRows) {
      const course = row.student?.course?.code || "Unassigned";
      const current = map.get(course) ?? { course, verified: 0, late: 0, flagged: 0 };
      if (row.status === "pending_verification" || row.status === "rejected" || Boolean(row.suspicious_flags?.length)) {
        current.flagged += 1;
      } else if (row.status === "late") {
        current.late += 1;
      } else {
        current.verified += 1;
      }
      map.set(course, current);
    }
    return Array.from(map.values()).sort((a, b) => (b.verified + b.late + b.flagged) - (a.verified + a.late + a.flagged)).slice(0, 8);
  }, [sourceRows]);

  const hasFilters = eventFilter !== "all" || courseFilter !== "all" || sectionFilter !== "all" || dateFrom || dateTo;
  const disabled = query.isLoading || query.isError || rows.length === 0;
  const resetFilters = () => {
    setEventFilter("all"); setCourseFilter("all"); setSectionFilter("all"); setDateFrom(""); setDateTo("");
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5">
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div className="flex items-start gap-4">
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 sm:flex">
              <BarChart3 size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">Attendance Reports</h1>
              <p className="mt-1 text-sm text-slate-500">Filter the complete attendance register, review summary counts, and export CSV or PDF reports.</p>
            </div>
          </div>
          <details className="relative">
            <summary className={`flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl bg-gradient-to-b from-brand-600 to-brand-700 px-4 text-xs font-semibold text-white shadow-xs transition hover:from-brand-700 hover:to-brand-800 ${disabled ? "pointer-events-none opacity-50" : ""}`}>
              <Download size={15} /> Export <ChevronDown size={14} />
            </summary>
            <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              <button className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => downloadCsv("attendance-report.csv", rows)}>Export CSV file</button>
              <button className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => downloadPdf("attendance-report.pdf", "Attendance Report", rows)}>Export PDF document</button>
            </div>
          </details>
        </div>

        <div className="p-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <FilterSelect label="Event" value={eventFilter} onChange={setEventFilter} values={options.events} />
            <FilterSelect label="Course" value={courseFilter} onChange={setCourseFilter} values={options.courses} />
            <FilterSelect label="Section" value={sectionFilter} onChange={setSectionFilter} values={options.sections} />
            <label><span className="mb-1 block text-xs font-semibold text-slate-600">From</span><Input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} /></label>
            <label><span className="mb-1 block text-xs font-semibold text-slate-600">To</span><Input type="date" min={dateFrom} value={dateTo} onChange={(event) => setDateTo(event.target.value)} /></label>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 font-bold text-slate-700 tabular-nums">
                {query.isLoading ? "Loading…" : `${rows.length} of ${query.data?.length ?? 0} records`}
              </span>
              {!query.isLoading ? (
                <>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700 ring-1 ring-emerald-200/80 tabular-nums">{verifiedCount} verified</span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 font-bold text-amber-800 ring-1 ring-amber-200/80 tabular-nums">{lateCount} late</span>
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 font-bold text-rose-700 ring-1 ring-rose-200/80 tabular-nums">{reviewCount} flagged</span>
                </>
              ) : null}
            </div>
            {hasFilters ? <Button variant="outline" className="h-8 text-xs" onClick={resetFilters}><X size={13} /> Clear filters</Button> : null}
          </div>
        </div>
      </section>

      {!query.isLoading && !query.isError && courseBreakdown.length > 0 ? <CourseReportChart data={courseBreakdown} /> : null}

      <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-xs">
        <CardContent className="p-0">
          {query.isError ? <div role="alert" className="m-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">Attendance records could not be loaded. <button className="font-bold underline" onClick={() => void query.refetch()}>Try again</button></div> : null}
          {query.isLoading ? <div role="status" className="p-12 text-center text-sm text-slate-500">Loading the attendance register…</div> : null}
          {!query.isLoading && !query.isError ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-5 py-3.5">Event</th>
                    <th className="px-5 py-3.5">Course / section</th>
                    <th className="px-5 py-3.5">Time in</th>
                    <th className="px-5 py-3.5">Time out</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, index) => (
                    <tr key={`${row.student_id}-${row.event}-${index}`} className="transition hover:bg-blue-50/25">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{row.student || "Unknown student"}</p>
                        <p className="text-xs font-medium text-slate-500 tabular-nums">{row.student_id || "—"}</p>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-700">{row.event || "—"}</td>
                      <td className="px-5 py-3.5 text-slate-600">{[row.course, row.section].filter(Boolean).join(" / ") || "—"}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600 tabular-nums">{row.time_in}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600 tabular-nums">{row.time_out}</td>
                      <td className="px-5 py-3.5"><Badge tone={row.status}>{labelize(row.status)}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 ? <div className="p-12 text-center text-sm text-slate-500">No attendance records match these filters.</div> : null}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function FilterSelect({ label, value, onChange, values }: { label: string; value: string; onChange: (value: string) => void; values: string[] }) {
  return <label><span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm shadow-xs outline-none transition hover:border-slate-300 focus:border-brand-600 focus:ring-2 focus:ring-brand-100"><option value="all">All {label.toLowerCase()}s</option>{values.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>;
}
