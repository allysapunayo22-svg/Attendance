"use client";

import { useCallback, useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { QRCodeCanvas } from "qrcode.react";
import { Clock, MapPin, Maximize2, QrCode, RefreshCw, ShieldCheck, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

const QR_TTL_SECONDS = 30;

export function DynamicQrPanel() {
  const [selectedEventId, setSelectedEventId] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(QR_TTL_SECONDS);
  const [isProjectorOpen, setIsProjectorOpen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  // Fetch published/ongoing events for the dropdown
  const eventsQuery = useQuery({
    queryKey: ["qr-selectable-events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("id, title, status, location:event_locations(venue_name)")
        .in("status", ["published", "ongoing"])
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id,
        title: row.title,
        status: row.status,
        location_name: Array.isArray(row.location) ? row.location[0]?.venue_name : undefined
      }));
    }
  });

  const events = eventsQuery.data ?? [];
  const defaultEventId = events.find((event) => event.status === "ongoing")?.id ?? events[0]?.id ?? "";
  const activeEventId = selectedEventId || defaultEventId;
  const selectedEvent = events.find((event) => event.id === activeEventId);

  function changeEvent(eventId: string) {
    setSelectedEventId(eventId);
    setToken(null);
    setExpiresAt(null);
    setSecondsLeft(QR_TTL_SECONDS);
    setErrorMessage(null);
    setIsProjectorOpen(false);
  }

  const generateQR = useCallback(async () => {
    if (!activeEventId) return;
    setGenerating(true);
    setErrorMessage(null);
    try {
      const { data, error } = await supabase.functions.invoke("generate-qr", {
        body: { eventId: activeEventId, ttlSeconds: QR_TTL_SECONDS }
      });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      setToken(data.token);
      setExpiresAt(data.expiresAt);
      setSecondsLeft(QR_TTL_SECONDS);
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to generate dynamic QR token");
    } finally {
      setGenerating(false);
    }
  }, [activeEventId]);

  // Auto-countdown timer
  useEffect(() => {
    if (!token || !expiresAt) return;
    const interval = setInterval(() => {
      const diffMs = new Date(expiresAt).getTime() - Date.now();
      const remaining = Math.max(0, Math.ceil(diffMs / 1000));
      setSecondsLeft(remaining);

      if (remaining === 0 && autoRotate && !generating) {
        void generateQR();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [token, expiresAt, autoRotate, generating, generateQR]);

  return (
    <>
      <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-xs">
        <CardHeader className="flex flex-col gap-2 border-b border-slate-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              <QrCode size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Event attendance QR</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Display a time-bound rotating code for students to scan during check-in.
              </p>
            </div>
          </div>

          {token ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsProjectorOpen(true)}
              className="h-9 rounded-xl border-brand-200 bg-brand-50/50 text-xs font-bold text-brand-700 hover:bg-brand-50"
            >
              <Maximize2 size={14} />
              <span>Launch Projector Mode</span>
            </Button>
          ) : null}
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Event selection controls */}
            <div className="flex-1 space-y-4">
              <div>
                <label htmlFor="qr-event" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Event
                </label>
                <select
                  id="qr-event"
                  value={activeEventId}
                  onChange={(e) => changeEvent(e.target.value)}
                  disabled={eventsQuery.isLoading || eventsQuery.isError}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 shadow-xs outline-none transition hover:border-slate-300 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100"
                >
                  {events.map((evt) => (
                    <option key={evt.id} value={evt.id}>
                      {evt.title} ({evt.status.toUpperCase()}) {evt.location_name ? `— ${evt.location_name}` : ""}
                    </option>
                  ))}
                  {events.length === 0 ? <option value="">No published events found</option> : null}
                </select>
              </div>

              {eventsQuery.isError ? (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  Events could not be loaded. <button className="underline" onClick={() => void eventsQuery.refetch()}>Try again</button>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={generateQR} disabled={!activeEventId || generating} className="h-10 rounded-xl px-5 text-xs font-semibold">
                  <RefreshCw size={14} className={generating ? "animate-spin" : ""} />
                  <span>{token ? "Rotate QR now" : "Generate event QR"}</span>
                </Button>

                {token ? (
                  <label className="flex cursor-pointer select-none items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={autoRotate}
                      onChange={(e) => setAutoRotate(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                    />
                    <span>Auto-refresh every {QR_TTL_SECONDS}s</span>
                  </label>
                ) : null}
              </div>

              {errorMessage ? (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  {errorMessage}
                </div>
              ) : null}

              <div className="space-y-1.5 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 text-xs text-slate-600">
                <p className="flex items-center gap-1.5 font-bold text-slate-900">
                  <ShieldCheck size={14} className="text-brand-600" /> Student check-in instructions
                </p>
                <p>1. Open the ClickIn web or mobile app and open the active event.</p>
                <p>2. Tap Check In and scan this rotating code before the countdown resets.</p>
                <p>3. Confirm GPS location and required selfie evidence to complete verification.</p>
              </div>
            </div>

            {/* QR Code Canvas Card */}
            {token ? (
              <div className="flex flex-col items-center rounded-2xl border border-blue-100 bg-gradient-to-b from-blue-50/50 to-white p-5 text-center shadow-card">
                <div className="relative rounded-2xl bg-white p-3 shadow-xs ring-1 ring-blue-100">
                  <QRCodeCanvas value={token} size={190} level="H" includeMargin />
                </div>

                <div className="mt-4 flex w-full max-w-[205px] items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3 py-2">
                  <div className="text-left">
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <Clock size={12} className="text-brand-600" /> Rotating in
                    </span>
                    <p className={`text-sm font-black tabular-nums ${secondsLeft <= 5 ? "animate-pulse text-rose-600" : "text-brand-700"}`}>
                      {secondsLeft}s
                    </p>
                  </div>
                  <CountdownRing secondsLeft={secondsLeft} total={QR_TTL_SECONDS} size={40} />
                </div>

                <p className="mt-3 max-w-[205px] truncate text-xs font-extrabold text-slate-900">
                  {selectedEvent?.title ?? "Campus Event"}
                </p>
                {selectedEvent?.location_name ? (
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <MapPin size={11} /> {selectedEvent.location_name}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Projector Fullscreen Kiosk Modal */}
      <Dialog.Root open={isProjectorOpen && Boolean(token)} onOpenChange={setIsProjectorOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-gradient-to-br from-[#070f26] via-[#0c1a3a] to-[#060c1d] backdrop-blur-xl" />
          <Dialog.Content className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto p-6 text-white" aria-describedby="projector-description">
            <Dialog.Title className="sr-only">Event QR projector mode</Dialog.Title>

            <div className="absolute left-6 top-6 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2 backdrop-blur-md">
              <Image src="/logo.png" alt="ClickIn" width={28} height={28} className="h-7 w-7 rounded-lg object-contain" />
              <div className="text-left">
                <p className="text-sm font-black leading-tight text-white">ClickIn</p>
                <p className="text-[10px] font-semibold text-blue-300">CSU · CBEA Attendance</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsProjectorOpen(false)}
              aria-label="Close Projector Mode"
              className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X size={24} />
            </button>

            <div className="flex max-w-2xl flex-col items-center text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-4 py-1.5 text-sm font-bold text-sky-200">
                <Sparkles size={15} /> Official Event Check-In Station
              </span>
              <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
                {selectedEvent?.title ?? "Campus Event"}
              </h1>
              {selectedEvent?.location_name ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-200">
                  <MapPin size={15} /> {selectedEvent.location_name}
                </p>
              ) : null}
              <Dialog.Description id="projector-description" className="mt-2 text-base text-slate-300">
                Open ClickIn and scan this rotating QR code to verify your attendance
              </Dialog.Description>

              <div className="relative my-8 rounded-[2rem] bg-white p-6 shadow-[0_24px_80px_rgba(37,99,235,0.4)] ring-8 ring-white/15">
                <QRCodeCanvas value={token ?? ""} size={320} level="H" includeMargin />
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 px-6 py-3.5 backdrop-blur-md">
                <CountdownRing secondsLeft={secondsLeft} total={QR_TTL_SECONDS} size={48} dark />
                <div className="text-left">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                    {autoRotate ? "Auto-rotating code" : "Manual rotation"}
                  </p>
                  <p className={`text-xl font-black tabular-nums ${secondsLeft <= 5 ? "animate-pulse text-rose-400" : "text-white"}`}>
                    Refreshes in {secondsLeft}s
                  </p>
                </div>
              </div>

              <p className="mt-6 text-xs font-medium text-slate-400">
                Caraga State University · Location & Dynamic QR Verified Check-In
              </p>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function CountdownRing({ secondsLeft, total, size = 40, dark = false }: { secondsLeft: number; total: number; size?: number; dark?: boolean }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, secondsLeft / total));
  const offset = circumference * (1 - progress);
  const stroke = secondsLeft <= 5 ? "#f43f5e" : dark ? "#38bdf8" : "#2563eb";
  const track = dark ? "rgba(255,255,255,0.16)" : "#dbeafe";

  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg className="h-full w-full -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r={radius} fill="none" stroke={track} strokeWidth="4" />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <span className={`absolute text-[11px] font-black tabular-nums ${dark ? "text-white" : "text-slate-800"}`}>
        {secondsLeft}
      </span>
    </div>
  );
}
