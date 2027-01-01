"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import type { Institution } from "@/types/campus";
import {
  GraduationCap,
  Building2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  FileCheck2,
  Layers,
  Globe,
  Users,
} from "lucide-react";
import confetti from "canvas-confetti";

const SCHOOL_REQUIRED_DOCUMENTS = [
  { key: "schoolRecognition", label: "School recognition / affiliation certificate" },
  { key: "organizationRegistration", label: "Trust / society registration certificate" },
  { key: "campusOwnership", label: "Land ownership / lease and building proof" },
  { key: "fireSafety", label: "Building safety / fire clearance" },
  { key: "sanitationWater", label: "Sanitation / safe water clearance" },
  { key: "authorityId", label: "Authorized signatory identity document" },
  { key: "authorityAuthorization", label: "Authorization letter for signatory" },
] as const;

const COLLEGE_REQUIRED_DOCUMENTS = [
  { key: "collegeApproval", label: "University / UGC / AICTE approval or affiliation" },
  { key: "organizationRegistration", label: "Trust / society registration certificate" },
  { key: "campusOwnership", label: "Land ownership / lease and building proof" },
  { key: "fireSafety", label: "Building safety / fire clearance" },
  { key: "sanitationWater", label: "Sanitation / safe water clearance" },
  { key: "authorityId", label: "Authorized signatory identity document" },
  { key: "authorityAuthorization", label: "Authorization letter for signatory" },
] as const;

export function InstitutionRegistrationModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { registerInstitution, updateInstitutionModules } = usePlatform();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    type: "SCHOOL" as "SCHOOL" | "COLLEGE",
    boardOrAffiliation: "",
    establishedYear: 2020,
    city: "",
    state: "",
    logoUrl: "",
    officialEmail: "",
    officialPhone: "",
    authorityName: "",
    authorityDesignation: "",
    fullAddress: "",
    gstNumber: "",
    panNumber: "",
  });
  const [registrationDocuments, setRegistrationDocuments] = useState<Record<string, File | null>>({});
  const [documentError, setDocumentError] = useState("");

  // Interactive module selection right during onboarding
  const [initialModuleChoices, setInitialModuleChoices] = useState({
    fleetTransport: true,
    residentialHostel: false,
    digitalLibrary: true,
    feeCollectionGateway: true,
    collegePlacementCell: false,
    admissionsFunnel: true,
  });

  const [createdIns, setCreatedIns] = useState<Institution | null>(null);

  if (!isOpen) return null;

  const requiredDocuments = formData.type === "SCHOOL"
    ? SCHOOL_REQUIRED_DOCUMENTS
    : COLLEGE_REQUIRED_DOCUMENTS;

  const handleNext = () => {
    if (step === 1 && (!formData.name.trim() || !formData.boardOrAffiliation.trim())) {
      setDocumentError("Enter the institution name and board / affiliation before continuing.");
      return;
    }
    if (step === 1) setDocumentError("");

    if (step === 2) {
      const missingDetails = [
        formData.city,
        formData.state,
        formData.fullAddress,
        formData.authorityName,
        formData.authorityDesignation,
        formData.officialEmail,
        formData.officialPhone,
      ].some((value) => !value.trim());
      if (missingDetails) {
        setDocumentError("Complete the campus address and authorized administrator contact details.");
        return;
      }
      const missingDocuments = requiredDocuments.filter(
        (document) => !registrationDocuments[document.key]
      );
      if (missingDocuments.length > 0) {
        setDocumentError(
          `Please select all required documents. Missing: ${missingDocuments.map((document) => document.label).join(", ")}.`
        );
        return;
      }
      setDocumentError("");
    }

    if (step < 3) {
      setStep(step + 1);
    } else {
      // Complete Registration
      const newCampus = registerInstitution({
        name: formData.name || (formData.type === "COLLEGE" ? "Apex Institute of Technology" : "Horizon Valley Global School"),
        displayName: formData.name,
        type: formData.type,
        boardOrAffiliation: formData.boardOrAffiliation || (formData.type === "COLLEGE" ? "AICTE Approved • Tech Univ" : "CBSE Central Board"),
        establishedYear: Number(formData.establishedYear) || 2022,
        city: formData.city || "New Delhi",
        state: formData.state || "Delhi",
        fullAddress: formData.fullAddress.trim(),
        authorityName: formData.authorityName.trim(),
        authorityDesignation: formData.authorityDesignation.trim(),
        officialEmail: formData.officialEmail.trim(),
        officialPhone: formData.officialPhone.trim(),
        gstNumber: formData.gstNumber.trim().toUpperCase() || undefined,
        panNumber: formData.panNumber.trim().toUpperCase() || undefined,
        kycStatus: "PENDING",
        kycDocumentNames: requiredDocuments.map((document) =>
          `${document.label}: ${registrationDocuments[document.key]?.name || ""}`
        ),
        logoUrl: formData.logoUrl.trim() || undefined,
      });

      // Apply initial module preferences chosen in step 3
      updateInstitutionModules({
        fleetTransport: initialModuleChoices.fleetTransport,
        residentialHostel: initialModuleChoices.residentialHostel,
        digitalLibrary: initialModuleChoices.digitalLibrary,
        feeCollectionGateway: initialModuleChoices.feeCollectionGateway,
        collegePlacementCell: formData.type === "COLLEGE" && initialModuleChoices.collegePlacementCell,
        admissionsFunnel: initialModuleChoices.admissionsFunnel,
      }, newCampus.id);

      setCreatedIns(newCampus);
      setStep(4);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-2 backdrop-blur-md animate-fadeIn sm:items-center sm:p-4">
      <div className="relative my-2 flex h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl sm:my-0 sm:h-auto sm:max-h-[90vh] sm:rounded-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-3 py-3 sm:items-center sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="shrink-0 rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-2 text-indigo-400 sm:p-2.5">
              <Building2 className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <h2 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-bold tracking-tight text-white sm:text-lg">
                Register New Institution
                <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-400 sm:text-xs">
                  Multi-Tenant
                </span>
              </h2>
              <p className="mt-0.5 text-[10px] leading-snug text-slate-400 sm:text-xs">
                <span className="sm:hidden">Set up your school or college workspace.</span>
                <span className="hidden sm:inline">
                  Set up your School or College with instant tenant isolation and customized features.
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close registration form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Progress Bar */}
        <div className="grid shrink-0 grid-cols-3 border-b border-slate-800/80 bg-slate-950/40 text-[10px] sm:text-xs">
          <div
            className={`border-b-2 px-1.5 py-2 text-center font-medium transition sm:px-4 ${
              step >= 1 ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500"
            }`}
          >
            <span className="sm:hidden">1. Type</span>
            <span className="hidden sm:inline">1. Institution Type</span>
          </div>
          <div
            className={`border-b-2 px-1.5 py-2 text-center font-medium transition sm:px-4 ${
              step >= 2 ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500"
            }`}
          >
            <span className="sm:hidden">2. Details</span>
            <span className="hidden sm:inline">2. Details &amp; Required Documents</span>
          </div>
          <div
            className={`border-b-2 px-1.5 py-2 text-center font-medium transition sm:px-4 ${
              step >= 3 ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500"
            }`}
          >
            <span className="sm:hidden">3. Features</span>
            <span className="hidden sm:inline">3. Choose Features</span>
          </div>
        </div>

        {/* Body Steps */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3 sm:space-y-6 sm:p-6">
          {step === 1 && (
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-slate-400 sm:text-xs">
                  Select Institution Nature
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-4">
                  <div
                    onClick={() => setFormData({ ...formData, type: "SCHOOL" })}
                    className={`relative flex cursor-pointer flex-col justify-between rounded-xl border-2 p-3 transition sm:p-4 ${
                      formData.type === "SCHOOL"
                        ? "border-sky-500 bg-sky-500/10"
                        : "border-slate-800 hover:border-slate-700 bg-slate-800/30"
                    }`}
                  >
                    <div>
                      <div className="mb-1.5 flex items-center justify-between sm:mb-2">
                        <GraduationCap className="h-6 w-6 text-sky-400 sm:h-7 sm:w-7" />
                        {formData.type === "SCHOOL" && (
                          <CheckCircle2 className="w-5 h-5 text-sky-400" />
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white sm:text-base">School Campus</h3>
                      <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">
                        CBSE, ICSE, IB, State Boards. Configured for Classes, Sections, Term Exams, and Parent App.
                      </p>
                    </div>
                    <div className="mt-2 border-t border-slate-700/40 pt-2 text-[10px] font-mono text-sky-300 sm:mt-4 sm:pt-3 sm:text-[11px]">
                      Preset: Classes 1-12 • Term Report Cards
                    </div>
                  </div>

                  <div
                    onClick={() => setFormData({ ...formData, type: "COLLEGE" })}
                    className={`relative flex cursor-pointer flex-col justify-between rounded-xl border-2 p-3 transition sm:p-4 ${
                      formData.type === "COLLEGE"
                        ? "border-indigo-500 bg-indigo-500/10"
                        : "border-slate-800 hover:border-slate-700 bg-slate-800/30"
                    }`}
                  >
                    <div>
                      <div className="mb-1.5 flex items-center justify-between sm:mb-2">
                        <Building2 className="h-6 w-6 text-indigo-400 sm:h-7 sm:w-7" />
                        {formData.type === "COLLEGE" && (
                          <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white sm:text-base">College / Institute</h3>
                      <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">
                        Engineering, Arts & Science, Autonomous. Configured for Departments, Credits, CGPA & Placements.
                      </p>
                    </div>
                    <div className="mt-2 border-t border-slate-700/40 pt-2 text-[10px] font-mono text-indigo-300 sm:mt-4 sm:pt-3 sm:text-[11px]">
                      Preset: Semesters • Credits • Placements
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-300 sm:text-xs">
                  Official Institution Name *
                </label>
                <input
                  type="text"
                  placeholder={
                    formData.type === "SCHOOL"
                      ? "e.g., Mount Carmel Senior Secondary School"
                      : "e.g., National Institute of Technology & Management"
                  }
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/70 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              {documentError && (
                <p role="alert" className="text-xs text-rose-300">{documentError}</p>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-300 sm:text-xs">
                    Board / Affiliation *
                  </label>
                  <input
                    type="text"
                    placeholder={formData.type === "SCHOOL" ? "e.g., CBSE / ICSE" : "e.g., AICTE, UGC, State Univ"}
                    value={formData.boardOrAffiliation}
                    onChange={(e) =>
                      setFormData({ ...formData, boardOrAffiliation: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/70 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-300 sm:text-xs">
                    Established Year
                  </label>
                  <input
                    type="number"
                    value={formData.establishedYear}
                    onChange={(e) =>
                      setFormData({ ...formData, establishedYear: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/70 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-300 sm:text-xs">
                  Campus Crest / Logo Image URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://... or leave blank for default branded crest"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/70 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm font-mono"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-300 sm:text-xs">
                    Campus City *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bengaluru"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/70 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-300 sm:text-xs">
                    State / Region *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Karnataka"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/70 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Registered campus address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.fullAddress}
                  onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })}
                  placeholder="Street, locality, city, state, postal code"
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-800/40 p-3 sm:p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Authority & Campus Administrator
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">
                      Authority Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Dr. Radhika Nair"
                      value={formData.authorityName}
                      onChange={(e) =>
                        setFormData({ ...formData, authorityName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Designation</label>
                    <input
                      type="text"
                      placeholder={formData.type === "COLLEGE" ? "Dean / Director" : "Principal / Director"}
                      value={formData.authorityDesignation}
                      onChange={(e) =>
                        setFormData({ ...formData, authorityDesignation: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">
                      Official Admin Email
                    </label>
                    <input
                      type="email"
                      placeholder="principal@campus.edu"
                      value={formData.officialEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, officialEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Contact Mobile</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.officialPhone}
                      onChange={(e) =>
                        setFormData({ ...formData, officialPhone: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">GSTIN (optional)</label>
                    <input
                      type="text"
                      value={formData.gstNumber}
                      onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                      placeholder="15-character GSTIN"
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Organization PAN (optional)</label>
                    <input
                      type="text"
                      value={formData.panNumber}
                      onChange={(e) => setFormData({ ...formData, panNumber: e.target.value })}
                      placeholder="10-character PAN"
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <section className="space-y-3 rounded-xl border border-slate-800 bg-slate-800/40 p-3 sm:p-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    📄 Required {formData.type === "SCHOOL" ? "School" : "College"} Documents
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Select one PDF, JPG, or PNG for each item. Every item is required to continue.
                  </p>
                  <p className="text-[11px] text-amber-300 mt-1">
                    Demo notice: files are checked in this form only. They are not uploaded or retained.
                  </p>
                </div>

                <div className="space-y-3">
                  {requiredDocuments.map((document) => (
                    <div key={document.key}>
                      <label
                        htmlFor={`registration-document-${document.key}`}
                        className="text-xs font-semibold text-slate-300 block mb-1.5"
                      >
                        {document.label} <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id={`registration-document-${document.key}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        required
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          setRegistrationDocuments((previous) => ({
                            ...previous,
                            [document.key]: file,
                          }));
                          setDocumentError("");
                        }}
                        className="w-full min-w-0 text-[11px] text-slate-300 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-2 file:py-1.5 file:text-white hover:file:bg-indigo-500 sm:text-xs sm:file:mr-3 sm:file:px-3 sm:file:py-2"
                      />
                      {registrationDocuments[document.key] && (
                        <p className="text-[11px] text-emerald-400 mt-1">
                          ✅ Selected: {registrationDocuments[document.key]?.name}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {documentError && (
                  <p role="alert" className="text-xs text-rose-300">
                    ⚠️ {documentError}
                  </p>
                )}
              </section>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-white text-sm">
                  Select Initial Feature Modules for Your Campus
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Choose which facilities your institution offers. (You can also turn these on or off at any time later in the Admin Console).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Transport module choice */}
                <div
                  onClick={() =>
                    setInitialModuleChoices({
                      ...initialModuleChoices,
                      fleetTransport: !initialModuleChoices.fleetTransport,
                    })
                  }
                  className={`cursor-pointer p-3.5 rounded-xl border transition ${
                    initialModuleChoices.fleetTransport
                      ? "bg-indigo-600/15 border-indigo-500 text-white"
                      : "bg-slate-950/60 border-slate-800 text-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">Fleet Transport & Bus Routes</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        initialModuleChoices.fleetTransport
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {initialModuleChoices.fleetTransport ? "NEEDED" : "NOT NEEDED"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Track buses, pickup stops, capacities, and driver details.
                  </p>
                </div>

                {/* Hostel module choice */}
                <div
                  onClick={() =>
                    setInitialModuleChoices({
                      ...initialModuleChoices,
                      residentialHostel: !initialModuleChoices.residentialHostel,
                    })
                  }
                  className={`cursor-pointer p-3.5 rounded-xl border transition ${
                    initialModuleChoices.residentialHostel
                      ? "bg-indigo-600/15 border-indigo-500 text-white"
                      : "bg-slate-950/60 border-slate-800 text-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">Residential Hostel Blocks</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        initialModuleChoices.residentialHostel
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {initialModuleChoices.residentialHostel ? "NEEDED" : "NOT NEEDED"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Manage boarding rooms, bed allocations, and resident wardens.
                  </p>
                </div>

                {/* Digital Library choice */}
                <div
                  onClick={() =>
                    setInitialModuleChoices({
                      ...initialModuleChoices,
                      digitalLibrary: !initialModuleChoices.digitalLibrary,
                    })
                  }
                  className={`cursor-pointer p-3.5 rounded-xl border transition ${
                    initialModuleChoices.digitalLibrary
                      ? "bg-indigo-600/15 border-indigo-500 text-white"
                      : "bg-slate-950/60 border-slate-800 text-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">Digital Library Catalog</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        initialModuleChoices.digitalLibrary
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {initialModuleChoices.digitalLibrary ? "NEEDED" : "NOT NEEDED"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Catalog books, shelf locations, ISBN numbers, and circulation.
                  </p>
                </div>

                {/* Fees & Gateway choice */}
                <div
                  onClick={() =>
                    setInitialModuleChoices({
                      ...initialModuleChoices,
                      feeCollectionGateway: !initialModuleChoices.feeCollectionGateway,
                    })
                  }
                  className={`cursor-pointer p-3.5 rounded-xl border transition ${
                    initialModuleChoices.feeCollectionGateway
                      ? "bg-indigo-600/15 border-indigo-500 text-white"
                      : "bg-slate-950/60 border-slate-800 text-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">Online Fee Collection & GST</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        initialModuleChoices.feeCollectionGateway
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {initialModuleChoices.feeCollectionGateway ? "NEEDED" : "NOT NEEDED"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Tuition fees, UPI/Cards gateway, and automated receipt vouchers.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
                <strong>Institution:</strong> {formData.name || "New Educational Campus"} (
                {formData.type === "COLLEGE" ? "Higher Education College" : "K-12 School"})
              </div>
            </div>
          )}

          {step === 4 && createdIns && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500 text-amber-300 flex items-center justify-center mx-auto text-2xl font-bold">
                …
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Registration submitted for KYC review</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Your institution profile is saved. CAMCONX will review the selected documents, then issue the GST-inclusive registration fee invoice. Student enrollment unlocks after KYC approval and payment.
                </p>
              </div>

              {/* Prominent School/College Profile Card */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 max-w-lg mx-auto text-left space-y-4 shadow-xl relative overflow-hidden">
                {/* School Name & Logo Profile Header */}
                <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
                  <div className="relative">
                    <img
                      src={createdIns.logoUrl || (createdIns.type === "COLLEGE" ? "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=160&auto=format&fit=crop&q=80" : "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=160&auto=format&fit=crop&q=80")}
                      alt={createdIns.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/40 shadow-md shadow-indigo-600/20"
                    />
                    <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-emerald-500 text-slate-950">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono font-bold uppercase">
                        {createdIns.type} CAMPUS
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-semibold">
                        KYC REVIEW PENDING
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-white tracking-tight truncate">
                      {createdIns.displayName || createdIns.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {createdIns.boardOrAffiliation} • {createdIns.city}, {createdIns.state}
                    </p>
                  </div>
                </div>

                {/* Profile Details Matrix */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                    <span className="text-slate-400">Official Institution Name:</span>
                    <strong className="text-white font-medium">{createdIns.name}</strong>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                    <span className="text-slate-400">Permanent Institution CAM-ID:</span>
                    <span className="font-mono text-indigo-400 font-bold">{createdIns.id}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                    <span className="text-slate-400">Custom Subdomain Portal:</span>
                    <span className="font-mono text-sky-400">{createdIns.subdomain}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-400">Operating Authority:</span>
                    <span className="font-semibold text-slate-200">
                      {formData.authorityName || "Principal / Dean"} ({formData.authorityDesignation || "Campus Head"})
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-left text-xs text-amber-200">
                  CAM-ID and tenant workspace are reserved for this registration. Campus access and student enrollment remain locked until KYC approval and registration invoice payment.
                </div>
              </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  onClick={onClose}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs border border-slate-700 transition"
                >
                    Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {step < 4 && (
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/80 px-3 py-3 sm:px-6 sm:py-4">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="min-h-10 rounded-lg px-4 py-2 text-xs font-semibold text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                Back
              </button>
            ) : (
              <div />
            )}
            <button
              onClick={handleNext}
              className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-medium text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500 sm:px-5"
            >
              {step === 3 ? "Submit for KYC Review" : "Continue"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
