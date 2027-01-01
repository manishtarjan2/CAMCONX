"use client";

import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Building2,
  CreditCard,
  GraduationCap,
  Users,
} from "lucide-react";
import { useState } from "react";
import type { Institution } from "@/types/campus";
import { usePlatform } from "@/context/platform-context";

interface PlatformLandingHubViewProps {
  theme: "light" | "dark";
  onOpenRegister?: () => void;
  onOpenLogin?: () => void;
  onLaunchCampus?: (institutionId: string) => void;
}

const moduleLabels: Array<{ key: keyof Institution["modules"]; label: string }> = [
  { key: "admissionsFunnel", label: "Admissions" },
  { key: "attendanceTracking", label: "Attendance" },
  { key: "examinationsAndReportCards", label: "Exams" },
  { key: "feeCollectionGateway", label: "Fees" },
  { key: "digitalLibrary", label: "Library" },
  { key: "fleetTransport", label: "Transport" },
  { key: "residentialHostel", label: "Hostel" },
  { key: "studentAcademicPassport", label: "Academic records" },
  { key: "collegePlacementCell", label: "Placements" },
];

export function PlatformLandingHubView({
  theme,
  onOpenRegister,
  onOpenLogin,
  onLaunchCampus,
}: PlatformLandingHubViewProps) {
  const { institutions, students, faculty } = usePlatform();
  const [activeFilter, setActiveFilter] = useState<"ALL" | "SCHOOL" | "COLLEGE">("ALL");

  const schoolCount = institutions.filter((institution) => institution.type === "SCHOOL").length;
  const collegeCount = institutions.filter((institution) => institution.type === "COLLEGE").length;
  const filteredInstitutions = institutions.filter(
    (institution) => activeFilter === "ALL" || institution.type === activeFilter,
  );
  const directoryStats = [
    { label: "Institution", value: institutions.length, icon: Building2 },
    { label: "School", value: schoolCount, icon: BookOpen },
    { label: "College", value: collegeCount, icon: GraduationCap },
    { label: "Students", value: students.length, icon: Users },
    { label: "Faculty", value: faculty.length, icon: Users },
  ];

  return (
    <div className="space-y-7 pb-8 sm:space-y-12 sm:pb-12">
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950 px-4 py-6 text-white shadow-2xl shadow-indigo-950/20 sm:rounded-[2rem] sm:px-6 sm:py-10 md:px-10 md:py-14">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative grid items-center gap-5 sm:gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div
              className={`mb-4 inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] sm:mb-6 sm:px-3 sm:py-1.5 sm:text-xs sm:tracking-[0.18em] ${
                theme === "light"
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-white/15 bg-white/5 text-indigo-200"
              }`}
            >
              <Building2 className="h-4 w-4" />
              School &amp; college management
            </div>
            <h1 className="max-w-3xl text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-6xl">
              One workspace for your{" "}
              <span
                className="bg-gradient-to-r from-cyan-300 to-indigo-300 bg-clip-text text-transparent"
                style={
                  theme === "light"
                    ? { backgroundImage: "linear-gradient(to right, #0e7490, #4338ca)" }
                    : undefined
                }
              >
                school or college.
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:mt-6 sm:text-base sm:leading-7 md:text-lg">
              CAMCONX brings campus administration, academic records, student services, and staff
              workflows together, with separate tools for institution teams and the platform owner.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3">
              {onOpenRegister && (
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-950/30 transition hover:bg-indigo-500 sm:w-auto sm:px-5 sm:py-3"
                >
                  Register an institution
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <a
                href="#institution-directory"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/10 sm:w-auto sm:px-5 sm:py-3"
              >
                Browse institutions
                <ArrowDown className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 backdrop-blur sm:rounded-2xl sm:p-6 ${
              theme === "light"
                ? "border-slate-200 bg-white/80 shadow-sm"
                : "border-white/10 bg-white/[0.06]"
            }`}
          >
            <p
              className={`text-[10px] font-bold uppercase tracking-[0.14em] sm:text-xs sm:tracking-[0.18em] ${
                theme === "light" ? "text-cyan-800" : "text-cyan-200"
              }`}
            >
              One platform, distinct workspaces
            </p>
            <div className="mt-3 space-y-3 sm:mt-5 sm:space-y-5">
              <div className="flex gap-3 sm:gap-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${
                    theme === "light"
                      ? "bg-indigo-50 text-indigo-700"
                      : "bg-indigo-400/15 text-indigo-200"
                  }`}
                >
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold sm:text-base">School &amp; college teams</h2>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:text-sm sm:leading-6">
                    Work with campus records, configurable modules, and role-based work areas.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 sm:gap-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${
                    theme === "light" ? "bg-cyan-50 text-cyan-800" : "bg-cyan-400/15 text-cyan-200"
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold sm:text-base">Platform owner</h2>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:text-sm sm:leading-6">
                    Review the institution directory, set demo subscription prices, and track
                    invoices and manual payment records.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside
        role="note"
        className={`rounded-xl border px-3 py-3 text-xs leading-5 sm:rounded-2xl sm:px-5 sm:py-4 sm:text-sm sm:leading-6 ${
          theme === "light"
            ? "border-amber-300 bg-amber-50 text-amber-950"
            : "border-amber-500/30 bg-amber-950/30 text-amber-100"
        }`}
      >
        <span className="font-bold">Demo preview:</span> the directory and profiles use sample
        records. Registration, billing, and other changes are held in memory and may reset after a
        refresh. Production authentication and payment processing are not connected.
      </aside>

      <section aria-label="Current demo data">
        <div className="grid grid-cols-5 gap-1 sm:gap-3">
          {directoryStats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="min-w-0 rounded-lg border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:rounded-2xl sm:p-3 lg:p-5"
            >
              <div className="flex flex-col-reverse items-start gap-1 md:flex-row md:items-center md:justify-between md:gap-3">
                <p className="w-full break-words text-[8px] font-medium leading-tight text-slate-500 sm:text-xs md:text-sm dark:text-slate-400">
                  {label}
                </p>
                <Icon className="h-3 w-3 shrink-0 text-indigo-500 sm:h-4 sm:w-4 md:h-5 md:w-5" />
              </div>
              <p className="mt-1 text-xl font-black tracking-tight text-slate-950 sm:mt-3 sm:text-3xl dark:text-white">
                {value.toLocaleString()}
              </p>
              <p className="mt-1 text-[8px] leading-tight text-slate-500 sm:text-xs dark:text-slate-400">Demo</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 max-w-2xl sm:mb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600 sm:text-xs dark:text-indigo-300">
            Product overview
          </p>
          <h2 className="mt-1.5 text-2xl font-black leading-tight tracking-tight text-slate-950 sm:mt-2 sm:text-3xl dark:text-white">
            Tools for the people who run a campus
          </h2>
          <p className="mt-2 text-xs text-slate-600 sm:mt-3 sm:text-base dark:text-slate-400">
            Explore the workflows represented in this CAMCONX preview.
          </p>
        </div>
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <article className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:gap-4 sm:rounded-2xl sm:p-6">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-11 sm:w-11 dark:bg-indigo-500/10 dark:text-indigo-300">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-950 sm:text-lg dark:text-white">Campus administration</h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:mt-2 sm:text-sm sm:leading-6 dark:text-slate-400">
              Organize institution profiles, academic records, attendance, fees, and the campus
              modules enabled for each school or college.
              </p>
            </div>
          </article>
          <article className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:gap-4 sm:rounded-2xl sm:p-6">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 sm:h-11 sm:w-11 dark:bg-cyan-500/10 dark:text-cyan-300">
              <Users className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-950 sm:text-lg dark:text-white">Role-specific portals</h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:mt-2 sm:text-sm sm:leading-6 dark:text-slate-400">
              Separate work areas are available for campus administrators, faculty, librarians,
              finance and operations staff, students, and families.
              </p>
            </div>
          </article>
          <article className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:gap-4 sm:rounded-2xl sm:p-6">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:h-11 sm:w-11 dark:bg-emerald-500/10 dark:text-emerald-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-950 sm:text-lg dark:text-white">Campus services</h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:mt-2 sm:text-sm sm:leading-6 dark:text-slate-400">
              Depending on the institution, the demo includes areas such as admissions, library
              circulation, transport, hostel, and academic records.
              </p>
            </div>
          </article>
          <article className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:gap-4 sm:rounded-2xl sm:p-6">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 sm:h-11 sm:w-11 dark:bg-amber-500/10 dark:text-amber-300">
              <CreditCard className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-950 sm:text-lg dark:text-white">Platform oversight</h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:mt-2 sm:text-sm sm:leading-6 dark:text-slate-400">
              A separate platform-owner view lists institutions and supports demo monthly or yearly
              pricing, invoice creation, and manual payment tracking.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section id="institution-directory" className="scroll-mt-24">
        <div className="flex flex-col gap-4 sm:gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600 sm:text-xs dark:text-indigo-300">
              Directory
            </p>
            <h2 className="mt-1.5 text-2xl font-black leading-tight tracking-tight text-slate-950 sm:mt-2 sm:text-3xl dark:text-white">
              Institutions in the demo
            </h2>
            <p className="mt-1.5 text-xs text-slate-600 sm:mt-2 sm:text-base dark:text-slate-400">
              Sample schools and colleges currently available in this preview.
            </p>
          </div>
          <div className="flex w-full rounded-xl border border-slate-200 bg-white p-1 sm:w-fit dark:border-slate-800 dark:bg-slate-900">
            {(["ALL", "SCHOOL", "COLLEGE"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                aria-pressed={activeFilter === filter}
                className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-bold transition sm:flex-none sm:px-4 sm:py-2 sm:text-sm ${
                  activeFilter === filter
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                {filter === "ALL" ? "All" : filter === "SCHOOL" ? "Schools" : "Colleges"}
              </button>
            ))}
          </div>
        </div>

        {filteredInstitutions.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900 sm:mt-6 sm:p-10">
            <Building2 className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 font-semibold text-slate-700 dark:text-slate-300">
              No institutions in this category yet.
            </p>
            {onOpenRegister && (
              <button
                type="button"
                onClick={onOpenRegister}
                className="mt-4 text-sm font-bold text-indigo-600 hover:text-indigo-500 dark:text-indigo-300"
              >
                Register an institution
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:mt-6 sm:gap-5 lg:grid-cols-2">
            {filteredInstitutions.map((institution) => {
              const sampleStudentCount = students.filter(
                (student) => student.currentInstitutionId === institution.id,
              ).length;
              const enabledModules = moduleLabels.filter(
                ({ key }) => institution.modules[key],
              );
              const statusLabel =
                institution.status === "ACTIVE"
                  ? "Active"
                  : institution.status === "PENDING"
                    ? "Pending"
                    : "Approved";

              return (
                <article
                  key={institution.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
                >
                  <div className="p-3 sm:p-6">
                    <div className="flex items-start justify-between gap-2 sm:gap-4">
                      <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-14 sm:w-14 sm:rounded-2xl dark:bg-indigo-500/10 dark:text-indigo-300">
                          {institution.type === "SCHOOL" ? (
                            <BookOpen className="h-5 w-5 sm:h-7 sm:w-7" />
                          ) : (
                            <GraduationCap className="h-5 w-5 sm:h-7 sm:w-7" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 sm:text-xs dark:text-indigo-300">
                            {institution.type}
                          </span>
                          <h3 className="mt-0.5 truncate text-base font-black text-slate-950 sm:mt-1 sm:text-xl dark:text-white">
                            {institution.name}
                          </h3>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 sm:px-3 sm:text-xs dark:bg-slate-800 dark:text-slate-300">
                        {statusLabel}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-600 sm:mt-4 sm:text-sm dark:text-slate-400">
                      {institution.boardOrAffiliation} · {institution.city}, {institution.state}
                    </p>
                    <p className="mt-1.5 text-[10px] text-slate-500 sm:mt-2 sm:text-xs dark:text-slate-500">
                      Configured workspace key: {institution.subdomain}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
                      {enabledModules.length > 0 ? (
                        enabledModules.map(({ key, label }) => (
                          <span
                            key={key}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 sm:px-2.5 sm:py-1 sm:text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {label}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">No modules enabled</span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-col items-stretch gap-2.5 border-t border-slate-100 pt-3 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-4 dark:border-slate-800">
                      <p className="text-[10px] text-slate-500 sm:text-xs dark:text-slate-400">
                        {sampleStudentCount} student{" "}
                        {sampleStudentCount === 1 ? "profile" : "profiles"} in demo data
                      </p>
                      {onLaunchCampus ? (
                        <button
                          type="button"
                          onClick={() => onLaunchCampus(institution.id)}
                          className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:w-auto sm:px-4 sm:text-sm ${
                            theme === "light"
                              ? "bg-indigo-600 text-white hover:bg-indigo-500"
                              : "bg-white text-slate-950 hover:bg-indigo-400"
                          }`}
                        >
                          Open workspace
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      ) : onOpenLogin ? (
                        <button
                          type="button"
                          onClick={onOpenLogin}
                          className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:w-auto sm:px-4 sm:text-sm ${
                            theme === "light"
                              ? "bg-indigo-600 text-white hover:bg-indigo-500"
                              : "bg-white text-slate-950 hover:bg-indigo-400"
                          }`}
                        >
                          Log in to enter
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
