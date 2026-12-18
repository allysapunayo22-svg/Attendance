"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export interface TrendPoint {
  dateKey: string;
  label: string;
  verified: number;
  late: number;
  flagged: number;
  total: number;
}

export function AttendanceTrendChart({ data, loading }: { data: TrendPoint[]; loading: boolean }) {
  const total7Days = data.reduce((sum, item) => sum + item.total, 0);

  return (
    <Card className="overflow-hidden rounded-2xl border-slate-200/90 shadow-xs">
      <CardHeader className="flex flex-col gap-3 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
            <TrendingUp size={17} />
          </span>
          <div>
            <h2 className="font-bold text-slate-950">7-Day Attendance Activity</h2>
            <p className="text-xs text-slate-500">
              {loading ? "Loading weekly trend…" : `${total7Days} total check-in${total7Days === 1 ? "" : "s"} recorded over the last 7 days`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Verified</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Late</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Flagged</span>
        </div>
      </CardHeader>
      <CardContent className="px-3 pb-4 pt-4 sm:px-5">
        {loading ? (
          <div className="h-60 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="clickinVerifiedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="clickinLateFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#64748b", fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "14px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.10)",
                    fontSize: "12px",
                    fontWeight: 600
                  }}
                />
                <Area type="monotone" dataKey="verified" name="Verified" stroke="#2563eb" strokeWidth={2.5} fill="url(#clickinVerifiedFill)" activeDot={{ r: 5 }} />
                <Area type="monotone" dataKey="late" name="Late" stroke="#f59e0b" strokeWidth={2} fill="url(#clickinLateFill)" />
                <Area type="monotone" dataKey="flagged" name="Flagged" stroke="#f43f5e" strokeWidth={2} fill="none" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
