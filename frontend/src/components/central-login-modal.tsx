"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  Lock,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  GraduationCap,
  Users,
  Layers,
  ChevronRight,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import confetti from "canvas-confetti";
import type { AuthenticatedUser } from "@/types/campus";

const FACILITY_LOGIN_OPTIONS: Array<{
  role: Exclude<AuthenticatedUser["role"], "STUDENT" | "PARENT" | "SUPER_ADMIN">;
  identifier: string;
  emoji: string;
  label: string;
  description: string;
}> = [
  {
    role: "LIBRARIAN",
    identifier: "CAM-LIB-00000001",
    emoji: "📚",
    label: "Librarian",
    description: "Books & circulation",
  },
  {
    role: "TRANSPORT_MANAGER",
    identifier: "CAM-TRP-00000001",
    emoji: "🚌",
    label: "Transport",
    description: "Buses & routes",
  },
  {
    role: "HOSTEL_WARDEN",
    identifier: "CAM-HST-00000001",
    emoji: "🏠",
    label: "Hostel Warden",
    description: "Rooms & residents",
  },
  {
    role: "FACULTY",
    identifier: "CAM-FAC-00001001",
    emoji: "🧑‍🏫",
    label: "Faculty",
    description: "Classes & coursework",
  },
  {
    role: "ACCOUNTANT",
    identifier: "CAM-ACC-00000001",
    emoji: "💳",
    label: "Accountant",
    description: "Campus fees",
  },
  {
    role: "INSTITUTION_ADMIN",
    identifier: "admin@camconx.me",
    emoji: "🏫",
    label: "Campus Admin",
    description: "Campus management",
  },
];

export function CentralLoginModal({
  isOpen,
  onClose,
  theme,
  initialIdentifier,
  initialRole,
  initialView,
  onLoginSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  theme: "light" | "dark";
  initialIdentifier?: string;
  initialRole?: AuthenticatedUser["role"];
  initialView?: "MAIN" | "FACILITIES" | "PLATFORM_ADMIN";
  onLoginSuccess?: (role: AuthenticatedUser["role"]) => void;
}) {
  const { loginUser } = usePlatform();
  const [identifier, setIdentifier] = useState(initialIdentifier || "CAM-STU-00045821");
  const [role, setRole] = useState<
    | "INSTITUTION_ADMIN"
    | "SUPER_ADMIN"
    | "FACULTY"
    | "STUDENT"
    | "PARENT"
    | "LIBRARIAN"
    | "ACCOUNTANT"
    | "TRANSPORT_MANAGER"
    | "HOSTEL_WARDEN"
  >(initialRole || "STUDENT");
  const [password, setPassword] = useState(
    (initialRole || "STUDENT") === "STUDENT"
      ? "CamStu@2026"
      : initialRole === "FACULTY"
      ? "CamFac@2026"
      : "Demo@2026"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Step 1: Main student & parent portal view
  // Step 2: "Campus Facilities & Staff Cluster" view
  const [loginView, setLoginView] = useState<"MAIN" | "FACILITIES" | "PLATFORM_ADMIN">(
    initialView || "MAIN"
  );
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  if (!isOpen) return null;

  const getDemoPasswordForRole = (nextRole: AuthenticatedUser["role"]) => {
    if (nextRole === "STUDENT") return "CamStu@2026";
    if (nextRole === "FACULTY") return "CamFac@2026";
    return "Demo@2026";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const result = loginUser(identifier, role, password);
    if (!result.ok) {
      setLoginError(result.error || "Invalid credentials.");
      return;
    }
    onLoginSuccess?.(role);
    setShowSuccessToast(true);

    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch {}

    setTimeout(() => {
      setShowSuccessToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`relative w-full ${loginView === "FACILITIES" ? "max-w-4xl" : "max-w-lg"} bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100`}>
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                Central CAMCONX Login
              </h2>
              <p className="text-xs text-slate-400">
                {loginView === "MAIN"
                  ? "Learner & Family Desk • One Campus Console"
                  : loginView === "FACILITIES"
                    ? "Campus Facilities & Administration Cluster"
                    : "Global CAMCONX Platform Administration"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 text-sm font-medium transition"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {showSuccessToast && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Authenticated! Redirecting to your workspace...
            </div>
          )}

          {loginError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          {/* VIEW 1: Main (Students & Parents, plus Facility Cluster Access) */}
          {loginView === "MAIN" && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-2">
                  Select User Account
                </label>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {/* Student Option */}
                  <button
                    type="button"
                    onClick={() => {
                      setRole("STUDENT");
                      setIdentifier("CAM-STU-00045821");
                      setPassword(getDemoPasswordForRole("STUDENT"));
                      setLoginError(null);
                    }}
                    className={`p-3.5 rounded-xl font-medium border text-left transition flex items-start gap-3 ${
                      role === "STUDENT"
                        ? "bg-indigo-600/25 border-indigo-500 text-white shadow-lg shadow-indigo-600/10"
                        : "bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 mt-0.5">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm">Student Learner</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Timetable, homework, passes & grades
                      </div>
                    </div>
                  </button>

                  {/* Parent Option */}
                  <button
                    type="button"
                    onClick={() => {
                      setRole("PARENT");
                      setIdentifier("parent@camconx.me");
                      setPassword(getDemoPasswordForRole("PARENT"));
                      setLoginError(null);
                    }}
                    className={`p-3.5 rounded-xl font-medium border text-left transition flex items-start gap-3 ${
                      role === "PARENT"
                        ? "bg-indigo-600/25 border-indigo-500 text-white shadow-lg shadow-indigo-600/10"
                        : "bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 mt-0.5">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm">Parent / Guardian</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        RFID gate entry, bus tracking & fees
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Facility Cluster Entrance Box */}
              <div
                onClick={() => {
                  setLoginView("FACILITIES");
                  if (role === "STUDENT" || role === "PARENT") {
                    setRole("LIBRARIAN");
                    setIdentifier("CAM-LIB-00000001");
                    setPassword(getDemoPasswordForRole("LIBRARIAN"));
                  }
                  setLoginError(null);
                }}
                className={`cursor-pointer p-3.5 rounded-xl bg-gradient-to-r transition group flex items-center justify-between ${
                  theme === "light"
                    ? "from-white via-slate-50 to-indigo-50 border border-slate-200 hover:border-indigo-300"
                    : "from-slate-950/90 via-slate-900 to-indigo-950/30 border border-slate-800 hover:border-indigo-500/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-105 transition">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      Campus Staff & Facility Logins Cluster
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                          theme === "light"
                            ? "bg-indigo-100 text-indigo-800"
                            : "bg-indigo-500/20 text-indigo-300"
                        }`}
                      >
                        6 Portals
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Librarian, Transport Manager, Hostel Warden, Faculty & Campus Admin
                    </div>
                  </div>
                </div>
                <div
                  className={`flex items-center gap-1 text-xs font-semibold pl-2 shrink-0 ${
                    theme === "light"
                      ? "text-indigo-700 group-hover:text-indigo-800"
                      : "text-indigo-400 group-hover:text-indigo-300"
                  }`}
                >
                  <span>Open Facilities</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: Facilities Cluster (Librarian, Transport, Hostel, Faculty, Admin) */}
          {loginView === "FACILITIES" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setLoginView("MAIN")}
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Student & Parent Login
                </button>
                <span className="text-[11px] text-slate-400">Facility Staff Cluster</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-2">
                  Staff and campus facilities
                </label>
                <div className="-mx-1 overflow-x-auto pb-2">
                  <div className="flex min-w-max gap-2 px-1 text-xs" role="group" aria-label="Select campus staff role">
                    {FACILITY_LOGIN_OPTIONS.map((option) => (
                      <button
                        key={option.role}
                        type="button"
                        aria-pressed={role === option.role}
                        onClick={() => {
                          setRole(option.role);
                          setIdentifier(option.identifier);
                          setPassword(getDemoPasswordForRole(option.role));
                          setLoginError(null);
                        }}
                        className={`w-32 shrink-0 rounded-xl border p-3 text-center transition ${
                          role === option.role
                            ? "border-indigo-500 bg-indigo-600/20 font-semibold text-white"
                            : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-600 hover:text-white"
                        }`}
                      >
                        <span aria-hidden="true" className="mb-1 block text-2xl">{option.emoji}</span>
                        <span className="block font-bold text-white">{option.label}</span>
                        <span className="mt-1 block text-[10px] text-slate-400">{option.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {loginView === "PLATFORM_ADMIN" && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-500/10 p-2 text-amber-300">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Platform Owner Sign In</div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    Global CAMCONX administration, separate from school and college campus accounts.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Credential Inputs */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              CAMCONX ID, Email, or Mobile *
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setLoginError(null);
                }}
                placeholder="e.g. CAM-STU-00045821, CAM-FAC-00001001, or email"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-300">
                Password *
              </label>
              <span className="text-[10px] text-slate-400">
                Issued by your School / College Admin
              </span>
            </div>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setLoginError(null);
                }}
                className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[11px] text-indigo-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Multi-Tenant Token Security
            </span>
            <span className="text-slate-400 font-mono text-[10px]">
              {role === "STUDENT"
                ? "ROLE: LEARNER"
                : role === "PARENT"
                ? "ROLE: GUARDIAN"
                : role === "SUPER_ADMIN"
                ? "ROLE: PLATFORM OWNER"
                : `FACILITY: ${role}`}
            </span>
          </div>

          <div className="pt-2 flex items-center justify-between">
            {loginView === "FACILITIES" ? (
              <button
                type="button"
                onClick={() => setLoginView("MAIN")}
                className="text-xs text-slate-400 hover:text-white"
              >
                ← Back
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition"
            >
              Log In to Workspace <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
