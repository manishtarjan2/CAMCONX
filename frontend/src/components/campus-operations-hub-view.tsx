"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  UserPlus,
  Bus,
  Home,
  CheckCircle2,
  ArrowRight,
  Plus,
  MapPin,
  Users,
  Search,
} from "lucide-react";
import confetti from "canvas-confetti";
import type { AdmissionInquiry, TransportRoute } from "@/types/campus";
import { StudentAdmissionModal } from "./student-admission-modal";

export function CampusOperationsHubView() {
  const {
    currentInstitution,
    currentUser,
    admissions,
    advanceAdmissionStage,
    addAdmissionInquiry,
    transportRoutes,
    addTransportRoute,
    updateTransportRouteStatus,
    adjustTransportRouteSeats,
    hostelBlocks,
  } = usePlatform();

  const isTransportManager = currentUser?.role === "TRANSPORT_MANAGER";
  const [selectedSubTab, setSelectedSubTab] = useState<"ADMISSIONS" | "TRANSPORT" | "HOSTEL">(
    () => (isTransportManager ? "TRANSPORT" : "ADMISSIONS")
  );
  const activeSubTab = isTransportManager ? "TRANSPORT" : selectedSubTab;

  const [admissionStageFilter, setAdmissionStageFilter] = useState<"ALL" | AdmissionInquiry["stage"]>("ALL");
  const [transportSearch, setTransportSearch] = useState("");
  const [isNewApplicantModalOpen, setIsNewApplicantModalOpen] = useState(false);
  const [isDirectAdmissionOpen, setIsDirectAdmissionOpen] = useState(false);
  const [isAddRouteOpen, setIsAddRouteOpen] = useState(false);
  const [newApplicantName, setNewApplicantName] = useState("");
  const [newApplicantClass, setNewApplicantClass] = useState("");
  const [newApplicantPhone, setNewApplicantPhone] = useState("");

  // Add Route form state
  const [routeNumber, setRouteNumber] = useState("");
  const [routeName, setRouteName] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverContact, setDriverContact] = useState("+91 98100 ");
  const [routeCapacity, setRouteCapacity] = useState("45");
  const [routeStopsText, setRouteStopsText] = useState("Main Gate, Metro Station, Central Plaza");

  const campusAdmissions = admissions.filter(
    (a) =>
      a.institutionId === currentInstitution.id &&
      (admissionStageFilter === "ALL" || a.stage === admissionStageFilter)
  );
  const filteredRoutes = transportRoutes.filter((route) => {
    const q = transportSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      route.routeNumber.toLowerCase().includes(q) ||
      route.routeName.toLowerCase().includes(q) ||
      route.vehicleNo.toLowerCase().includes(q) ||
      route.driverName.toLowerCase().includes(q) ||
      route.stops.some((stop) => stop.toLowerCase().includes(q))
    );
  });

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
    } catch {}
  };

  const handleCreateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!routeNumber.trim() || !routeName.trim()) return;
    addTransportRoute({
      routeNumber: routeNumber.trim(),
      routeName: routeName.trim(),
      vehicleNo: vehicleNo.trim() || "DL-01-CX-4402",
      driverName: driverName.trim() || "Assigned Fleet Captain",
      driverContact: driverContact.trim() || "+91 98100 11223",
      capacity: Math.max(10, Number(routeCapacity) || 45),
      status: "At Campus",
      stops: routeStopsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setIsAddRouteOpen(false);
    setRouteNumber("");
    setRouteName("");
    setVehicleNo("");
    setDriverName("");
  };

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Hub Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500" />
        <div className="flex flex-col justify-between gap-3 p-3 sm:gap-4 sm:p-5 md:flex-row md:items-center">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-col items-start gap-1.5 sm:mb-1 sm:flex-row sm:items-center sm:gap-2">
              <span className="rounded-full border border-sky-500/20 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-medium text-sky-400 sm:text-xs sm:font-mono">
                {isTransportManager ? (
                  <>
                    <span className="sm:hidden">🚌 TRANSPORT CONSOLE</span>
                    <span className="hidden sm:inline">🚌 FLEET &amp; TRANSPORT CONSOLE</span>
                  </>
                ) : "CAMPUS EXPANSION & LOGISTICS"}
              </span>
              <span className="text-[11px] leading-snug text-slate-400 sm:text-xs">
                Active institution: <strong className="text-white">{currentInstitution.name}</strong>
              </span>
            </div>
            <h1 className="text-lg font-bold leading-tight tracking-tight text-white sm:text-2xl">
              {isTransportManager
                ? "Fleet Transport, Bus Routes & Seat Allocation"
                : "Admissions Pipeline, Fleet Transport & Resident Hostels"}
            </h1>
            <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">
              {isTransportManager
                ? "Add bus routes, toggle live transit status, inspect pickup stops, and allocate student seats."
                : "End-to-end applicant funnel with stage transitions, live fleet route capacities, and residential hostel allocations."}
            </p>
          </div>

          {isTransportManager ? (
            <button
              type="button"
              onClick={() => setIsAddRouteOpen(true)}
              className="flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow transition hover:bg-sky-500 md:self-auto"
            >
              <Plus className="w-4 h-4" /> Add Bus Route
            </button>
          ) : (
            <div className="inline-flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1 shrink-0">
              <button
                onClick={() => setSelectedSubTab("ADMISSIONS")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                  activeSubTab === "ADMISSIONS"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" /> Admissions Funnel
              </button>
              <button
                onClick={() => setSelectedSubTab("TRANSPORT")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                  activeSubTab === "TRANSPORT"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Bus className="w-3.5 h-3.5" /> Fleet &amp; Transport
              </button>
              <button
                onClick={() => setSelectedSubTab("HOSTEL")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                  activeSubTab === "HOSTEL"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Home className="w-3.5 h-3.5" /> Hostel Residencies
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ADMISSIONS PIPELINE */}
      {activeSubTab === "ADMISSIONS" && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-white text-sm">Active 2026-27 Enrollment Funnel</h3>
                <p className="text-xs text-slate-400">
                  Inquiry → Document Verification → Entrance Assessment → Offer Letter → Enrolled
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setIsDirectAdmissionOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow"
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
            <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-800/70">
              {(["ALL", "INQUIRY", "DOCUMENT_VERIFIED", "ENTRANCE_TEST", "OFFERED", "ENROLLED"] as const).map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setAdmissionStageFilter(stage)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    admissionStageFilter === stage
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                  }`}
                >
                  {stage === "ALL" ? "All Stages" : stage.replace("_", " ")}
                </button>
              ))}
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
                          const advanced = advanceAdmissionStage(adm.id, next);
                          if (!advanced) return;
                          if (next === "ENROLLED") {
                            try {
                              confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
                            } catch {}
                          }
                        }}
                        disabled={adm.stage === "OFFERED" && currentInstitution.status !== "ACTIVE"}
                        title={adm.stage === "OFFERED" && currentInstitution.status !== "ACTIVE"
                          ? "KYC approval and registration invoice payment are required before enrollment."
                          : undefined}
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
                {adm.stage === "OFFERED" && currentInstitution.status !== "ACTIVE" && (
                  <p className="mt-2 text-[10px] text-amber-300">
                    Enrollment unlocks after platform KYC approval and registration payment.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRANSPORT ROUTES */}
      {activeSubTab === "TRANSPORT" && (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-2.5 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={transportSearch}
                onChange={(e) => setTransportSearch(e.target.value)}
                placeholder="Search route number, vehicle plate, driver, or pickup stop..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
              />
            </div>
            {!isTransportManager && (
              <button
                type="button"
                onClick={() => setIsAddRouteOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add Bus Route
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
            {filteredRoutes.map((route) => (
              <div
                key={route.id}
                className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-3 shadow-sm sm:space-y-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2 sm:items-center">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="shrink-0 rounded-xl bg-sky-500/10 p-2 text-sky-400">
                      <Bus className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white sm:text-base">{route.routeNumber}</div>
                      <div className="text-[11px] leading-snug text-slate-400 sm:text-xs">{route.routeName}</div>
                    </div>
                  </div>
                  <select
                    aria-label={`Status for ${route.routeNumber}`}
                    value={route.status}
                    onChange={(e) =>
                      updateTransportRouteStatus(route.id, e.target.value as TransportRoute["status"])
                    }
                    className={`max-w-[46%] shrink-0 rounded-lg border bg-slate-950 px-2 py-1 text-[10px] font-semibold sm:max-w-none sm:px-2.5 sm:text-xs ${
                      route.status === "On Route"
                        ? "text-emerald-400 border-emerald-500/30"
                        : route.status === "Maintenance"
                          ? "text-rose-400 border-rose-500/30"
                          : "text-slate-300 border-slate-800"
                    }`}
                  >
                    <option value="On Route">● On Route</option>
                    <option value="At Campus">● At Campus</option>
                    <option value="Maintenance">● Maintenance</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 border-y border-slate-800/80 py-2 text-[10px] sm:gap-2 sm:text-xs">
                  <div className="min-w-0">
                    <span className="text-slate-400">Assigned Bus: </span>
                    <span className="text-slate-200 font-mono">{route.vehicleNo}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-slate-400">Capacity: </span>
                    <span className="text-indigo-400 font-bold">
                      {route.allocatedStudents} / {route.capacity} seats
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-slate-400">Driver: </span>
                    <span className="text-slate-200">{route.driverName}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-slate-400">Contact: </span>
                    <span className="text-slate-200 font-mono">{route.driverContact}</span>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-slate-400 sm:text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-sky-400" /> Key Pickup Stops
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {route.stops.map((stop, sIdx) => (
                      <span
                        key={sIdx}
                        className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-300 sm:text-[11px]"
                      >
                        {stop}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-slate-800/80 pt-2 text-xs sm:flex-row sm:items-center sm:justify-between">
                  <span className="flex items-center gap-1 text-[10px] text-slate-400 sm:text-[11px]">
                    <Users className="w-3.5 h-3.5 text-indigo-400" />
                    Seat Allocation
                  </span>
                  <div className="grid w-full grid-cols-2 gap-1.5 sm:w-auto sm:flex">
                    <button
                      type="button"
                      disabled={route.allocatedStudents <= 0}
                      onClick={() => adjustTransportRouteSeats(route.id, -1)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:text-white disabled:opacity-40 sm:w-auto sm:px-2.5 sm:text-xs"
                    >
                      -1 Free
                    </button>
                    <button
                      type="button"
                      disabled={route.allocatedStudents >= route.capacity}
                      onClick={() => adjustTransportRouteSeats(route.id, 1)}
                      className="w-full rounded-lg bg-indigo-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 sm:w-auto sm:px-2.5 sm:text-xs"
                    >
                      +1 Assign Student
                    </button>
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

      {/* Add Bus Route Modal */}
      {isAddRouteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
            <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
                <Bus className="w-4 h-4" /> Add New Fleet Route
              </div>
              <button
                type="button"
                onClick={() => setIsAddRouteOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateRoute} className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Route Number *</label>
                  <input
                    required
                    type="text"
                    value={routeNumber}
                    onChange={(e) => setRouteNumber(e.target.value)}
                    placeholder="e.g. Route R-14"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Vehicle Number</label>
                  <input
                    type="text"
                    value={vehicleNo}
                    onChange={(e) => setVehicleNo(e.target.value)}
                    placeholder="DL-01-CX-4402"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Route Name / Corridor *</label>
                <input
                  required
                  type="text"
                  value={routeName}
                  onChange={(e) => setRouteName(e.target.value)}
                  placeholder="e.g. South Campus — Rohini Express"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Driver Name</label>
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    placeholder="Ramesh Kumar"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={driverContact}
                    onChange={(e) => setDriverContact(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Seats</label>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    value={routeCapacity}
                    onChange={(e) => setRouteCapacity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Pickup Stops (comma separated)</label>
                <input
                  type="text"
                  value={routeStopsText}
                  onChange={(e) => setRouteStopsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddRouteOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold"
                >
                  Save Route
                </button>
              </div>
            </form>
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
