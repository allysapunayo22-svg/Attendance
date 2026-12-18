import Link from "next/link";
import type { Event } from "@attendance/types";
import { ArrowRight, CalendarDays, Clock3, MapPin, ShieldCheck } from "lucide-react";
import { formatDate, formatTimeRange, getEventPhase } from "@/lib/student/format";
import { StudentStatusBadge } from "./StudentStatusBadge";

export function StudentEventCard({ event, compact = false }: { event: Event; compact?: boolean }) {
  const phase = getEventPhase(event);
  const startsAt = event.schedule?.starts_at ? new Date(event.schedule.starts_at) : null;
  const day = startsAt ? startsAt.getDate() : "—";
  const month = startsAt ? new Intl.DateTimeFormat(undefined, { month: "short" }).format(startsAt) : "TBD";

  return (
    <Link
      href={`/student/events/${event.id}`}
      className={`group block overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card ${compact ? "p-3.5" : "p-4"}`}
    >
      <div className="flex gap-4">
        <div className="relative flex w-[80px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-blue-600 to-blue-700 px-2 py-4 text-white shadow-sm">
          <CalendarDays size={15} className="absolute left-2.5 top-2.5 text-blue-200/80" />
          <span className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-100">{month}</span>
          <span className="text-3xl font-black leading-none tabular-nums">{day}</span>
          <span className="mt-2 max-w-full truncate rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
            {event.type.replace(/_/g, " ")}
          </span>
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-blue-700">
                {event.requirement === "required" ? "Required event" : "Optional event"}
              </p>
              <h2 className="mt-1 line-clamp-2 text-base font-black leading-5 text-slate-950 transition group-hover:text-blue-700 sm:text-lg">
                {event.title}
              </h2>
            </div>
            <StudentStatusBadge value={phase} />
          </div>
          <div className="mt-3 space-y-2 text-xs font-medium text-slate-600">
            <p className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                <Clock3 size={13} />
              </span>
              <span className="truncate">{formatDate(event.schedule?.starts_at, { weekday: "short" })} · {formatTimeRange(event.schedule?.starts_at, event.schedule?.ends_at)}</span>
            </p>
            <p className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                <MapPin size={13} />
              </span>
              <span className="truncate">{event.location?.venue_name ?? "Venue pending"}</span>
            </p>
          </div>
        </div>
      </div>
      <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <span className="flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200/70">
          <ShieldCheck size={13} className="text-blue-600" /> {event.dynamic_qr_required ? "QR required" : "Standard verification"}
        </span>
        <span className="flex items-center gap-1 text-xs font-extrabold text-blue-700">
          Details <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
