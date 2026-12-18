"use client";

import { GraduationCap, IdCard, Mail, ShieldCheck, Users } from "lucide-react";
import { StudentPageHeader } from "@/components/student/StudentPageHeader";
import { StudentError, StudentPageLoading } from "@/components/student/StudentStates";
import { StudentStatusBadge } from "@/components/student/StudentStatusBadge";
import { useStudentProfile } from "@/components/student/hooks";
import { initials } from "@/lib/student/format";

export default function StudentProfilePage() {
  const query = useStudentProfile();
  if (query.isLoading) return <StudentPageLoading title="Profile" description="Loading your verified student information" />;
  if (query.isError) return <StudentError message="Your student profile could not be loaded." retry={() => void query.refetch()} />;
  const profile = query.data;
  if (!profile) return <StudentError message="No active student profile is available for this account." retry={() => void query.refetch()} />;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <StudentPageHeader title="Profile" description="Your verified student and academic information" />
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f2557] via-blue-800 to-blue-600 p-6 text-white shadow-elevated sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="relative flex items-center gap-4 sm:gap-5">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-white/30 bg-white/15 text-2xl font-black text-white shadow-inner backdrop-blur-md">
            {initials(profile.full_name)}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-black tracking-tight text-white">{profile.full_name}</h2>
            <p className="mt-1 text-sm font-medium text-blue-100">Student ID: {profile.student_id}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StudentStatusBadge value={profile.is_active ? "verified" : "rejected"} />
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-blue-50">CSU · CBEA</span>
            </div>
          </div>
        </div>
      </section>
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-extrabold text-slate-950">Academic information</h2>
        <dl className="mt-4 divide-y divide-slate-100">
          <ProfileRow icon={GraduationCap} label="Course" value={profile.course ? `${profile.course.name} (${profile.course.code})` : "Not assigned"} />
          <ProfileRow icon={Users} label="Section" value={profile.section?.name ?? "Not assigned"} />
          <ProfileRow icon={IdCard} label="Year level" value={profile.year_level ? `Year ${profile.year_level}` : "Not assigned"} />
          <ProfileRow icon={Mail} label="School email" value={profile.email} />
        </dl>
      </section>
      <section className="rounded-3xl border border-blue-200/80 bg-blue-50/80 p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-xs ring-1 ring-blue-100">
            <ShieldCheck size={19} />
          </span>
          <div>
            <h2 className="font-bold text-blue-950">Roster-protected identity</h2>
            <p className="mt-1 text-sm leading-6 text-blue-900/80">
              Student ID, name, email, course, section, year level, role, and account status are managed through the verified school roster. Contact an administrator if any information is incorrect.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProfileRow({ icon: Icon, label, value }: { icon: typeof GraduationCap; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
        <Icon size={18} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</dt>
        <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{value}</dd>
      </div>
    </div>
  );
}
