"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PlusCircle,
  Search,
  UserRound,
  Users
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

const destinations = [
  { label: "Overview", description: "Today’s attendance summary", href: "/admin", icon: LayoutDashboard },
  { label: "Create New Event", description: "Set up an event", href: "/admin/events/new", icon: PlusCircle },
  { label: "Events", description: "Browse and edit campus events", href: "/admin/events", icon: CalendarDays },
  { label: "Live Attendance", description: "Monitor incoming check-ins", href: "/admin/live-attendance", icon: ClipboardCheck },
  { label: "Review Queue", description: "Resolve flagged attendance records", href: "/admin/review-queue", icon: Bell },
  { label: "Students", description: "Student accounts and IDs", href: "/admin/students", icon: Users },
  { label: "Announcements", description: "Broadcast updates", href: "/admin/announcements", icon: Megaphone },
  { label: "Reports", description: "Filter and export attendance", href: "/admin/reports", icon: BarChart3 },
  { label: "Profile", description: "View administrator account", href: "/admin/profile", icon: UserRound }
];

function routeBreadcrumb(pathname: string) {
  if (pathname === "/admin") return { section: "Dashboard", title: "Overview" };
  if (pathname.startsWith("/admin/events/new")) return { section: "Events", title: "Create Event" };
  if (pathname.startsWith("/admin/events/") && pathname.endsWith("/edit")) return { section: "Events", title: "Edit Event" };
  if (pathname.startsWith("/admin/events")) return { section: "Main", title: "Events" };
  if (pathname.startsWith("/admin/live-attendance")) return { section: "Attendance", title: "Live Attendance" };
  if (pathname.startsWith("/admin/review-queue")) return { section: "Attendance", title: "Review Queue" };
  if (pathname.startsWith("/admin/students")) return { section: "Management", title: "Students" };
  if (pathname.startsWith("/admin/announcements")) return { section: "Management", title: "Announcements" };
  if (pathname.startsWith("/admin/reports")) return { section: "Management", title: "Reports" };
  if (pathname.startsWith("/admin/profile")) return { section: "Account", title: "Profile" };
  return { section: "Admin", title: "Console" };
}

type AdminProfile = { full_name: string; email: string };

export function TopNav({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [activeResult, setActiveResult] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState<AdminProfile>({ full_name: "System Admin", email: "admin@csu.edu.ph" });

  const pendingReviewQuery = useQuery({
    queryKey: ["sidebar-pending-reviews"],
    queryFn: async () => {
      const { count } = await supabase.from("attendance_sessions").select("*", { count: "exact", head: true }).or("status.eq.pending_verification,sync_status.eq.requires_review");
      return count ?? 0;
    },
    refetchInterval: 25_000
  });
  const pendingCount = pendingReviewQuery.data ?? 0;
  const crumb = routeBreadcrumb(pathname);

  const matches = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return [];
    return destinations.filter((item) => `${item.label} ${item.description}`.toLowerCase().includes(term)).slice(0, 6);
  }, [search]);

  const initials = profile.full_name.split(/\s+/).map((part) => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "AD";

  useEffect(() => {
    void supabase.auth.getUser().then(async ({ data }) => {
      const user = data.user;
      if (!user) return;
      const { data: admin } = await supabase.from("admin_profiles").select("full_name,email").eq("user_id", user.id).maybeSingle();
      setProfile({
        full_name: admin?.full_name || user.user_metadata?.full_name || "System Admin",
        email: admin?.email || user.email || "admin@csu.edu.ph"
      });
    });
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA")) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === "Escape") {
        setSearch("");
        setProfileOpen(false);
      }
    }
    function handlePointerDown(event: MouseEvent) {
      if (!searchContainerRef.current?.contains(event.target as Node)) setSearch("");
      if (!profileContainerRef.current?.contains(event.target as Node)) setProfileOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => { window.removeEventListener("keydown", handleKeyDown); document.removeEventListener("mousedown", handlePointerDown); };
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    queryClient.clear();
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="grid min-h-[68px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 lg:px-7">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Open sidebar" onClick={onOpenSidebar} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 md:hidden">
            <Menu size={20} />
          </button>
          <div className="hidden items-center gap-2 text-xs md:flex">
            <span className="font-semibold text-slate-400">{crumb.section}</span>
            <span className="text-slate-300">/</span>
            <span className="font-bold text-slate-800">{crumb.title}</span>
          </div>
        </div>

        <div ref={searchContainerRef} className="relative mx-auto w-full max-w-[520px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <Input
            ref={searchInputRef}
            className="h-10 rounded-xl border-0 bg-slate-100/90 pl-10 pr-16 text-sm text-slate-700 shadow-none ring-1 ring-slate-200/60 placeholder:text-slate-400 hover:bg-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-200"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setActiveResult(0); }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") { event.preventDefault(); setActiveResult((index) => Math.min(index + 1, Math.max(matches.length - 1, 0))); }
              if (event.key === "ArrowUp") { event.preventDefault(); setActiveResult((index) => Math.max(index - 1, 0)); }
              if (event.key === "Enter" && matches[activeResult]) { router.push(matches[activeResult].href); setSearch(""); }
            }}
            placeholder="Jump to events, students, reports…"
            aria-label="Search admin screens"
            role="combobox"
            aria-expanded={Boolean(search.trim())}
            aria-controls="dashboard-search-results"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400 shadow-xs sm:block">
            Ctrl K
          </kbd>
          {search.trim() ? (
            <div id="dashboard-search-results" role="listbox" className="absolute left-0 right-0 top-12 z-40 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
              {matches.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    type="button"
                    role="option"
                    aria-selected={index === activeResult}
                    onMouseEnter={() => setActiveResult(index)}
                    onClick={() => { router.push(item.href); setSearch(""); }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${index === activeResult ? "bg-brand-50" : "hover:bg-slate-50"}`}
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${index === activeResult ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                      <Icon size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900">{item.label}</span>
                      <span className="block truncate text-xs text-slate-500">{item.description}</span>
                    </span>
                    <span className="text-xs font-semibold text-brand-700">Open</span>
                  </button>
                );
              })}
              {!matches.length ? <div className="px-3 py-4 text-center text-sm text-slate-500">No matching screen</div> : null}
              <div className="mt-1 flex items-center justify-between border-t border-slate-100 px-3 pt-2 text-[10px] font-medium text-slate-400">
                <span>↑↓ Navigate · ↵ Open</span>
                <span>Esc Close</span>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <Link
            href="/admin/review-queue"
            aria-label={pendingCount > 0 ? `Open review queue (${pendingCount} pending)` : "Open review queue"}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-transparent text-slate-600 transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-950"
          >
            <Bell size={19} />
            {pendingCount > 0 ? (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white ring-2 ring-white tabular-nums">
                {pendingCount > 9 ? "9+" : pendingCount}
              </span>
            ) : null}
          </Link>
          <div ref={profileContainerRef} className="relative">
            <button type="button" aria-haspopup="menu" aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)} className="flex items-center gap-2 rounded-xl p-1 pr-2 text-left transition hover:bg-slate-100/80">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-800 text-xs font-bold text-white shadow-xs">{initials}</span>
              <span className="hidden min-w-0 lg:block"><span className="block max-w-32 truncate text-sm font-semibold text-slate-900">{profile.full_name}</span><span className="block text-[11px] text-slate-500">Administrator</span></span>
              <ChevronDown size={14} className={`hidden text-slate-500 transition sm:block ${profileOpen ? "rotate-180" : ""}`} />
            </button>
            {profileOpen ? (
              <div role="menu" className="absolute right-0 top-[calc(100%+8px)] w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                <div className="border-b border-slate-100 px-3 py-3">
                  <p className="truncate text-sm font-semibold text-slate-900">{profile.full_name}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{profile.email}</p>
                </div>
                <div className="py-1">
                  <Link role="menuitem" href="/admin/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-950">
                    <UserRound size={17} /> View profile
                  </Link>
                  <button role="menuitem" type="button" onClick={() => void logout()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-700 transition hover:bg-rose-50">
                    <LogOut size={17} /> Logout
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
