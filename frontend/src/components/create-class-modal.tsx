"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  X,
  Plus,
  BookOpen,
  UserCheck,
  Building,
  Hash,
  Sparkles,
  Layers,
  GraduationCap,
} from "lucide-react";
import confetti from "canvas-confetti";

interface CreateClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function CreateClassModal({ isOpen, onClose, onSuccess }: CreateClassModalProps) {
  const { currentInstitution, createClass, faculty } = usePlatform();
  const isCollege = currentInstitution.type === "COLLEGE";

  const [name, setName] = useState(
    isCollege ? "B.Tech Computer Science (3rd Sem)" : "Class 10 - Section B"
  );
  const [code, setCode] = useState(isCollege ? "CSE-SEM3-A" : "CLS-10-B");
  const [sectionOrBranch, setSectionOrBranch] = useState(isCollege ? "Batch Gamma" : "Section B");
  const [classTeacher, setClassTeacher] = useState(faculty[0]?.name || "Assigned Faculty");
  const [roomNumber, setRoomNumber] = useState("Academic Hall 204");
  const [maxCapacity, setMaxCapacity] = useState(40);
  const [subjectsInput, setSubjectsInput] = useState(
    isCollege
      ? "Database Management Systems, Computer Networks, Operating Systems, Theory of Computation"
      : "Mathematics, Science, Social Studies, English, Computer Applications"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    const subjectsArray = subjectsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setTimeout(() => {
      createClass({
        institutionId: currentInstitution.id,
        name,
        code,
        sectionOrBranch,
        classTeacherOrMentor: classTeacher,
        roomNumber,
        academicYear: "2026-2027",
        subjects: subjectsArray.length > 0 ? subjectsArray : ["General Studies"],
        maxCapacity: Number(maxCapacity) || 40,
      });

      setIsSubmitting(false);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (e) {}

      onClose();
      if (onSuccess) onSuccess();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                {isCollege ? "Create New Academic Batch / Course" : "Create New Class & Section"}
              </h2>
              <p className="text-xs text-slate-400">
                Setup new academic cohort for{" "}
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
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {isCollege ? "Degree & Program Name *" : "Class / Grade Name *"}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Class 11 - Science (PCM) or B.Tech CSE"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Internal Class Code *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. SCI-11-A"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {isCollege ? "Batch / Branch Identifier" : "Section Identifier"}
              </label>
              <input
                type="text"
                value={sectionOrBranch}
                onChange={(e) => setSectionOrBranch(e.target.value)}
                placeholder="e.g. Section A or Batch Alpha"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Class Teacher / Faculty In-Charge
              </label>
              <input
                type="text"
                value={classTeacher}
                onChange={(e) => setClassTeacher(e.target.value)}
                placeholder="e.g. Prof. Sarah Jenkins"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Classroom / Laboratory Location
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. Block C - Room 302"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Maximum Student Capacity
              </label>
              <input
                type="number"
                min={5}
                max={120}
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Academic Session
              </label>
              <input
                type="text"
                disabled
                value="2026-2027"
                className="w-full px-3 py-2 rounded-xl bg-slate-950/50 border border-slate-800 text-xs text-slate-500 cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Curriculum Subjects (Comma Separated)
              </label>
              <textarea
                rows={2}
                value={subjectsInput}
                onChange={(e) => setSubjectsInput(e.target.value)}
                placeholder="Mathematics, Physics, Chemistry, English"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
            >
              <Plus className="w-4 h-4" /> Provision Class
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
