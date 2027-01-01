"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePlatform } from "@/context/platform-context";
import { QRCodeSVG } from "qrcode.react";
import {
  ShieldCheck,
  Calendar,
  Clock,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ArrowRight,
  Download,
  Bus,
  Home,
  Check,
  UploadCloud,
  Bell,
  LayoutDashboard,
  MapPin,
} from "lucide-react";
import confetti from "canvas-confetti";
import { calculateLibraryFine } from "@/lib/library";
import {
  buildStudentWeekDays,
  formatTodayBanner,
  getDefaultWeekdayKey,
  getStudentScheduleWithAssignments,
  getStudentUpcomingExams,
  WeekdayKey,
} from "@/lib/student-schedule";

export function StudentPortalView({
  onNavigateTab,
}: {
  onNavigateTab: (
    tab: "PLATFORM" | "DASHBOARD" | "ACADEMICS" | "PASSPORT" | "FEES" | "OPERATIONS" | "ADVANCED" | "SETTINGS" | "WEBSITE"
  ) => void;
}) {
  const {
    currentInstitution,
    students,
    activeStudentId,
    assignments,
    fees,
    libraryBooks,
    libraryLoans,
    timetableSlots,
    examSubjectAssignments,
    classResultDeclarations,
    subjectMarksSubmissions,
    campusNotices,
    createLibraryFineInvoice,
  } = usePlatform();
  const [activeSubTab, setActiveSubTab] = useState<
    "OVERVIEW" | "ACADEMICS" | "TIMETABLE" | "HOMEWORK" | "FACILITIES" | "FINANCES"
  >("OVERVIEW");
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedDayKey, setSelectedDayKey] = useState<WeekdayKey>(() => getDefaultWeekdayKey(new Date()));
  const [homeworkFilter, setHomeworkFilter] = useState<"ALL" | "PENDING" | "SUBMITTED">("ALL");
  const [submissionMessage, setSubmissionMessage] = useState<string | null>(null);
  const [submittedAssignments, setSubmittedAssignments] = useState<Record<string, boolean>>({});
  const studentQrCodeRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const student = students.find((s) => s.id === activeStudentId) || students[0];
  const passport = student.academicPassport;
  const isCollege = currentInstitution.type === "COLLEGE";
  const modules = currentInstitution.modules;

  const classMatchedAssignments = assignments.filter(
    (a) =>
      (!a.institutionId || a.institutionId === student.currentInstitutionId) &&
      a.targetClassOrCourse === student.currentProgramOrClass
  );
  const studentAssignments =
    classMatchedAssignments.length > 0
      ? classMatchedAssignments
      : assignments.filter(
          (a) => !a.institutionId || a.institutionId === student.currentInstitutionId
        );
  const submittedCount = studentAssignments.filter((a) => submittedAssignments[a.id]).length;
  const pendingAssignments = studentAssignments.filter((a) => !submittedAssignments[a.id]);
  const filteredAssignments = studentAssignments.filter((a) => {
    if (homeworkFilter === "PENDING") return !submittedAssignments[a.id];
    if (homeworkFilter === "SUBMITTED") return Boolean(submittedAssignments[a.id]);
    return true;
  });

  const studentFees = fees.filter((f) => f.studentId === student.id);
  const studentLibraryLoans = libraryLoans.filter((loan) => loan.studentId === student.id);

  const todayBanner = formatTodayBanner(now);
  const weekDays = buildStudentWeekDays(now);
  const selectedDay = weekDays.find((d) => d.key === selectedDayKey) || weekDays[0];
  const selectedDayRelation: "past" | "today" | "future" = selectedDay.isToday
    ? "today"
    : selectedDay.isPast
    ? "past"
    : "future";
  const studentClassSlots = timetableSlots.filter(
    (slot) =>
      slot.institutionId === student.currentInstitutionId &&
      slot.targetClassOrCourse === student.currentProgramOrClass
  );

  const selectedDaySchedule = getStudentScheduleWithAssignments(
    selectedDay.key,
    isCollege,
    selectedDayRelation,
    now,
    studentClassSlots
  );

  const todayKey = getDefaultWeekdayKey(now);
  const todayDayInfo = weekDays.find((d) => d.key === todayKey) || weekDays[0];
  const todaySchedule = getStudentScheduleWithAssignments(
    todayDayInfo.key,
    isCollege,
    todayDayInfo.isToday ? "today" : "future",
    now,
    studentClassSlots
  );
  const assignedExamsForStudent = examSubjectAssignments
    .filter(
      (item) =>
        item.institutionId === student.currentInstitutionId &&
        item.className === student.currentProgramOrClass
    )
    .map((item) => {
      const parsed = new Date(`${item.examDate}T00:00:00`);
      const dayAndDate = Number.isNaN(parsed.getTime())
        ? item.examDate
        : `${parsed.toLocaleDateString("en-US", { weekday: "long" })}, ${parsed.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}`;
      return {
        subject: item.subject,
        examType: item.examTerm,
        dayAndDate,
        time: item.examTime,
        room: item.room,
      };
    });
  const upcomingExams =
    assignedExamsForStudent.length > 0
      ? assignedExamsForStudent
      : getStudentUpcomingExams(isCollege);
  const announcements = currentInstitution.website.announcements || [];
  const attendanceEligible = student.attendancePercentage >= 75;
  const studentResultDeclaration = classResultDeclarations.find(
    (d) =>
      d.institutionId === student.currentInstitutionId &&
      d.className === student.currentProgramOrClass
  );
  const studentClassSubmittedCount = subjectMarksSubmissions.filter(
    (s) =>
      s.institutionId === student.currentInstitutionId &&
      s.className === student.currentProgramOrClass
  ).length;
  const studentNotices = campusNotices.filter(
    (n) =>
      n.institutionId === student.currentInstitutionId &&
      (n.audience === "ALL" ||
        n.audience === "STUDENTS" ||
        (n.audience === "CLASS" && n.targetClassOrCourse === student.currentProgramOrClass))
  );

  const downloadStudentQrCode = () => {
    const svg = studentQrCodeRef.current;
    if (!svg) return;

    const qrBlob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml;charset=utf-8",
    });
    const downloadUrl = URL.createObjectURL(qrBlob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `${student.id}-qr.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  };

  return (
    <div className="space-y-3 sm:space-y-6 animate-fadeIn">
      {/* Student Banner - Personalized for Learner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
        <div className="flex flex-col justify-between gap-3 pt-1 sm:gap-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <img
              src={student.avatar}
              alt={student.fullName}
              className="h-12 w-12 shrink-0 rounded-xl border-2 border-indigo-500/40 object-cover shadow-md sm:h-16 sm:w-16 sm:rounded-2xl"
            />
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-400 sm:text-[10px]">
                  Student Learner
                </span>
                <span className="font-mono text-[10px] font-bold text-indigo-400 sm:text-xs">
                  {student.id}
                </span>
                <span className="text-[10px] text-slate-400 sm:text-xs">
                  • Roll: {student.rollNo}
                </span>
              </div>
              <h1 className="text-lg font-black leading-tight tracking-tight text-white sm:text-2xl">
                {student.fullName}
              </h1>
              <p className="mt-0.5 text-[10px] text-slate-300 sm:text-xs">
                {student.currentProgramOrClass} • {student.currentInstitutionName}
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 items-center gap-2.5 self-start rounded-xl border border-slate-800 bg-slate-950/80 px-2.5 py-2 sm:w-auto sm:gap-3.5 sm:px-3.5 sm:py-2.5 lg:ml-auto lg:self-center">
            <div className="shrink-0 rounded-lg border border-slate-200 bg-white p-1">
              <QRCodeSVG
                ref={studentQrCodeRef}
                value={student.id}
                size={76}
                className="h-14 w-14 sm:h-16 sm:w-16 lg:h-[76px] lg:w-[76px]"
                level="M"
                marginSize={2}
                bgColor="#ffffff"
                fgColor="#0f172a"
                title={`QR code for student ${student.id}`}
              />
            </div>
            <div className="min-w-0 space-y-0.5 sm:space-y-1">
              <p className="text-[11px] font-bold leading-tight text-white sm:text-xs">Student QR ID</p>
              <p className="truncate font-mono text-[9px] font-semibold text-indigo-400 sm:text-[10px]">{student.id}</p>
              <p className="text-[9px] leading-snug text-slate-400 sm:text-[10px]">
                Scan at gate, library & desk
              </p>
              <button
                type="button"
                onClick={downloadStudentQrCode}
                className="inline-flex min-h-8 items-center gap-1 pt-0.5 text-[10px] font-semibold text-indigo-400 hover:text-indigo-300"
              >
                <Download className="h-3 w-3" /> Download QR
              </button>
            </div>
          </div>
        </div>

        {/* Essential Student Status Strip - Only what student needs */}
        <div className="mt-4 grid grid-cols-4 gap-1 border-t border-slate-800/80 pt-3 md:mt-6 md:gap-3 md:pt-5">
          <div className="min-w-0 rounded-lg border border-slate-800/80 bg-slate-950/60 p-1.5 md:rounded-xl md:p-3">
            <div className="flex min-w-0 flex-col items-start gap-0.5 md:flex-row md:items-center md:justify-between md:gap-2">
              <span className="hidden text-[11px] text-slate-400 md:block">Attendance Rate</span>
              <span className="truncate text-[9px] text-slate-400 md:hidden">Attend.</span>
              <span className={`hidden rounded px-1.5 py-0.5 text-[10px] font-semibold md:inline-flex ${attendanceEligible ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>
                {attendanceEligible ? "Eligible (≥75%)" : "Below 75%"}
              </span>
            </div>
            <span className={`mt-0.5 block text-[8px] font-semibold md:hidden ${attendanceEligible ? "text-emerald-400" : "text-amber-400"}`}>
              {attendanceEligible ? "Eligible" : "Not eligible"}
            </span>
            <div className="mt-0.5 truncate text-xs font-black text-emerald-400 md:text-xl">
              {student.attendancePercentage}%
            </div>
            <div className="truncate text-[8px] text-slate-500 md:text-[10px]">{student.attendanceSummary.presentDays}/{student.attendanceSummary.totalDays}d</div>
          </div>

          <div className="min-w-0 rounded-lg border border-slate-800/80 bg-slate-950/60 p-1.5 md:rounded-xl md:p-3">
            <div className="hidden text-[11px] text-slate-400 md:block">Grade / CGPA</div>
            <div className="truncate text-[9px] text-slate-400 md:hidden">Grade</div>
            <div className="mt-0.5 truncate text-[8px] font-black text-indigo-400 md:text-xl">
              {student.overallGradeOrCGPA}
            </div>
            <div className="hidden text-[10px] text-slate-500 md:block">Term Ranking: Top 5%</div>
            <div className="truncate text-[8px] text-slate-500 md:hidden">Top 5%</div>
          </div>

          <button
            type="button"
            onClick={() => setActiveSubTab("FINANCES")}
            className="min-w-0 rounded-lg border border-slate-800/80 bg-slate-950/60 p-1.5 text-left transition hover:border-indigo-500/40 md:rounded-xl md:p-3"
          >
            <div className="hidden text-[11px] text-slate-400 md:block">Pending Dues</div>
            <div className="truncate text-[9px] text-slate-400 md:hidden">Dues</div>
            <div className={`mt-0.5 hidden truncate text-base font-black leading-tight md:block md:text-xl ${student.feeDueAmount > 0 ? "text-amber-400" : "text-emerald-400"}`}>
              {student.feeDueAmount > 0 ? `₹${student.feeDueAmount.toLocaleString()}` : "Fully Cleared"}
            </div>
            <div className={`mt-0.5 truncate text-[10px] font-bold md:hidden ${student.feeDueAmount > 0 ? "text-amber-400" : "text-emerald-400"}`}>
              {student.feeDueAmount > 0 ? `₹${student.feeDueAmount.toLocaleString()}` : "Cleared"}
            </div>
            <div className="truncate text-[8px] text-slate-500 md:text-[10px]">{student.feeStatus}</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("HOMEWORK")}
            className="min-w-0 rounded-lg border border-slate-800/80 bg-slate-950/60 p-1.5 text-left transition hover:border-indigo-500/40 md:rounded-xl md:p-3"
          >
            <div className="hidden text-[11px] text-slate-400 md:block">Homework Submissions</div>
            <div className="truncate text-[9px] text-slate-400 md:hidden">Homework</div>
            <div className="hidden truncate text-base font-black leading-tight text-sky-400 md:block md:text-xl">
              {pendingAssignments.length > 0 ? `${pendingAssignments.length} Pending` : "All Submitted"}
            </div>
            <div className="mt-0.5 truncate text-[8px] font-bold text-sky-400 md:hidden">
              {pendingAssignments.length > 0 ? `${pendingAssignments.length} pending` : "All done"}
            </div>
            <div className="hidden truncate text-[10px] text-slate-500 md:block">
              {submittedCount} of {studentAssignments.length} Submitted
            </div>
            <div className="truncate text-[8px] text-slate-500 md:hidden">
              {submittedCount}/{studentAssignments.length} done
            </div>
          </button>
        </div>
      </div>

      {/* Student Sub-Tabs - Clean & Focused on Student Needs */}
      <div className="mobile-scroll-row flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab("OVERVIEW")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
            activeSubTab === "OVERVIEW" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard Overview
        </button>
        <button
          onClick={() => setActiveSubTab("ACADEMICS")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "ACADEMICS" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          My Courses & Marks
        </button>
        <button
          onClick={() => setActiveSubTab("TIMETABLE")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
            activeSubTab === "TIMETABLE" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" /> Class Timetable
        </button>
        <button
          onClick={() => setActiveSubTab("HOMEWORK")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "HOMEWORK" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          Homework & Assignments ({pendingAssignments.length})
        </button>
        <button
          onClick={() => setActiveSubTab("FACILITIES")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "FACILITIES" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          My Facilities (Bus / Hostel / Library)
        </button>
        <button
          onClick={() => setActiveSubTab("FINANCES")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "FINANCES" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          Fee Invoices & Receipts
        </button>
      </div>

      {/* SUBTAB: Student Dashboard Overview */}
      {activeSubTab === "OVERVIEW" && (
        <div className="space-y-6">
          {/* Highlighted Latest Notice Alert */}
          {(studentNotices.length > 0 || announcements.length > 0) && (
            <div className="rounded-2xl border-2 border-amber-500/40 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      Important Notice
                    </span>
                    {studentNotices[0] && (
                      <span className="text-[11px] font-mono text-slate-400">
                        {studentNotices[0].createdAt} • {studentNotices[0].sentBy}
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-white">
                    {studentNotices[0]?.title || "Official Campus Announcement"}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {studentNotices[0]?.message || announcements[0]}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-amber-400 shrink-0 self-start sm:self-center">
                {studentNotices.length + announcements.length} Active Notice(s)
              </span>
            </div>
          )}

          {/* Balanced 2-Column Dashboard Grid (no dead whitespace) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column (7 cols): Schedule + Homework + Exams */}
            <div className="lg:col-span-7 space-y-6">
              {/* Today's Timetable Preview */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-400" />
                      Today&apos;s Class Schedule
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {todayBanner.isWeekendSunday
                        ? `Today is ${todayBanner.fullLabel} (Weekend) • Showing Monday preview (${todayDayInfo.fullLabel})`
                        : `${todayBanner.fullLabel} • ${todaySchedule.length} scheduled periods`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("TIMETABLE")}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 self-start sm:self-auto transition"
                  >
                    Full Timetable <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {todaySchedule.map((item) => (
                    <div
                      key={item.periodNo}
                      className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                          {item.periodNo}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-white">{item.subject}</div>
                          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                            <span className="text-indigo-400 font-medium">{todayDayInfo.shortDay}, {todayDayInfo.formattedDate}</span>
                            <span>•</span>
                            <span>{item.time}</span>
                            <span>•</span>
                            <span>{item.faculty}</span>
                            <span>•</span>
                            <span>{item.room}</span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] px-2.5 py-1 rounded-full font-semibold self-start sm:self-auto ${
                          item.status === "Completed"
                            ? "bg-slate-800 text-slate-400"
                            : item.status === "Ongoing"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-indigo-500/10 text-indigo-300"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pending Homework & Deadlines */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-sky-400" />
                    Pending Homework & Deadlines
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("HOMEWORK")}
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    View All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                {pendingAssignments.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-medium">
                    All assigned homework is submitted. Great work!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {pendingAssignments.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{a.title}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {a.subject} • Due: {a.dueDate}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSubTab("HOMEWORK")}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold shrink-0"
                        >
                          Submit
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upcoming Exam & Result Declaration */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  Upcoming Exam & Result Declaration
                </h3>
                {studentResultDeclaration && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      studentResultDeclaration.status === "DECLARED"
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
                    }`}
                  >
                    <div className="font-bold">
                      {studentResultDeclaration.status === "DECLARED"
                        ? `Results Declared (${studentResultDeclaration.examTerm}) — ${studentResultDeclaration.declarationDate}`
                        : `Result Declaration Date: ${studentResultDeclaration.declarationDate}`}
                    </div>
                    <div className="text-[11px] opacity-90 mt-0.5">
                      {studentResultDeclaration.announcementNote ||
                        `${studentClassSubmittedCount} subject(s) submitted by faculty so far.`}
                    </div>
                  </div>
                )}
                <div className="space-y-2.5">
                  {upcomingExams.map((exam, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{exam.subject}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {exam.dayAndDate} • {exam.time}
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-semibold">
                          {exam.examType}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">{exam.room}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column (5 cols): Highlighted Notices + Attendance */}
            <div className="lg:col-span-5 space-y-6">
              {/* Highlighted Campus Notices & Messages */}
              <div className="bg-slate-900 border-2 border-amber-500/30 rounded-2xl p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-amber-400" />
                    Campus Notices & Messages
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold">
                    {studentNotices.length + announcements.length} Highlighted
                  </span>
                </div>
                <div className="space-y-2.5">
                  {studentNotices.map((notice) => {
                    const accentClass =
                      notice.category === "URGENT"
                        ? "border-l-4 border-l-rose-500 border-rose-500/30 bg-rose-500/10"
                        : notice.category === "CIRCULAR"
                        ? "border-l-4 border-l-amber-500 border-amber-500/30 bg-amber-500/10"
                        : "border-l-4 border-l-indigo-500 border-indigo-500/30 bg-indigo-500/10";
                    return (
                      <div
                        key={notice.id}
                        className={`p-3 rounded-xl border text-xs space-y-1 ${accentClass}`}
                      >
                        <div className="font-bold text-white flex items-center justify-between gap-2">
                          <span>{notice.title}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/70 text-amber-400 font-bold shrink-0">
                            {notice.category}
                          </span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{notice.message}</p>
                        <div className="text-[10px] text-slate-400 pt-0.5">
                          {notice.sentBy} • {notice.createdAt}
                        </div>
                      </div>
                    );
                  })}
                  {announcements.length === 0 && studentNotices.length === 0 ? (
                    <p className="text-xs text-slate-400">No new announcements posted.</p>
                  ) : (
                    announcements.map((notice, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 border-l-4 border-l-amber-400 text-xs text-slate-300 leading-relaxed"
                      >
                        {notice}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Attendance Tracker */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Attendance & Roll-Call
                  </h3>
                  <span className="text-xs font-bold text-emerald-400">
                    {student.attendancePercentage}%
                  </span>
                </div>

                <div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${attendanceEligible ? "bg-emerald-500" : "bg-amber-500"}`}
                      style={{ width: `${Math.min(100, student.attendancePercentage)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
                    <span>{student.attendanceSummary.presentDays} Present / {student.attendanceSummary.totalDays} Total Days</span>
                    <span>Min Req: 75%</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="text-[11px] font-semibold text-slate-300">Recent Attendance Log</div>
                  {student.attendanceSummary.recentTimeline.slice(0, 4).map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-1">
                      <div className="min-w-0 pr-2">
                        <div className="text-slate-200 font-medium truncate">{entry.subject}</div>
                        <div className="text-[10px] text-slate-400">{entry.date}</div>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-semibold shrink-0 ${
                          entry.status === "Present"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : entry.status === "Late"
                            ? "bg-amber-500/15 text-amber-400"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        {entry.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: Academics & Marks */}
      {activeSubTab === "ACADEMICS" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {studentResultDeclaration && (
              <div
                className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  studentResultDeclaration.status === "DECLARED"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
                }`}
              >
                <div>
                  <div className="font-bold text-sm">
                    {studentResultDeclaration.status === "DECLARED"
                      ? `Official ${studentResultDeclaration.examTerm} Results Declared`
                      : `Scheduled Result Declaration: ${studentResultDeclaration.declarationDate}`}
                  </div>
                  <div className="opacity-90 mt-0.5">
                    {studentResultDeclaration.announcementNote ||
                      `${studentClassSubmittedCount} subject marks submitted by faculty.`}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-950/60 border border-slate-700 font-mono font-bold shrink-0">
                  {studentResultDeclaration.status === "DECLARED"
                    ? `Declared: ${studentResultDeclaration.declarationDate}`
                    : `Date: ${studentResultDeclaration.declarationDate}`}
                </span>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-white mb-4">Current Term Marks & Assessments</h2>
              <div className="space-y-3">
                {student.academicScores.map((score, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sm text-white">{score.subject}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Internal Test: <span className="text-slate-200">{score.internal}/30</span> • Exam: <span className="text-slate-200">{score.exam}/70</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-emerald-400 text-sm">
                        {score.total} / 100
                      </div>
                      <div className="text-[10px] text-slate-400">{score.grade}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                Verified Digital Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {passport.verifiedSkills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium"
                  >
                    {sk}
                  </span>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 text-xs text-slate-400">
                Permanent Identity: <span className="text-white font-mono">{student.id}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-indigo-300">
              <p className="font-semibold mb-1">Campus Exam Notice</p>
              Autonomous examination hall tickets are available for digital download in your Academic Passport.
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: Timetable */}
      {activeSubTab === "TIMETABLE" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Daily Timetable & Classroom Allocation</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Classroom venues, subject teachers, day/date schedule, and period times.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Today: {todayBanner.fullLabel}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs font-semibold text-slate-300">
                Viewing: {selectedDay.fullLabel}
              </div>
            </div>
          </div>

          {/* Weekly Day & Date Selector (Mon - Sat) */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {weekDays.map((day) => {
              const isSelected = day.key === selectedDay.key;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDayKey(day.key)}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    isSelected
                      ? "bg-indigo-600 border-indigo-500 text-white shadow"
                      : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold">{day.dayName}</span>
                    {day.isToday && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-emerald-500/15 text-emerald-400"
                        }`}
                      >
                        Today
                      </span>
                    )}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${isSelected ? "text-indigo-100" : "text-slate-400"}`}>
                    {day.formattedDate}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {selectedDaySchedule.map((item) => (
              <div
                key={item.periodNo}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {item.periodNo}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-white">{item.subject}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                        {item.type}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 text-indigo-400 font-semibold">
                        <Calendar className="w-3 h-3" />
                        {selectedDay.shortDay}, {selectedDay.formattedDate}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {item.time}
                      </span>
                      <span>•</span>
                      <span className="text-slate-300 font-medium">{item.faculty}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {item.room}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                      item.status === "Completed"
                        ? "bg-slate-800 text-slate-400"
                        : item.status === "Ongoing"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse"
                        : "bg-indigo-500/10 text-indigo-300"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: Homework */}
      {activeSubTab === "HOMEWORK" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Active Homework & Assignments</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {pendingAssignments.length} pending • {submittedCount} submitted
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
              {(["ALL", "PENDING", "SUBMITTED"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setHomeworkFilter(filter)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    homeworkFilter === filter
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {filter === "ALL" ? "All" : filter === "PENDING" ? "Pending" : "Submitted"}
                </button>
              ))}
            </div>
          </div>

          {submissionMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {submissionMessage}
              </span>
              <button
                type="button"
                onClick={() => setSubmissionMessage(null)}
                className="text-[11px] underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="space-y-3">
            {filteredAssignments.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
                No assignments in this category.
              </div>
            ) : (
              filteredAssignments.map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">{a.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono">
                        {a.maxMarks} Pts
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                      <span>{a.subject}</span>
                      <span>•</span>
                      <span>Due: {a.dueDate}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {submittedAssignments[a.id] ? (
                      <span className="px-3.5 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold text-xs flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Submitted (Grading In-Progress)
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setSubmittedAssignments((prev) => ({ ...prev, [a.id]: true }));
                          setSubmissionMessage(
                            `Homework "${a.title}" submitted to course faculty and logged on ${todayBanner.fullLabel}.`
                          );
                          try {
                            confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
                          } catch {}
                        }}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow flex items-center gap-1.5"
                      >
                        <UploadCloud className="w-3.5 h-3.5" /> Submit Solution PDF
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB: Student Facilities - Only What Student Needs */}
      {activeSubTab === "FACILITIES" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Transport Card */}
          {modules.fleetTransport ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
                  <Bus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">My Bus Route</h3>
                  <p className="text-xs text-slate-400">GPS live tracking enabled</p>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Route Number:</span>
                  <span className="font-bold text-white">Route #12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Bus Plate:</span>
                  <span className="font-mono text-indigo-300">DL-01-AB-4491</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pickup Stop:</span>
                  <span className="text-white">Sector 14 Main Gate</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Morning Pickup:</span>
                  <span className="text-emerald-400 font-semibold">07:45 AM</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-5 text-center text-xs text-slate-500">
              <Bus className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Campus Fleet Transport not opted for this term.
            </div>
          )}

          {/* Hostel Card */}
          {modules.residentialHostel ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Home className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Hostel Residence</h3>
                  <p className="text-xs text-slate-400">Boarding & Mess Pass</p>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Block Name:</span>
                  <span className="font-bold text-white">Aryabhata Block (East)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Room Allocated:</span>
                  <span className="font-mono text-emerald-400 font-bold">Room 304 - Bed B</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Resident Warden:</span>
                  <span className="text-white">Dr. K. S. Murthy</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Night Curfew:</span>
                  <span className="text-amber-400 font-semibold">09:30 PM</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-5 text-center text-xs text-slate-500">
              <Home className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Day Scholar Student (Hostel module inactive).
            </div>
          )}

          {/* Library Card */}
          {modules.digitalLibrary ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Digital Library Pass</h3>
                  <p className="text-xs text-slate-400">Books borrowed & catalog</p>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs space-y-2">
                <div className="text-slate-400 text-[11px]">
                  My book issue history ({studentLibraryLoans.length})
                </div>
                <p className="text-[10px] text-slate-500">
                  Late fine: ₹5 per overdue day, up to ₹150 per book.
                </p>
                {studentLibraryLoans.length === 0 ? (
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-400">
                    No books have been issued to you yet.
                  </div>
                ) : (
                  studentLibraryLoans.map((loan) => {
                    const book = libraryBooks.find((item) => item.id === loan.bookId);
                    const fine = calculateLibraryFine(loan);
                    const paidFine = fees
                      .filter((fee) => fee.libraryLoanId === loan.id && fee.status === "PAID")
                      .reduce((total, fee) => total + fee.amount, 0);
                    const fineDue = Math.max(0, fine - paidFine);

                    return (
                      <div key={loan.id} className="p-2 rounded bg-slate-900 border border-slate-800 space-y-1.5">
                        <div className="font-bold text-white">{book?.title || "Library book"}</div>
                        <div className="text-[10px] text-slate-400">Issue ID: {loan.id}</div>
                        <div className="text-[10px] text-slate-400">
                          Issued: {new Date(`${loan.issuedAt}T00:00:00`).toLocaleDateString()}
                          {" · "}Due: {new Date(`${loan.dueDate}T00:00:00`).toLocaleDateString()}
                        </div>
                        {loan.returnedAt && (
                          <div className="text-[10px] text-slate-400">
                            Returned: {new Date(loan.returnedAt).toLocaleDateString()}
                          </div>
                        )}
                        <div className={`text-[10px] font-semibold ${fineDue > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                          {loan.returnedAt ? "Returned" : fine > 0 ? "Overdue" : "On loan"}
                          {fine > 0 && (
                            <>
                              {" · "}
                              {fineDue > 0
                                ? `Fine due: ₹${fineDue.toLocaleString("en-IN")}`
                                : "Fine paid"}
                            </>
                          )}
                        </div>
                        {fineDue > 0 && (
                          <button
                            onClick={() => {
                              createLibraryFineInvoice(loan.id);
                              onNavigateTab("FEES");
                            }}
                            className="mt-1 px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-semibold"
                          >
                            Pay Fine
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
                <button
                  onClick={() => onNavigateTab("ADVANCED")}
                  className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-400 font-medium text-xs transition"
                >
                  Browse Campus Library Catalog
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-5 text-center text-xs text-slate-500">
              <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Campus Library offline.
            </div>
          )}
        </div>
      )}

      {/* SUBTAB: Finances */}
      {activeSubTab === "FINANCES" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">My Fee Invoices & Receipts</h2>
              <p className="text-xs text-slate-400">Download fee vouchers and view payment status.</p>
            </div>
            <button
              onClick={() => onNavigateTab("FEES")}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <CreditCard className="w-3.5 h-3.5" /> Pay Tuition Online
            </button>
          </div>

          <div className="space-y-3">
            {studentFees.map((fee) => (
              <div
                key={fee.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-white">{fee.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Invoice: <span className="font-mono text-slate-300">{fee.id}</span> • Due Date: {fee.dueDate}
                    {fee.receiptNo && (
                      <>
                        {" • "}Receipt: <span className="font-mono text-emerald-400">{fee.receiptNo}</span>
                      </>
                    )}
                    {fee.paidDate && (
                      <>
                        {" • "}Paid: {fee.paidDate}{fee.paymentMode ? ` (${fee.paymentMode})` : ""}
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="text-right">
                    <div className="font-mono font-bold text-white text-sm">
                      ₹{fee.amount.toLocaleString()}
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                        fee.status === "PAID"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {fee.status}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab("FEES")}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold shrink-0"
                  >
                    {fee.status === "PAID" ? "Download Receipt" : "Pay / Invoice PDF"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
