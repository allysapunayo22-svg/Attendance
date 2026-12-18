"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export interface CourseBreakdownPoint {
  course: string;
  verified: number;
  late: number;
  flagged: number;
}

export function CourseReportChart({ data }: { data: CourseBreakdownPoint[] }) {
  if (!data.length) return null;

  return (
    <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-xs">
      <CardHeader className="flex flex-col gap-2 border-b border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
            <BarChart3 size={17} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-950">Attendance Breakdown by Course</h2>
            <p className="text-xs text-slate-500">Live visualization of the currently filtered report records.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Verified</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Late</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Flagged</span>
        </div>
      </CardHeader>
      <CardContent className="px-3 pb-4 pt-4 sm:px-5">
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="course"
                tick={{ fill: "#475569", fontSize: 11, fontWeight: 700 }}
                axisLine={false}
                tickLine={false}
                dy={6}
              />
              <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "#f1f5f9" }}
                contentStyle={{
                  borderRadius: "14px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.10)",
                  fontSize: "12px",
                  fontWeight: 600
                }}
              />
              <Bar dataKey="verified" name="Verified" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
              <Bar dataKey="late" name="Late" stackId="a" fill="#fbbf24" />
              <Bar dataKey="flagged" name="Flagged" stackId="a" fill="#f43f5e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
