"use client";

import React from "react";
import { usePlatform } from "@/context/platform-context";
import {
  Users,
  CreditCard,
  Bus,
  MessageSquare,
  CheckCircle2,
  Phone,
  Mail,
} from "lucide-react";

export function ParentPortalView({
  onNavigateTab,
}: {
  onNavigateTab: (
    tab: "PLATFORM" | "DASHBOARD" | "ACADEMICS" | "PASSPORT" | "FEES" | "OPERATIONS" | "ADVANCED" | "SETTINGS" | "WEBSITE"
  ) => void;
}) {
  const { students, fees, activeStudentId, campusNotices } = usePlatform();
  const student = students.find((s) => s.id === activeStudentId) || students[0];
  const parentNotices = campusNotices.filter(
    (n) =>
      n.institutionId === student.currentInstitutionId &&
      (n.audience === "ALL" ||
        n.audience === "PARENTS" ||
        (n.audience === "CLASS" && n.targetClassOrCourse === student.currentProgramOrClass))
  );
  const studentFees = fees.filter((f) => f.studentId === student.id);
  const parentFeeInvoices = [...studentFees].sort((left, right) => {
    if (left.status === "PAID" && right.status !== "PAID") return -1;
    if (right.status === "PAID" && left.status !== "PAID") return 1;
    return (right.paidDate || right.dueDate).localeCompare(left.paidDate || left.dueDate);
  });

  return (
    <div className="space-y-3 sm:space-y-5 animate-fadeIn">
      {/* Parent Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
        <div className="p-3 sm:p-5">
          <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-start gap-2.5 sm:items-center sm:gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-400 shadow-sm sm:h-14 sm:w-14 sm:rounded-2xl">
                <Users className="h-6 w-6 sm:h-8 sm:w-8" />
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-400 sm:text-[10px]">
                    Parent & Guardian Portal
                  </span>
                  <span className="text-[10px] text-slate-400 sm:text-xs">
                    Ward: <strong className="text-white">{student.fullName}</strong> ({student.currentProgramOrClass})
                  </span>
                </div>
                <h1 className="text-lg font-black leading-tight tracking-tight text-white sm:text-xl md:text-2xl">
                  Guardian Oversight & Family Desk
                </h1>
                <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                  Real-time tracking of attendance, live transport tracking, academic report cards, and instant fee clearances.
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab("FEES")}
              className="flex min-h-9 items-center gap-2 self-start rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-[10px] font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:from-emerald-500 hover:to-teal-500 sm:px-4 sm:text-xs md:self-auto"
            >
              <CreditCard className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Pay School Fees Online
            </button>
          </div>

        {/* Ward Quick Status Strip */}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-3 sm:mt-6 sm:grid-cols-3 sm:gap-3 sm:pt-5">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:p-3.5">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10px] text-slate-400 sm:text-xs">
              <span className="sm:hidden">Gate entry</span>
              <span className="hidden sm:inline">Today&apos;s Morning Gate Entry</span>
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400 sm:h-4 sm:w-4" />
            </div>
            <div className="text-xs font-bold text-white sm:text-sm">Present at 08:14 AM</div>
            <div className="mt-0.5 text-[9px] text-slate-500 sm:text-[10px]">Campus RFID Smart Gate Scanner Verified</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:p-3.5">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10px] text-slate-400 sm:text-xs">
              <span>Transport route</span>
              <Bus className="h-3.5 w-3.5 shrink-0 text-sky-400 sm:h-4 sm:w-4" />
            </div>
            <div className="text-xs font-bold text-white sm:text-sm">Bus Route #12 (Dwarka Expy)</div>
            <div className="mt-0.5 text-[9px] text-slate-500 sm:text-[10px]">Drop-off scheduled at 03:45 PM</div>
          </div>

          <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:col-span-1 sm:p-3.5">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10px] text-slate-400 sm:text-xs">
              <span>Fee invoices</span>
              <CreditCard className="h-3.5 w-3.5 shrink-0 text-indigo-400 sm:h-4 sm:w-4" />
            </div>
            <div className="text-xs font-bold text-white sm:text-sm">
              {student.feeDueAmount > 0 ? `₹${student.feeDueAmount.toLocaleString()} Pending` : "No Dues Outstanding"}
            </div>
            <div className="mt-0.5 text-[9px] text-slate-500 sm:text-[10px]">{student.feeStatus}</div>
          </div>
        </div>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-5">
        <div className="mb-3 sm:mb-4">
          <h2 className="text-sm font-bold text-white">Student Fee Invoices & Payments</h2>
          <p className="text-xs text-slate-400 mt-1">
            Payment statuses update with the student&apos;s account.
          </p>
        </div>
        {studentFees.length === 0 ? (
          <p className="text-xs text-slate-500">No fee invoices are recorded for this student.</p>
        ) : (
          <div className="space-y-2">
            {parentFeeInvoices.slice(0, 5).map((fee) => (
              <div
                key={fee.id}
                className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:flex-row sm:items-center sm:justify-between sm:p-3"
              >
                <div>
                  <div className="text-xs font-semibold text-white">{fee.title}</div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    Invoice {fee.id} · Due {fee.dueDate}
                    {fee.receiptNo ? ` · Receipt ${fee.receiptNo}` : ""}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-mono text-sm font-bold text-white">
                    ₹{fee.amount.toLocaleString("en-IN")}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    fee.status === "PAID"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : fee.status === "OVERDUE"
                        ? "bg-rose-500/10 text-rose-400"
                        : "bg-amber-500/10 text-amber-400"
                  }`}>
                    {fee.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {/* Left Column: Recent Attendance & Grades */}
        <div className="space-y-3 sm:space-y-5 lg:col-span-2">
          {/* School / College Circulated Notices & Messages */}
          <div className="space-y-2 sm:space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-white sm:text-sm">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              School & College Notices ({parentNotices.length})
            </h3>
            {parentNotices.length === 0 ? (
              <p className="text-xs text-slate-400">No new circulars or messages for your ward.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {parentNotices.slice(0, 5).map((notice) => (
                  <div key={notice.id} className="space-y-1 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:p-3">
                    <div className="font-bold text-white">{notice.title}</div>
                    <p className="text-slate-300 leading-relaxed">{notice.message}</p>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-[10px] text-slate-400">
                      <span className="min-w-0">{notice.sentBy}</span>
                      <span className="whitespace-nowrap">{notice.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-5">
            <h2 className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-white sm:mb-3 sm:text-sm">
              <span>Recent 7-Day Roll Call History</span>
              <span className="text-[10px] font-semibold text-emerald-400 sm:text-xs">{student.attendancePercentage}% Year Average</span>
            </h2>

            <div className="space-y-2">
              {student.attendanceSummary.recentTimeline.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/50 p-2.5 text-xs sm:p-3"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3">
                    <div className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                    <span className="font-semibold text-white">{item.subject}</span>
                    <span className="font-mono text-[10px] text-slate-400 sm:text-[11px]">{item.date}</span>
                  </div>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 text-[9px] font-bold sm:text-[10px] ${
                      item.status === "Present"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-rose-500/20 text-rose-400"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-5">
            <h2 className="mb-2 text-xs font-bold text-white sm:mb-3 sm:text-sm">Academic Term Marks & Report Card</h2>
            <div className="space-y-2 text-xs">
              {student.academicScores.map((score, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-slate-800 bg-slate-950/50 p-2.5 sm:p-3"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-white">{score.subject}</span>
                    <span className="ml-1 font-mono text-[10px] text-slate-400 sm:ml-2 sm:text-[11px]">
                      (Test: {score.internal} + Exam: {score.exam})
                    </span>
                  </div>
                  <div className="shrink-0 font-mono text-xs font-bold text-emerald-400 sm:text-sm">
                    {score.total}/100 <span className="text-xs text-slate-400 font-normal">({score.grade})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Communications & Campus Contacts */}
        <div className="space-y-3 sm:space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-5">
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-white sm:mb-3 sm:text-sm">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              Teacher & Mentor Communication
            </h3>
            <p className="mb-2 text-[10px] text-slate-400 sm:mb-3 sm:text-xs">
              Direct connection with your child&apos;s class mentor and subject teachers.
            </p>

            <div className="space-y-2 sm:space-y-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:p-3">
                <div className="font-bold text-white">Mrs. Meenakshi Sundaram</div>
                <div className="text-[11px] text-slate-400">Class Mentor & Head of Academics</div>
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/80 text-indigo-400">
                  <Mail className="w-3.5 h-3.5" /> meenakshi.s@camconx.me
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:p-3">
                <div className="font-bold text-white">Campus Transport Helpdesk</div>
                <div className="text-[11px] text-slate-400">Bus Incharge & GPS Tracking Line</div>
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/80 text-sky-400">
                  <Phone className="w-3.5 h-3.5" /> +91 11 4982 7700
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-500/20 bg-indigo-950/20 p-3 text-[10px] text-indigo-300 sm:p-4 sm:text-xs">
            <p className="font-semibold mb-1">📅 Parent-Teacher Meeting (PTM)</p>
            Quarterly Parent-Teacher Meeting is scheduled for this coming Saturday, 09:30 AM to 01:00 PM. Digital slot booking is open.
          </div>
        </div>
      </div>
    </div>
  );
}
