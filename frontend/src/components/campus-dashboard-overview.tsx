"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  CreditCard,
  Building,
  GraduationCap,
  Users,
  Award,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  Globe,
  Settings,
  BookOpen,
  Calendar,
  DollarSign,
  FileText,
  HelpCircle,
  Bell,
  Sparkles,
  Sliders,
  Bus,
  Home,
  CheckCircle2,
  Briefcase,
  AlertCircle,
  Layers,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export function CampusDashboardOverview({
  onOpenRegister,
  onNavigateTab,
}: {
  onOpenRegister?: () => void;
  onNavigateTab: (
    tab: "PLATFORM" | "DASHBOARD" | "ACADEMICS" | "PASSPORT" | "FEES" | "OPERATIONS" | "ADVANCED" | "SETTINGS" | "WEBSITE"
  ) => void;
}) {
  const { currentInstitution, institutions, selectInstitution, students, faculty, libraryBooks, borrowBook, activeStudentId } = usePlatform();

  const isCollege = currentInstitution.type === "COLLEGE";
  const campusStudents = students.filter((s) => s.currentInstitutionId === currentInstitution.id);
  const modules = currentInstitution.modules;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Welcome Bar with Tenant Switcher */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Campus Crest / Logo */}
            <div className="relative shrink-0">
              <img
                src={currentInstitution.logoUrl || (isCollege ? "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=160&auto=format&fit=crop&q=80" : "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=160&auto=format&fit=crop&q=80")}
                alt={currentInstitution.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/30 shadow-lg shadow-indigo-600/10"
              />
              <div className="absolute -bottom-1 -right-1 p-0.5 bg-emerald-500 rounded-full text-slate-950">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono font-medium">
                  {currentInstitution.id}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                  ISOLATED TENANT: {currentInstitution.tenantId}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 font-bold uppercase">
                  {currentInstitution.type}
                </span>
                {/* Prominent Managed by CAMCONX badge */}
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  Managed by CAMCONX
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                {currentInstitution.displayName}
              </h1>
              <p className="text-xs md:text-sm text-slate-400 mt-0.5">
                {currentInstitution.boardOrAffiliation} • {currentInstitution.city},{" "}
                {currentInstitution.state}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Multi-Tenant Switcher */}
            <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800 flex items-center gap-2">
              <span className="text-xs text-slate-400 pl-1 font-medium">Switch Campus:</span>
              <select
                value={currentInstitution.id}
                onChange={(e) => selectInstitution(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-indigo-500"
              >
                {institutions.map((ins) => (
                  <option key={ins.id} value={ins.id}>
                    {ins.name} ({ins.type})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => onNavigateTab("SETTINGS")}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center gap-1.5 border border-slate-700 transition"
            >
              <Sliders className="w-4 h-4 text-indigo-400" />
              Customize Facilities
            </button>

            {onOpenRegister && (
              <button
                onClick={onOpenRegister}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition"
              >
                <PlusCircle className="w-4 h-4" />
                Register New Campus
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span>Enrolled Students</span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {currentInstitution.stats.students}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-emerald-400 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+8.4% YoY admissions increase</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span>Faculty & Lecturers</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {currentInstitution.stats.faculty}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-indigo-300 font-medium">
            <span>100% Verified Credentials</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span>Average Attendance</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {currentInstitution.stats.attendanceAvg}%
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-emerald-400 font-medium">
            <span>Automated parent alerts active</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span>Fee Realization Rate</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {currentInstitution.stats.feeCollectionRate}%
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-400 font-medium">
            <span>Online Payment Gateway Connected</span>
          </div>
        </div>
      </div>

      {/* Facilities Status Strip: Instant Visibility of What is Needed / Active */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-white text-sm">
              Facilities Configured for this Campus
            </h3>
          </div>
          <button
            onClick={() => onNavigateTab("SETTINGS")}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
          >
            Edit / Toggle Facilities <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
          <div
            className={`p-2.5 rounded-xl border flex flex-col justify-between ${
              modules.fleetTransport
                ? "bg-slate-950/80 border-emerald-500/30 text-slate-200"
                : "bg-slate-950/40 border-slate-800 text-slate-500 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              <Bus className="w-4 h-4 text-sky-400" />
              <span className={`text-[10px] font-bold ${modules.fleetTransport ? "text-emerald-400" : "text-slate-500"}`}>
                {modules.fleetTransport ? "ENABLED" : "OFF"}
              </span>
            </div>
            <div className="font-semibold text-xs mt-1.5">Fleet Transport</div>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex flex-col justify-between ${
              modules.residentialHostel
                ? "bg-slate-950/80 border-emerald-500/30 text-slate-200"
                : "bg-slate-950/40 border-slate-800 text-slate-500 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              <Home className="w-4 h-4 text-indigo-400" />
              <span className={`text-[10px] font-bold ${modules.residentialHostel ? "text-emerald-400" : "text-slate-500"}`}>
                {modules.residentialHostel ? "ENABLED" : "OFF"}
              </span>
            </div>
            <div className="font-semibold text-xs mt-1.5">Hostel Blocks</div>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex flex-col justify-between ${
              modules.digitalLibrary
                ? "bg-slate-950/80 border-emerald-500/30 text-slate-200"
                : "bg-slate-950/40 border-slate-800 text-slate-500 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span className={`text-[10px] font-bold ${modules.digitalLibrary ? "text-emerald-400" : "text-slate-500"}`}>
                {modules.digitalLibrary ? "ENABLED" : "OFF"}
              </span>
            </div>
            <div className="font-semibold text-xs mt-1.5">Digital Library</div>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex flex-col justify-between ${
              modules.feeCollectionGateway
                ? "bg-slate-950/80 border-emerald-500/30 text-slate-200"
                : "bg-slate-950/40 border-slate-800 text-slate-500 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              <CreditCard className="w-4 h-4 text-amber-400" />
              <span className={`text-[10px] font-bold ${modules.feeCollectionGateway ? "text-emerald-400" : "text-slate-500"}`}>
                {modules.feeCollectionGateway ? "ENABLED" : "OFF"}
              </span>
            </div>
            <div className="font-semibold text-xs mt-1.5">Fees & Gateway</div>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex flex-col justify-between ${
              isCollege
                ? modules.collegePlacementCell
                  ? "bg-slate-950/80 border-emerald-500/30 text-slate-200"
                  : "bg-slate-950/40 border-slate-800 text-slate-500 opacity-60"
                : modules.schoolHouseSystem
                ? "bg-slate-950/80 border-emerald-500/30 text-slate-200"
                : "bg-slate-950/40 border-slate-800 text-slate-500 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              {isCollege ? <Briefcase className="w-4 h-4 text-indigo-400" /> : <Award className="w-4 h-4 text-amber-400" />}
              <span
                className={`text-[10px] font-bold ${
                  (isCollege ? modules.collegePlacementCell : modules.schoolHouseSystem)
                    ? "text-emerald-400"
                    : "text-slate-500"
                }`}
              >
                {(isCollege ? modules.collegePlacementCell : modules.schoolHouseSystem) ? "ENABLED" : "OFF"}
              </span>
            </div>
            <div className="font-semibold text-xs mt-1.5">
              {isCollege ? "Placements" : "House League"}
            </div>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex flex-col justify-between ${
              modules.studentAcademicPassport
                ? "bg-slate-950/80 border-emerald-500/30 text-slate-200"
                : "bg-slate-950/40 border-slate-800 text-slate-500 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] font-bold text-emerald-400">ENABLED</span>
            </div>
            <div className="font-semibold text-xs mt-1.5">Academic Passport</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Campus Quick Access & Live Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Operations Hub */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Action Cards */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="font-bold text-white text-base mb-4 flex items-center justify-between">
              <span>Campus Management & Operations Hub</span>
              <span className="text-xs font-normal text-slate-400 font-mono">
                {isCollege ? "College Architecture" : "School Architecture"}
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => onNavigateTab("ACADEMICS")}
                className="cursor-pointer p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/40 transition group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-105 transition">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition" />
                </div>
                <h4 className="font-bold text-white text-sm">
                  {isCollege ? "Courses & Department Matrix" : "Classes, Sections & Subjects"}
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  {isCollege
                    ? "Manage B.Tech, M.Tech, MCA semesters, credits, and GPA scales."
                    : "Manage Classes 1-12, section capacities, and CBSE/ICSE curriculum."}
                </p>
              </div>

              <div
                onClick={() => onNavigateTab("PASSPORT")}
                className="cursor-pointer p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/40 transition group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 group-hover:scale-105 transition">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 transition" />
                </div>
                <h4 className="font-bold text-white text-sm">CAMCONX Academic Passport</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Lifelong verified student IDs (<span className="text-sky-400 font-mono">CAM-STU-XXXX</span>)
                  with seamless transfers between schools and colleges.
                </p>
              </div>

              <div
                onClick={() => onNavigateTab("FEES")}
                className="cursor-pointer p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/40 transition group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:scale-105 transition">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition" />
                </div>
                <h4 className="font-bold text-white text-sm">Fees & Online Payments</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Tuition invoices, multi-mode UPI/Cards payment gateway, and instant GST receipts.
                </p>
              </div>

              <div
                onClick={() => onNavigateTab("OPERATIONS")}
                className="cursor-pointer p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/40 transition group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 group-hover:scale-105 transition">
                    <Layers className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition" />
                </div>
                <h4 className="font-bold text-white text-sm">Admissions, Transport & Hostel</h4>
                <p className="text-xs text-slate-400 mt-1">
                  5-stage applicant pipeline, bus fleet passenger capacities, and residential bed tracking.
                </p>
              </div>

              <div
                onClick={() => onNavigateTab("ADVANCED")}
                className="cursor-pointer p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/40 transition group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-105 transition">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition" />
                </div>
                <h4 className="font-bold text-white text-sm">
                  {isCollege ? "Library, Assignments & Placements" : "Library, Homework & Assignments"}
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  {isCollege
                    ? "CLRS book catalog, Raft assignments, and Tier-1 recruiter drives (Google, Microsoft)."
                    : "School book catalog, problem sets, and teacher grading review."}
                </p>
              </div>

              <div
                onClick={() => onNavigateTab("WEBSITE")}
                className="cursor-pointer p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/40 transition group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 group-hover:scale-105 transition">
                    <Globe className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 transition" />
                </div>
                <h4 className="font-bold text-white text-sm">No-Code Campus Website Builder</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Dynamic public portal with custom subdomains, notice boards, and live online admissions.
                </p>
              </div>
            </div>
          </div>

          {/* Live Campus Digital Library Circulation Hub */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-base">Campus Digital Library Hub</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                      LIVE CATALOG
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Direct book circulation, ISBN lookup, and 1-click student borrowing from the dashboard.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigateTab("ADVANCED")}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  Full Catalog & Archive
                </button>
              </div>
            </div>

            {/* Quick Circulation Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Total Titles</div>
                <div className="text-lg font-black text-white mt-0.5">{libraryBooks.length} Books</div>
                <div className="text-[10px] text-slate-400">Indexed by Dewey Decimal</div>
              </div>
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Available Copies</div>
                <div className="text-lg font-black text-emerald-400 mt-0.5">
                  {libraryBooks.reduce((acc, b) => acc + b.availableCopies, 0)} In Stacks
                </div>
                <div className="text-[10px] text-emerald-500">Ready for Issue</div>
              </div>
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">In Circulation</div>
                <div className="text-lg font-black text-indigo-400 mt-0.5">
                  {libraryBooks.reduce((acc, b) => acc + (b.totalCopies - b.availableCopies), 0)} Borrowed
                </div>
                <div className="text-[10px] text-slate-400">Student & Faculty passes</div>
              </div>
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Library Module</div>
                <div className="text-lg font-black text-sky-400 mt-0.5">
                  {modules.digitalLibrary ? "ACTIVE" : "STANDBY"}
                </div>
                <div className="text-[10px] text-slate-400">Customizable in Settings</div>
              </div>
            </div>

            {/* Clean Modern Book Cards */}
            <div className="space-y-3">
              {libraryBooks.map((book) => (
                <div
                  key={book.id}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{book.title}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                          {book.category}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                        <span>By {book.author}</span>
                        <span>•</span>
                        <span className="font-mono text-slate-400">ISBN: {book.isbn}</span>
                        <span>•</span>
                        <span className="text-amber-400 font-mono text-[11px]">Shelf: {book.shelfLocation}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-emerald-400">
                        {book.availableCopies} of {book.totalCopies} Available
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {book.availableCopies > 0 ? "In Stack" : "Reserved / Out"}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const loan = borrowBook(book.id, activeStudentId);
                        if (!loan) return;
                        alert(
                          `Issued "${book.title}" to the selected student.\n\nDue date: ${loan.dueDate}\nShelf location: ${book.shelfLocation}`
                        );
                      }}
                      disabled={book.availableCopies === 0}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shadow flex items-center gap-1.5 ${
                        book.availableCopies > 0
                          ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20"
                          : "bg-slate-800 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {book.availableCopies > 0 ? "Issue Book" : "Waitlisted"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Student Dossier in current campus */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-white text-base">Current Enrolled Scholars</h3>
              <button
                onClick={() => onNavigateTab("ACADEMICS")}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                View Full Roster <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {campusStudents.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={s.avatar}
                      alt={s.fullName}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                    />
                    <div>
                      <div className="font-bold text-white text-sm">{s.fullName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {s.id} • {s.currentProgramOrClass}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-bold text-emerald-400 font-mono">
                      {s.overallGradeOrCGPA}
                    </div>
                    <div className="text-[11px] text-slate-400">{s.attendancePercentage}% Attendance</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Platform Health & Architecture Info */}
        <div className="space-y-6">
          {/* Architecture Status */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-white text-sm flex items-center gap-2 border-b border-slate-800 pb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Multi-Tenant Security Isolation
            </h3>

            <div className="text-xs space-y-2.5">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Tenant Isolation:</span>
                <span className="text-emerald-400 font-mono font-semibold">Row-Level RLS Active</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Identity Mode:</span>
                <span className="text-indigo-400 font-semibold">Decoupled Permanent CAM</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Website Engine:</span>
                <span className="text-sky-400 font-semibold">Dynamic Subdomain Router</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Data Redundancy:</span>
                <span className="text-slate-300">Continuous Replica Sync</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              <strong>Admin Control:</strong> You can add or remove facilities (Hostel, Transport, Library, Placement drives) anytime via the Customize Features console.
            </div>
          </div>

          {/* Quick Notice Board */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-white text-sm flex items-center gap-2 border-b border-slate-800 pb-3">
              <Bell className="w-4 h-4 text-amber-400" /> Campus Activity & Alerts
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/70">
                <div className="text-slate-300 font-medium">New Semester Enrollment Window</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Online document verification active</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/70">
                <div className="text-slate-300 font-medium">Fee Installment Reminders Dispatched</div>
                <div className="text-[10px] text-slate-500 mt-0.5">SMS & In-app notifications sent to parents</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/70">
                <div className="text-slate-300 font-medium">Academic Passport Sync Complete</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Verified certificates updated</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
