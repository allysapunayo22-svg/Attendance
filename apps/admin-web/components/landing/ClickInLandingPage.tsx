import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarCheck2,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  History,
  LocateFixed,
  LockKeyhole,
  MapPinCheck,
  Megaphone,
  MonitorSmartphone,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UserRoundCheck,
  WifiOff
} from "lucide-react";

const navigation = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About", href: "#about" }
];

const corePillars = [
  {
    icon: CalendarCheck2,
    tag: "Schedule",
    accent: "from-blue-600 to-indigo-600",
    title: "Assigned Events",
    description: "See the campus events assigned to your account and their active check-in and check-out windows."
  },
  {
    icon: QrCode,
    tag: "Dynamic Code",
    accent: "from-sky-500 to-blue-600",
    title: "QR Attendance",
    description: "Scan rotating, time-bound event QR codes directly in the browser as part of attendance verification."
  },
  {
    icon: LocateFixed,
    tag: "PostGIS Zone",
    accent: "from-blue-600 to-cyan-600",
    title: "GPS / Geofencing",
    description: "Confirm that attendance is submitted inside an approved campus event radius or polygon zone."
  },
  {
    icon: Camera,
    tag: "Live Capture",
    accent: "from-indigo-600 to-blue-700",
    title: "Selfie / Camera Verification",
    description: "Capture live attendance photo evidence directly from your phone or browser when required."
  }
];

const platformFeatures = [
  { icon: Clock3, title: "Check-In and Check-Out", description: "Complete both attendance actions through one clear, guided workflow." },
  { icon: History, title: "Attendance History", description: "Review authoritative attendance records, timestamps, and verification status." },
  { icon: MapPinCheck, title: "Attendance Progress", description: "Understand your current standing across completed required events." },
  { icon: Megaphone, title: "Announcements", description: "Read general and event-specific notices available to your account." },
  { icon: Bell, title: "Notifications", description: "Receive attendance decisions, schedule changes, and event reminders." },
  { icon: WifiOff, title: "Offline Support / Sync", description: "Queue eligible attendance attempts offline and sync safely after reconnecting." },
  { icon: MonitorSmartphone, title: "Device Registration", description: "Register and verify the browser or device used for secure attendance." },
  { icon: LockKeyhole, title: "Password Recovery", description: "Recover access through the existing secure email-based reset flow." },
  { icon: Download, title: "PWA / Add to Home Screen", description: "Install ClickIn for fast standalone access on supported phones and computers." }
];

const steps = [
  {
    icon: CalendarCheck2,
    title: "Find Your Event",
    description: "Open ClickIn and view the campus events assigned to your student account with live windows.",
    chips: ["Assigned schedule", "Venue & radius"]
  },
  {
    icon: QrCode,
    title: "Mark Attendance",
    description: "Scan the dynamic QR code, confirm your GPS location inside the zone, and capture required evidence.",
    chips: ["QR scan", "GPS check", "Live photo"]
  },
  {
    icon: History,
    title: "Track Attendance",
    description: "Monitor verified records, required event progress, announcements, and instant status updates.",
    chips: ["Verified status", "Offline sync"]
  }
];

const mobileFeatures = [
  { icon: QrCode, label: "QR Attendance", description: "Scan QR codes to mark attendance." },
  { icon: LocateFixed, label: "GPS Verification", description: "Ensure you’re at the event location." },
  { icon: Camera, label: "Camera Evidence", description: "Capture a selfie when required." },
  { icon: History, label: "Attendance History", description: "View your past attendance records." },
  { icon: WifiOff, label: "Offline Sync", description: "Works offline and syncs automatically." }
];

const trustHighlights = [
  { icon: ShieldCheck, label: "CBEA Roster Verified" },
  { icon: LocateFixed, label: "Server Geofence Check" },
  { icon: LockKeyhole, label: "Private Evidence Storage" },
  { icon: Download, label: "Offline-Ready PWA" }
];

export function ClickInLandingPage() {
  return (
    <div className="h-dvh overflow-hidden bg-white text-slate-950 md:min-h-dvh md:h-auto md:overflow-visible">
      <header className="absolute inset-x-0 top-0 z-50 border-b border-transparent bg-transparent pt-[env(safe-area-inset-top)] md:sticky md:border-blue-100/90 md:bg-white/85 md:pt-0 md:shadow-[0_1px_18px_rgba(15,23,42,0.05)] md:backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="#home" className="group flex items-center gap-2.5" aria-label="ClickIn home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/85 p-1 shadow-xs ring-1 ring-blue-100/90 backdrop-blur-md transition group-hover:scale-[1.03] md:bg-blue-50/70">
              <Image src="/logo.png" alt="" width={38} height={38} className="h-8 w-8 rounded-lg object-contain" priority />
            </span>
            <span className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight text-blue-950 md:text-slate-950">ClickIn</span>
              <span className="hidden rounded-full border border-blue-200/80 bg-blue-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-blue-700 lg:inline-flex">
                CSU · CBEA
              </span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 rounded-full border border-slate-200/70 bg-slate-50/80 p-1 md:flex">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-blue-700 hover:shadow-xs"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/register"
              className="hidden min-h-10 items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 text-sm font-bold text-blue-700 shadow-xs transition hover:border-blue-300 hover:bg-blue-50 md:inline-flex"
            >
              <UserPlus size={16} /> Register
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-blue-400/40 bg-gradient-to-r from-sky-500 to-blue-600 px-4 text-sm font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.28)] transition hover:from-sky-600 hover:to-blue-700 md:border-transparent md:bg-gradient-to-r md:from-blue-600 md:to-blue-700 md:hover:from-blue-700 md:hover:to-blue-800"
            >
              <UserRoundCheck size={17} /> Login
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Mobile Viewport-Fit Experience */}
        <section id="home" className="relative h-dvh overflow-hidden bg-blue-50 md:hidden">
          <Image src="/homepage.png" alt="" fill priority sizes="100vw" className="object-cover object-center" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(239,246,255,0.72)_0%,rgba(239,246,255,0.52)_55%,rgba(219,234,254,0.08)_78%),linear-gradient(180deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0)_48%,rgba(15,23,42,0.12)_100%)]"
          />
          <div className="relative z-10 h-full px-4 pt-[calc(5rem+env(safe-area-inset-top))] text-blue-950">
            <div className="max-w-[90%]">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/80 bg-white/70 px-3 py-1.5 text-[clamp(0.65rem,2.8vw,0.78rem)] font-bold text-blue-700 shadow-sm backdrop-blur-md">
                <Sparkles size={13} className="shrink-0" /> A Smarter Way to Track Student Attendance
              </p>
              <h1 className="mt-[clamp(0.65rem,2vh,1rem)] max-w-[18.5rem] text-[clamp(2rem,9.8vw,2.65rem)] font-black leading-[0.98] tracking-[-0.04em]">
                Smart Student Attendance{" "}
                <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent">Made Easy</span>
              </h1>
              <p className="mt-[clamp(0.55rem,1.7vh,0.8rem)] max-w-[16rem] text-[clamp(0.75rem,3.5vw,0.9rem)] font-medium leading-[1.35] text-blue-950/85">
                Access events, securely mark attendance, and track your records in one reliable platform.
              </p>
              <div className="mt-[clamp(0.65rem,2vh,1rem)] flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex min-h-11 min-w-40 items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 text-sm font-extrabold text-white shadow-[0_10px_26px_rgba(37,99,235,0.34)] transition hover:from-sky-600 hover:to-blue-700 active:scale-[0.98]"
                >
                  Get Started <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-20 rounded-[1.6rem] border border-white/85 bg-blue-50/80 p-2.5 shadow-[0_18px_50px_rgba(15,23,42,0.2)] backdrop-blur-xl">
            <div className="flex items-end justify-between px-1 pb-1.5">
              <div>
                <h2 className="text-lg font-black leading-none tracking-tight text-blue-950">Student Essentials</h2>
                <p className="mt-1 text-[11px] font-medium text-blue-950/65">All the features you need in one place.</p>
              </div>
              <Link href="/register" className="text-[11px] font-extrabold text-blue-700">
                Register →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {mobileFeatures.map(({ icon: Icon, label, description }, index) => (
                <Link
                  key={label}
                  href="/login"
                  className={`flex h-[clamp(2.65rem,7.4vh,3.1rem)] items-center gap-2 overflow-hidden rounded-2xl border border-white/95 bg-white/88 px-2 shadow-sm transition active:scale-[0.99] ${
                    index === mobileFeatures.length - 1 ? "col-span-2" : ""
                  }`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 ring-1 ring-blue-200/70">
                    <Icon size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[clamp(0.65rem,2.9vw,0.78rem)] font-extrabold leading-tight text-blue-950">{label}</span>
                    <span className="mt-0.5 line-clamp-2 text-[clamp(0.48rem,2vw,0.6rem)] leading-[1.15] text-blue-950/65">{description}</span>
                  </span>
                  <ChevronRight size={14} className="shrink-0 text-blue-400" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Desktop Hero */}
        <section className="relative hidden scroll-mt-24 overflow-hidden bg-gradient-to-b from-blue-50 via-[#eff6ff] to-white md:block">
          <div aria-hidden="true" className="bg-dot-grid pointer-events-none absolute inset-0 opacity-60" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sky-200/45 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-12 h-[420px] w-[420px] rounded-full bg-blue-200/45 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl grid-cols-[0.95fr_1.05fr] items-center gap-10 px-6 py-16 lg:gap-14 lg:px-8 lg:py-24">
            <div className="animate-fade-up max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-xs backdrop-blur-sm">
                <ShieldCheck size={15} className="text-blue-600" />
                A Smarter Way to Track Student Attendance
              </p>
              <h1 className="mt-6 text-5xl font-black leading-[1.04] tracking-[-0.035em] text-slate-950 lg:text-[3.65rem]">
                Smart Student Attendance{" "}
                <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-sky-500 bg-clip-text text-transparent">Made Easy</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
                ClickIn helps students easily access events, mark attendance, verify location, scan QR codes, submit required evidence, and monitor attendance history in one secure platform.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/login"
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 text-sm font-bold text-white shadow-glow transition hover:-translate-y-0.5 hover:from-blue-700 hover:to-blue-800"
                >
                  Get Started <ArrowRight size={17} />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 text-sm font-bold text-slate-800 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/60"
                >
                  <UserPlus size={16} className="text-blue-600" /> Create Student Account
                </Link>
              </div>

              <div className="mt-10 grid max-w-xl grid-cols-3 gap-3 border-t border-blue-200/60 pt-7">
                <Highlight icon={UserRoundCheck} title="For Students" subtitle="CBEA Roster" />
                <Highlight icon={ShieldCheck} title="Secure & Reliable" subtitle="Server Verified" />
                <Highlight icon={WifiOff} title="Offline Ready" subtitle="Auto Sync PWA" />
              </div>
            </div>

            <div className="relative">
              <div aria-hidden="true" className="absolute -inset-6 rounded-[2.75rem] bg-gradient-to-tr from-blue-200/70 via-sky-100/60 to-indigo-200/50 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/90 bg-white p-2.5 shadow-elevated">
                <div className="relative aspect-[3/2] overflow-hidden rounded-[1.4rem] border border-blue-100 bg-blue-50">
                  <Image src="/homepage.png" alt="ClickIn location-based student attendance" fill priority sizes="58vw" className="object-cover object-center" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/25" />

                  {/* Floating Verification Telemetry Chips */}
                  <div className="animate-float-gentle absolute left-4 top-4 flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white/90 px-3.5 py-2.5 shadow-lg backdrop-blur-md">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <LocateFixed size={16} />
                    </span>
                    <div>
                      <p className="text-[11px] font-extrabold leading-tight text-slate-900">Geofence Verified</p>
                      <p className="text-[10px] font-semibold text-emerald-700">Inside approved campus zone</p>
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border border-white/75 bg-white/92 px-4 py-3 shadow-lg backdrop-blur-md">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                        <CheckCircle2 size={18} />
                      </span>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">Multi-Factor Attendance Ready</p>
                        <p className="text-[11px] font-medium text-slate-500">Dynamic QR · GPS Accuracy · Live Photo Evidence</p>
                      </div>
                    </div>
                    <span className="hidden shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-700 ring-1 ring-blue-200 xl:inline-flex">
                      PostGIS
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Desktop Features */}
        <section id="features" className="hidden scroll-mt-24 bg-white py-16 md:block sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Student features"
              title="Everything Students Need in One Platform"
              description="From finding an assigned event to reviewing the final attendance record, ClickIn keeps every student action clear and accessible."
            />

            {/* 4 Featured Core Pillars */}
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {corePillars.map(({ icon: Icon, tag, accent, title, description }) => (
                <article
                  key={title}
                  className="group relative overflow-hidden rounded-3xl border border-blue-100/90 bg-gradient-to-b from-blue-50/60 via-white to-white p-6 shadow-card transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-elevated"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-white shadow-sm`}>
                      <Icon size={22} />
                    </span>
                    <span className="rounded-full border border-blue-200/80 bg-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-blue-700">
                      {tag}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-extrabold tracking-tight text-slate-950">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                </article>
              ))}
            </div>

            {/* 9 Balanced Platform Capabilities (3x3 — zero orphans) */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {platformFeatures.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/25 hover:shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 transition group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600">
                    <Icon size={20} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-slate-950">{title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="relative hidden scroll-mt-24 overflow-hidden border-y border-blue-100 bg-gradient-to-b from-blue-50/85 to-slate-50/70 py-16 md:block sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Simple and secure"
              title="How ClickIn Works"
              description="Complete verified campus attendance in three straightforward steps."
            />
            <div className="relative mt-12 grid gap-6 md:grid-cols-3">
              <div aria-hidden="true" className="absolute left-[16.7%] right-[16.7%] top-12 hidden h-0.5 bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200 md:block" />
              {steps.map(({ icon: Icon, title, description, chips }, index) => (
                <article
                  key={title}
                  className="relative flex flex-col rounded-3xl border border-blue-100/90 bg-white p-7 shadow-card transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-elevated"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-glow">
                      <Icon size={24} />
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-xs font-black text-blue-700">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-black tracking-tight text-slate-950">{title}</h3>
                  <p className="mt-2.5 flex-1 text-sm leading-6 text-slate-600">{description}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
                    {chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full border border-blue-100 bg-blue-50/70 px-2.5 py-1 text-[11px] font-bold text-blue-700"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* About & CTA */}
        <section id="about" className="hidden scroll-mt-24 bg-white py-16 md:block sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0f2557] via-blue-900 to-blue-700 px-6 py-12 text-center text-white shadow-elevated sm:px-12 sm:py-16">
              <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />

              <div className="relative">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-100 backdrop-blur-sm">
                  <ShieldCheck size={14} /> ClickIn Student Attendance
                </p>
                <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Ready to Use ClickIn?</h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-blue-100/90 sm:text-base">
                  Access your assigned campus events, mark attendance with confidence, and review verified records anytime.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/login"
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-blue-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50"
                  >
                    Login or Register <ArrowRight size={17} />
                  </Link>
                  <Link
                    href="/privacy"
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    Attendance Privacy Notice
                  </Link>
                </div>

                <div className="mx-auto mt-9 grid max-w-3xl grid-cols-2 gap-2.5 border-t border-white/15 pt-7 sm:grid-cols-4">
                  {trustHighlights.map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-blue-50 backdrop-blur-sm">
                      <Icon size={14} className="shrink-0 text-sky-300" />
                      <span className="truncate">{label}</span>
                    </div>
                  ))}
                </div>

                <p className="mx-auto mt-6 max-w-2xl text-xs leading-6 text-blue-200/90">
                  Built for secure, student-friendly campus attendance with verified identity, location, evidence, and offline support.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="hidden border-t border-blue-100 bg-slate-50/80 md:block">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-9 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-xs ring-1 ring-blue-100">
              <Image src="/logo.png" alt="" width={36} height={36} className="h-8 w-8 rounded-lg object-contain" />
            </span>
            <div>
              <p className="font-black text-slate-950">ClickIn</p>
              <p className="text-xs text-slate-500">Caraga State University · CBEA Student Attendance System</p>
            </div>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-slate-600">
            {navigation.map((item) => (
              <a key={item.href} href={item.href} className="transition hover:text-blue-600">
                {item.label}
              </a>
            ))}
            <Link href="/privacy" className="transition hover:text-blue-600">
              Privacy
            </Link>
            <Link href="/forgot-password" className="transition hover:text-blue-600">
              Help / Support
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Highlight({ icon: Icon, title, subtitle }: { icon: typeof CheckCircle2; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-blue-100/90 bg-white/85 px-3 py-2.5 shadow-xs backdrop-blur-sm">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-extrabold text-slate-900">{title}</p>
        <p className="truncate text-[11px] font-medium text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="inline-flex items-center rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-blue-700">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{title}</h2>
      <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">{description}</p>
    </div>
  );
}
