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
    { label: "Institutions listed", value: institutions.length, icon: Building2 },
    { label: "Schools", value: schoolCount, icon: BookOpen },
    { label: "Colleges", value: collegeCount, icon: GraduationCap },
    { label: "Student profiles", value: students.length, icon: Users },
    { label: "Faculty profiles", value: faculty.length, icon: Users },
  ];

  return (
    <div className="space-y-12 pb-12">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950 px-6 py-10 text-white shadow-2xl shadow-indigo-950/20 md:px-10 md:py-14">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div
              className={`mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ${
                theme === "light"
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-white/15 bg-white/5 text-indigo-200"
              }`}
            >
              <Building2 className="h-4 w-4" />
              School &amp; college management
            </div>
            <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight md:text-6xl">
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
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
              CAMCONX brings campus administration, academic records, student services, and staff
              workflows together, with separate tools for institution teams and the platform owner.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {onOpenRegister && (
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-950/30 transition hover:bg-indigo-500"
                >
                  Register an institution
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <a
                href="#institution-directory"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Browse institutions
                <ArrowDown className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-6 backdrop-blur ${
              theme === "light"
                ? "border-slate-200 bg-white/80 shadow-sm"
                : "border-white/10 bg-white/[0.06]"
            }`}
          >
            <p
              className={`text-xs font-bold uppercase tracking-[0.18em] ${
                theme === "light" ? "text-cyan-800" : "text-cyan-200"
              }`}
            >
              One platform, distinct workspaces
            </p>
            <div className="mt-5 space-y-5">
              <div className="flex gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    theme === "light"
                      ? "bg-indigo-50 text-indigo-700"
                      : "bg-indigo-400/15 text-indigo-200"
                  }`}
                >
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold">School &amp; college teams</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-300">
                    Work with campus records, configurable modules, and role-based work areas.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    theme === "light" ? "bg-cyan-50 text-cyan-800" : "bg-cyan-400/15 text-cyan-200"
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold">Platform owner</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-300">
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
        className={`rounded-2xl border px-5 py-4 text-sm leading-6 ${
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {directoryStats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
                <Icon className="h-5 w-5 text-indigo-500" />
              </div>
              <p className="mt-3 text-3xl font-black tracking-tight text-slate-950 dark:text-white">
                {value.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Current demo data</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
            Product overview
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 dark:text-white">
            Tools for the people who run a campus
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Explore the workflows represented in this CAMCONX preview.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">Campus administration</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Organize institution profiles, academic records, attendance, fees, and the campus
              modules enabled for each school or college.
            </p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">Role-specific portals</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Separate work areas are available for campus administrators, faculty, librarians,
              finance and operations staff, students, and families.
            </p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">Campus services</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Depending on the institution, the demo includes areas such as admissions, library
              circulation, transport, hostel, and academic records.
            </p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              <CreditCard className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">Platform oversight</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              A separate platform-owner view lists institutions and supports demo monthly or yearly
              pricing, invoice creation, and manual payment tracking.
            </p>
          </article>
        </div>
      </section>

      <section id="institution-directory" className="scroll-mt-24">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
              Directory
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 dark:text-white">
              Institutions in the demo
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Sample schools and colleges currently available in this preview.
            </p>
          </div>
          <div className="flex w-fit rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {(["ALL", "SCHOOL", "COLLEGE"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                aria-pressed={activeFilter === filter}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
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
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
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
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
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
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                          {institution.type === "SCHOOL" ? (
                            <BookOpen className="h-7 w-7" />
                          ) : (
                            <GraduationCap className="h-7 w-7" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                            {institution.type}
                          </span>
                          <h3 className="mt-1 truncate text-xl font-black text-slate-950 dark:text-white">
                            {institution.name}
                          </h3>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {statusLabel}
                      </span>
                    </div>

                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                      {institution.boardOrAffiliation} · {institution.city}, {institution.state}
                    </p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">
                      Configured workspace key: {institution.subdomain}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {enabledModules.length > 0 ? (
                        enabledModules.map(({ key, label }) => (
                          <span
                            key={key}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {label}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">No modules enabled</span>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {sampleStudentCount} student{" "}
                        {sampleStudentCount === 1 ? "profile" : "profiles"} in demo data
                      </p>
                      {onLaunchCampus ? (
                        <button
                          type="button"
                          onClick={() => onLaunchCampus(institution.id)}
                          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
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
                          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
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
