"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  UserPlus,
  Bus,
  Home,
  CheckCircle2,
  Clock,
  ArrowRight,
  Filter,
  Plus,
  MapPin,
  Phone,
  Shield,
  Users,
  Navigation,
} from "lucide-react";
import confetti from "canvas-confetti";
import type { AdmissionInquiry } from "@/types/campus";
import { StudentAdmissionModal } from "./student-admission-modal";

export function CampusOperationsHubView() {
  const {
    currentInstitution,
    admissions,
    advanceAdmissionStage,
    addAdmissionInquiry,
    transportRoutes,
    hostelBlocks,
  } = usePlatform();

  const [activeSubTab, setActiveSubTab] = useState<"ADMISSIONS" | "TRANSPORT" | "HOSTEL">(
    "ADMISSIONS"
  );
  const [isNewApplicantModalOpen, setIsNewApplicantModalOpen] = useState(false);
  const [isDirectAdmissionOpen, setIsDirectAdmissionOpen] = useState(false);
  const [newApplicantName, setNewApplicantName] = useState("");
  const [newApplicantClass, setNewApplicantClass] = useState("");
  const [newApplicantPhone, setNewApplicantPhone] = useState("");

  const campusAdmissions = admissions.filter((a) => a.institutionId === currentInstitution.id);

  const handleCreateApplicant = () => {
    if (!newApplicantName) return;
    addAdmissionInquiry({
      applicantName: newApplicantName,
      targetProgramOrClass: newApplicantClass || "Standard Academic Session",
      contactPhone: newApplicantPhone || "+91 98765 00000",
    });
    setNewApplicantName("");
    setNewApplicantClass("");
    setNewApplicantPhone("");
    setIsNewApplicantModalOpen(false);
    try {
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
    } catch (e) {}
  };

  return (
    <div className="space-y-6">
      {/* Hub Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-mono font-medium">
              CAMPUS EXPANSION & LOGISTICS
            </span>
            <span className="text-xs text-slate-400">
              Active: <strong className="text-white">{currentInstitution.name}</strong>
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Admissions Pipeline, Fleet Transport & Resident Hostels
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            End-to-end applicant funnel with stage transitions, live fleet route capacities, and residential hostel allocations.
          </p>
        </div>

        {/* Sub-tab Switcher */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveSubTab("ADMISSIONS")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeSubTab === "ADMISSIONS"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Admissions Funnel
          </button>
          <button
            onClick={() => setActiveSubTab("TRANSPORT")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeSubTab === "TRANSPORT"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Bus className="w-3.5 h-3.5" /> Fleet & Transport
          </button>
          <button
            onClick={() => setActiveSubTab("HOSTEL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeSubTab === "HOSTEL"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Home className="w-3.5 h-3.5" /> Hostel Residencies
          </button>
        </div>
      </div>

      {/* ADMISSIONS PIPELINE */}
      {activeSubTab === "ADMISSIONS" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
            <div>
              <h3 className="font-bold text-white text-sm">Active 2026-27 Enrollment Funnel</h3>
              <p className="text-xs text-slate-400">
                Inquiry → Document Verification → Entrance Assessment → Offer Letter → Enrolled
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsDirectAdmissionOpen(true)}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-lg shadow-emerald-600/30"
              >
                <UserPlus className="w-3.5 h-3.5" /> Direct Enroll Student
              </button>
              <button
                onClick={() => setIsNewApplicantModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
              >
                <Plus className="w-3.5 h-3.5" /> New Applicant
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {campusAdmissions.map((adm) => (
              <div
                key={adm.id}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] text-slate-400">{adm.id}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        adm.stage === "ENROLLED"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : adm.stage === "OFFERED"
                          ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                          : "bg-sky-500/20 text-sky-300 border border-sky-500/30"
                      }`}
                    >
                      {adm.stage.replace("_", " ")}
                    </span>
                  </div>

                  <h4 className="font-bold text-white text-base">{adm.applicantName}</h4>
                  <div className="text-xs text-indigo-300 mt-0.5">{adm.targetProgramOrClass}</div>

                  <div className="space-y-1.5 text-xs text-slate-400 pt-3 border-t border-slate-800/70 mt-3">
                    <div>Guardian: {adm.guardianName}</div>
                    <div>Phone: {adm.contactPhone}</div>
                    {adm.entranceScore && (
                      <div className="text-emerald-400 font-medium">Score: {adm.entranceScore}</div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">Advance Stage:</span>
                  <div className="flex items-center gap-1.5">
                    {adm.stage !== "ENROLLED" ? (
                      <button
                        onClick={() => {
                          const nextStages: Record<string, AdmissionInquiry["stage"]> = {
                            INQUIRY: "DOCUMENT_VERIFIED",
                            DOCUMENT_VERIFIED: "ENTRANCE_TEST",
                            ENTRANCE_TEST: "OFFERED",
                            OFFERED: "ENROLLED",
                          };
                          const next = nextStages[adm.stage];
                          if (!next) return;
                          advanceAdmissionStage(adm.id, next);
                          if (next === "ENROLLED") {
                            try {
                              confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
                            } catch (e) {}
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition shadow ${
                          adm.stage === "OFFERED"
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white"
                        }`}
                      >
                        {adm.stage === "OFFERED" ? "Enroll & Issue CAM-ID" : "Next Step"} <ArrowRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled in Academics
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRANSPORT ROUTES */}
      {activeSubTab === "TRANSPORT" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {transportRoutes.map((route) => (
              <div
                key={route.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
                      <Bus className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-base">{route.routeNumber}</div>
                      <div className="text-xs text-slate-400">{route.routeName}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      route.status === "On Route"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    ● {route.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-800/80">
                  <div>
                    <span className="text-slate-400">Assigned Bus: </span>
                    <span className="text-slate-200 font-mono">{route.vehicleNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Capacity: </span>
                    <span className="text-indigo-400 font-bold">
                      {route.allocatedStudents} / {route.capacity} seats
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Driver: </span>
                    <span className="text-slate-200">{route.driverName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Contact: </span>
                    <span className="text-slate-200 font-mono">{route.driverContact}</span>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-400" /> Key Pickup Stops
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {route.stops.map((stop, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[11px] text-slate-300"
                      >
                        {stop}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HOSTEL RESIDENCIES */}
      {activeSubTab === "HOSTEL" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hostelBlocks.map((block) => (
              <div
                key={block.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                      <Home className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-base">{block.blockName}</div>
                      <div className="text-xs text-slate-400">Residential Block for {block.type}</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                    {block.type.toUpperCase()} RESIDENCE
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-800/80">
                  <div>
                    <span className="text-slate-400">Occupancy: </span>
                    <span className="text-slate-200 font-bold">
                      {block.occupiedRooms} / {block.totalRooms} Rooms
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Bed Allocation: </span>
                    <span className="text-emerald-400 font-bold">
                      {block.allocatedBeds} / {block.totalBeds} Beds ({Math.round((block.allocatedBeds / block.totalBeds) * 100)}%)
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Resident Warden: </span>
                    <span className="text-slate-200">{block.wardenName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Warden Phone: </span>
                    <span className="text-slate-200 font-mono">{block.wardenContact}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-400">Monthly Hostel Fee:</span>
                  <span className="text-sm font-bold text-white font-mono">
                    ₹{block.monthlyFee.toLocaleString()}/mo
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Applicant Modal */}
      {isNewApplicantModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-indigo-400 font-bold">
                <UserPlus className="w-5 h-5" /> Register New Applicant Inquiry
              </div>
              <button
                onClick={() => setIsNewApplicantModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Applicant Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Meera Nair"
                  value={newApplicantName}
                  onChange={(e) => setNewApplicantName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Target Class / Program *</label>
                <input
                  type="text"
                  placeholder="e.g. Class 11 Science or B.Tech CSE"
                  value={newApplicantClass}
                  onChange={(e) => setNewApplicantClass(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Guardian Phone *</label>
                <input
                  type="tel"
                  placeholder="+91 98000 12345"
                  value={newApplicantPhone}
                  onChange={(e) => setNewApplicantPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsNewApplicantModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateApplicant}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-lg shadow-indigo-600/30"
              >
                Add to Inquiry Funnel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Direct Student Admission & Enrollment Modal */}
      <StudentAdmissionModal
        isOpen={isDirectAdmissionOpen}
        onClose={() => setIsDirectAdmissionOpen(false)}
      />
    </div>
  );
}
