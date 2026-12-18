import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Camera, Clock3, FileCheck2, Home, MapPin, ShieldCheck, UserRound } from "lucide-react";

const items = [
  { icon: MapPin, title: "Why location is collected", body: "Location verifies that an attendance submission was made inside the approved event area." },
  { icon: Camera, title: "Why photos are collected", body: "Live photos help authorized administrators confirm that the student personally submitted the attendance record." },
  { icon: Clock3, title: "When location is collected", body: "ClickIn requests location only while checking event eligibility, checking in, checking out, or refreshing attendance requirements. It does not continuously track students." },
  { icon: UserRound, title: "Who can review evidence", body: "Authorized administrators can review attendance evidence when verifying, correcting, or auditing an attendance record." },
  { icon: ShieldCheck, title: "Evidence protection", body: "Attendance evidence is stored privately and is governed by the event's configured retention period and access controls." },
  { icon: FileCheck2, title: "Corrections and questions", body: "Students can contact the CBEA office when their identity details are incorrect or an attendance result needs review." }
];

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh bg-gradient-to-b from-blue-50 via-[#f7f9fc] to-white px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link href="/register" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-blue-200/80 bg-white px-3.5 text-sm font-semibold text-blue-700 shadow-xs transition hover:bg-blue-50">
              <ArrowLeft size={16} /> Back to registration
            </Link>
            <Link href="/" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-900">
              <Home size={15} /> Home
            </Link>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 shadow-xs">
            <Image src="/logo.png" alt="ClickIn" width={22} height={22} className="h-5 w-5 rounded-md object-contain" />
            <span className="text-xs font-extrabold tracking-tight text-slate-900">ClickIn · CSU CBEA</span>
          </div>
        </div>

        <header className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0f2557] via-blue-900 to-blue-700 p-7 text-white shadow-elevated sm:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sky-400/20 blur-3xl" />
          <p className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-blue-100">
            <ShieldCheck size={13} /> ClickIn Student Attendance
          </p>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Attendance privacy notice</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100/90 sm:text-base">
            ClickIn collects attendance information only to establish event eligibility, record attendance, and support authorized review. No continuous background tracking is performed.
          </p>
        </header>

        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          {items.map(({ icon: Icon, title, body }, index) => (
            <article
              key={title}
              className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 transition group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600">
                  <Icon size={20} />
                </span>
                <span className="text-xs font-black text-slate-300">0{index + 1}</span>
              </div>
              <h2 className="mt-4 text-base font-extrabold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
            </article>
          ))}
        </section>

        <footer className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 px-5 py-4 text-xs text-blue-900 sm:flex-row">
          <p className="font-medium">Questions about attendance records or data handling? Reach out to the CSU CBEA Office.</p>
          <Link href="/login" className="shrink-0 font-extrabold text-blue-700 hover:underline">
            Sign in to ClickIn →
          </Link>
        </footer>
      </div>
    </main>
  );
}
