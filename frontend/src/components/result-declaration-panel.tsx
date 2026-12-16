"use client";

import React, { useMemo, useState } from "react";
import { usePlatform } from "@/context/platform-context";
import { Award, Calendar, CheckCircle2, Clock, Megaphone } from "lucide-react";

export function ResultDeclarationPanel() {
  const {
    currentInstitution,
    classes,
    faculty,
    timetableSlots,
    subjectMarksSubmissions,
    classResultDeclarations,
    announceClassResultDeclaration,
  } = usePlatform();

  const campusClasses = useMemo(
    () => classes.filter((c) => c.institutionId === currentInstitution.id),
    [classes, currentInstitution.id]
  );

  const [selectedClassName, setSelectedClassName] = useState(campusClasses[0]?.name || "");
  const [examTerm, setExamTerm] = useState("Term 1 / Mid-Term 2026");

  const activeClass =
    campusClasses.find((c) => c.name === selectedClassName) || campusClasses[0];
  const effectiveClassName = activeClass?.name || selectedClassName;

  const existingDeclaration = classResultDeclarations.find(
    (d) => d.institutionId === currentInstitution.id && d.className === effectiveClassName
  );

  const [declarationDate, setDeclarationDate] = useState(
    existingDeclaration?.declarationDate || "2026-12-22"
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
      s.examTerm === examTerm
  );

  const subjectStatuses = activeClass.subjects.map((subject) => {
    const submission = classSubmissions.find(
      (s) => s.subject.toLowerCase() === subject.toLowerCase()
    );
    const assignedSlot = timetableSlots.find(
      (slot) =>
        slot.institutionId === currentInstitution.id &&
        slot.targetClassOrCourse === effectiveClassName &&
        slot.subject.toLowerCase().includes(subject.toLowerCase())
    );
    const assignedFaculty = faculty.find(
      (f) =>
        f.id === assignedSlot?.facultyId ||
        (f.assignedSubjects || []).some((sub) =>
          sub.toLowerCase().includes(subject.toLowerCase())
        )
    );
    return {
      subject,
      submission,
      assignedTeacher: submission?.facultyName || assignedSlot?.facultyName || assignedFaculty?.name || "Subject Teacher",
    };
  });

  const submittedCount = subjectStatuses.filter((item) => Boolean(item.submission)).length;
  const totalSubjects = subjectStatuses.length;
  const allSubmitted = totalSubjects > 0 && submittedCount === totalSubjects;
  const progressPct = totalSubjects > 0 ? Math.round((submittedCount / totalSubjects) * 100) : 0;

  const handleAction = (declareNow: boolean) => {
    const saved = announceClassResultDeclaration({
      className: effectiveClassName,
      examTerm,
      declarationDate,
      declareNow,
      announcementNote,
    });
    setStatusBanner(
      declareNow
        ? `Results declared for ${saved.className} (${saved.examTerm}) on ${saved.declarationDate} and published to Campus Announcements & Student Desk.`
        : `Result declaration date (${saved.declarationDate}) announced for ${saved.className} (${saved.examTerm}).`
    );
  };

  return (
    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-400" />
            Class-Wise Subject Teacher Submissions & Result Declaration
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Track subject-wise marks submitted by every teacher for a class, announce the declaration date, and declare final results once all subjects are submitted.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={effectiveClassName}
            onChange={(e) => {
              const nextClass = e.target.value;
              setSelectedClassName(nextClass);
              const nextDecl = classResultDeclarations.find(
                (d) => d.institutionId === currentInstitution.id && d.className === nextClass
              );
              if (nextDecl) {
                setDeclarationDate(nextDecl.declarationDate);
                setAnnouncementNote(nextDecl.announcementNote || "");
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
          >
            {campusClasses.map((cls) => (
              <option key={cls.id} value={cls.name}>
                {cls.name}
              </option>
            ))}
          </select>

          <select
            value={examTerm}
            onChange={(e) => setExamTerm(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
          >
            <option value="Term 1 / Mid-Term 2026">Term 1 / Mid-Term 2026</option>
            <option value="Final Term 2026">Final Term 2026</option>
          </select>
        </div>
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

      {/* Submission Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">
            Subject Teacher Submissions: {submittedCount} of {totalSubjects} Subjects ({progressPct}%)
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
              : "Awaiting Subject Teachers"}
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

      {/* Subject-wise teacher checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {subjectStatuses.map((item) => (
          <div
            key={item.subject}
            className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1"
          >
            <div className="font-bold text-white">{item.subject}</div>
            <div className="text-[11px] text-slate-400">Teacher: {item.assignedTeacher}</div>
            {item.submission ? (
              <div className="text-emerald-400 font-semibold flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Submitted ({item.submission.submittedAt})
              </div>
            ) : (
              <div className="text-amber-400 font-medium flex items-center gap-1 pt-0.5">
                <Clock className="w-3.5 h-3.5" />
                Pending Submission
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Declare / Schedule Result Date */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pt-3 border-t border-slate-800 text-xs items-end">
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
            Declaration Announcement Note
          </label>
          <input
            type="text"
            value={announcementNote}
            onChange={(e) => setAnnouncementNote(e.target.value)}
            placeholder="e.g. Collect signed marksheets after declaration."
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
            onClick={() => handleAction(true)}
            className={`flex-1 px-3 py-2 rounded-lg font-bold text-white flex items-center justify-center gap-1.5 transition ${
              allSubmitted
                ? "bg-emerald-600 hover:bg-emerald-500 shadow"
                : "bg-indigo-600 hover:bg-indigo-500"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Declare Results
          </button>
        </div>
      </div>
    </div>
  );
}
