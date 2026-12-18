import { ShieldAlert } from "lucide-react";
import { AttendanceReviewQueue } from "@/components/attendance/AttendanceReviewQueue";

export default function AttendanceReviewPage() {
  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5">
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-start gap-4 p-5 md:p-6">
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/80 sm:flex">
            <ShieldAlert size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">Attendance Review</h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Review submitted photos, location distance, GPS accuracy, QR verification, device checks, and suspicious flags before recording a final decision.
            </p>
          </div>
        </div>
      </section>
      <AttendanceReviewQueue />
    </div>
  );
}
