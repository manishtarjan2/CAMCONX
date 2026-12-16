"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  CheckCircle2,
  IndianRupee,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Sliders,
  Trash2,
} from "lucide-react";
import confetti from "canvas-confetti";
import type { CampusFeatureModuleSettings, Institution } from "@/types/campus";

interface ModuleCatalogItem {
  key: keyof CampusFeatureModuleSettings;
  emoji: string;
  title: string;
  description: string;
  category: string;
  categoryLabel: string;
}

function CampusDetailsForm({
  institution,
  onSave,
}: {
  institution: Institution;
  onSave: (data: Partial<Institution>) => void;
}) {
  const [displayName, setDisplayName] = useState(institution.displayName);
  const [boardOrAffiliation, setBoardOrAffiliation] = useState(institution.boardOrAffiliation);
  const [city, setCity] = useState(institution.city);
  const [state, setState] = useState(institution.state);
  const [logoUrl, setLogoUrl] = useState(institution.logoUrl || "");
  const [gstNumber, setGstNumber] = useState(institution.gstNumber || "");
  const [campusDetailsError, setCampusDetailsError] = useState("");

  const handleSaveDetails = () => {
    const normalizedGstNumber = gstNumber.trim().toUpperCase();
    if (
      normalizedGstNumber &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(normalizedGstNumber)
    ) {
      setCampusDetailsError("Enter a valid 15-character GSTIN or leave the field blank.");
      return;
    }
    if (logoUrl.trim() && !/^https?:\/\/\S+$/i.test(logoUrl.trim())) {
      setCampusDetailsError("Enter a valid HTTP or HTTPS logo URL.");
      return;
    }
    setCampusDetailsError("");
    try {
      onSave({
        displayName,
        boardOrAffiliation,
        city,
        state,
        logoUrl: logoUrl.trim(),
        gstNumber: normalizedGstNumber,
      });
    } catch (error) {
      setCampusDetailsError(
        error instanceof Error ? error.message : "Campus details could not be saved."
      );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 max-w-2xl">
      <div className="border-b border-slate-800 pb-3">
        <h3 className="font-bold text-white text-base">🏛️ Campus Legal Profile & Identity</h3>
        <p className="text-xs text-slate-400">
          Modifications made here immediately update in student report cards, invoices, and public website banners.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Display Name (Appears on Portals & Transcripts)
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Affiliation Body / Board Registration
          </label>
          <input
            type="text"
            value={boardOrAffiliation}
            onChange={(e) => setBoardOrAffiliation(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Campus City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              State / Territory
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            School / College Logo URL
          </label>
          <input
            type="url"
            value={logoUrl}
            onChange={(event) => setLogoUrl(event.target.value)}
            placeholder="https://example.edu/logo.png"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            The logo is included on fee bills and receipts.
          </p>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            GST Identification Number (GSTIN)
          </label>
          <input
            type="text"
            value={gstNumber}
            maxLength={15}
            onChange={(event) => setGstNumber(event.target.value.toUpperCase())}
            placeholder="15-character GSTIN"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs uppercase focus:outline-none focus:border-indigo-500"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Shown on fee bills and receipts; leave blank if not applicable.
          </p>
        </div>

        {campusDetailsError && (
          <p role="alert" className="text-xs text-rose-400">
            {campusDetailsError}
          </p>
        )}

        <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" />
          Permanent Institution ID:{" "}
          <strong className="font-mono text-white">{institution.id}</strong> (Tenant:{" "}
          {institution.tenantId})
        </div>

        <button
          type="button"
          onClick={handleSaveDetails}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition"
        >
          <Save className="w-4 h-4" /> Save Updated Campus Profile
        </button>
      </div>
    </div>
  );
}

export function CampusSettingsCustomizerView() {
  const {
    currentInstitution,
    updateInstitutionModules,
    updateInstitutionDetails,
    classes,
    feeStructures,
    updateFeeStructure,
  } = usePlatform();
  const [activeSubTab, setActiveSubTab] = useState<"MODULES" | "FEE_STRUCTURE" | "CAMPUS_INFO">(
    "MODULES"
  );
  const [moduleCategoryFilter, setModuleCategoryFilter] = useState("ALL");
  const [showSavedToast, setShowSavedToast] = useState(false);

  const campusClasses = classes.filter((item) => item.institutionId === currentInstitution.id);
  const [selectedFeeClassId, setSelectedFeeClassId] = useState(campusClasses[0]?.id || "");
  const effectiveFeeClassId = campusClasses.some((item) => item.id === selectedFeeClassId)
    ? selectedFeeClassId
    : campusClasses[0]?.id || "";
  const selectedFeeClass = campusClasses.find((item) => item.id === effectiveFeeClassId);
  const feeClassKey = selectedFeeClass
    ? `${selectedFeeClass.name} — ${selectedFeeClass.sectionOrBranch}`
    : "";
  const selectedFeeStructure = feeStructures.find(
    (item) =>
      item.institutionId === currentInstitution.id &&
      (item.targetClassId === effectiveFeeClassId || item.targetClassOrCourse === feeClassKey)
  );
  const [feeAcademicYear, setFeeAcademicYear] = useState(
    selectedFeeStructure?.academicYear || "2026-2027"
  );
  const [feeCharges, setFeeCharges] = useState(
    selectedFeeStructure?.charges || [
      { id: "charge-default", name: "Tuition Fee", amount: 0, mandatory: true },
    ]
  );

  const loadFeeStructure = (classId: string) => {
    const campusClass = campusClasses.find((item) => item.id === classId);
    const classKey = campusClass ? `${campusClass.name} — ${campusClass.sectionOrBranch}` : "";
    const structure = feeStructures.find(
      (item) =>
        item.institutionId === currentInstitution.id &&
        (item.targetClassId === classId || item.targetClassOrCourse === classKey)
    );
    setSelectedFeeClassId(classId);
    setFeeAcademicYear(structure?.academicYear || "2026-2027");
    setFeeCharges(
      structure?.charges || [
        { id: `charge-${classId}-tuition`, name: "Tuition Fee", amount: 0, mandatory: true },
      ]
    );
  };

  const updateFeeCharge = (
    index: number,
    field: "name" | "amount" | "mandatory",
    value: string | number | boolean
  ) => {
    setFeeCharges((prev) =>
      prev.map((charge, chargeIndex) =>
        chargeIndex === index ? { ...charge, [field]: value } : charge
      )
    );
  };

  const triggerSavedBanner = () => {
    setShowSavedToast(true);
    window.setTimeout(() => setShowSavedToast(false), 3000);
  };

  const handleSaveFeeStructure = () => {
    if (!selectedFeeClass) return;
    updateFeeStructure({
      id:
        selectedFeeStructure?.id ||
        `FEE-${currentInstitution.id}-${selectedFeeClass.id}`,
      institutionId: currentInstitution.id,
      targetClassOrCourse: feeClassKey,
      targetClassId: selectedFeeClass.id,
      targetSection: selectedFeeClass.sectionOrBranch,
      academicYear: feeAcademicYear,
      charges: feeCharges,
    });
    triggerSavedBanner();
  };

  const handleSaveInstitutionDetails = (data: Partial<Institution>) => {
    updateInstitutionDetails(data);
    triggerSavedBanner();
    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch {}
  };

  const isCollege = currentInstitution.type === "COLLEGE";
  const modules = currentInstitution.modules;

  const moduleCatalog: ModuleCatalogItem[] = [
    {
      key: "attendanceTracking",
      emoji: "📅",
      title: "Daily Attendance & Notifications",
      description: "Subject-wise and classroom student register with instant roll-call updates.",
      category: "Core Academics",
      categoryLabel: "📚 Core Academics",
    },
    {
      key: "examinationsAndReportCards",
      emoji: "📝",
      title: "Examinations & Grade Cards",
      description:
        "Exam Controller scheduling, subject teacher marksheets, GPA/CGPA computation, and result declaration.",
      category: "Core Academics",
      categoryLabel: "📚 Core Academics",
    },
    {
      key: "parentCommunicationSMS",
      emoji: "📢",
      title: "Notices, Circulars & Messaging",
      description:
        "Circulate official notices, exam dates, and class messages across Student, Parent, and Faculty portals.",
      category: "Communication",
      categoryLabel: "💬 Communication",
    },
    {
      key: "feeCollectionGateway",
      emoji: "💳",
      title: "Online Fees & Payment Gateway",
      description:
        "Class fee structures, UPI/Card payments, itemized invoices, and instant A4 receipts.",
      category: "Finance",
      categoryLabel: "💰 Finance",
    },
    {
      key: "admissionsFunnel",
      emoji: "🎓",
      title: "Admissions & Inquiry Funnel",
      description: "Online inquiry management, document verification, and merit list processing.",
      category: "Admissions",
      categoryLabel: "🎓 Admissions",
    },
    {
      key: "digitalLibrary",
      emoji: "📖",
      title: "Digital Library Circulation",
      description: "Book catalog, ISBN search, student book issue tracking, and late fine billing.",
      category: "Logistics",
      categoryLabel: "🧰 Logistics",
    },
    {
      key: "fleetTransport",
      emoji: "🚌",
      title: "Fleet Transport & Bus Tracking",
      description: "Vehicle management, route capacity tracking, driver records, and stop points.",
      category: "Logistics",
      categoryLabel: "🧰 Logistics",
    },
    {
      key: "residentialHostel",
      emoji: "🏠",
      title: "Hostel & Resident Allocation",
      description: "Rooms, bed capacity allocations, warden contacts, and boarding fees.",
      category: "Residential",
      categoryLabel: "🏠 Residential",
    },
    {
      key: "studentAcademicPassport",
      emoji: "🪪",
      title: "Permanent Academic Passport",
      description: "Decoupled global CAM-ID with QR verification and lifelong learning journey.",
      category: "Identity",
      categoryLabel: "🪪 Identity",
    },
    {
      key: "noCodeWebsitePortal",
      emoji: "🌐",
      title: "Dynamic Public Website Builder",
      description: "Custom subdomains, live announcements, and prospective scholar portals.",
      category: "Marketing",
      categoryLabel: "🌐 Marketing",
    },
    ...(isCollege
      ? [
          {
            key: "collegePlacementCell" as const,
            emoji: "💼",
            title: "Campus Placements & Internships",
            description:
              "Recruiter drives, CGPA eligibility filtering, and student placement applications.",
            category: "Higher Ed",
            categoryLabel: "🎓 Higher Ed",
          },
          {
            key: "collegeSemesterCredits" as const,
            emoji: "🏛️",
            title: "Semester Credit & Department Matrix",
            description: "Autonomous grading, credit distribution, and department batch management.",
            category: "Higher Ed",
            categoryLabel: "🎓 Higher Ed",
          },
          {
            key: "collegeAlumniNetwork" as const,
            emoji: "🤝",
            title: "Alumni Association & Mentorship",
            description: "Graduate network directory, mentorship, and guest lecture scheduling.",
            category: "Higher Ed",
            categoryLabel: "🎓 Higher Ed",
          },
        ]
      : [
          {
            key: "schoolHouseSystem" as const,
            emoji: "🏆",
            title: "Inter-House & Sports System",
            description: "School house groups, sports meet tallies, and co-curricular badges.",
            category: "K-12 School",
            categoryLabel: "🏫 K-12 School",
          },
          {
            key: "schoolPTMMeetings" as const,
            emoji: "👨‍👩‍👧‍👦",
            title: "Parent-Teacher Meetings (PTM)",
            description: "Slot bookings, remarks entry, and teacher-parent direct communication.",
            category: "K-12 School",
            categoryLabel: "🏫 K-12 School",
          },
        ]),
  ];

  const categories = Array.from(new Set(moduleCatalog.map((item) => item.category)));
  const activeCatalogCount = moduleCatalog.filter((item) => modules[item.key]).length;
  const visibleModules = moduleCatalog.filter(
    (item) => moduleCategoryFilter === "ALL" || item.category === moduleCategoryFilter
  );

  const toggleModule = (moduleKey: keyof CampusFeatureModuleSettings) => {
    updateInstitutionModules({ [moduleKey]: !modules[moduleKey] });
  };

  const applyAllModulesPreset = (enableAll: boolean) => {
    const patch: Partial<CampusFeatureModuleSettings> = {};
    for (const item of moduleCatalog) {
      patch[item.key] =
        enableAll ||
        item.key === "attendanceTracking" ||
        item.key === "examinationsAndReportCards" ||
        item.key === "feeCollectionGateway" ||
        item.key === "parentCommunicationSMS" ||
        item.key === "studentAcademicPassport";
    }
    updateInstitutionModules(patch);
    triggerSavedBanner();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono font-medium">
              🏫 CAMPUS ADMIN CONTROL CENTER
            </span>
            <span className="text-xs text-slate-400">
              Configuring: <strong className="text-white">{currentInstitution.name}</strong>
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            ✨ Feature Modules & Campus Customizer
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            👋 Choose the tools your campus needs. Switch features on or off anytime—no coding required.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1 shrink-0 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveSubTab("MODULES")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeSubTab === "MODULES"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" /> 🧩 Modules
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("FEE_STRUCTURE")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeSubTab === "FEE_STRUCTURE"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <IndianRupee className="w-3.5 h-3.5" /> 💳 Fee Structure
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("CAMPUS_INFO")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeSubTab === "CAMPUS_INFO"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Settings className="w-3.5 h-3.5" /> 🏫 Campus Details
          </button>
        </div>
      </div>

      {showSavedToast && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Campus settings updated for <strong>{currentInstitution.name}</strong>.
          </span>
        </div>
      )}

      {/* 1. MODULAR FEATURE TOGGLES */}
      {activeSubTab === "MODULES" && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-white text-sm">
                🧩 Active Modules for {isCollege ? "College Campus" : "School Campus"}
              </h3>
              <p className="text-xs text-slate-400">
                💡 Turn on only the tools your teachers, students, and staff need.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 font-mono font-bold">
                ✅ {activeCatalogCount} / {moduleCatalog.length} Active
              </span>
              <button
                type="button"
                onClick={() => applyAllModulesPreset(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
              >
                🎯 Core Essentials Only
              </button>
              <button
                type="button"
                onClick={() => applyAllModulesPreset(true)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
              >
                ⚡ Enable All Modules
              </button>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setModuleCategoryFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                moduleCategoryFilter === "ALL"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
              }`}
            >
              ✨ All ({moduleCatalog.length})
            </button>
            {categories.map((category) => {
              const label =
                moduleCatalog.find((item) => item.category === category)?.categoryLabel || category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setModuleCategoryFilter(category)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    moduleCategoryFilter === category
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Module Toggles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleModules.map((mod) => {
              const isEnabled = modules[mod.key];
              return (
                <div
                  key={mod.key}
                  className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                    isEnabled
                      ? "bg-slate-900 border-indigo-500/40 shadow-sm"
                      : "bg-slate-950/60 border-slate-800/80 opacity-75"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                        {mod.categoryLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleModule(mod.key)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg font-bold transition ${
                          isEnabled
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        {isEnabled ? "✅ ACTIVE" : "⏸️ OFF"}
                      </button>
                    </div>

                    <h4 className="font-bold text-white text-sm mb-1">
                      <span aria-hidden="true">{mod.emoji}</span> {mod.title}
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{mod.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">🔧 Feature Status:</span>
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.key)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      {isEnabled ? "⏹️ Turn Off" : "▶️ Turn On"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. FEE STRUCTURE EDITING */}
      {activeSubTab === "FEE_STRUCTURE" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-white text-base">💳 Class & Course Fee Structure</h3>
              <p className="text-xs text-slate-400">
                Configure tuition and optional or mandatory extra charges.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full md:w-auto">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Class / Course</label>
                <select
                  value={effectiveFeeClassId}
                  onChange={(e) => loadFeeStructure(e.target.value)}
                  className="w-full sm:min-w-64 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                >
                  {campusClasses.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {item.sectionOrBranch} ({item.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Academic Year</label>
                <input
                  value={feeAcademicYear}
                  onChange={(e) => setFeeAcademicYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {feeCharges.map((charge, index) => (
              <div
                key={charge.id}
                className="grid grid-cols-1 md:grid-cols-[1fr_180px_150px_40px] gap-2 items-end bg-slate-950/60 p-3 rounded-xl border border-slate-800"
              >
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">Charge Name</label>
                  <input
                    value={charge.name}
                    onChange={(e) => updateFeeCharge(index, "name", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={charge.amount}
                    onChange={(e) =>
                      updateFeeCharge(index, "amount", Number(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs font-mono"
                  />
                </div>
                <label className="h-9 px-3 rounded-lg border border-slate-800 flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={charge.mandatory}
                    onChange={(e) => updateFeeCharge(index, "mandatory", e.target.checked)}
                  />
                  Mandatory
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFeeCharges((prev) =>
                      prev.filter((_, chargeIndex) => chargeIndex !== index)
                    )
                  }
                  className="h-9 w-9 rounded-lg border border-slate-800 text-slate-500 hover:text-rose-400 hover:border-rose-500/30 flex items-center justify-center"
                  title="Remove charge"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                setFeeCharges((prev) => [
                  ...prev,
                  {
                    id: `charge-${Date.now()}`,
                    name: "Additional Charge",
                    amount: 0,
                    mandatory: false,
                  },
                ])
              }
              className="px-3 py-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Extra Charge
            </button>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-400">
                Structure Total:{" "}
                <strong className="text-emerald-400 font-mono">
                  ₹
                  {feeCharges
                    .filter((charge) => charge.mandatory)
                    .reduce((sum, charge) => sum + charge.amount, 0)
                    .toLocaleString("en-IN")}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleSaveFeeStructure}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save Fee Structure
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. CAMPUS DETAILS EDITING */}
      {activeSubTab === "CAMPUS_INFO" && (
        <CampusDetailsForm
          key={currentInstitution.id}
          institution={currentInstitution}
          onSave={handleSaveInstitutionDetails}
        />
      )}
    </div>
  );
}
