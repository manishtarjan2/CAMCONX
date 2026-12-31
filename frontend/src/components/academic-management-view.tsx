"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  Users,
  GraduationCap,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  Search,
  ChevronRight,
  TrendingUp,
  FileSpreadsheet,
  AlertCircle,
  Layers,
  ArrowRight,
  UserPlus,
  Plus,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { StudentAdmissionModal } from "./student-admission-modal";
import { CreateClassModal } from "./create-class-modal";
import { UploadMarksModal } from "./upload-marks-modal";
import { FacultyScheduleManager } from "./faculty-schedule-manager";
import { ResultDeclarationPanel } from "./result-declaration-panel";

export function AcademicManagementView({
  onNavigateToPassport,
}: {
  onNavigateToPassport?: (studentId: string) => void;
} = {}) {
  const { currentInstitution, students, updateStudentAttendance, classes, resetStudentPassword } = usePlatform();
  const [selectedClassOrDept, setSelectedClassOrDept] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"DIRECTORY" | "CLASSES_MANAGEMENT" | "FACULTY_SCHEDULE" | "ATTENDANCE_RUN" | "EXAM_GRADES">("CLASSES_MANAGEMENT");
  const [searchQuery, setSearchQuery] = useState("");
  const [attendanceSubject, setAttendanceSubject] = useState("Mathematics");
  const [isAdmissionModalOpen, setIsAdmissionModalOpen] = useState(false);
  const [isCreateClassModalOpen, setIsCreateClassModalOpen] = useState(false);
  const [isUploadMarksModalOpen, setIsUploadMarksModalOpen] = useState(false);
  const [editingStudentCredId, setEditingStudentCredId] = useState<string | null>(null);
  const [studentPasswordDraft, setStudentPasswordDraft] = useState("CamStu@2026");
  const [rosterActionNotice, setRosterActionNotice] = useState<string | null>(null);

  const isCollege = currentInstitution.type === "COLLEGE";
  const campusClasses = classes.filter((c) => c.institutionId === currentInstitution.id);

  // Filter students by institution and search query and selected class
  const institutionStudents = students.filter(
    (s) =>
      s.currentInstitutionId === currentInstitution.id &&
      (selectedClassOrDept === "ALL" || s.currentProgramOrClass === selectedClassOrDept) &&
      (s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.currentProgramOrClass.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleExportStudentsCsv = () => {
    const csvEscape = (value: string | number) => {
      const text = String(value ?? "");
      return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const headers = [
      "CAM_Student_ID",
      "Full_Name",
      "Class_Or_Program",
      "Roll_No",
      "Attendance_Percent",
      "Grade_Or_CGPA",
      "Fee_Status",
      "Fee_Due_INR",
      "Email",
      "Phone",
      "Guardian",
    ];
    const rows = institutionStudents.map((stu) =>
      [
        stu.id,
        stu.fullName,
        stu.currentProgramOrClass,
        stu.rollNo,
        stu.attendancePercentage,
        stu.overallGradeOrCGPA,
        stu.feeStatus,
        stu.feeDueAmount,
        stu.email,
        stu.phone,
        stu.parentName,
      ]
        .map(csvEscape)
        .join(",")
    );
    const csvContent = [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const slug = currentInstitution.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    link.download = `students-${slug}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setRosterActionNotice(`Exported ${institutionStudents.length} student record(s) to CSV.`);
    setTimeout(() => setRosterActionNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono font-medium">
              {isCollege ? "COLLEGE ACADEMIC CONSOLE" : "SCHOOL ACADEMIC CONSOLE"}
            </span>
            <span className="text-xs text-slate-400">
              Active Tenant: <strong className="text-white">{currentInstitution.name}</strong>
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Academic Operations & Unified Performance Console
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Provision classes, manage student batches, record daily attendance, upload examination marks, and publish transcripts.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 flex-wrap gap-1">
          <button
            onClick={() => setActiveTab("CLASSES_MANAGEMENT")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === "CLASSES_MANAGEMENT"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {isCollege ? "Batches & Programs" : "Classes & Sections"} ({campusClasses.length})
          </button>
          <button
            onClick={() => setActiveTab("DIRECTORY")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === "DIRECTORY"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Learner Directory
          </button>
          <button
            onClick={() => setActiveTab("FACULTY_SCHEDULE")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === "FACULTY_SCHEDULE"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Faculty, Subjects & Timetable
          </button>
          <button
            onClick={() => setActiveTab("ATTENDANCE_RUN")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === "ATTENDANCE_RUN"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Attendance Register
          </button>
          <button
            onClick={() => setActiveTab("EXAM_GRADES")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === "EXAM_GRADES"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Exam & Marks Matrix
          </button>
        </div>
      </div>

      {/* 1. Classes & Batches Management Tab */}
      {activeTab === "CLASSES_MANAGEMENT" && (
        <div className="space-y-5">
          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div>
              <h3 className="font-bold text-white text-base">
                {isCollege ? "Active Academic Programs & Cohorts" : "Institutional Classes & Sections"}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure curriculum subjects, class teachers, laboratory allocations, and student rosters.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsCreateClassModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
              >
                <Plus className="w-4 h-4" /> {isCollege ? "Provision New Batch" : "Create New Class"}
              </button>
            </div>
          </div>

          {/* Classes Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {campusClasses.map((cls) => {
              const enrolledCount = students.filter(
                (s) => s.currentInstitutionId === currentInstitution.id && s.currentProgramOrClass === cls.name
              ).length;

              return (
                <div
                  key={cls.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg hover:border-slate-700 transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-bold">
                          {cls.code}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">{cls.sectionOrBranch}</span>
                      </div>
                      <h4 className="text-base font-bold text-white tracking-tight">{cls.name}</h4>
                    </div>
                    <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                      {enrolledCount} / {cls.maxCapacity} Enrolled
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Class Mentor / In-Charge:</span>
                      <strong className="text-slate-200">{cls.classTeacherOrMentor}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Classroom / Lab:</span>
                      <strong className="text-slate-200">{cls.roomNumber}</strong>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                      Curriculum Subjects ({cls.subjects.length}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {cls.subjects.map((sub, sIdx) => (
                        <span
                          key={sIdx}
                          className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] font-medium"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setSelectedClassOrDept(cls.name);
                        setActiveTab("DIRECTORY");
                      }}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition"
                    >
                      View Student Roster ({enrolledCount}) <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedClassOrDept(cls.name);
                        setActiveTab("EXAM_GRADES");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
                    >
                      Class Gradebook
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {activeTab === "DIRECTORY" && (
        <div className="space-y-4">
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search student or CAM-ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <select
                value={selectedClassOrDept}
                onChange={(e) => setSelectedClassOrDept(e.target.value)}
                className="w-full sm:w-auto bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Classes & Batches</option>
                {campusClasses.map((cls) => (
                  <option key={cls.id} value={cls.name}>
                    {cls.name} ({cls.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAdmissionModalOpen(true)}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-lg shadow-indigo-600/30"
              >
                <UserPlus className="w-3.5 h-3.5" /> New Student Admission
              </button>
              <button
                type="button"
                onClick={handleExportStudentsCsv}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition"
              >
                Export CSV
              </button>
              <div className="text-xs text-slate-400 pl-1">
                Active Records: <strong className="text-white">{institutionStudents.length}</strong>
              </div>
            </div>
          </div>

          {rosterActionNotice && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
              {rosterActionNotice}
            </div>
          )}

          {/* Student Records Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Student & Permanent CAM ID</th>
                    <th className="py-3 px-4">{isCollege ? "Program & Semester" : "Class & Section"}</th>
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4">Attendance</th>
                    <th className="py-3 px-4">Performance Score</th>
                    <th className="py-3 px-4">Fee Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {institutionStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        No students enrolled in this campus matching criteria. Use Academic Passport to transfer or enroll students.
                      </td>
                    </tr>
                  ) : (
                    institutionStudents.map((stu) => (
                      <tr key={stu.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={stu.avatar}
                              alt={stu.fullName}
                              className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                            />
                            <div>
                              <div className="font-bold text-white text-sm">{stu.fullName}</div>
                              <div className="font-mono text-indigo-400 text-[11px] font-medium">
                                {stu.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-200">
                          {stu.currentProgramOrClass}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-400">{stu.rollNo}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              stu.attendancePercentage >= 90
                                ? "bg-emerald-500/10 text-emerald-400"
                                : stu.attendancePercentage >= 75
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-rose-500/10 text-rose-400"
                            }`}
                          >
                            {stu.attendancePercentage}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-white">
                          {stu.overallGradeOrCGPA}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              stu.feeStatus === "PAID"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            {stu.feeStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            {editingStudentCredId === stu.id ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={studentPasswordDraft}
                                  onChange={(e) => setStudentPasswordDraft(e.target.value)}
                                  className="w-28 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono text-[11px]"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    resetStudentPassword(stu.id, studentPasswordDraft);
                                    setEditingStudentCredId(null);
                                  }}
                                  className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingStudentCredId(stu.id);
                                  setStudentPasswordDraft(stu.loginPassword || "CamStu@2026");
                                }}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium border border-slate-700 transition"
                              >
                                Set Password
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (onNavigateToPassport) {
                                  onNavigateToPassport(stu.id);
                                } else {
                                  setRosterActionNotice(
                                    `Academic Passport ${stu.id} (${stu.fullName}) · ${stu.overallGradeOrCGPA} · ${stu.attendancePercentage}% attendance.`
                                  );
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition shadow"
                            >
                              View Passport
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Faculty IDs, Subject Assignments & Timetable Schedule */}
      {activeTab === "FACULTY_SCHEDULE" && <FacultyScheduleManager />}

      {/* Live Attendance Run */}
      {activeTab === "ATTENDANCE_RUN" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-white text-base">Classroom Attendance Session</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Marking live daily attendance for current batch. Notifications dispatch automatically to parent dashboard.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">Subject:</span>
              <select
                value={attendanceSubject}
                onChange={(e) => setAttendanceSubject(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Science / Physics">Science / Physics</option>
                <option value="Computer Science & AI">Computer Science & AI</option>
                <option value="English Literature">English Literature</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {institutionStudents.map((stu) => (
              <div
                key={stu.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 gap-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={stu.avatar}
                    alt={stu.fullName}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                  />
                  <div>
                    <div className="font-bold text-white text-sm">{stu.fullName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {stu.id} • Roll: {stu.rollNo} • Current Avg: {stu.attendancePercentage}%
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateStudentAttendance(stu.id, attendanceSubject, "Present")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 font-medium text-xs flex items-center gap-1 transition"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Present
                  </button>
                  <button
                    onClick={() => updateStudentAttendance(stu.id, attendanceSubject, "Late")}
                    className="px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 font-medium text-xs flex items-center gap-1 transition"
                  >
                    <Clock className="w-3.5 h-3.5" /> Late
                  </button>
                  <button
                    onClick={() => updateStudentAttendance(stu.id, attendanceSubject, "Absent")}
                    className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 font-medium text-xs flex items-center gap-1 transition"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Absent
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Exam & Marks Matrix */}
      {activeTab === "EXAM_GRADES" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-white text-base">Examination Controller & Marks Matrix</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure conducted exams, assign subject teachers class-wise, verify marks submissions, and declare official results.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsUploadMarksModalOpen(true)}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-indigo-600/30"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Upload Single Student Marks
              </button>
            </div>
          </div>

          <ResultDeclarationPanel />

          <div className="space-y-6">
            {institutionStudents.map((stu) => (
              <div
                key={stu.id}
                className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={stu.avatar}
                      alt={stu.fullName}
                      className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                    />
                    <div>
                      <h4 className="font-bold text-white text-sm">{stu.fullName}</h4>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {stu.id} • {stu.currentProgramOrClass}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400">Overall Grade: </span>
                    <span className="text-sm font-bold text-emerald-400 font-mono">
                      {stu.overallGradeOrCGPA}
                    </span>
                  </div>
                </div>

                {/* Score breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {stu.academicScores.map((score, sIdx) => (
                    <div
                      key={sIdx}
                      className="p-3 rounded-lg bg-slate-900 border border-slate-800/80 space-y-1"
                    >
                      <div className="text-xs font-semibold text-slate-200">{score.subject}</div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">
                          Int: {score.internal} | Exam: {score.exam}
                        </span>
                        <span className="font-bold font-mono text-indigo-400">
                          {score.total}/100 ({score.grade})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <StudentAdmissionModal
        isOpen={isAdmissionModalOpen}
        onClose={() => setIsAdmissionModalOpen(false)}
        onSuccess={(newId) => {
          if (onNavigateToPassport) {
            onNavigateToPassport(newId);
          }
        }}
      />
      <CreateClassModal
        isOpen={isCreateClassModalOpen}
        onClose={() => setIsCreateClassModalOpen(false)}
      />
      <UploadMarksModal
        isOpen={isUploadMarksModalOpen}
        onClose={() => setIsUploadMarksModalOpen(false)}
      />
    </div>
  );
}
