"use client";

import React, { useMemo, useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  Megaphone,
  Plus,
  Trash2,
} from "lucide-react";

export function ResultDeclarationPanel() {
  const {
    currentInstitution,
    classes,
    faculty,
    examCycles,
    examSubjectAssignments,
    subjectMarksSubmissions,
    classResultDeclarations,
    createExamCycle,
    assignExamSubjectTeacher,
    removeExamSubjectAssignment,
    updateExamCycleStatus,
    announceClassResultDeclaration,
  } = usePlatform();

  const campusClasses = useMemo(
    () => classes.filter((c) => c.institutionId === currentInstitution.id),
    [classes, currentInstitution.id]
  );
  const campusFaculty = useMemo(
    () => faculty.filter((f) => !f.institutionId || f.institutionId === currentInstitution.id),
    [faculty, currentInstitution.id]
  );
  const campusExams = useMemo(
    () => examCycles.filter((e) => e.institutionId === currentInstitution.id),
    [examCycles, currentInstitution.id]
  );

  const [selectedExamId, setSelectedExamId] = useState(
    campusExams.find((e) => e.status === "MARKS_OPEN")?.id || campusExams[0]?.id || ""
  );
  const [selectedClassName, setSelectedClassName] = useState(campusClasses[0]?.name || "");
  const [showAddExamForm, setShowAddExamForm] = useState(false);

  // Add new exam form state
  const [newExamName, setNewExamName] = useState("");
  const [newExamStart, setNewExamStart] = useState("2027-01-15");
  const [newExamEnd, setNewExamEnd] = useState("2027-01-22");
  const [newExamDeclDate, setNewExamDeclDate] = useState("2027-01-30");
  const [newMaxInternal, setNewMaxInternal] = useState(30);
  const [newMaxTheory, setNewMaxTheory] = useState(70);

  // Add subject to exam form state
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectFacultyId, setNewSubjectFacultyId] = useState(campusFaculty[0]?.id || "");
  const [newSubjectDate, setNewSubjectDate] = useState("2026-12-23");
  const [newSubjectTime, setNewSubjectTime] = useState("09:00 AM - 12:00 PM");
  const [newSubjectRoom, setNewSubjectRoom] = useState("Exam Hall A");

  const activeExam =
    campusExams.find((e) => e.id === selectedExamId) || campusExams[0];
  const activeClass =
    campusClasses.find((c) => c.name === selectedClassName) || campusClasses[0];
  const effectiveClassName = activeClass?.name || selectedClassName;
  const effectiveExamTerm = activeExam?.name || "Term 1 / Mid-Term 2026";

  const existingDeclaration = classResultDeclarations.find(
    (d) =>
      d.institutionId === currentInstitution.id &&
      d.className === effectiveClassName &&
      d.examTerm === effectiveExamTerm
  );

  const [declarationDate, setDeclarationDate] = useState(
    existingDeclaration?.declarationDate || activeExam?.targetDeclarationDate || "2026-12-29"
  );
  const [announcementNote, setAnnouncementNote] = useState(
    existingDeclaration?.announcementNote || ""
  );
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  if (!activeClass) return null;

  const classSubmissions = subjectMarksSubmissions.filter(
    (s) =>
      s.institutionId === currentInstitution.id &&
      s.className === effectiveClassName &&
      s.examTerm === effectiveExamTerm
  );

  const explicitAssignments = examSubjectAssignments.filter(
    (item) =>
      item.institutionId === currentInstitution.id &&
      item.examTerm === effectiveExamTerm &&
      item.className === effectiveClassName
  );

  // Build unified subject list (all explicit assignments + any curriculum subjects not yet explicitly assigned)
  const subjectNames = Array.from(
    new Set([
      ...explicitAssignments.map((a) => a.subject),
      ...activeClass.subjects,
    ])
  );

  const subjectRows = subjectNames.map((subject) => {
    const assignment = explicitAssignments.find(
      (a) => a.subject.toLowerCase() === subject.toLowerCase()
    );
    const submission = classSubmissions.find(
      (s) => s.subject.toLowerCase() === subject.toLowerCase()
    );
    const fallbackFaculty =
      campusFaculty.find((f) =>
        (f.assignedSubjects || []).some((sub) =>
          sub.toLowerCase().includes(subject.toLowerCase())
        )
      ) || campusFaculty[0];

    return {
      subject,
      assignment,
      submission,
      facultyId: assignment?.facultyId || fallbackFaculty?.id || "",
      facultyName: assignment?.facultyName || fallbackFaculty?.name || "Unassigned",
      examDate: assignment?.examDate || activeExam?.startDate || "2026-12-21",
      examTime: assignment?.examTime || "09:00 AM - 12:00 PM",
      room: assignment?.room || activeClass.roomNumber,
    };
  });

  const submittedCount = subjectRows.filter((row) => Boolean(row.submission)).length;
  const totalSubjects = subjectRows.length;
  const allSubmitted = totalSubjects > 0 && submittedCount === totalSubjects;
  const progressPct = totalSubjects > 0 ? Math.round((submittedCount / totalSubjects) * 100) : 0;
  const pendingRows = subjectRows.filter((row) => !row.submission);

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExamName.trim()) return;
    const created = createExamCycle({
      name: newExamName,
      maxInternal: Number(newMaxInternal),
      maxTheory: Number(newMaxTheory),
      startDate: newExamStart,
      endDate: newExamEnd,
      targetDeclarationDate: newExamDeclDate,
    });
    setSelectedExamId(created.id);
    setDeclarationDate(created.targetDeclarationDate);
    setNewExamName("");
    setShowAddExamForm(false);
    setStatusBanner(
      `Exam "${created.name}" created (${created.startDate} to ${created.endDate}) with subjects auto-linked to class teachers.`
    );
  };

  const handleAssignTeacherForSubject = (
    subject: string,
    facultyId: string,
    examDate: string,
    examTime: string,
    room: string
  ) => {
    const teacher = faculty.find((f) => f.id === facultyId);
    if (!teacher || !activeExam) return;
    assignExamSubjectTeacher({
      examId: activeExam.id,
      examTerm: activeExam.name,
      className: effectiveClassName,
      subject,
      facultyId: teacher.id,
      facultyName: teacher.name,
      examDate,
      examTime,
      room,
    });
    setStatusBanner(
      `Assigned ${teacher.name} (${teacher.id}) for ${subject} in ${effectiveClassName} (${activeExam.name}).`
    );
  };

  const handleAddSubjectToExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim() || !activeExam) return;
    const teacher =
      faculty.find((f) => f.id === newSubjectFacultyId) || campusFaculty[0];
    if (!teacher) return;

    assignExamSubjectTeacher({
      examId: activeExam.id,
      examTerm: activeExam.name,
      className: effectiveClassName,
      subject: newSubjectName.trim(),
      facultyId: teacher.id,
      facultyName: teacher.name,
      examDate: newSubjectDate,
      examTime: newSubjectTime,
      room: newSubjectRoom.trim() || activeClass.roomNumber,
    });
    setStatusBanner(
      `Added subject "${newSubjectName.trim()}" to ${activeExam.name} (${effectiveClassName}) and assigned ${teacher.name}.`
    );
    setNewSubjectName("");
  };

  const handleAction = (declareNow: boolean) => {
    if (declareNow && !allSubmitted) {
      setStatusBanner(
        `Cannot declare result yet: ${pendingRows.length} subject teacher(s) still need to submit student marks.`
      );
      return;
    }

    const saved = announceClassResultDeclaration({
      className: effectiveClassName,
      examTerm: effectiveExamTerm,
      declarationDate,
      declareNow,
      announcementNote,
    });
    if (declareNow && activeExam) {
      updateExamCycleStatus(activeExam.id, "DECLARED");
    }
    setStatusBanner(
      declareNow
        ? `Official ${saved.examTerm} results declared for ${saved.className} on ${saved.declarationDate}! Published to Student Desk & Campus Announcements.`
        : `Result declaration date (${saved.declarationDate}) announced for ${saved.className} (${saved.examTerm}).`
    );
  };

  return (
    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-6">
      {/* Exam Controller Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              Exam Controller Console
            </span>
            <span className="text-[11px] text-slate-400">
              {campusExams.length} Exam(s) Conducted by {currentInstitution.name}
            </span>
          </div>
          <h4 className="text-base font-bold text-white flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-indigo-400" />
            Exam Planning, Class-Wise Subject Teacher Assignment & Result Declaration
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Decide how many exams are conducted, assign which teacher evaluates each class & subject, and declare results once all teachers submit student marks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddExamForm((prev) => !prev)}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 self-start lg:self-auto shadow"
        >
          <Plus className="w-4 h-4" />
          {showAddExamForm ? "Close Exam Form" : "Schedule New Exam"}
        </button>
      </div>

      {statusBanner && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between gap-2">
          <span className="font-medium">{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-[11px] underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Create New Exam Form */}
      {showAddExamForm && (
        <form
          onSubmit={handleCreateExam}
          className="p-4 rounded-xl bg-slate-900 border border-indigo-500/30 space-y-3 text-xs"
        >
          <div className="font-bold text-indigo-300 uppercase tracking-wider text-[11px]">
            Create New Exam Cycle (Exam Controller)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2">
              <label className="text-slate-400 block mb-1">Exam Title *</label>
              <input
                type="text"
                required
                value={newExamName}
                onChange={(e) => setNewExamName(e.target.value)}
                placeholder="e.g. Pre-Board Exam / Unit Test II"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Start Date</label>
              <input
                type="date"
                value={newExamStart}
                onChange={(e) => setNewExamStart(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">End Date</label>
              <input
                type="date"
                value={newExamEnd}
                onChange={(e) => setNewExamEnd(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Declaration Date</label>
              <input
                type="date"
                value={newExamDeclDate}
                onChange={(e) => setNewExamDeclDate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Marks (Int / Th)</label>
              <div className="flex gap-1">
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={newMaxInternal}
                  onChange={(e) => setNewMaxInternal(Number(e.target.value))}
                  className="w-1/2 px-2 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                />
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={newMaxTheory}
                  onChange={(e) => setNewMaxTheory(Number(e.target.value))}
                  className="w-1/2 px-2 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddExamForm(false)}
              className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
            >
              Create Exam & Open Marks Entry
            </button>
          </div>
        </form>
      )}

      {/* 1. Conducted Exams Selector */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-300">
          Exams Conducted ({campusExams.length}) — Select an exam to manage class teachers & result declaration:
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {campusExams.map((exam) => {
            const isSelected = activeExam?.id === exam.id;
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => {
                  setSelectedExamId(exam.id);
                  const matchingDecl = classResultDeclarations.find(
                    (d) =>
                      d.institutionId === currentInstitution.id &&
                      d.className === effectiveClassName &&
                      d.examTerm === exam.name
                  );
                  setDeclarationDate(matchingDecl?.declarationDate || exam.targetDeclarationDate);
                  setAnnouncementNote(matchingDecl?.announcementNote || "");
                }}
                className={`p-3.5 rounded-xl border text-left transition space-y-1.5 ${
                  isSelected
                    ? "bg-indigo-600/15 border-indigo-500 shadow"
                    : "bg-slate-900 border-slate-800 hover:border-slate-700"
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
                  Exam Window: {exam.startDate} → {exam.endDate}
                </div>
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Pattern: {exam.maxInternal} Int + {exam.maxTheory} Th</span>
                  <span className="text-indigo-400 font-semibold">Target: {exam.targetDeclarationDate}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Class & Subject Teacher Assignment + Submission Status */}
      <div className="space-y-4 pt-2 border-t border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-white">
              {effectiveExamTerm} — Subject & Teacher Assignment for {effectiveClassName}
            </div>
            <div className="text-[11px] text-slate-400">
              Assign which teacher evaluates each subject in this class. Results can be declared once all assigned teachers update marks.
            </div>
          </div>

          <select
            value={effectiveClassName}
            onChange={(e) => {
              const nextClass = e.target.value;
              setSelectedClassName(nextClass);
              const nextDecl = classResultDeclarations.find(
                (d) =>
                  d.institutionId === currentInstitution.id &&
                  d.className === nextClass &&
                  d.examTerm === effectiveExamTerm
              );
              setDeclarationDate(
                nextDecl?.declarationDate || activeExam?.targetDeclarationDate || "2026-12-29"
              );
              setAnnouncementNote(nextDecl?.announcementNote || "");
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
          >
            {campusClasses.map((cls) => (
              <option key={cls.id} value={cls.name}>
                {cls.name} ({cls.code})
              </option>
            ))}
          </select>
        </div>

        {/* Submission Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <span className="font-semibold text-slate-300">
              Teacher Marks Submitted: {submittedCount} of {totalSubjects} Subjects ({progressPct}%)
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                existingDeclaration?.status === "DECLARED"
                  ? "bg-emerald-500/15 text-emerald-400"
                  : allSubmitted
                  ? "bg-indigo-500/15 text-indigo-300"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              {existingDeclaration?.status === "DECLARED"
                ? `Declared (${existingDeclaration.declarationDate})`
                : allSubmitted
                ? "All Teachers Submitted — Ready to Declare"
                : `${pendingRows.length} Teacher(s) Pending`}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                allSubmitted ? "bg-emerald-500" : "bg-indigo-500"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Subject-Teacher Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {subjectRows.map((row) => (
            <div
              key={row.subject}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-white text-sm">{row.subject}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {row.examDate} • {row.examTime} • {row.room}
                  </div>
                </div>
                {row.assignment && (
                  <button
                    type="button"
                    onClick={() => removeExamSubjectAssignment(row.assignment!.id)}
                    className="text-slate-500 hover:text-rose-400"
                    title="Remove custom exam subject assignment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 shrink-0">Assigned Teacher:</span>
                <select
                  value={row.facultyId}
                  onChange={(e) =>
                    handleAssignTeacherForSubject(
                      row.subject,
                      e.target.value,
                      row.examDate,
                      row.examTime,
                      row.room
                    )
                  }
                  className="min-w-0 flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs"
                >
                  {campusFaculty.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.id})
                    </option>
                  ))}
                </select>
              </div>

              {row.submission ? (
                <div className="text-emerald-400 font-semibold flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Marks Updated by {row.submission.facultyName}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {row.submission.studentsGradedCount} students • {row.submission.submittedAt}
                  </span>
                </div>
              ) : (
                <div className="text-amber-400 font-medium flex items-center gap-1 pt-1 border-t border-slate-800/80">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  Pending marks upload from {row.facultyName}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Add Subject & Teacher to Exam */}
        <form
          onSubmit={handleAddSubjectToExam}
          className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs items-end"
        >
          <div>
            <label className="text-slate-400 block mb-1">Add Exam Subject</label>
            <input
              type="text"
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              placeholder="e.g. Computer Lab"
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Assign Teacher</label>
            <select
              value={newSubjectFacultyId}
              onChange={(e) => setNewSubjectFacultyId(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              {campusFaculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Exam Date</label>
            <input
              type="date"
              value={newSubjectDate}
              onChange={(e) => setNewSubjectDate(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Time & Hall</label>
            <div className="flex gap-1">
              <input
                type="text"
                value={newSubjectTime}
                onChange={(e) => setNewSubjectTime(e.target.value)}
                className="w-1/2 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
              <input
                type="text"
                value={newSubjectRoom}
                onChange={(e) => setNewSubjectRoom(e.target.value)}
                className="w-1/2 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700"
          >
            + Assign Subject
          </button>
        </form>
      </div>

      {/* 3. Result Declaration Gate */}
      <div className="space-y-3 pt-3 border-t border-slate-800">
        {!allSubmitted && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              <strong>Result Declaration Locked:</strong> Waiting for {pendingRows.length} subject(s) to be updated by teachers (
              {pendingRows.map((r) => `${r.subject} — ${r.facultyName}`).join(", ")}). You can still announce the scheduled declaration date now.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs items-end">
          <div>
            <label className="text-slate-400 block mb-1 font-medium">
              Result Declaration Date *
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="date"
                value={declarationDate}
                onChange={(e) => setDeclarationDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1 font-medium">
              Exam Controller Declaration Note
            </label>
            <input
              type="text"
              value={announcementNote}
              onChange={(e) => setAnnouncementNote(e.target.value)}
              placeholder="e.g. Verified by Exam Controller. Report cards live."
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleAction(false)}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700 flex items-center justify-center gap-1.5"
            >
              <Megaphone className="w-3.5 h-3.5 text-amber-400" />
              Announce Date
            </button>
            <button
              type="button"
              disabled={!allSubmitted}
              onClick={() => handleAction(true)}
              className={`flex-1 px-3 py-2 rounded-lg font-bold text-white flex items-center justify-center gap-1.5 transition ${
                allSubmitted
                  ? "bg-emerald-600 hover:bg-emerald-500 shadow"
                  : "bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed opacity-60"
              }`}
            >
              {allSubmitted ? <Award className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              Declare Result
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
