"use client";

import React, { useEffect, useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  buildStudentWeekDays,
  formatTodayBanner,
  getDefaultWeekdayKey,
  WeekdayKey,
} from "@/lib/student-schedule";
import { NoticeBroadcastPanel } from "./notice-broadcast-panel";
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileText,
  GraduationCap,
  Plus,
  Send,
  UploadCloud,
  XCircle,
} from "lucide-react";

export function FacultyPortalView() {
  const {
    currentInstitution,
    currentUser,
    faculty,
    students,
    classes,
    assignments,
    timetableSlots,
    examCycles,
    examSubjectAssignments,
    subjectMarksSubmissions,
    classResultDeclarations,
    campusNotices,
    submitClassSubjectMarks,
    createAssignment,
    updateStudentAttendance,
  } = usePlatform();

  const [activeSubTab, setActiveSubTab] = useState<
    "TIMETABLE" | "ATTENDANCE" | "ASSIGNMENTS" | "GRADEBOOK" | "NOTICES"
  >("TIMETABLE");

  const activeFaculty =
    faculty.find((f) => f.id === currentUser?.camId) ||
    faculty.find((f) => f.institutionId === currentInstitution.id) ||
    faculty[0];

  const campusClasses = classes.filter((c) => c.institutionId === currentInstitution.id);
  const campusStudents = students.filter((s) => s.currentInstitutionId === currentInstitution.id);
  const campusExams = examCycles.filter((e) => e.institutionId === currentInstitution.id);
  const openExam = campusExams.find((e) => e.status === "MARKS_OPEN") || campusExams[0];

  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedDayKey, setSelectedDayKey] = useState<WeekdayKey>(() =>
    getDefaultWeekdayKey(new Date())
  );
  const [selectedSubject, setSelectedSubject] = useState(
    activeFaculty?.assignedSubjects?.[0] || campusClasses[0]?.subjects[0] || "Mathematics"
  );
  const [selectedClass, setSelectedClass] = useState(
    activeFaculty?.assignedClassesOrCourses?.[0] || campusClasses[0]?.name || "Class 10 - Section A"
  );
  const [examTerm, setExamTerm] = useState(openExam?.name || "Term 1 / Mid-Term 2026");
  const [marksDrafts, setMarksDrafts] = useState<
    Record<string, { internal: number; exam: number }>
  >({});
  const [marksSuccessBanner, setMarksSuccessBanner] = useState<string | null>(null);
  const [attendanceToast, setAttendanceToast] = useState<string | null>(null);

  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDesc, setAssignmentDesc] = useState("");
  const [assignmentPoints, setAssignmentPoints] = useState(100);
  const [assignmentDueDate, setAssignmentDueDate] = useState("2026-12-24");
  const [showCreatedToast, setShowCreatedToast] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const isCollege = currentInstitution.type === "COLLEGE";
  const todayBanner = formatTodayBanner(now);
  const weekDays = buildStudentWeekDays(now);
  const selectedDay = weekDays.find((d) => d.key === selectedDayKey) || weekDays[0];

  const assignedDaySlots = timetableSlots
    .filter(
      (slot) =>
        slot.institutionId === currentInstitution.id &&
        slot.facultyId === activeFaculty?.id &&
        slot.dayOfWeek === selectedDay.key
    )
    .sort((a, b) => a.periodNumber - b.periodNumber);

  const teacherSchedule =
    assignedDaySlots.length > 0
      ? assignedDaySlots.map((slot) => ({
          period: `Period ${slot.periodNumber} (${slot.timeSlot})`,
          subject: slot.subject,
          batch: slot.targetClassOrCourse,
          room: slot.room,
          status: selectedDay.isPast ? "Completed" : selectedDay.isToday ? "Ongoing" : "Scheduled",
        }))
      : [
          {
            period: "Period 1 (08:30 - 09:15 AM)",
            subject:
              activeFaculty?.assignedSubjects?.[0] ||
              (isCollege ? "Distributed Cloud Systems" : "Mathematics"),
            batch:
              activeFaculty?.assignedClassesOrCourses?.[0] ||
              (isCollege ? "B.Tech Computer Science & AI (6th Semester)" : "Class 10 - Section A"),
            room: "Hall B-204",
            status: selectedDay.isPast ? "Completed" : selectedDay.isToday ? "Completed" : "Scheduled",
          },
          {
            period: "Period 2 (09:20 - 10:05 AM)",
            subject:
              activeFaculty?.assignedSubjects?.[1] ||
              (isCollege ? "Deep Neural Networks & Computer Vision" : "Science"),
            batch:
              activeFaculty?.assignedClassesOrCourses?.[1] ||
              (isCollege ? "B.Tech Computer Science (1st Sem)" : "Class 10 - Section B"),
            room: "AI Lab 3",
            status: selectedDay.isPast ? "Completed" : selectedDay.isToday ? "Ongoing" : "Scheduled",
          },
        ];

  const activeExamObj = campusExams.find((e) => e.name === examTerm) || openExam;
  const activeExamTerm = activeExamObj?.name || examTerm;

  const myOpenExamAssignments = openExam
    ? examSubjectAssignments.filter(
        (a) =>
          a.institutionId === currentInstitution.id &&
          a.examTerm === openExam.name &&
          a.facultyId === activeFaculty?.id
      )
    : [];

  const pendingMarksheetsCount = myOpenExamAssignments.filter(
    (assign) =>
      !subjectMarksSubmissions.some(
        (s) =>
          s.institutionId === currentInstitution.id &&
          s.examTerm === assign.examTerm &&
          s.className === assign.className &&
          s.subject.toLowerCase() === assign.subject.toLowerCase()
      )
  ).length;

  const teacherNotices = campusNotices.filter(
    (n) =>
      n.institutionId === currentInstitution.id &&
      (n.audience === "ALL" || n.audience === "FACULTY")
  );

  const campusAssignments = assignments.filter(
    (a) => !a.institutionId || a.institutionId === currentInstitution.id
  );

  const allTeacherSubjectOptions = Array.from(
    new Set([
      ...(activeFaculty?.assignedSubjects || []),
      ...campusClasses.flatMap((c) => c.subjects),
    ])
  );

  const handlePostAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentTitle.trim()) return;

    createAssignment({
      institutionId: currentInstitution.id,
      title: assignmentTitle.trim(),
      subject: selectedSubject,
      targetClassOrCourse: selectedClass,
      assignedBy: activeFaculty?.name || "Faculty Portal",
      dueDate: assignmentDueDate,
      maxMarks: assignmentPoints,
      totalSubmissions: 0,
      status: "Active",
    });

    setAssignmentTitle("");
    setAssignmentDesc("");
    setShowCreatedToast(true);
    window.setTimeout(() => setShowCreatedToast(false), 2500);
  };

  return (
    <div className="space-y-3 sm:space-y-5 animate-fadeIn">
      {/* Clean Faculty Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-5">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
        <div className="flex flex-col gap-3 pt-1 sm:gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-start gap-2.5 sm:items-center sm:gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 sm:h-14 sm:w-14 sm:rounded-2xl">
              <GraduationCap className="h-5 w-5 sm:h-7 sm:w-7" />
            </div>
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-400 sm:text-[10px]">
                  Faculty Workspace
                </span>
                {activeFaculty && (
                  <span className="font-mono text-[10px] font-bold text-indigo-400 sm:text-xs">
                    {activeFaculty.id}
                  </span>
                )}
                <span className="text-[10px] text-slate-400 sm:text-xs">• {currentInstitution.name}</span>
              </div>
              <h1 className="text-lg font-black leading-tight tracking-tight text-white sm:text-xl md:text-2xl">
                {activeFaculty?.name || "Faculty Instruction Hub"}
              </h1>
              <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
                {activeFaculty
                  ? `${activeFaculty.designation} • ${activeFaculty.departmentOrWing}`
                  : "Manage classes, roll-call attendance, homework, and exam marksheets."}
              </p>
            </div>
          </div>

          {activeFaculty?.assignedSubjects && activeFaculty.assignedSubjects.length > 0 && (
            <div className="flex flex-wrap gap-1.5 md:max-w-md md:justify-end">
              {activeFaculty.assignedSubjects.map((sub, idx) => (
                <span
                  key={idx}
                  className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-medium text-emerald-400 sm:px-2.5 sm:py-1 sm:text-[11px]"
                >
                  {sub}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Teacher Quick Overview Strip */}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-3 sm:mt-5 sm:gap-3 sm:pt-5 md:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveSubTab("TIMETABLE")}
            className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5 text-left transition hover:border-indigo-500/40 sm:p-3"
          >
            <div className="text-[9px] text-slate-400 sm:text-[11px]">Today&apos;s Classes</div>
            <div className="mt-0.5 text-base font-black text-indigo-400 sm:text-xl">
              {teacherSchedule.length} Periods
            </div>
            <div className="truncate text-[9px] text-slate-400 sm:text-[10px]">{todayBanner.fullLabel}</div>
          </button>

          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5 sm:p-3">
            <div className="text-[9px] text-slate-400 sm:text-[11px]">Assigned Classes & Subjects</div>
            <div className="mt-0.5 text-base font-black text-white sm:text-xl">
              {activeFaculty?.assignedClassesOrCourses.length || campusClasses.length} Classes
            </div>
            <div className="text-[9px] text-slate-400 sm:text-[10px]">
              {activeFaculty?.assignedSubjects?.length || 0} Subject(s) assigned
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (openExam) setExamTerm(openExam.name);
              setActiveSubTab("GRADEBOOK");
            }}
            className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5 text-left transition hover:border-indigo-500/40 sm:p-3"
          >
            <div className="text-[9px] text-slate-400 sm:text-[11px]">Active Exam Marksheets</div>
            <div
              className={`mt-0.5 text-base font-black sm:text-xl ${
                pendingMarksheetsCount > 0 ? "text-amber-400" : "text-emerald-400"
              }`}
            >
              {pendingMarksheetsCount > 0 ? `${pendingMarksheetsCount} Pending` : "All Submitted"}
            </div>
            <div className="truncate text-[9px] text-slate-400 sm:text-[10px]">
              {openExam?.name || "No active exam"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("NOTICES")}
            className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5 text-left transition hover:border-indigo-500/40 sm:p-3"
          >
            <div className="text-[9px] text-slate-400 sm:text-[11px]">Campus Notices</div>
            <div className="mt-0.5 text-base font-black text-sky-400 sm:text-xl">
              {teacherNotices.length} Active
            </div>
            <div className="text-[9px] text-slate-400 sm:text-[10px]">Circulars & Class Messages</div>
          </button>
        </div>
      </div>

      {/* Teacher Navigation */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1.5 sm:flex sm:flex-wrap sm:gap-2">
        <button
          type="button"
          onClick={() => setActiveSubTab("TIMETABLE")}
          className={`flex w-full min-w-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] font-semibold transition sm:w-auto sm:shrink-0 sm:px-3.5 sm:text-xs ${
            activeSubTab === "TIMETABLE"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span className="sm:hidden">Schedule</span>
          <span className="hidden sm:inline">Timetable & Schedule</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("ATTENDANCE")}
          className={`flex w-full min-w-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] font-semibold transition sm:w-auto sm:shrink-0 sm:px-3.5 sm:text-xs ${
            activeSubTab === "ATTENDANCE"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span className="sm:hidden">Attendance</span>
          <span className="hidden sm:inline">Take Attendance</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("ASSIGNMENTS")}
          className={`flex w-full min-w-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] font-semibold transition sm:w-auto sm:shrink-0 sm:px-3.5 sm:text-xs ${
            activeSubTab === "ASSIGNMENTS"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <FileText className="h-3.5 w-3.5 shrink-0" />
          <span className="sm:hidden">Assignments</span>
          <span className="hidden sm:inline">Assignments & Homework</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("GRADEBOOK")}
          className={`flex w-full min-w-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] font-semibold transition sm:w-auto sm:shrink-0 sm:px-3.5 sm:text-xs ${
            activeSubTab === "GRADEBOOK"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
          <span className="sm:hidden">Marksheets</span>
          <span className="hidden sm:inline">Exams & Marksheet Upload</span>
          {pendingMarksheetsCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300">
              {pendingMarksheetsCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("NOTICES")}
          className={`flex w-full min-w-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] font-semibold transition sm:w-auto sm:shrink-0 sm:px-3.5 sm:text-xs ${
            activeSubTab === "NOTICES"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Bell className="h-3.5 w-3.5 shrink-0" />
          <span className="sm:hidden">Notices</span>
          <span className="hidden sm:inline">Notices & Messages ({teacherNotices.length})</span>
        </button>
      </div>

      {/* SUBTAB 1: Timetable & Schedule */}
      {activeSubTab === "TIMETABLE" && (
        <div className="grid grid-cols-1 items-start gap-3 sm:gap-6 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:space-y-4 sm:p-5 lg:col-span-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Teaching Schedule ({selectedDay.fullLabel})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Today: {todayBanner.fullLabel} • Assigned by {currentInstitution.name}
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 self-start sm:self-auto">
                {teacherSchedule.length} Periods {assignedDaySlots.length > 0 ? "(Admin Assigned)" : ""}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {weekDays.map((day) => {
                const isSelected = day.key === selectedDay.key;
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => setSelectedDayKey(day.key)}
                    className={`p-2 rounded-xl border text-left transition ${
                      isSelected
                        ? "bg-indigo-600 border-indigo-500 text-white shadow"
                        : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <div className="text-[11px] font-bold">{day.shortDay}</div>
                    <div className={`text-[10px] ${isSelected ? "text-indigo-100" : "text-slate-400"}`}>
                      {day.shortDate}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              {teacherSchedule.map((slot, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:flex-row sm:items-center sm:gap-3 sm:p-3.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                      {i + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white">{slot.subject}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-slate-400 sm:gap-2 sm:text-xs">
                        <span className="text-indigo-400 font-medium">
                          {selectedDay.shortDay}, {selectedDay.formattedDate}
                        </span>
                        <span>•</span>
                        <span>{slot.period}</span>
                        <span>•</span>
                        <span className="text-slate-200 font-medium">{slot.batch}</span>
                        <span>•</span>
                        <span>{slot.room}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <span
                      className={`text-[11px] px-2.5 py-1 rounded-full font-semibold ${
                        slot.status === "Completed"
                          ? "bg-slate-800 text-slate-400"
                          : slot.status === "Ongoing"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-indigo-500/10 text-indigo-300"
                      }`}
                    >
                      {slot.status}
                    </span>
                    {slot.status !== "Completed" && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSubject(slot.subject);
                          setSelectedClass(slot.batch);
                          setActiveSubTab("ATTENDANCE");
                        }}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                      >
                        Mark Roll
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 sm:space-y-4 lg:col-span-4">
            {openExam && (
              <div className="space-y-3 rounded-2xl border-2 border-indigo-500/30 bg-slate-900 p-3 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                    Active Exam Duty
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Decl: {openExam.targetDeclarationDate}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{openExam.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {openExam.startDate} → {openExam.endDate} • Max {openExam.maxInternal}+{openExam.maxTheory}
                  </p>
                </div>
                <div className="text-xs text-slate-300">
                  Assigned: <strong className="text-white">{myOpenExamAssignments.length}</strong> subject(s) •{" "}
                  <strong className={pendingMarksheetsCount > 0 ? "text-amber-400" : "text-emerald-400"}>
                    {pendingMarksheetsCount} pending
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setExamTerm(openExam.name);
                    if (myOpenExamAssignments[0]) {
                      setSelectedClass(myOpenExamAssignments[0].className);
                      setSelectedSubject(myOpenExamAssignments[0].subject);
                    }
                    setActiveSubTab("GRADEBOOK");
                  }}
                  className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Upload Subject Marksheet
                </button>
              </div>
            )}

            <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-amber-400" />
                  Latest Campus Circular
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSubTab("NOTICES")}
                  className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
                >
                  All ({teacherNotices.length})
                </button>
              </div>
              {teacherNotices[0] ? (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-1">
                  <div className="font-bold text-white">{teacherNotices[0].title}</div>
                  <p className="text-slate-300 leading-relaxed">{teacherNotices[0].message}</p>
                  <div className="text-[10px] text-slate-400">
                    {teacherNotices[0].sentBy} • {teacherNotices[0].createdAt}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No active circulars right now.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: Take Attendance */}
      {activeSubTab === "ATTENDANCE" && (() => {
        const attendanceStudents = campusStudents.filter(
          (st) => st.currentProgramOrClass === selectedClass
        );
        const targetStudents = attendanceStudents.length > 0 ? attendanceStudents : campusStudents;

        return (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-white">Daily Subject Roll-Call Register</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select your class and subject, then mark student attendance for {todayBanner.fullLabel}.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 font-medium"
                >
                  {campusClasses.map((cls) => (
                    <option key={cls.id} value={cls.name}>
                      {cls.name}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 font-medium"
                >
                  {allTeacherSubjectOptions.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {attendanceToast && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
                <span>{attendanceToast}</span>
                <button
                  type="button"
                  onClick={() => setAttendanceToast(null)}
                  className="text-[11px] underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Student & Roll No</th>
                    <th className="p-3">Class / Batch</th>
                    <th className="p-3">Overall Attendance</th>
                    <th className="p-3 text-right">Mark Roll Call</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {targetStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-800/30 transition">
                      <td className="p-3">
                        <div className="font-bold text-white">{st.fullName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {st.id} • {st.rollNo}
                        </div>
                      </td>
                      <td className="p-3 text-slate-300">{st.currentProgramOrClass}</td>
                      <td className="p-3">
                        <span className="font-bold text-emerald-400">{st.attendancePercentage}%</span>
                        <span className="text-[10px] text-slate-500 ml-1.5">
                          ({st.attendanceSummary.presentDays}/{st.attendanceSummary.totalDays} days)
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              updateStudentAttendance(st.id, selectedSubject, "Present");
                              setAttendanceToast(
                                `Marked ${st.fullName} Present for ${selectedSubject}.`
                              );
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Present
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateStudentAttendance(st.id, selectedSubject, "Absent");
                              setAttendanceToast(
                                `Marked ${st.fullName} Absent for ${selectedSubject}.`
                              );
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Absent
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateStudentAttendance(st.id, selectedSubject, "Late");
                              setAttendanceToast(
                                `Marked ${st.fullName} Late for ${selectedSubject}.`
                              );
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Clock className="w-3.5 h-3.5" /> Late
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* SUBTAB 3: Assignments & Homework */}
      {activeSubTab === "ASSIGNMENTS" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-400" /> Issue New Assignment
            </h2>
            {showCreatedToast && (
              <div className="p-3 mb-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                Assignment published to {selectedClass}.
              </div>
            )}
            <form onSubmit={handlePostAssignment} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 block mb-1 font-semibold">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Problem Set 4: Neural Networks"
                  value={assignmentTitle}
                  onChange={(e) => setAssignmentTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-semibold">Class / Batch</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                >
                  {campusClasses.map((cls) => (
                    <option key={cls.id} value={cls.name}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Subject</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    {allTeacherSubjectOptions.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Max Marks</label>
                  <input
                    type="number"
                    value={assignmentPoints}
                    onChange={(e) => setAssignmentPoints(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-semibold">Submission Deadline</label>
                <input
                  type="date"
                  value={assignmentDueDate}
                  onChange={(e) => setAssignmentDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-semibold">Instructions</label>
                <textarea
                  rows={3}
                  placeholder="Accepted formats: PDF, Notebook, or scanned answer sheet."
                  value={assignmentDesc}
                  onChange={(e) => setAssignmentDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Publish Assignment
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-white mb-4">
              Published Coursework & Homework ({campusAssignments.length})
            </h2>
            <div className="space-y-3">
              {campusAssignments.length === 0 ? (
                <p className="text-xs text-slate-400">No assignments published yet for this campus.</p>
              ) : (
                campusAssignments.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white">{a.title}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono">
                          {a.maxMarks} Marks
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                        <span>{a.subject}</span>
                        <span>•</span>
                        <span className="text-slate-300 font-medium">{a.targetClassOrCourse}</span>
                        <span>•</span>
                        <span>Due: {a.dueDate}</span>
                      </div>
                    </div>
                    <div className="text-xs font-bold text-emerald-400 shrink-0">
                      {a.totalSubmissions} Submitted
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: Exams & Marksheet Upload */}
      {activeSubTab === "GRADEBOOK" && (() => {
        const activeClassObj =
          campusClasses.find((c) => c.name === selectedClass) || campusClasses[0];
        const effectiveClassName = activeClassObj?.name || selectedClass;
        const classStudents = campusStudents.filter(
          (st) => st.currentProgramOrClass === effectiveClassName
        );
        const targetStudents = classStudents.length > 0 ? classStudents : campusStudents;

        const maxInternal = activeExamObj?.maxInternal ?? 30;
        const maxTheory = activeExamObj?.maxTheory ?? 70;
        const maxTotal = maxInternal + maxTheory;

        const myExamAssignments = examSubjectAssignments.filter(
          (item) =>
            item.institutionId === currentInstitution.id &&
            item.examTerm === activeExamTerm &&
            item.facultyId === activeFaculty?.id
        );

        const subjectOptions = Array.from(
          new Set([
            ...myExamAssignments
              .filter((a) => a.className === effectiveClassName)
              .map((a) => a.subject),
            ...(activeFaculty?.assignedSubjects || []),
            ...(activeClassObj?.subjects || []),
          ])
        );
        const effectiveSubject = subjectOptions.includes(selectedSubject)
          ? selectedSubject
          : subjectOptions[0] || selectedSubject;

        const getStudentDraft = (student: (typeof campusStudents)[number]) => {
          const draftKey = `${activeExamTerm}::${effectiveClassName}::${effectiveSubject}::${student.id}`;
          if (marksDrafts[draftKey]) return marksDrafts[draftKey];
          const existing = student.academicScores.find(
            (sc) => sc.subject.toLowerCase() === effectiveSubject.toLowerCase()
          );
          return existing
            ? {
                internal: Math.min(maxInternal, existing.internal),
                exam: Math.min(maxTheory, existing.exam),
              }
            : { internal: Math.round(maxInternal * 0.75), exam: Math.round(maxTheory * 0.8) };
        };

        const computeGradeLabel = (total: number) => {
          const pct = maxTotal > 0 ? (total / maxTotal) * 100 : 0;
          if (pct >= 90) return "A+";
          if (pct >= 80) return "A";
          if (pct >= 70) return "B+";
          if (pct >= 60) return "B";
          if (pct >= 50) return "C";
          return "D";
        };

        const handleCsvMarksheetUpload = async (
          event: React.ChangeEvent<HTMLInputElement>
        ) => {
          const file = event.target.files?.[0];
          if (!file) return;
          try {
            const text = await file.text();
            const lines = text
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(Boolean);
            let updatedCount = 0;
            const nextUpdates: Record<string, { internal: number; exam: number }> = {};

            for (const line of lines) {
              const parts = line.split(",").map((p) => p.trim());
              if (parts.length < 3) continue;
              const [idOrRoll, rawInt, rawExam] = parts;
              const intVal = Number(rawInt);
              const examVal = Number(rawExam);
              if (Number.isNaN(intVal) || Number.isNaN(examVal)) continue;

              const matchedStudent = targetStudents.find(
                (st) =>
                  st.id.toLowerCase() === idOrRoll.toLowerCase() ||
                  st.rollNo.toLowerCase() === idOrRoll.toLowerCase()
              );
              if (!matchedStudent) continue;

              const draftKey = `${activeExamTerm}::${effectiveClassName}::${effectiveSubject}::${matchedStudent.id}`;
              nextUpdates[draftKey] = {
                internal: Math.max(0, Math.min(maxInternal, intVal)),
                exam: Math.max(0, Math.min(maxTheory, examVal)),
              };
              updatedCount += 1;
            }

            if (updatedCount > 0) {
              setMarksDrafts((prev) => ({ ...prev, ...nextUpdates }));
              setMarksSuccessBanner(
                `Loaded ${updatedCount} score(s) from "${file.name}" for ${effectiveSubject} (${activeExamTerm}). Click Submit Marksheet to save.`
              );
            } else {
              setMarksSuccessBanner(
                `No matching students found in "${file.name}". Expected CSV columns: StudentID or RollNo, Internal, Theory.`
              );
            }
          } finally {
            event.target.value = "";
          }
        };

        const classSubmissions = subjectMarksSubmissions.filter(
          (sub) =>
            sub.institutionId === currentInstitution.id &&
            sub.className === effectiveClassName &&
            sub.examTerm === activeExamTerm
        );
        const currentDeclaration = classResultDeclarations.find(
          (decl) =>
            decl.institutionId === currentInstitution.id &&
            decl.className === effectiveClassName &&
            decl.examTerm === activeExamTerm
        );
        const curriculumSubjects = activeClassObj?.subjects || subjectOptions;
        const submittedSubjectSet = new Set(
          classSubmissions.map((s) => s.subject.toLowerCase())
        );

        const handleBatchMarksSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (!activeFaculty || targetStudents.length === 0) return;

          const entries = targetStudents.map((st) => {
            const draft = getStudentDraft(st);
            return {
              studentId: st.id,
              internal: Math.max(0, Math.min(maxInternal, Number(draft.internal))),
              exam: Math.max(0, Math.min(maxTheory, Number(draft.exam))),
            };
          });

          submitClassSubjectMarks({
            className: effectiveClassName,
            subject: effectiveSubject,
            facultyId: activeFaculty.id,
            facultyName: activeFaculty.name,
            examTerm: activeExamTerm,
            entries,
          });

          setMarksSuccessBanner(
            `Submitted ${effectiveSubject} marksheet for ${effectiveClassName} (${entries.length} students) under ${activeExamTerm}.`
          );
        };

        return (
          <div className="space-y-6">
            {/* Step 1: Select Exam */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Step 1 — Select Exam ({campusExams.length})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Choose an exam created by the Exam Controller to enter or upload your subject marksheet.
                  </p>
                </div>
                {activeExamObj && (
                  <span className="text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-xl self-start sm:self-auto">
                    {activeExamObj.name}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {campusExams.map((exam) => {
                  const isSelected = exam.name === activeExamTerm;
                  return (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => setExamTerm(exam.name)}
                      className={`p-3.5 rounded-xl border text-left transition space-y-1 ${
                        isSelected
                          ? "bg-indigo-600/15 border-indigo-500 shadow"
                          : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-white">{exam.name}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            exam.status === "DECLARED"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : exam.status === "MARKS_OPEN"
                              ? "bg-indigo-500/15 text-indigo-300"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {exam.status === "MARKS_OPEN" ? "Marks Open" : exam.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {exam.startDate} → {exam.endDate} • Max {exam.maxInternal}+{exam.maxTheory}
                      </div>
                      <div className="text-[10px] text-indigo-400 font-semibold">
                        Result Date: {exam.targetDeclarationDate}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2 & 3: Class, Subject & Marksheet Upload */}
            <form
              onSubmit={handleBatchMarksSubmit}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Step 2 — Upload Student Marksheet ({activeExamTerm})
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Enter scores in the table or import a CSV file (StudentID or RollNo, Internal, Theory) for {effectiveSubject}.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
                  <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition">
                    <UploadCloud className="w-4 h-4 text-indigo-400" />
                    Import CSV
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvMarksheetUpload}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow transition"
                  >
                    <FileCheck2 className="w-4 h-4" /> Submit {effectiveSubject} Marksheet
                  </button>
                </div>
              </div>

              {marksSuccessBanner && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    {marksSuccessBanner}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMarksSuccessBanner(null)}
                    className="text-[11px] underline shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {myExamAssignments.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-semibold text-indigo-400">
                    Your Assigned Classes & Subjects ({activeExamTerm}) — click to load:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {myExamAssignments.map((assign) => {
                      const alreadySubmitted = subjectMarksSubmissions.some(
                        (s) =>
                          s.institutionId === currentInstitution.id &&
                          s.examTerm === assign.examTerm &&
                          s.className === assign.className &&
                          s.subject.toLowerCase() === assign.subject.toLowerCase()
                      );
                      return (
                        <button
                          key={assign.id}
                          type="button"
                          onClick={() => {
                            setSelectedClass(assign.className);
                            setSelectedSubject(assign.subject);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                            effectiveClassName === assign.className &&
                            effectiveSubject === assign.subject
                              ? "bg-indigo-600 border-indigo-500 text-white"
                              : "bg-slate-900 border-slate-800 text-slate-300 hover:border-indigo-500/40"
                          }`}
                        >
                          {assign.className} • {assign.subject}{" "}
                          {alreadySubmitted ? "✓ Submitted" : "• Pending"}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Class / Batch</label>
                  <select
                    value={effectiveClassName}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    {campusClasses.map((cls) => (
                      <option key={cls.id} value={cls.name}>
                        {cls.name} ({cls.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Subject</label>
                  <select
                    value={effectiveSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    {subjectOptions.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">Student & ID</th>
                      <th className="p-3">Roll No</th>
                      <th className="p-3">Internal (Max {maxInternal})</th>
                      <th className="p-3">Exam / Theory (Max {maxTheory})</th>
                      <th className="p-3">Total ({maxTotal})</th>
                      <th className="p-3">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {targetStudents.map((st) => {
                      const draft = getStudentDraft(st);
                      const draftKey = `${activeExamTerm}::${effectiveClassName}::${effectiveSubject}::${st.id}`;
                      const total = Number(draft.internal) + Number(draft.exam);
                      const grade = computeGradeLabel(total);
                      return (
                        <tr key={st.id} className="hover:bg-slate-800/30 transition">
                          <td className="p-3">
                            <div className="font-semibold text-white">{st.fullName}</div>
                            <div className="text-[10px] font-mono text-indigo-400">{st.id}</div>
                          </td>
                          <td className="p-3 text-slate-400 font-mono">{st.rollNo}</td>
                          <td className="p-3">
                            <input
                              type="number"
                              min={0}
                              max={maxInternal}
                              value={draft.internal}
                              onChange={(e) =>
                                setMarksDrafts((prev) => ({
                                  ...prev,
                                  [draftKey]: { ...draft, internal: Number(e.target.value) },
                                }))
                              }
                              className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              min={0}
                              max={maxTheory}
                              value={draft.exam}
                              onChange={(e) =>
                                setMarksDrafts((prev) => ({
                                  ...prev,
                                  [draftKey]: { ...draft, exam: Number(e.target.value) },
                                }))
                              }
                              className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono"
                            />
                          </td>
                          <td className="p-3 font-mono font-bold text-indigo-300">
                            {total} / {maxTotal}
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                              {grade}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </form>

            {/* Step 3: Class Submission & Declaration Summary */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {effectiveClassName} — Subject Submission Status ({activeExamTerm})
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Exam Controller declares the result once all subject teachers submit marks.
                  </p>
                </div>
                {currentDeclaration && (
                  <div
                    className={`px-3 py-1 rounded-xl text-xs font-semibold border ${
                      currentDeclaration.status === "DECLARED"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                    }`}
                  >
                    {currentDeclaration.status === "DECLARED"
                      ? `Declared on ${currentDeclaration.declarationDate}`
                      : `Target Date: ${currentDeclaration.declarationDate}`}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {curriculumSubjects.map((sub) => {
                  const subRecord = classSubmissions.find(
                    (s) => s.subject.toLowerCase() === sub.toLowerCase()
                  );
                  const isSubmitted = submittedSubjectSet.has(sub.toLowerCase());
                  return (
                    <div
                      key={sub}
                      className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{sub}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {isSubmitted && subRecord ? `By ${subRecord.facultyName}` : "Pending upload"}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-bold shrink-0 ${
                          isSubmitted
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {isSubmitted ? "Submitted" : "Pending"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* SUBTAB 5: Notices & Messages */}
      {activeSubTab === "NOTICES" && <NoticeBroadcastPanel defaultAudience="CLASS" />}
    </div>
  );
}
