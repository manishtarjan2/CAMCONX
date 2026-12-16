"use client";

import React, { useEffect, useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  buildStudentWeekDays,
  formatTodayBanner,
  getDefaultWeekdayKey,
  WeekdayKey,
} from "@/lib/student-schedule";
import {
  GraduationCap,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  BookOpen,
  FileText,
  UploadCloud,
  Send,
  Award,
  Users,
  Search,
  Check,
  AlertCircle,
  FileCheck2,
  Plus,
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
    subjectMarksSubmissions,
    classResultDeclarations,
    submitClassSubjectMarks,
    createAssignment,
    updateStudentAttendance,
  } = usePlatform();
  const [activeSubTab, setActiveSubTab] = useState<"TIMETABLE" | "ATTENDANCE" | "ASSIGNMENTS" | "GRADEBOOK">(
    "TIMETABLE"
  );
  const activeFaculty =
    faculty.find((f) => f.id === currentUser?.camId) ||
    faculty.find((f) => f.institutionId === currentInstitution.id) ||
    faculty[0];
  const campusClasses = classes.filter((c) => c.institutionId === currentInstitution.id);
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedDayKey, setSelectedDayKey] = useState<WeekdayKey>(() => getDefaultWeekdayKey(new Date()));
  const [selectedSubject, setSelectedSubject] = useState(
    activeFaculty?.assignedSubjects?.[0] || "Mathematics"
  );
  const [selectedClass, setSelectedClass] = useState(
    activeFaculty?.assignedClassesOrCourses?.[0] || campusClasses[0]?.name || "Class 10 - Section A"
  );
  const [examTerm, setExamTerm] = useState("Term 1 / Mid-Term 2026");
  const [marksDrafts, setMarksDrafts] = useState<Record<string, { internal: number; exam: number }>>({});
  const [marksSuccessBanner, setMarksSuccessBanner] = useState<string | null>(null);
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDesc, setAssignmentDesc] = useState("");
  const [assignmentPoints, setAssignmentPoints] = useState(100);
  const [assignmentDueDate, setAssignmentDueDate] = useState("2026-10-30");
  const [showCreatedToast, setShowCreatedToast] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const isCollege = currentInstitution.type === "COLLEGE";
  const campusStudents = students.filter((s) => s.currentInstitutionId === currentInstitution.id);
  const campusAssignments = assignments;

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
            subject: activeFaculty?.assignedSubjects?.[0] || (isCollege ? "Distributed Cloud Systems" : "Mathematics"),
            batch: activeFaculty?.assignedClassesOrCourses?.[0] || (isCollege ? "B.Tech CSE 6th Sem" : "Class 10 - Section A"),
            room: "Hall B-204",
            status: selectedDay.isPast ? "Completed" : selectedDay.isToday ? "Completed" : "Scheduled",
          },
          {
            period: "Period 2 (09:20 - 10:05 AM)",
            subject: activeFaculty?.assignedSubjects?.[1] || (isCollege ? "Advanced Algorithms" : "Advanced Algebra"),
            batch: activeFaculty?.assignedClassesOrCourses?.[1] || (isCollege ? "B.Tech CSE 4th Sem" : "Class 10 - Section B"),
            room: "Room 102",
            status: selectedDay.isPast ? "Completed" : selectedDay.isToday ? "Ongoing" : "Scheduled",
          },
        ];

  const handlePostAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentTitle.trim()) return;

    createAssignment({
      institutionId: currentInstitution.id,
      title: assignmentTitle,
      subject: selectedSubject,
      targetClassOrCourse: isCollege ? "B.Tech CSE - 6th Sem" : "Class 10 - Section A",
      assignedBy: activeFaculty?.name || "Faculty Portal",
      dueDate: assignmentDueDate,
      maxMarks: assignmentPoints,
      totalSubmissions: 0,
      status: "Active",
    });

    setAssignmentTitle("");
    setAssignmentDesc("");
    setShowCreatedToast(true);
    setTimeout(() => setShowCreatedToast(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Faculty Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-400 flex items-center justify-center font-bold text-xl shadow-lg">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Faculty Workspace
                </span>
                {activeFaculty && (
                  <span className="font-mono text-xs text-indigo-400 font-bold">
                    {activeFaculty.id}
                  </span>
                )}
                <span className="text-xs text-slate-400">
                  {currentInstitution.name}
                </span>
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                {activeFaculty?.name || "Teacher & Faculty Instruction Hub"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeFaculty ? `${activeFaculty.designation} • ${activeFaculty.departmentOrWing}` : "Manage lesson periods, live roll-call attendance, coursework assignments, and gradebook evaluations."}
              </p>
              {activeFaculty?.assignedSubjects && activeFaculty.assignedSubjects.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {activeFaculty.assignedSubjects.map((sub, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Sub-tab Navigation */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 self-start md:self-auto">
            <button
              onClick={() => setActiveSubTab("TIMETABLE")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeSubTab === "TIMETABLE"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Timetable & Schedule
            </button>
            <button
              onClick={() => setActiveSubTab("ATTENDANCE")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeSubTab === "ATTENDANCE"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Take Attendance
            </button>
            <button
              onClick={() => setActiveSubTab("ASSIGNMENTS")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeSubTab === "ASSIGNMENTS"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Assignments & Homework
            </button>
            <button
              onClick={() => setActiveSubTab("GRADEBOOK")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeSubTab === "GRADEBOOK"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Gradebook
            </button>
          </div>
        </div>
      </div>

      {/* SUBTAB: Timetable */}
      {activeSubTab === "TIMETABLE" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Teaching Schedule ({selectedDay.fullLabel})
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Today: {todayBanner.fullLabel} • Assigned by {currentInstitution.name}
                  </p>
                </div>
                <span className="text-xs font-normal text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 self-start sm:self-auto">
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
                          ? "bg-indigo-600 border-indigo-500 text-white"
                          : "bg-slate-950/60 border-slate-800 text-slate-300"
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

              <div className="space-y-3">
                {teacherSchedule.map((slot, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-4 hover:border-slate-700 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                        {i + 1}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white">{slot.subject}</div>
                        <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="text-indigo-400 font-medium">{selectedDay.shortDay}, {selectedDay.formattedDate}</span>
                          <span>•</span>
                          <span>{slot.period}</span>
                          <span>•</span>
                          <span className="text-indigo-400 font-medium">{slot.batch}</span>
                          <span>•</span>
                          <span>{slot.room}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          slot.status === "Completed"
                            ? "bg-slate-800 text-slate-400"
                            : slot.status === "Ongoing"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse"
                            : "bg-indigo-500/10 text-indigo-300"
                        }`}
                      >
                        {slot.status}
                      </span>
                      {slot.status !== "Completed" && (
                        <button
                          onClick={() => {
                            setSelectedSubject(slot.subject);
                            setSelectedClass(slot.batch);
                            setActiveSubTab("ATTENDANCE");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition"
                        >
                          Mark Roll
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white mb-3">Teaching Workload & Metrics</h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-slate-800">
                  <span className="text-slate-400">Weekly Lecture Hours:</span>
                  <span className="font-bold text-white">22 hrs / 24 hrs capacity</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-800">
                  <span className="text-slate-400">Enrolled Students under Mentorship:</span>
                  <span className="font-bold text-indigo-400">{campusStudents.length} Students</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-800">
                  <span className="text-slate-400">Pending Assignment Grading:</span>
                  <span className="font-bold text-amber-400">14 Submissions</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">Term Syllabus Completion:</span>
                  <span className="font-bold text-emerald-400">78% Complete</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-indigo-300">
              <p className="font-semibold mb-1">📢 Staff Academic Circular</p>
              Mid-term examinations question bank submissions close on Friday at 5:00 PM. Please verify digital grading criteria in CAMCONX.
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: Attendance */}
      {activeSubTab === "ATTENDANCE" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Daily Subject Roll-Call Register</h2>
              <p className="text-xs text-slate-400">
                Instantly mark student attendance. Recorded in realtime onto the learner&apos;s Permanent Academic Passport.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-medium focus:outline-none"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Distributed Systems">Distributed Cloud Systems</option>
                <option value="Computer Science">Computer Science & Algorithms</option>
                <option value="Physics">Physics & Electromagnetics</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Roll No & Student</th>
                  <th className="p-3">Batch / Class</th>
                  <th className="p-3">Overall Attendance</th>
                  <th className="p-3 text-right">Action Roll Call</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {campusStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-800/30 transition">
                    <td className="p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400">
                        {st.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-white">{st.fullName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{st.id} • {st.rollNo}</div>
                      </div>
                    </td>
                    <td className="p-3 text-slate-300 font-medium">{st.currentProgramOrClass}</td>
                    <td className="p-3">
                      <span className="font-bold text-emerald-400">{st.attendancePercentage}%</span>
                      <span className="text-[10px] text-slate-500 ml-1.5">
                        ({st.attendanceSummary.presentDays}/{st.attendanceSummary.totalDays} days)
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => updateStudentAttendance(st.id, selectedSubject, "Present")}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1 transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Present
                        </button>
                        <button
                          onClick={() => updateStudentAttendance(st.id, selectedSubject, "Absent")}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1 transition"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Absent
                        </button>
                        <button
                          onClick={() => updateStudentAttendance(st.id, selectedSubject, "Late")}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1 transition"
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
      )}

      {/* SUBTAB: Assignments */}
      {activeSubTab === "ASSIGNMENTS" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Assignment Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-400" /> Issue New Assignment
            </h2>
            {showCreatedToast && (
              <div className="p-3 mb-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                Assignment broadcasted to all enrolled students!
              </div>
            )}
            <form onSubmit={handlePostAssignment} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 block mb-1 font-semibold">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Problem Set 4: Differential Calculus"
                  value={assignmentTitle}
                  onChange={(e) => setAssignmentTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Subject</label>
                  <input
                    type="text"
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Points</label>
                  <input
                    type="number"
                    value={assignmentPoints}
                    onChange={(e) => setAssignmentPoints(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-semibold">Submission Deadline</label>
                <input
                  type="date"
                  value={assignmentDueDate}
                  onChange={(e) => setAssignmentDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-semibold">Instructions / Rubric</label>
                <textarea
                  rows={3}
                  placeholder="Submission formats accepted: PDF, Jupyter Notebook, hand-written scans."
                  value={assignmentDesc}
                  onChange={(e) => setAssignmentDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Publish to Class Portal
              </button>
            </form>
          </div>

          {/* Active Assignments List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-white mb-4">Class Coursework Directory ({campusAssignments.length})</h2>
              <div className="space-y-3">
                {campusAssignments.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{a.title}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono">
                          {a.maxMarks} Marks
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                        <span>{a.subject}</span>
                        <span>•</span>
                        <span className="text-slate-300 font-medium">{a.targetClassOrCourse}</span>
                        <span>•</span>
                        <span>Due: {a.dueDate}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400">
                        {a.totalSubmissions} Submitted
                      </div>
                      <button className="mt-1 text-xs text-indigo-400 hover:text-indigo-300 underline font-medium">
                        Evaluate Submissions
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: Gradebook (Class-Wise Subject Marks Upload) */}
      {activeSubTab === "GRADEBOOK" && (() => {
        const activeClassObj =
          campusClasses.find((c) => c.name === selectedClass) || campusClasses[0];
        const effectiveClassName = activeClassObj?.name || selectedClass;
        const classStudents = campusStudents.filter(
          (st) => st.currentProgramOrClass === effectiveClassName
        );
        const targetStudents = classStudents.length > 0 ? classStudents : campusStudents;

        const subjectOptions = Array.from(
          new Set([
            ...(activeFaculty?.assignedSubjects || []),
            ...(activeClassObj?.subjects || []),
          ])
        );
        const effectiveSubject = subjectOptions.includes(selectedSubject)
          ? selectedSubject
          : subjectOptions[0] || selectedSubject;

        const getStudentDraft = (student: (typeof campusStudents)[number]) => {
          const draftKey = `${effectiveClassName}::${effectiveSubject}::${student.id}`;
          if (marksDrafts[draftKey]) return marksDrafts[draftKey];
          const existing = student.academicScores.find(
            (sc) => sc.subject.toLowerCase() === effectiveSubject.toLowerCase()
          );
          return existing
            ? { internal: existing.internal, exam: existing.exam }
            : { internal: 22, exam: 64 };
        };

        const computeGradeLabel = (total: number) => {
          if (total >= 90) return "A+";
          if (total >= 80) return "A";
          if (total >= 70) return "B+";
          if (total >= 60) return "B";
          if (total >= 50) return "C";
          return "D";
        };

        const classSubmissions = subjectMarksSubmissions.filter(
          (sub) =>
            sub.institutionId === currentInstitution.id &&
            sub.className === effectiveClassName &&
            sub.examTerm === examTerm
        );
        const currentDeclaration = classResultDeclarations.find(
          (decl) =>
            decl.institutionId === currentInstitution.id &&
            decl.className === effectiveClassName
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
              internal: Math.max(0, Math.min(30, Number(draft.internal))),
              exam: Math.max(0, Math.min(70, Number(draft.exam))),
            };
          });

          submitClassSubjectMarks({
            className: effectiveClassName,
            subject: effectiveSubject,
            facultyId: activeFaculty.id,
            facultyName: activeFaculty.name,
            examTerm,
            entries,
          });

          setMarksSuccessBanner(
            `Submitted ${effectiveSubject} marks for ${effectiveClassName} (${entries.length} students). Recorded under ${activeFaculty.name} (${activeFaculty.id}).`
          );
        };

        return (
          <div className="space-y-6">
            <form
              onSubmit={handleBatchMarksSubmit}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Class-Wise Subject Marks Upload
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Select your assigned class and subject, enter marks for each student, and submit to the Examination Cell for result declaration.
                  </p>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 self-start lg:self-auto shadow-lg shadow-indigo-600/30 transition"
                >
                  <FileCheck2 className="w-4 h-4" /> Submit {effectiveSubject} Marks for Class
                </button>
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">
                    Select Class / Batch *
                  </label>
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
                  <label className="text-slate-400 block mb-1 font-medium">
                    Select Your Subject *
                  </label>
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

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">
                    Examination Term
                  </label>
                  <select
                    value={examTerm}
                    onChange={(e) => setExamTerm(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    <option value="Term 1 / Mid-Term 2026">Term 1 / Mid-Term 2026</option>
                    <option value="Final Term 2026">Final Term 2026</option>
                  </select>
                </div>
              </div>

              {classStudents.length === 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                  No students are specifically assigned to {effectiveClassName} in demo seed data yet; showing campus learners so you can test class marks submission.
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">Student & ID</th>
                      <th className="p-3">Roll No</th>
                      <th className="p-3">Internal (Max 30)</th>
                      <th className="p-3">Exam / Theory (Max 70)</th>
                      <th className="p-3">Total (100)</th>
                      <th className="p-3">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {targetStudents.map((st) => {
                      const draft = getStudentDraft(st);
                      const draftKey = `${effectiveClassName}::${effectiveSubject}::${st.id}`;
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
                              max={30}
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
                              max={70}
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
                          <td className="p-3 font-mono font-bold text-indigo-300">{total} / 100</td>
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

            {/* Subject Teacher Submission Progress & Result Declaration Date */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {effectiveClassName} — Subject Submission Status & Result Declaration
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Once all subject teachers submit their marks, the School/College Admin declares the final result.
                  </p>
                </div>
                {currentDeclaration && (
                  <div
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      currentDeclaration.status === "DECLARED"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : currentDeclaration.status === "READY_TO_DECLARE"
                        ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                        : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {currentDeclaration.status === "DECLARED"
                      ? `Declared on ${currentDeclaration.declarationDate}`
                      : `Declaration Date: ${currentDeclaration.declarationDate}`}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {curriculumSubjects.map((sub) => {
                  const subRecord = classSubmissions.find(
                    (s) => s.subject.toLowerCase() === sub.toLowerCase()
                  );
                  const isSubmitted = submittedSubjectSet.has(sub.toLowerCase());
                  return (
                    <div
                      key={sub}
                      className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1"
                    >
                      <div className="font-bold text-white">{sub}</div>
                      {isSubmitted && subRecord ? (
                        <>
                          <div className="text-emerald-400 font-semibold">✓ Submitted</div>
                          <div className="text-[11px] text-slate-400">
                            By {subRecord.facultyName}
                          </div>
                          <div className="text-[10px] text-slate-500">{subRecord.submittedAt}</div>
                        </>
                      ) : (
                        <div className="text-amber-400 font-medium">⏳ Pending Subject Teacher</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
