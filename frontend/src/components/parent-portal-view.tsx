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
    <div className="space-y-6 animate-fadeIn">
      {/* Parent Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
        <div className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-bold text-xl shadow-sm">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    Parent & Guardian Portal
                  </span>
                  <span className="text-xs text-slate-400">
                    Ward: <strong className="text-white">{student.fullName}</strong> ({student.currentProgramOrClass})
                  </span>
                </div>
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Guardian Oversight & Family Desk
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time tracking of attendance, live transport tracking, academic report cards, and instant fee clearances.
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab("FEES")}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition self-start md:self-auto"
            >
              <CreditCard className="w-4 h-4" />
              Pay School Fees Online
            </button>
          </div>

        {/* Ward Quick Status Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Today&apos;s Morning Gate Entry</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="font-bold text-white text-sm">Present at 08:14 AM</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Campus RFID Smart Gate Scanner Verified</div>
          </div>

          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Transport Route Status</span>
              <Bus className="w-4 h-4 text-sky-400" />
            </div>
            <div className="font-bold text-white text-sm">Bus Route #12 (Dwarka Expy)</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Drop-off scheduled at 03:45 PM</div>
          </div>

          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Fee Invoices Status</span>
              <CreditCard className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="font-bold text-white text-sm">
              {student.feeDueAmount > 0 ? `₹${student.feeDueAmount.toLocaleString()} Pending` : "No Dues Outstanding"}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">{student.feeStatus}</div>
          </div>
        </div>
        </div>
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="mb-4">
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
                className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:flex-row sm:items-center sm:justify-between"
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Attendance & Grades */}
        <div className="lg:col-span-2 space-y-5">
          {/* School / College Circulated Notices & Messages */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              School & College Notices ({parentNotices.length})
            </h3>
            {parentNotices.length === 0 ? (
              <p className="text-xs text-slate-400">No new circulars or messages for your ward.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {parentNotices.slice(0, 5).map((notice) => (
                  <div
                    key={notice.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1"
                  >
                    <div className="font-bold text-white">{notice.title}</div>
                    <p className="text-slate-300 leading-relaxed">{notice.message}</p>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>{notice.sentBy}</span>
                      <span>{notice.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
              <span>Recent 7-Day Roll Call History</span>
              <span className="text-xs text-emerald-400 font-semibold">{student.attendancePercentage}% Year Average</span>
            </h2>

            <div className="space-y-2">
              {student.attendanceSummary.recentTimeline.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="font-semibold text-white">{item.subject}</span>
                    <span className="text-slate-400 font-mono text-[11px]">{item.date}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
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

          {/* School / College Circulated Notices & Messages */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              School & College Notices ({parentNotices.length})
            </h3>
            {parentNotices.length === 0 ? (
              <p className="text-xs text-slate-400">No new circulars or messages for your ward.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {parentNotices.slice(0, 5).map((notice) => (
                  <div
                    key={notice.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1"
                  >
                    <div className="font-bold text-white">{notice.title}</div>
                    <p className="text-slate-300 leading-relaxed">{notice.message}</p>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>{notice.sentBy}</span>
                      <span>{notice.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-white mb-3">Academic Term Marks & Report Card</h2>
            <div className="space-y-2 text-xs">
              {student.academicScores.map((score, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <span className="font-semibold text-white">{score.subject}</span>
                    <span className="text-slate-400 text-[11px] ml-2 font-mono">
                      (Test: {score.internal} + Exam: {score.exam})
                    </span>
                  </div>
                  <div className="font-bold font-mono text-emerald-400 text-sm">
                    {score.total}/100 <span className="text-xs text-slate-400 font-normal">({score.grade})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Communications & Campus Contacts */}
        <div className="space-y-4">
          {/* School / College Circulated Notices & Messages */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              School & College Notices ({parentNotices.length})
            </h3>
            {parentNotices.length === 0 ? (
              <p className="text-xs text-slate-400">No new circulars or messages for your ward.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {parentNotices.slice(0, 5).map((notice) => (
                  <div
                    key={notice.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1"
                  >
                    <div className="font-bold text-white">{notice.title}</div>
                    <p className="text-slate-300 leading-relaxed">{notice.message}</p>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>{notice.sentBy}</span>
                      <span>{notice.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              Teacher & Mentor Communication
            </h3>
            <p className="text-xs text-slate-400 mb-3">
              Direct connection with your child&apos;s class mentor and subject teachers.
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="font-bold text-white">Mrs. Meenakshi Sundaram</div>
                <div className="text-[11px] text-slate-400">Class Mentor & Head of Academics</div>
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/80 text-indigo-400">
                  <Mail className="w-3.5 h-3.5" /> meenakshi.s@camconx.me
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="font-bold text-white">Campus Transport Helpdesk</div>
                <div className="text-[11px] text-slate-400">Bus Incharge & GPS Tracking Line</div>
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/80 text-sky-400">
                  <Phone className="w-3.5 h-3.5" /> +91 11 4982 7700
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-indigo-300">
            <p className="font-semibold mb-1">📅 Parent-Teacher Meeting (PTM)</p>
            Quarterly Parent-Teacher Meeting is scheduled for this coming Saturday, 09:30 AM to 01:00 PM. Digital slot booking is open.
          </div>
        </div>
      </div>
    </div>
  );
}
