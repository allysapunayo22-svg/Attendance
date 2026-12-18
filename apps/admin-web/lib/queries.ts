"use client";

import { supabase } from "./supabase";

export async function fetchDashboardStats() {
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const [upcoming, ongoing, pending, todayEvents] = await Promise.all([
    supabase.from("events").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("events").select("id", { count: "exact", head: true }).eq("status", "ongoing"),
    supabase.from("attendance_sessions").select("id", { count: "exact", head: true }).or("status.eq.pending_verification,sync_status.eq.requires_review"),
    supabase.from("event_schedules").select("id,event_date,starts_at,ends_at,event:events(id,title,status)").eq("event_date", todayKey).order("starts_at", { ascending: true })
  ]);

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const startOfSevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);

  const [todayResult, weekResult] = await Promise.all([
    supabase
      .from("attendance_sessions")
      .select("id,status,sync_status,updated_at,time_in_server_timestamp,student:student_profiles(full_name,student_id),event:events(title)")
      .gte("created_at", startOfToday.toISOString())
      .lt("created_at", startOfTomorrow.toISOString()),
    supabase
      .from("attendance_sessions")
      .select("created_at,status,sync_status")
      .gte("created_at", startOfSevenDaysAgo.toISOString())
      .lt("created_at", startOfTomorrow.toISOString())
  ]);

  if (todayResult.error) throw todayResult.error;
  if (weekResult.error) throw weekResult.error;
  const countErrors = [upcoming.error, ongoing.error, pending.error, todayEvents.error].filter(Boolean);
  if (countErrors[0]) throw countErrors[0];

  const todayRows = todayResult.data ?? [];
  const weekRows = weekResult.data ?? [];

  const trendMap = new Map<string, { dateKey: string; label: string; verified: number; late: number; flagged: number; total: number }>();
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const label = day.toLocaleDateString([], { weekday: "short", day: "numeric" });
    trendMap.set(key, { dateKey: key, label, verified: 0, late: 0, flagged: 0, total: 0 });
  }
  for (const row of weekRows) {
    if (!row.created_at) continue;
    const d = new Date(row.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const bucket = trendMap.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    if (row.status === "pending_verification" || row.sync_status === "requires_review" || row.status === "rejected") {
      bucket.flagged += 1;
    } else if (row.status === "late") {
      bucket.late += 1;
    } else if (["verified", "completed", "time_in_recorded", "excused"].includes(row.status)) {
      bucket.verified += 1;
    }
  }

  const resolved = todayRows.filter((row) => ["verified", "completed", "time_in_recorded", "late", "excused"].includes(row.status)).length;
  const resolutionRate = todayRows.length ? Math.round((resolved / todayRows.length) * 100) : 0;
  return {
    upcomingEvents: upcoming.count ?? 0,
    ongoingEvents: ongoing.count ?? 0,
    attendanceToday: todayRows.length,
    present: todayRows.filter((row) => ["verified", "completed", "time_in_recorded"].includes(row.status)).length,
    late: todayRows.filter((row) => row.status === "late").length,
    absent: todayRows.filter((row) => row.status === "missed").length,
    pendingReviews: pending.count ?? 0,
    resolutionRate,
    todayEvents: todayEvents.data ?? [],
    weeklyTrend: Array.from(trendMap.values()),
    recentActivity: [...todayRows].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()).slice(0, 6)
  };
}

export async function fetchEvents() {
  const { data, error } = await supabase
    .from("events")
    .select("*, schedule:event_schedules(*), location:event_locations(*), registrations:event_registrations(count), attendance:attendance_sessions(status)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function fetchEventsPage(pageIndex: number, pageSize: number) {
  const from = pageIndex * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from("events")
    .select("*, schedule:event_schedules(*), location:event_locations(*), registrations:event_registrations(count), attendance:attendance_sessions(status)", { count: "exact" })
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw error;
  return { rows: data ?? [], count: count ?? 0 };
}

export async function fetchLiveAttendance() {
  const { data, error } = await supabase
    .from("attendance_sessions")
    .select("*, student:student_profiles(full_name,student_id), event:events(title)")
    .order("updated_at", { ascending: false })
    .limit(100);

  if (error) throw error;
  return data ?? [];
}

export async function fetchAttendanceReport() {
  const pageSize = 1000;
  const rows: Awaited<ReturnType<typeof fetchLiveAttendance>> = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("attendance_sessions")
      .select("*, student:student_profiles(full_name,student_id,course:courses(code,name),section:sections(name)), event:events(title)")
      .order("updated_at", { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) throw error;
    rows.push(...((data ?? []) as typeof rows));
    if (!data || data.length < pageSize) break;
  }

  return rows;
}

export async function fetchStudents() {
  const { data, error } = await supabase
    .from("student_profiles")
    .select("*, course:courses(code,name), section:sections(name)")
    .order("full_name", { ascending: true });

  if (error) throw error;
  return data ?? [];
}
