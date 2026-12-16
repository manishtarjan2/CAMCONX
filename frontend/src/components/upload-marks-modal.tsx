"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  X,
  FileSpreadsheet,
  Award,
  Upload,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import confetti from "canvas-confetti";

interface UploadMarksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function UploadMarksModal({ isOpen, onClose, onSuccess }: UploadMarksModalProps) {
  const { currentInstitution, students, uploadStudentMarks } = usePlatform();
  const campusStudents = students.filter((s) => s.currentInstitutionId === currentInstitution.id);

  const [selectedStudentId, setSelectedStudentId] = useState(campusStudents[0]?.id || "");
  const [subject, setSubject] = useState("Mathematics");
  const [internalMarks, setInternalMarks] = useState<number>(24);
  const [examMarks, setExamMarks] = useState<number>(72);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentStudent = campusStudents.find((s) => s.id === selectedStudentId) || campusStudents[0];
  const total = Number(internalMarks) + Number(examMarks);

  let predictedGrade = "C";
  if (total >= 90) predictedGrade = "A+";
  else if (total >= 80) predictedGrade = "A";
  else if (total >= 70) predictedGrade = "B+";
  else if (total >= 60) predictedGrade = "B";
  else if (total >= 50) predictedGrade = "C";
  else predictedGrade = "D";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !subject.trim()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      uploadStudentMarks(selectedStudentId, subject.trim(), {
        internal: Number(internalMarks),
        exam: Number(examMarks),
      });

      setIsSubmitting(false);
      try {
        confetti({ particleCount: 60, spread: 55, origin: { y: 0.6 } });
      } catch (e) {}

      onClose();
      if (onSuccess) onSuccess();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Upload & Grade Student Marks
              </h2>
              <p className="text-xs text-slate-400">
                Official Examination Evaluation for{" "}
                <strong className="text-indigo-300">{currentInstitution.name}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Select Scholar *
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              {campusStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.id}) — {s.currentProgramOrClass}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Subject / Course Unit *
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Mathematics, Data Structures, Physics"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Internal Assessment (Max 30)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={internalMarks}
                onChange={(e) => setInternalMarks(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Main Exam / Theory (Max 70)
              </label>
              <input
                type="number"
                min={0}
                max={70}
                value={examMarks}
                onChange={(e) => setExamMarks(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Computed Score Badge */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400">Total Marks & Grade</span>
              <div className="text-xs text-slate-200 mt-0.5">
                Internal: <strong className="text-white">{internalMarks}</strong> + Exam:{" "}
                <strong className="text-white">{examMarks}</strong>
              </div>
            </div>
            <div className="text-right">
              <span className="text-lg font-black font-mono text-indigo-400">{total} / 100</span>
              <div className="text-[11px] font-bold text-emerald-400">Grade: {predictedGrade}</div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
            >
              <Upload className="w-4 h-4" /> Save & Publish Result
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
