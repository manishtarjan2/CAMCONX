"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import type { HostelAllocation, HostelBlock } from "@/types/campus";
import {
  Home,
  BedDouble,
  Building2,
  Plus,
  Search,
  CheckCircle,
  AlertCircle,
  Download,
  RefreshCw,
  LogOut,
  Users,
  IndianRupee,
} from "lucide-react";
import confetti from "canvas-confetti";

const FLOOR_OPTIONS = ["Ground Floor", "1st Floor", "2nd Floor", "3rd Floor", "4th Floor"];
const BED_SLOTS = ["Bed A", "Bed B", "Bed C", "Single"];
const ROOM_TYPES: HostelAllocation["roomType"][] = [
  "Single AC",
  "Twin Non-AC",
  "Twin AC",
  "Triple Dorm",
];
const MESS_PLANS: HostelAllocation["messPlan"][] = [
  "Veg + Standard Mess",
  "Special Diet + Mess",
  "Room Only (No Mess)",
];

function getFloorRoomNumbers(floor: string): string[] {
  const prefix = floor.startsWith("Ground")
    ? "G"
    : floor.startsWith("1st")
      ? "1"
      : floor.startsWith("2nd")
        ? "2"
        : floor.startsWith("3rd")
          ? "3"
          : "4";
  return ["01", "02", "03", "04", "05", "06"].map((num) => `${prefix}${num}`);
}

function getRoomMaxCapacity(roomType: HostelAllocation["roomType"]): number {
  if (roomType === "Single AC") return 1;
  if (roomType === "Triple Dorm") return 3;
  return 2;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadHostelAllotmentPass(
  allocation: HostelAllocation,
  studentName: string,
  studentClass: string,
  blockName: string,
  institutionName: string
) {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="270" viewBox="0 0 520 270">
  <rect width="100%" height="100%" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="0" y="0" width="520" height="58" rx="16" fill="#4f46e5"/>
  <text x="24" y="26" font-family="system-ui, sans-serif" font-size="14" font-weight="800" fill="#ffffff">${escapeXml(institutionName)}</text>
  <text x="24" y="44" font-family="system-ui, sans-serif" font-size="11" fill="#e0e7ff">OFFICIAL HOSTEL ROOM &amp; FLOOR ALLOTMENT PASS • ${escapeXml(allocation.id)}</text>
  <text x="24" y="88" font-family="system-ui, sans-serif" font-size="16" font-weight="800" fill="#0f172a">${escapeXml(studentName)}</text>
  <text x="24" y="106" font-family="monospace" font-size="11" fill="#4f46e5">${escapeXml(allocation.studentId)} • ${escapeXml(studentClass)}</text>
  <line x1="24" y1="120" x2="496" y2="120" stroke="#e2e8f0" stroke-width="1"/>
  <text x="24" y="144" font-family="system-ui, sans-serif" font-size="10" fill="#64748b">HOSTEL WING / BLOCK</text>
  <text x="24" y="160" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#0f172a">${escapeXml(blockName)}</text>
  <text x="280" y="144" font-family="system-ui, sans-serif" font-size="10" fill="#64748b">FLOOR &amp; ROOM NO / BED</text>
  <text x="280" y="160" font-family="monospace" font-size="13" font-weight="800" fill="#059669">${escapeXml(allocation.floor)} • Room ${escapeXml(allocation.roomNumber)} (${escapeXml(allocation.bedCode)})</text>
  <text x="24" y="192" font-family="system-ui, sans-serif" font-size="10" fill="#64748b">ROOM TYPE &amp; MESS PLAN</text>
  <text x="24" y="208" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="#0f172a">${escapeXml(allocation.roomType)} • ${escapeXml(allocation.messPlan)}</text>
  <text x="280" y="192" font-family="system-ui, sans-serif" font-size="10" fill="#64748b">CHECK-IN DATE &amp; FEE</text>
  <text x="280" y="208" font-family="monospace" font-size="11" font-weight="700" fill="#0f172a">${escapeXml(allocation.checkInDate)} • ₹${allocation.monthlyFee.toLocaleString("en-IN")}/mo</text>
  <text x="24" y="244" font-family="system-ui, sans-serif" font-size="10" fill="#64748b">Emergency Contact: ${escapeXml(allocation.emergencyContact)}</text>
</svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `hostel-pass-${allocation.studentId.toLowerCase()}-room-${allocation.roomNumber}.svg`;
  link.click();
  URL.revokeObjectURL(url);
}

export function HostelWardenView() {
  const {
    institutions,
    currentInstitution,
    currentUser,
    selectInstitution,
    students,
    hostelBlocks: allHostelBlocks,
    hostelAllocations,
    allotHostelRoom,
    vacateHostelRoom,
    addHostelBlock,
  } = usePlatform();

  const hostelBlocks = allHostelBlocks.filter(
    (block) => block.institutionId === currentInstitution.id
  );
  const campusStudents = students.filter(
    (student) => student.currentInstitutionId === currentInstitution.id
  );
  const activeAllocations = hostelAllocations.filter(
    (item) => item.institutionId === currentInstitution.id && item.status === "ACTIVE"
  );
  const isInstitutionAdmin = currentUser?.role === "INSTITUTION_ADMIN";

  const [activeTab, setActiveTab] = useState<"ALLOTMENT" | "DIRECTORY">("ALLOTMENT");
  const [notice, setNotice] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  // Allotment form state
  const [studentQuery, setStudentQuery] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState(campusStudents[0]?.id || "");
  const effectiveStudent =
    campusStudents.find((s) => s.id === selectedStudentId) || campusStudents[0];
  const [selectedBlockId, setSelectedBlockId] = useState(hostelBlocks[0]?.id || "");
  const effectiveBlock =
    hostelBlocks.find((b) => b.id === selectedBlockId) || hostelBlocks[0];

  const [selectedFloor, setSelectedFloor] = useState("1st Floor");
  const [roomNumber, setRoomNumber] = useState("101");
  const [bedCode, setBedCode] = useState("Bed A");
  const [roomType, setRoomType] = useState<HostelAllocation["roomType"]>("Twin AC");
  const [messPlan, setMessPlan] = useState<HostelAllocation["messPlan"]>("Veg + Standard Mess");
  const [monthlyFee, setMonthlyFee] = useState(String(hostelBlocks[0]?.monthlyFee || 12500));
  const [checkInDate, setCheckInDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [emergencyContact, setEmergencyContact] = useState("");
  const [remarks, setRemarks] = useState("");

  // Directory filters
  const [directorySearch, setDirectorySearch] = useState("");
  const [filterBlockId, setFilterBlockId] = useState("ALL");
  const [filterFloor, setFilterFloor] = useState("ALL");

  // Add Hostel Block modal
  const [isAddBlockOpen, setIsAddBlockOpen] = useState(false);
  const [newBlockName, setNewBlockName] = useState("");
  const [newBlockType, setNewBlockType] = useState<HostelBlock["type"]>("Boys");
  const [newBlockWarden, setNewBlockWarden] = useState("Dr. K. S. Murthy");
  const [newBlockPhone, setNewBlockPhone] = useState("+91 98450 11982");
  const [newBlockFloors, setNewBlockFloors] = useState("4");
  const [newBlockRooms, setNewBlockRooms] = useState("80");
  const [newBlockBeds, setNewBlockBeds] = useState("160");
  const [newBlockFee, setNewBlockFee] = useState("13500");

  const totalBeds = hostelBlocks.reduce((sum, b) => sum + b.totalBeds, 0);
  const allocatedBeds = hostelBlocks.reduce((sum, b) => sum + b.allocatedBeds, 0);
  const vacantBeds = Math.max(0, totalBeds - allocatedBeds);
  const monthlyHostelRevenue = activeAllocations.reduce((sum, item) => sum + item.monthlyFee, 0);

  const studentCurrentAllocation = effectiveStudent
    ? activeAllocations.find((item) => item.studentId === effectiveStudent.id)
    : undefined;

  const filteredCampusStudents = campusStudents.filter((student) => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      student.fullName.toLowerCase().includes(q) ||
      student.id.toLowerCase().includes(q) ||
      student.rollNo.toLowerCase().includes(q)
    );
  });

  const floorRooms = getFloorRoomNumbers(selectedFloor);
  const visibleFloorOptions = FLOOR_OPTIONS.slice(
    0,
    Math.max(3, effectiveBlock?.totalFloors || 4)
  );

  const filteredResidents = activeAllocations.filter((item) => {
    if (filterBlockId !== "ALL" && item.blockId !== filterBlockId) return false;
    if (filterFloor !== "ALL" && item.floor !== filterFloor) return false;
    const q = directorySearch.trim().toLowerCase();
    if (!q) return true;
    const student = campusStudents.find((s) => s.id === item.studentId);
    return (
      item.roomNumber.toLowerCase().includes(q) ||
      item.floor.toLowerCase().includes(q) ||
      item.studentId.toLowerCase().includes(q) ||
      (student?.fullName.toLowerCase().includes(q) ?? false)
    );
  });

  const handleCampusChange = (institutionId: string) => {
    selectInstitution(institutionId);
    const firstStudent = students.find((s) => s.currentInstitutionId === institutionId);
    const firstBlock = allHostelBlocks.find((block) => block.institutionId === institutionId);
    setSelectedStudentId(firstStudent?.id || "");
    setSelectedBlockId(firstBlock?.id || "");
    setMonthlyFee(String(firstBlock?.monthlyFee || 12500));
    setNotice(null);
  };

  const handleAllotSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!effectiveStudent || !effectiveBlock) {
      setNotice({ message: "Select a campus student and hostel wing first.", tone: "error" });
      return;
    }

    const res = allotHostelRoom({
      institutionId: currentInstitution.id,
      studentId: effectiveStudent.id,
      blockId: effectiveBlock.id,
      floor: selectedFloor,
      roomNumber: roomNumber.trim(),
      bedCode,
      roomType,
      messPlan,
      monthlyFee: Number(monthlyFee) || effectiveBlock.monthlyFee,
      checkInDate,
      emergencyContact: emergencyContact.trim() || effectiveStudent.parentPhone,
      remarks: remarks.trim() || undefined,
    });

    if (!res.ok) {
      setNotice({ message: res.error || "Unable to allot room.", tone: "error" });
      return;
    }

    setNotice({
      message: `Allotted Room ${res.allocation?.roomNumber} (${selectedFloor}, ${bedCode}) in ${effectiveBlock.blockName} to ${effectiveStudent.fullName}.`,
      tone: "success",
    });
    setRemarks("");
    try {
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
    } catch {}
    setTimeout(() => setNotice(null), 4500);
  };

  const handleVacate = (allocation: HostelAllocation) => {
    const student = campusStudents.find((s) => s.id === allocation.studentId);
    vacateHostelRoom(allocation.id);
    setNotice({
      message: `Vacated Room ${allocation.roomNumber} (${allocation.floor}, ${allocation.bedCode}) for ${student?.fullName || allocation.studentId}.`,
      tone: "success",
    });
    setTimeout(() => setNotice(null), 4000);
  };

  const handleStartTransfer = (allocation: HostelAllocation) => {
    setSelectedStudentId(allocation.studentId);
    setSelectedBlockId(allocation.blockId);
    setSelectedFloor(allocation.floor);
    setRoomNumber(allocation.roomNumber);
    setBedCode(allocation.bedCode);
    setRoomType(allocation.roomType);
    setMessPlan(allocation.messPlan);
    setMonthlyFee(String(allocation.monthlyFee));
    setEmergencyContact(allocation.emergencyContact);
    setActiveTab("ALLOTMENT");
  };

  const handleCreateBlock = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newBlockName.trim()) return;
    const block = addHostelBlock({
      institutionId: currentInstitution.id,
      blockName: newBlockName.trim(),
      type: newBlockType,
      wardenName: newBlockWarden.trim() || "Hostel Warden",
      wardenContact: newBlockPhone.trim() || "+91 98000 00000",
      totalFloors: Number(newBlockFloors) || 4,
      totalRooms: Number(newBlockRooms) || 80,
      totalBeds: Number(newBlockBeds) || 160,
      monthlyFee: Number(newBlockFee) || 13000,
    });
    setSelectedBlockId(block.id);
    setIsAddBlockOpen(false);
    setNewBlockName("");
    setNotice({
      message: `Added hostel wing "${block.blockName}" (${block.totalFloors} floors, ${block.totalRooms} rooms).`,
      tone: "success",
    });
    setTimeout(() => setNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
        <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono font-semibold flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5" /> 🏠 {isInstitutionAdmin ? "HOSTEL MANAGEMENT" : "HOSTEL WARDEN WORKSTATION"}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {currentInstitution.name}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {isInstitutionAdmin ? "Hostel Management" : "🏠 Hostel Room, Floor &amp; Bed Allotment Console"}
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1">
              Allot rooms by wing, floor, room number &amp; bed slot, manage mess plans, transfer residents, and download hostel passes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-3 shrink-0">
            {!isInstitutionAdmin && (
              <div className="space-y-1">
                <label htmlFor="hostel-campus-select" className="text-[11px] font-semibold text-slate-400 block">
                  🏫 Active Campus
                </label>
                <select
                  id="hostel-campus-select"
                  value={currentInstitution.id}
                  onChange={(event) => handleCampusChange(event.target.value)}
                  className="w-full sm:max-w-xs px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                >
                  {institutions
                    .filter((ins) => ins.status === "ACTIVE")
                    .map((ins) => (
                      <option key={ins.id} value={ins.id}>
                        {ins.displayName} ({ins.type})
                      </option>
                    ))}
                </select>
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsAddBlockOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow flex items-center gap-1.5 transition shrink-0"
            >
              <Plus className="w-4 h-4" /> Add Hostel Block
            </button>
          </div>
        </div>
      </div>

      {/* Notice Alert */}
      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`p-3 rounded-xl text-xs flex items-center justify-between ${
            notice.tone === "error"
              ? "bg-rose-500/10 border border-rose-500/30 text-rose-300"
              : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.tone === "error" ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{notice.message}</span>
          </div>
          <button type="button" onClick={() => setNotice(null)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab("DIRECTORY")}
          className="text-left bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-4 rounded-2xl shadow-sm transition"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>🏢 Hostel Wings</span>
            <Building2 className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white">{hostelBlocks.length} Blocks</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {hostelBlocks.reduce((sum, b) => sum + b.totalRooms, 0)} total rooms
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("DIRECTORY")}
          className="text-left bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-4 rounded-2xl shadow-sm transition"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>🛏️ Occupied Beds</span>
            <BedDouble className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">
            {allocatedBeds} / {totalBeds}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {activeAllocations.length} tracked allotments on this campus
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("ALLOTMENT")}
          className="text-left bg-slate-900 border border-slate-800 hover:border-sky-500/40 p-4 rounded-2xl shadow-sm transition"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>✅ Vacant Beds Ready</span>
            <Users className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-sky-400 font-mono">{vacantBeds} Beds</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Open for room allotment →</div>
        </button>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>💰 Monthly Campus Hostel Fee</span>
            <IndianRupee className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            ₹{monthlyHostelRevenue.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Across allotted campus residents</div>
        </div>
      </div>

      {/* Divided Workspace Tabs: Room & Floor Allotment || Hostel Blocks & Residents */}
      <div className="bg-slate-900 border border-slate-800 p-2 rounded-2xl flex flex-wrap items-center gap-2 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab("ALLOTMENT")}
          className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
            activeTab === "ALLOTMENT"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <BedDouble className="w-4 h-4" />
          🛏️ Room &amp; Floor Allotment
        </button>

        <div className="hidden sm:block h-7 w-px bg-slate-800" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setActiveTab("DIRECTORY")}
          className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
            activeTab === "DIRECTORY"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Building2 className="w-4 h-4" />
          🏢 Hostel Blocks &amp; Residents ({activeAllocations.length})
        </button>
      </div>

      {/* TAB 1: ROOM & FLOOR ALLOTMENT DESK */}
      {activeTab === "ALLOTMENT" && (
        <form onSubmit={handleAllotSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Student Picker & Interactive Floor Room Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">1. Select Student Resident</h2>
                  <p className="text-xs text-slate-400">
                    Search by student name, CAM ID, or roll number to allot or transfer a room.
                  </p>
                </div>
                {studentCurrentAllocation && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-mono text-emerald-400">
                    Current: {studentCurrentAllocation.floor} • Room {studentCurrentAllocation.roomNumber} ({studentCurrentAllocation.bedCode})
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    value={studentQuery}
                    onChange={(event) => setStudentQuery(event.target.value)}
                    placeholder="Filter student by name, CAM ID, roll..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
                <select
                  value={effectiveStudent?.id || ""}
                  onChange={(event) => setSelectedStudentId(event.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  {filteredCampusStudents.length === 0 ? (
                    <option value="">No campus student matched</option>
                  ) : (
                    filteredCampusStudents.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.fullName} ({student.id}) • {student.rollNo}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {effectiveStudent && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-white">
                      {effectiveStudent.fullName}{" "}
                      <span className="font-mono text-indigo-400 font-normal">
                        ({effectiveStudent.id})
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {effectiveStudent.currentProgramOrClass} • Guardian: {effectiveStudent.parentName} ({effectiveStudent.parentPhone})
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300">
                    {effectiveStudent.gender}
                  </span>
                </div>
              )}
            </div>

            {/* Interactive Floor & Room Picker */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    2. Choose Wing, Floor &amp; Room Number
                  </h2>
                  <p className="text-xs text-slate-400">
                    Click any room card below to select its Room No &amp; next free Bed, or type a custom room number.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label htmlFor="warden-block-select" className="block font-semibold text-slate-300 mb-1">
                    Hostel Wing / Block
                  </label>
                  <select
                    id="warden-block-select"
                    value={effectiveBlock?.id || ""}
                    onChange={(event) => {
                      const blk = hostelBlocks.find((b) => b.id === event.target.value);
                      setSelectedBlockId(event.target.value);
                      if (blk) setMonthlyFee(String(blk.monthlyFee));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    {hostelBlocks.map((block) => (
                      <option key={block.id} value={block.id}>
                        {block.blockName} ({block.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="warden-floor-select" className="block font-semibold text-slate-300 mb-1">
                    Floor
                  </label>
                  <select
                    id="warden-floor-select"
                    value={selectedFloor}
                    onChange={(event) => {
                      const nextFloor = event.target.value;
                      setSelectedFloor(nextFloor);
                      const firstRoom = getFloorRoomNumbers(nextFloor)[0];
                      if (firstRoom) setRoomNumber(firstRoom);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    {visibleFloorOptions.map((floor) => (
                      <option key={floor} value={floor}>
                        {floor}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Floor Map Room Tiles */}
              <div>
                <div className="text-[11px] font-semibold text-slate-400 mb-2">
                  Live Room Map — {effectiveBlock?.blockName} • {selectedFloor}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {floorRooms.map((rNo) => {
                    const roomOccupants = activeAllocations.filter(
                      (item) =>
                        item.blockId === effectiveBlock?.id &&
                        item.floor === selectedFloor &&
                        item.roomNumber.toUpperCase() === rNo
                    );
                    const maxCap = getRoomMaxCapacity(roomType);
                    const isSelected = roomNumber.trim().toUpperCase() === rNo;
                    const isFull = roomOccupants.length >= maxCap;

                    return (
                      <button
                        type="button"
                        key={rNo}
                        onClick={() => {
                          setRoomNumber(rNo);
                          const occupiedBeds = new Set(roomOccupants.map((o) => o.bedCode));
                          const nextOpenBed = BED_SLOTS.find((b) => !occupiedBeds.has(b));
                          if (nextOpenBed) setBedCode(nextOpenBed);
                        }}
                        className={`p-3 rounded-xl border text-left transition text-xs ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30"
                            : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-white">Room {rNo}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                              isFull
                                ? "bg-rose-500/10 text-rose-400"
                                : roomOccupants.length > 0
                                  ? "bg-amber-500/10 text-amber-400"
                                  : "bg-emerald-500/10 text-emerald-400"
                            }`}
                          >
                            {roomOccupants.length}/{maxCap}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1 truncate">
                          {roomOccupants.length === 0
                            ? "Vacant • Ready"
                            : roomOccupants
                                .map((o) => {
                                  const st = campusStudents.find((s) => s.id === o.studentId);
                                  return `${st?.fullName.split(" ")[0] || o.studentId} (${o.bedCode})`;
                                })
                                .join(", ")}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Room No, Bed, Type, Mess & Confirm */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
              <div>
                <h2 className="text-sm font-bold text-white">3. Room, Bed &amp; Mess Details</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Finalize room number, bed slot, mess plan, fee, and check-in details.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="allot-room-no" className="block font-semibold text-slate-300 mb-1">
                    Room Number *
                  </label>
                  <input
                    id="allot-room-no"
                    type="text"
                    required
                    value={roomNumber}
                    onChange={(event) => setRoomNumber(event.target.value)}
                    placeholder="e.g. 204 or G02"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="allot-bed-slot" className="block font-semibold text-slate-300 mb-1">
                    Bed Slot
                  </label>
                  <select
                    id="allot-bed-slot"
                    value={bedCode}
                    onChange={(event) => setBedCode(event.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    {BED_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="allot-room-type" className="block font-semibold text-slate-300 mb-1">
                    Room Type
                  </label>
                  <select
                    id="allot-room-type"
                    value={roomType}
                    onChange={(event) => setRoomType(event.target.value as HostelAllocation["roomType"])}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    {ROOM_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="allot-mess-plan" className="block font-semibold text-slate-300 mb-1">
                    Mess Plan
                  </label>
                  <select
                    id="allot-mess-plan"
                    value={messPlan}
                    onChange={(event) => setMessPlan(event.target.value as HostelAllocation["messPlan"])}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    {MESS_PLANS.map((plan) => (
                      <option key={plan} value={plan}>
                        {plan}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="allot-monthly-fee" className="block font-semibold text-slate-300 mb-1">
                    Monthly Hostel Fee (₹)
                  </label>
                  <input
                    id="allot-monthly-fee"
                    type="number"
                    min="0"
                    value={monthlyFee}
                    onChange={(event) => setMonthlyFee(event.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="allot-checkin-date" className="block font-semibold text-slate-300 mb-1">
                    Check-In Date
                  </label>
                  <input
                    id="allot-checkin-date"
                    type="date"
                    value={checkInDate}
                    onChange={(event) => setCheckInDate(event.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="allot-emergency-phone" className="block font-semibold text-slate-300 mb-1">
                  Emergency / Guardian Contact
                </label>
                <input
                  id="allot-emergency-phone"
                  type="tel"
                  value={emergencyContact}
                  onChange={(event) => setEmergencyContact(event.target.value)}
                  placeholder={effectiveStudent?.parentPhone || "+91 98000 00000"}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>

              <div>
                <label htmlFor="allot-remarks" className="block font-semibold text-slate-300 mb-1">
                  Warden Remarks / Furniture Checklist
                </label>
                <input
                  id="allot-remarks"
                  type="text"
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  placeholder="e.g. Study table, almirah key & biometric gate active"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>

              <button
                type="submit"
                disabled={!effectiveStudent || !effectiveBlock}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold shadow flex items-center justify-center gap-2 transition"
              >
                <BedDouble className="w-4 h-4" />
                {studentCurrentAllocation
                  ? `🔄 Transfer to Room ${roomNumber} (${selectedFloor})`
                  : `🛏️ Allot Room ${roomNumber} (${selectedFloor})`}
              </button>

              {studentCurrentAllocation && effectiveStudent && (
                <button
                  type="button"
                  onClick={() => {
                    const blk = hostelBlocks.find((b) => b.id === studentCurrentAllocation.blockId);
                    downloadHostelAllotmentPass(
                      studentCurrentAllocation,
                      effectiveStudent.fullName,
                      effectiveStudent.currentProgramOrClass,
                      blk?.blockName || studentCurrentAllocation.blockId,
                      currentInstitution.name
                    );
                  }}
                  className="w-full py-2 px-4 rounded-xl bg-slate-950 border border-slate-800 hover:text-white text-slate-300 font-semibold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  Download Current Allotment Pass (Room {studentCurrentAllocation.roomNumber})
                </button>
              )}
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: HOSTEL BLOCKS & RESIDENT DIRECTORY */}
      {activeTab === "DIRECTORY" && (
        <div className="space-y-6">
          {/* Hostel Wing Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hostelBlocks.map((block) => {
              const occupancyPct = Math.round((block.allocatedBeds / (block.totalBeds || 1)) * 100);
              return (
                <div
                  key={block.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-white text-base">{block.blockName}</div>
                      <div className="text-xs text-slate-400">
                        {block.totalFloors || 3} Floors • {block.totalRooms} Rooms • Warden: {block.wardenName}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                      {block.type.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs py-2 border-y border-slate-800/80">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Rooms</span>
                      <span className="text-white font-bold font-mono">
                        {block.occupiedRooms}/{block.totalRooms}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Beds Allotted</span>
                      <span className="text-emerald-400 font-bold font-mono">
                        {block.allocatedBeds}/{block.totalBeds} ({occupancyPct}%)
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Monthly Fee</span>
                      <span className="text-white font-bold font-mono">
                        ₹{block.monthlyFee.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Contact: {block.wardenContact}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBlockId(block.id);
                        setMonthlyFee(String(block.monthlyFee));
                        setActiveTab("ALLOTMENT");
                      }}
                      className="text-indigo-400 hover:underline font-semibold"
                    >
                      Allot Room in this Block →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filter & Search Resident Directory */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  value={directorySearch}
                  onChange={(event) => setDirectorySearch(event.target.value)}
                  placeholder="Search resident by student name, CAM ID, floor, or room number..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterBlockId}
                  onChange={(event) => setFilterBlockId(event.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  <option value="ALL">All Hostel Blocks</option>
                  {hostelBlocks.map((block) => (
                    <option key={block.id} value={block.id}>
                      {block.blockName}
                    </option>
                  ))}
                </select>
                <select
                  value={filterFloor}
                  onChange={(event) => setFilterFloor(event.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  <option value="ALL">All Floors</option>
                  {FLOOR_OPTIONS.map((floor) => (
                    <option key={floor} value={floor}>
                      {floor}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredResidents.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-8 text-center text-xs text-slate-400">
                No active hostel residents match your current filter in {currentInstitution.name}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredResidents.map((alloc) => {
                  const student = campusStudents.find((s) => s.id === alloc.studentId);
                  const block = hostelBlocks.find((b) => b.id === alloc.blockId);

                  return (
                    <div
                      key={alloc.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-white text-sm">
                            {student?.fullName || alloc.studentId}
                          </div>
                          <div className="font-mono text-[11px] text-indigo-400">
                            {alloc.studentId} • {student?.currentProgramOrClass || "Student"}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 font-mono text-[11px] font-bold text-emerald-400">
                          {alloc.floor} • Rm {alloc.roomNumber} ({alloc.bedCode})
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
                        <div>
                          Wing: <strong className="text-slate-200">{block?.blockName || alloc.blockId}</strong>
                        </div>
                        <div>
                          Type: <strong className="text-slate-200">{alloc.roomType}</strong>
                        </div>
                        <div>
                          Mess: <strong className="text-slate-200">{alloc.messPlan}</strong>
                        </div>
                        <div>
                          Fee: <strong className="text-white font-mono">₹{alloc.monthlyFee.toLocaleString("en-IN")}/mo</strong>
                        </div>
                        <div>
                          Check-in: <strong className="text-slate-200 font-mono">{alloc.checkInDate}</strong>
                        </div>
                        <div>
                          Emergency: <strong className="text-slate-200 font-mono">{alloc.emergencyContact}</strong>
                        </div>
                      </div>

                      {alloc.remarks && (
                        <div className="text-[11px] text-slate-400 italic">
                          Note: {alloc.remarks}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => handleStartTransfer(alloc)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" /> Change Room / Floor
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadHostelAllotmentPass(
                              alloc,
                              student?.fullName || alloc.studentId,
                              student?.currentProgramOrClass || "Student",
                              block?.blockName || alloc.blockId,
                              currentInstitution.name
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-[11px] font-semibold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3 text-emerald-400" /> Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVacate(alloc)}
                          className="ml-auto px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 text-[11px] font-semibold flex items-center gap-1"
                        >
                          <LogOut className="w-3 h-3" /> Vacate
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Hostel Block Modal */}
      {isAddBlockOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
            <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-sm">Add New Hostel Wing / Block</h3>
                <p className="text-[11px] text-slate-400">Configure floors, rooms, capacity &amp; monthly fee</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddBlockOpen(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBlock} className="p-6 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Hostel Block Name *</label>
                <input
                  type="text"
                  required
                  value={newBlockName}
                  onChange={(e) => setNewBlockName(e.target.value)}
                  placeholder="e.g. Ramanujan Hostel Block C"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Residence Wing</label>
                  <select
                    value={newBlockType}
                    onChange={(e) => setNewBlockType(e.target.value as HostelBlock["type"])}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  >
                    <option value="Boys">Boys</option>
                    <option value="Girls">Girls</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Total Floors</label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={newBlockFloors}
                    onChange={(e) => setNewBlockFloors(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Total Rooms</label>
                  <input
                    type="number"
                    min="1"
                    value={newBlockRooms}
                    onChange={(e) => setNewBlockRooms(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Total Beds</label>
                  <input
                    type="number"
                    min="1"
                    value={newBlockBeds}
                    onChange={(e) => setNewBlockBeds(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Warden Name</label>
                  <input
                    type="text"
                    value={newBlockWarden}
                    onChange={(e) => setNewBlockWarden(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Monthly Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newBlockFee}
                    onChange={(e) => setNewBlockFee(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Warden Contact</label>
                <input
                  type="tel"
                  value={newBlockPhone}
                  onChange={(e) => setNewBlockPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddBlockOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                >
                  Save Hostel Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
