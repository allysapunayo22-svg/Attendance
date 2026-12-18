"use client";

import { useState } from "react";
import { ClipboardCheck, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LiveAttendanceTable } from "@/components/attendance/LiveAttendanceTable";
import { DynamicQrPanel } from "@/components/attendance/DynamicQrPanel";

export default function LiveAttendancePage() {
  const [showQr, setShowQr] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5">
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div className="flex items-start gap-4">
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 sm:flex">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">Live Attendance</h1>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Realtime
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                Monitor incoming check-ins in real time and open any record to inspect photo evidence and verification signals.
              </p>
            </div>
          </div>
          <Button variant={showQr ? "default" : "outline"} onClick={() => setShowQr((current) => !current)} className="h-10 shrink-0">
            <QrCode size={16} />{showQr ? "Hide event QR" : "Show event QR"}
          </Button>
        </div>
      </section>
      {showQr ? <DynamicQrPanel /> : null}
      <LiveAttendanceTable />
    </div>
  );
}
