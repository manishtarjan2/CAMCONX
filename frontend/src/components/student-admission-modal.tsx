"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  X,
  UserPlus,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  Mail,
  Phone,
  User,
  Calendar,
  Layers,
  Award,
} from "lucide-react";
import confetti from "canvas-confetti";

interface StudentAdmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (studentId: string) => void;
}

export function StudentAdmissionModal({
  isOpen,
  onClose,
  onSuccess,
}: StudentAdmissionModalProps) {
  const { currentInstitution, enrollStudent } = usePlatform();
  const isCollege = currentInstitution.type === "COLLEGE";

  const [formData, setFormData] = useState({
    fullName: "",
    gender: "Female",
    dob: "2008-05-12",
    email: "",
    phone: "",
    address: "",
    bloodGroup: "",
    parentName: "",
    parentPhone: "",
    programOrClass: isCollege ? "B.Tech Computer Science (1st Sem)" : "Class 11 - Science (PCM)",
    rollNo: "",
    category: "General Merit",
    initialFeeStatus: "PAID" as "PAID" | "PARTIAL",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const canEnrollStudents = currentInstitution.status === "ACTIVE";

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim()) return;
    if (!canEnrollStudents) {
      setSubmissionError("Student enrollment is locked until KYC is approved and the registration invoice is paid.");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const newStudent = enrollStudent({
        fullName: formData.fullName,
        gender: formData.gender,
        dob: formData.dob,
        email: formData.email || `${formData.fullName.toLowerCase().replace(/\s+/g, ".")}@camconx.edu`,
        phone: formData.phone || "+91 98111 22334",
        address: formData.address,
        bloodGroup: formData.bloodGroup,
        parentName: formData.parentName || "Guardian",
        parentPhone: formData.parentPhone || "+91 98111 22335",
        currentProgramOrClass: formData.programOrClass,
        rollNo: formData.rollNo || `R-${Math.floor(100 + Math.random() * 900)}`,
        feeStatus: formData.initialFeeStatus,
        feeDueAmount: formData.initialFeeStatus === "PAID" ? 0 : 15000,
      });

      setIsSubmitting(false);
      if (!newStudent) {
        setSubmissionError("Student enrollment is locked until KYC is approved and the registration invoice is paid.");
        return;
      }
      setSubmissionError("");
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err) {}

      onClose();
      if (onSuccess) {
        onSuccess(newStudent.id);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Direct Student Admission & Enrollment
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                  Instant CAM-ID
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Enroll scholar directly into{" "}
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
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {!canEnrollStudents && (
            <div role="alert" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              This institution is not activated yet. CAMCONX enables student enrollment after KYC approval and registration invoice payment.
            </div>
          )}
          {submissionError && (
            <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              {submissionError}
            </div>
          )}
          {/* Permanent Academic Passport Notice */}
          <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/20 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300">
              <span className="font-semibold text-white">Permanent Cryptographic Passport:</span> On
              submitting, a unique <span className="font-mono text-indigo-300">CAM-STU-00XXXXXX</span>{" "}
              ID and verifiable Academic Ledger record will be generated automatically for this scholar.
            </div>
          </div>

          {/* Section 1: Scholar Personal Details */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-indigo-400" /> 1. Scholar Identity
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ananya Deshmukh"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other / Non-binary</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Blood Group</label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Not provided</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1">Home Address</label>
                <textarea
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street, locality, city, state, postal code"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Academic Program & Roll Number */}
          <div className="pt-2 border-t border-slate-800/80">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" /> 2. Academic Enrollment
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {isCollege ? "Assigned Program & Degree" : "Class & Stream"} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    isCollege
                      ? "e.g. B.Tech Computer Science (1st Sem)"
                      : "e.g. Class 11 - Science (PCM)"
                  }
                  value={formData.programOrClass}
                  onChange={(e) => setFormData({ ...formData, programOrClass: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Institutional Roll Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Auto-generated if empty (e.g. R-412)"
                  value={formData.rollNo}
                  onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Guardian Details */}
          <div className="pt-2 border-t border-slate-800/80">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-indigo-400" /> 3. Guardian & Family
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Parent / Guardian Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sanjay Deshmukh"
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Guardian Mobile / WhatsApp
                </label>
                <input
                  type="tel"
                  placeholder="+91 98111 22334"
                  value={formData.parentPhone}
                  onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Initial Fee Status */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-300">Admission Fee Status</div>
                <div className="text-[11px] text-slate-500">Record initial admission fee receipt</div>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, initialFeeStatus: "PAID" })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    formData.initialFeeStatus === "PAID"
                      ? "bg-emerald-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Fee Cleared (PAID)
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, initialFeeStatus: "PARTIAL" })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    formData.initialFeeStatus === "PARTIAL"
                      ? "bg-amber-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Partial Balance Due
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canEnrollStudents || isSubmitting || !formData.fullName.trim()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
            >
              {isSubmitting ? (
                <>Enrolling Scholar...</>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" /> Enroll & Issue Passport
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
