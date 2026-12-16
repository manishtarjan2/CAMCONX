"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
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
  const { currentInstitution, students, assignments, createAssignment, updateStudentAttendance } =
    usePlatform();
  const [activeSubTab, setActiveSubTab] = useState<"TIMETABLE" | "ATTENDANCE" | "ASSIGNMENTS" | "GRADEBOOK">(
    "TIMETABLE"
  );
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [selectedClass, setSelectedClass] = useState("Class 10 - Section A");
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDesc, setAssignmentDesc] = useState("");
  const [assignmentPoints, setAssignmentPoints] = useState(100);
  const [assignmentDueDate, setAssignmentDueDate] = useState("2026-10-30");
  const [showCreatedToast, setShowCreatedToast] = useState(false);

  const isCollege = currentInstitution.type === "COLLEGE";
  const campusStudents = students.filter((s) => s.currentInstitutionId === currentInstitution.id);
  const campusAssignments = assignments;

  const teacherSchedule = [
    { period: "Period 1 (08:30 - 09:15 AM)", subject: isCollege ? "Distributed Cloud Systems" : "Mathematics", batch: isCollege ? "B.Tech CSE 6th Sem" : "Class 10 - A", room: "Hall B-204", status: "Completed" },
    { period: "Period 2 (09:20 - 10:05 AM)", subject: isCollege ? "Advanced Algorithms" : "Advanced Algebra", batch: isCollege ? "B.Tech CSE 4th Sem" : "Class 10 - B", room: "Room 102", status: "Ongoing" },
    { period: "Period 3 (10:20 - 11:05 AM)", subject: isCollege ? "System Lab & Docker" : "Mathematics Tutorial", batch: isCollege ? "M.Tech AI 2nd Sem" : "Class 12 - A", room: "Lab 4", status: "Upcoming" },
    { period: "Period 4 (11:15 - 12:00 PM)", subject: isCollege ? "Department Faculty Council" : "Staff Academic Planning", batch: "Faculty Lounge", room: "Boardroom", status: "Upcoming" },
  ];

  const handlePostAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentTitle.trim()) return;

    createAssignment({
      institutionId: currentInstitution.id,
      title: assignmentTitle,
      subject: selectedSubject,
      targetClassOrCourse: isCollege ? "B.Tech CSE - 6th Sem" : "Class 10 - Section A",
      assignedBy: "Faculty Portal",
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
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Faculty Workspace
                </span>
                <span className="text-xs text-slate-400">
                  {currentInstitution.name}
                </span>
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                Teacher & Faculty Instruction Hub
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage lesson periods, live roll-call attendance, coursework assignments, and gradebook evaluations.
              </p>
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
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
                <span>Today's Teaching Schedule (Tuesday, Oct 20)</span>
                <span className="text-xs font-normal text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  4 Periods Assigned
                </span>
              </h2>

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
                        <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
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
                          onClick={() => setActiveSubTab("ATTENDANCE")}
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
                Instantly mark student attendance. Recorded in realtime onto the learner's Permanent Academic Passport.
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

      {/* SUBTAB: Gradebook */}
      {activeSubTab === "GRADEBOOK" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Cumulative Academic Gradebook</h2>
              <p className="text-xs text-slate-400">
                Term evaluations, internal scores, and automated report card calculation.
              </p>
            </div>
            <button className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition">
              <FileCheck2 className="w-3.5 h-3.5" /> Finalize Term Report Cards
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Program / Class</th>
                  <th className="p-3">Internal Test (30)</th>
                  <th className="p-3">Mid-Term (70)</th>
                  <th className="p-3">Overall Performance</th>
                  <th className="p-3 text-right">Passport Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {campusStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-800/30 transition">
                    <td className="p-3 font-semibold text-white">{st.fullName}</td>
                    <td className="p-3 text-slate-400">{st.currentProgramOrClass}</td>
                    <td className="p-3 text-indigo-300 font-mono">28 / 30</td>
                    <td className="p-3 text-indigo-300 font-mono">66 / 70</td>
                    <td className="p-3">
                      <span className="font-bold text-emerald-400">{st.overallGradeOrCGPA}</span>
                    </td>
                    <td className="p-3 text-right">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-medium">
                        Verified on Passport
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
