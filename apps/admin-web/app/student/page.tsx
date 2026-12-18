"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock3,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  QrCode,
  RefreshCw,
  ShieldCheck,
  UserRound
} from "lucide-react";
import { StudentEventCard } from "@/components/student/StudentEventCard";
import { StudentDashboardLoading, StudentError } from "@/components/student/StudentStates";
import { StudentStatusBadge } from "@/components/student/StudentStatusBadge";
import { useStudentAnnouncements, useStudentAttendance, useStudentEvents, useStudentProfile } from "@/components/student/hooks";
import { attendanceNeedsReview, formatDate, formatDateTime, formatTimeRange, getEventPhase, getEventSortTime, isResolvedAttendance } from "@/lib/student/format";

export default function StudentHomePage() {
  const profileQuery = useStudentProfile();
  const eventsQuery = useStudentEvents();
  const attendanceQuery = useStudentAttendance();
  const announcementsQuery = useStudentAnnouncements();
  const loading = profileQuery.isLoading || eventsQuery.isLoading || attendanceQuery.isLoading || announcementsQuery.isLoading;
  const hasError = profileQuery.isError || eventsQuery.isError || attendanceQuery.isError || announcementsQuery.isError;
  const refreshing = profileQuery.isFetching || eventsQuery.isFetching || attendanceQuery.isFetching || announcementsQuery.isFetching;

  async function refresh() {
    await Promise.all([profileQuery.refetch(), eventsQuery.refetch(), attendanceQuery.refetch(), announcementsQuery.refetch()]);
  }

  if (loading) return <StudentDashboardLoading />;
  if (hasError) return <div className="px-5 pt-6 lg:px-0"><StudentError message="Your student information could not be loaded. Check your connection and try again." retry={() => void refresh()} /></div>;

  const profile = profileQuery.data;
  const events = eventsQuery.data ?? [];
  const attendance = attendanceQuery.data ?? [];
  const announcements = announcementsQuery.data ?? [];
  const activeEvents = events.filter((event) => ["ongoing", "upcoming"].includes(getEventPhase(event))).sort((a, b) => getEventSortTime(a) - getEventSortTime(b));
  const nextEvent = activeEvents[0] ?? null;
  const nextEventAttendance = nextEvent ? attendance.find((row) => row.event_id === nextEvent.id) : null;
  const nextPhase = nextEvent ? getEventPhase(nextEvent) : null;
  const nextAction = !nextEventAttendance?.time_in_server_timestamp && !nextEventAttendance?.time_in_device_timestamp ? "Check in" : !nextEventAttendance?.time_out_server_timestamp && !nextEventAttendance?.time_out_device_timestamp ? "Check out" : "View details";
  const completedRequiredIds = new Set(events.filter((event) => event.requirement === "required" && getEventPhase(event) === "completed").map((event) => event.id));
  const attendedRequiredIds = new Set(attendance.filter((row) => completedRequiredIds.has(row.event_id) && isResolvedAttendance(row.status)).map((row) => row.event_id));
  const attended = attendedRequiredIds.size;
  const missed = Math.max(0, completedRequiredIds.size - attended);
  const reviewCount = attendance.filter((row) => attendanceNeedsReview(row.status)).length;
  const percentage = attended + missed === 0 ? null : Math.round((attended / (attended + missed)) * 100);
  const highlightedAnnouncements = [...announcements].sort((a, b) => {
    const priority = { urgent: 0, important: 1, normal: 2 };
    return priority[a.importance] - priority[b.importance] || new Date(b.publish_at).getTime() - new Date(a.publish_at).getTime();
  }).slice(0, 1);
  const firstName = profile?.full_name?.split(/\s+/)[0] || "Student";

  return (
    <div className="animate-fade-up">
      {/* Hero Student Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f2557] via-blue-800 to-blue-600 px-5 py-6 text-white shadow-elevated sm:px-6 sm:py-7 lg:rounded-3xl lg:px-8 lg:py-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-sky-400/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-indigo-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-[640px] lg:max-w-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-blue-200">Welcome back</p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-4xl">{firstName}</h1>
            </div>
            <button
              type="button"
              aria-label="Refresh dashboard"
              onClick={() => void refresh()}
              disabled={refreshing}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25 disabled:opacity-60"
            >
              <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-white backdrop-blur-sm">ID: {profile?.student_id ?? "Student"}</span>
            {profile?.year_level ? <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-blue-50 backdrop-blur-sm">Year {profile.year_level}</span> : null}
            {profile?.course ? <span className="rounded-full border border-white/15 bg-blue-950/30 px-3 py-1.5 text-blue-100">{profile.course.code}{profile.section ? ` · ${profile.section.name}` : ""}</span> : null}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[640px] space-y-5 px-4 pt-5 sm:px-6 lg:grid lg:max-w-none lg:grid-cols-12 lg:items-start lg:gap-5 lg:space-y-0 lg:px-0 lg:pt-6">
        {/* Smart Action Card */}
        <section aria-labelledby="smart-action-title" className="overflow-hidden rounded-3xl border border-blue-100/90 bg-white p-5 text-slate-900 shadow-card sm:p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-blue-700">
                {nextPhase === "ongoing" ? <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> : null}
                {nextPhase === "ongoing" ? "Ready for attendance" : nextEvent ? "Next event" : "Nothing scheduled yet"}
              </p>
              <h2 id="smart-action-title" className="mt-2 line-clamp-2 text-2xl font-black tracking-tight text-slate-950">
                {nextEvent?.title ?? "You are all caught up"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {nextEvent?.schedule
                  ? `${formatDate(nextEvent.schedule.starts_at, { weekday: "long" })} · ${formatTimeRange(nextEvent.schedule.starts_at, nextEvent.schedule.ends_at)}`
                  : "New events will appear here as soon as they are assigned."}
              </p>
            </div>
            {nextEvent ? (
              <StudentStatusBadge value={nextPhase ?? nextEvent.status} />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                <CalendarDays size={21} />
              </span>
            )}
          </div>

          {nextEvent ? (
            <div className="mt-4 space-y-2.5 rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5 text-xs">
              <p className="flex items-center gap-2 font-semibold text-slate-800">
                <MapPin size={15} className="shrink-0 text-blue-600" />
                {nextEvent.location?.venue_name ?? "Venue pending"}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-blue-100">
                  <ShieldCheck size={12} className="text-blue-600" />
                  {nextEvent.requirement === "required" ? "Required" : "Optional"}
                </span>
                {nextEvent.photo_required ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-blue-100">
                    <Camera size={12} className="text-blue-600" /> Selfie
                  </span>
                ) : null}
                {nextEvent.dynamic_qr_required ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-blue-100">
                    <QrCode size={12} className="text-blue-600" /> Dynamic QR
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="mt-5 flex gap-3">
            <Link
              href={nextEvent ? `/student/events/${nextEvent.id}` : "/student/events"}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-5 text-sm font-extrabold text-white shadow-glow transition hover:-translate-y-0.5 hover:from-blue-700 hover:to-blue-800"
            >
              {nextAction === "Check out" ? <LogOut size={18} /> : nextAction === "Check in" ? <LogIn size={18} /> : <CalendarDays size={18} />}
              {nextEvent ? nextAction : "Browse events"}
            </Link>
            {nextEvent ? (
              <Link
                href="/student/events"
                aria-label="View all events"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-700 transition hover:bg-blue-100"
              >
                <CalendarDays size={19} />
              </Link>
            ) : null}
          </div>
        </section>

        {/* Attendance Progress Card with Circular Ring */}
        <section aria-labelledby="progress-title" className="rounded-3xl border border-blue-100/90 bg-white p-5 shadow-card sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="progress-title" className="text-lg font-black text-slate-950">Attendance progress</h2>
            <span className="flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
              <CalendarDays size={13} className="text-blue-600" />
              {new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date())}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-4 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-white p-4 text-slate-900">
            <ProgressRing percentage={percentage} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">Standing</p>
                {reviewCount ? (
                  <StudentStatusBadge value="requires_review" />
                ) : (
                  <span className="inline-flex min-h-6 items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    Verified
                  </span>
                )}
              </div>
              <p className={`mt-2 flex items-start gap-1.5 text-xs font-bold leading-5 ${percentage != null && percentage < 75 ? "text-amber-800" : "text-blue-900"}`}>
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                <span>
                  {percentage == null
                    ? "No completed required events yet"
                    : percentage >= 75
                      ? "Good standing · Above 75% target"
                      : "Needs attention · Below 75% target"}
                </span>
              </p>
              <div className="mt-2.5 flex items-center gap-3 text-xs font-semibold text-slate-500 tabular-nums">
                <span className="text-emerald-700">{attended} attended</span>
                <span aria-hidden="true">·</span>
                <span className={missed > 0 ? "text-rose-600" : ""}>{missed} missed</span>
              </div>
            </div>
          </div>

          <Link
            href="/student/attendance"
            className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-full bg-blue-50 text-sm font-extrabold text-blue-800 ring-1 ring-blue-100 transition hover:bg-blue-100"
          >
            View full history <ArrowRight size={16} />
          </Link>
        </section>

        {/* Quick Actions Grid */}
        <section aria-labelledby="quick-actions-title" className="lg:col-span-12">
          <h2 id="quick-actions-title" className="mb-3 text-lg font-black text-slate-950">Quick actions</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <QuickAction href="/student/events" icon={CalendarDays} label="Events" subtitle={`${activeEvents.length} active`} tone="soft" />
            <QuickAction href="/student/attendance" icon={BarChart3} label="Progress" subtitle={`${attendance.length} records`} />
            <QuickAction href="/student/announcements" icon={Megaphone} label="Notices" subtitle={`${announcements.length} posted`} />
            <QuickAction href="/student/profile" icon={UserRound} label="Profile" subtitle="Account ID" />
          </div>
        </section>

        {nextEvent ? (
          <section aria-labelledby="next-event-title" className="lg:col-span-7">
            <SectionTitle id="next-event-title" title={nextPhase === "ongoing" ? "Today" : "Next event"} href="/student/events" linkLabel="See all" />
            <StudentEventCard event={nextEvent} />
          </section>
        ) : null}

        <section aria-labelledby="latest-attendance-title" className={nextEvent ? "lg:col-span-5" : "lg:col-span-12"}>
          <SectionTitle id="latest-attendance-title" title="Latest attendance" href="/student/attendance" linkLabel="See all" />
          {attendance.length ? (
            <div className="space-y-3">
              {attendance.slice(0, 2).map((row) => (
                <Link
                  key={row.id}
                  href={`/student/attendance/${row.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                    {row.time_out_server_timestamp || row.time_out_device_timestamp ? <LogOut size={18} /> : <LogIn size={18} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-slate-950">{row.event?.title ?? "Campus event"}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <Clock3 size={12} /> {formatDateTime(row.time_in_server_timestamp ?? row.time_in_device_timestamp)}
                    </p>
                  </div>
                  <StudentStatusBadge value={row.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex min-h-44 flex-col items-center justify-center rounded-3xl border border-dashed border-blue-200 bg-white p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                <CalendarCheck2 size={22} />
              </span>
              <p className="mt-3 font-bold text-slate-900">No attendance records yet</p>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">Your verified check-ins and check-outs will appear here.</p>
            </div>
          )}
        </section>

        {highlightedAnnouncements.length ? (
          <section aria-labelledby="announcement-title" className="lg:col-span-12">
            <SectionTitle id="announcement-title" title="Important announcements" href="/student/announcements" linkLabel="View all" />
            {highlightedAnnouncements.map((announcement) => (
              <article key={announcement.id} className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-blue-200 hover:shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-extrabold text-slate-950">{announcement.title}</h3>
                  <StudentStatusBadge value={announcement.importance} />
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{announcement.description}</p>
                <p className="mt-3 text-xs font-semibold text-slate-400">{formatDate(announcement.publish_at)}</p>
              </article>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  );
}

function ProgressRing({ percentage }: { percentage: number | null }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const value = percentage ?? 0;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
  const strokeColor = percentage == null ? "#94a3b8" : percentage >= 75 ? "#2563eb" : "#d97706";

  return (
    <div className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="#dbeafe" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-lg font-black tracking-tight text-slate-950 tabular-nums">
        {percentage == null ? "—" : `${percentage}%`}
      </span>
    </div>
  );
}

function QuickAction({ href, icon: Icon, label, subtitle, tone = "white" }: { href: string; icon: typeof BarChart3; label: string; subtitle: string; tone?: "soft" | "white" }) {
  return (
    <Link
      href={href}
      className={`group flex min-h-[78px] items-center gap-3 rounded-2xl border px-4 py-3 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-card ${
        tone === "soft" ? "border-blue-200/80 bg-blue-50/90 text-blue-950" : "border-slate-200/80 bg-white text-slate-900"
      }`}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs transition group-hover:scale-105 ${
        tone === "soft" ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-600 ring-1 ring-blue-100"
      }`}>
        <Icon size={18} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-extrabold">{label}</span>
        <span className="block truncate text-[11px] font-medium text-slate-500">{subtitle}</span>
      </span>
    </Link>
  );
}

function SectionTitle({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 id={id} className="text-lg font-black text-slate-950">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold text-blue-700 transition hover:bg-blue-50">
        {linkLabel} <ArrowRight size={13} />
      </Link>
    </div>
  );
}
