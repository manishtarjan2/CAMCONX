"use client";

import React, { useMemo, useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Trash2,
  UserPlus,
  Users,
  BookOpen,
} from "lucide-react";
import type { TimetableSlot } from "@/types/campus";

const DAY_OPTIONS: Array<{ key: TimetableSlot["dayOfWeek"]; label: string }> = [
  { key: "MON", label: "Monday" },
  { key: "TUE", label: "Tuesday" },
  { key: "WED", label: "Wednesday" },
  { key: "THU", label: "Thursday" },
  { key: "FRI", label: "Friday" },
  { key: "SAT", label: "Saturday" },
];

const PERIOD_PRESETS: Array<{ period: number; time: string }> = [
  { period: 1, time: "08:30 - 09:15 AM" },
  { period: 2, time: "09:20 - 10:05 AM" },
  { period: 3, time: "10:20 - 11:05 AM" },
  { period: 4, time: "11:15 - 12:00 PM" },
  { period: 5, time: "12:15 - 01:00 PM" },
  { period: 6, time: "01:30 - 02:15 PM" },
];

function generateCampusPassword(prefix: string): string {
  const code = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}@${code}`;
}

export function FacultyScheduleManager() {
  const {
    currentInstitution,
    faculty,
    classes,
    timetableSlots,
    createFacultyMember,
    updateFacultyAssignment,
    assignTimetableSlot,
    deleteTimetableSlot,
  } = usePlatform();

  const campusClasses = useMemo(
    () => classes.filter((c) => c.institutionId === currentInstitution.id),
    [classes, currentInstitution.id]
  );

  const [showAllNetworkFaculty, setShowAllNetworkFaculty] = useState(false);
  const visibleFaculty = useMemo(
    () =>
      showAllNetworkFaculty
        ? faculty
        : faculty.filter((f) => !f.institutionId || f.institutionId === currentInstitution.id),
    [faculty, showAllNetworkFaculty, currentInstitution.id]
  );

  const [showAddForm, setShowAddForm] = useState(false);
  const [facName, setFacName] = useState("");
  const [facEmail, setFacEmail] = useState("");
  const [facDesignation, setFacDesignation] = useState("");
  const [facDept, setFacDept] = useState("");
  const [facQualification, setFacQualification] = useState("");
  const [facSubjectsText, setFacSubjectsText] = useState("");
  const [facSelectedClasses, setFacSelectedClasses] = useState<string[]>([]);
  const [facPassword, setFacPassword] = useState(() =>
    generateCampusPassword(currentInstitution.type === "COLLEGE" ? "ColFac" : "SchFac")
  );
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingFacultyId, setEditingFacultyId] = useState<string | null>(null);
  const [editSubjectsInput, setEditSubjectsInput] = useState("");
  const [editClassesInput, setEditClassesInput] = useState("");
  const [editPasswordInput, setEditPasswordInput] = useState("");

  // Schedule assignment state
  const defaultClass = campusClasses[0];
  const [schedClassName, setSchedClassName] = useState(defaultClass?.name || "");
  const [schedDay, setSchedDay] = useState<TimetableSlot["dayOfWeek"]>("MON");
  const [schedPeriod, setSchedPeriod] = useState<number>(1);
  const [schedTimeSlot, setSchedTimeSlot] = useState(PERIOD_PRESETS[0].time);
  const [schedSubject, setSchedSubject] = useState(defaultClass?.subjects[0] || "Mathematics");
  const [schedFacultyId, setSchedFacultyId] = useState(visibleFaculty[0]?.id || faculty[0]?.id || "");
  const [schedRoom, setSchedRoom] = useState(defaultClass?.roomNumber || "Hall B-204");
  const [schedType, setSchedType] = useState<TimetableSlot["type"]>("Lecture");
  const [filterScheduleDay, setFilterScheduleDay] = useState<"ALL" | TimetableSlot["dayOfWeek"]>("ALL");

  const activeSelectedClass =
    campusClasses.find((c) => c.name === schedClassName) || campusClasses[0];
  const effectiveClassName = activeSelectedClass?.name || schedClassName;
  const activeFacultyId =
    visibleFaculty.find((f) => f.id === schedFacultyId)?.id || visibleFaculty[0]?.id || "";

  const campusScheduleSlots = useMemo(() => {
    return timetableSlots
      .filter((slot) => {
        if (slot.institutionId !== currentInstitution.id) return false;
        if (effectiveClassName && slot.targetClassOrCourse !== effectiveClassName) return false;
        if (filterScheduleDay !== "ALL" && slot.dayOfWeek !== filterScheduleDay) return false;
        return true;
      })
      .sort((a, b) => {
        const dayOrder = DAY_OPTIONS.findIndex((d) => d.key === a.dayOfWeek) -
          DAY_OPTIONS.findIndex((d) => d.key === b.dayOfWeek);
        return dayOrder !== 0 ? dayOrder : a.periodNumber - b.periodNumber;
      });
  }, [timetableSlots, currentInstitution.id, effectiveClassName, filterScheduleDay]);

  const handleCopy = (value: string) => {
    try {
      navigator.clipboard.writeText(value);
      setCopiedId(value);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {}
  };

  const handleCreateFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!facName.trim()) return;

    const subjects = facSubjectsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const created = createFacultyMember({
      name: facName,
      email: facEmail,
      designation: facDesignation,
      departmentOrWing: facDept,
      qualification: facQualification,
      assignedSubjects: subjects.length > 0 ? subjects : ["General Studies"],
      assignedClassesOrCourses:
        facSelectedClasses.length > 0
          ? facSelectedClasses
          : campusClasses[0]
          ? [campusClasses[0].name]
          : [],
      loginPassword: facPassword,
    });

    setBannerMessage(
      `Issued credentials for ${created.name} — ID: ${created.id} | Password: ${created.loginPassword}`
    );
    setFacName("");
    setFacEmail("");
    setFacDesignation("");
    setFacDept("");
    setFacQualification("");
    setFacSubjectsText("");
    setFacSelectedClasses([]);
    setFacPassword(generateCampusPassword(currentInstitution.type === "COLLEGE" ? "ColFac" : "SchFac"));
    setShowAddForm(false);
  };

  const handleStartEditFaculty = (member: (typeof faculty)[number]) => {
    setEditingFacultyId(member.id);
    setEditSubjectsInput((member.assignedSubjects || []).join(", "));
    setEditClassesInput(member.assignedClassesOrCourses.join(", "));
    setEditPasswordInput(member.loginPassword || "CamFac@2026");
  };

  const handleSaveFacultyEdit = (facultyId: string) => {
    const subjects = editSubjectsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const classesList = editClassesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    updateFacultyAssignment(facultyId, {
      assignedSubjects: subjects,
      assignedClassesOrCourses: classesList,
      loginPassword: editPasswordInput.trim() || "CamFac@2026",
    });
    setBannerMessage(`Updated subjects, classes, and issued password for ${facultyId}.`);
    setEditingFacultyId(null);
  };

  const handleAssignSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenFaculty = faculty.find((f) => f.id === activeFacultyId);
    if (!chosenFaculty || !effectiveClassName || !schedSubject.trim()) return;

    const assigned = assignTimetableSlot({
      targetClassOrCourse: effectiveClassName,
      dayOfWeek: schedDay,
      periodNumber: schedPeriod,
      timeSlot: schedTimeSlot,
      subject: schedSubject.trim(),
      facultyId: chosenFaculty.id,
      facultyName: chosenFaculty.name,
      room: schedRoom.trim() || "Main Block",
      type: schedType,
    });

    setBannerMessage(
      `Assigned ${assigned.dayOfWeek} Period ${assigned.periodNumber} (${assigned.subject}) to ${assigned.facultyName} (${assigned.facultyId}) for ${assigned.targetClassOrCourse}.`
    );
  };

  return (
    <div className="space-y-6">
      {bannerMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between gap-3">
          <span className="font-medium">{bannerMessage}</span>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-[11px] underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 1. Faculty Directory, IDs & School/College Issued Credentials */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              Faculty IDs, Subject Assignments & Issued Login Credentials
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              View all CAM-FAC faculty IDs, assign subjects & classes, and issue or reset login passwords for {currentInstitution.name}.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowAllNetworkFaculty((prev) => !prev)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
            >
              {showAllNetworkFaculty ? "Current Campus Only" : `Show All (${faculty.length})`}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {showAddForm ? "Close Form" : "Add Faculty & Issue Password"}
            </button>
          </div>
        </div>

        {/* Add New Faculty Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateFaculty}
            className="p-4 rounded-xl bg-slate-950/70 border border-indigo-500/30 space-y-4"
          >
            <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
              Register New Faculty & Issue School/College Login Credentials
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={facName}
                  onChange={(e) => setFacName(e.target.value)}
                  placeholder="e.g. Dr. Neha Kulkarni"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Institutional Email *</label>
                <input
                  type="email"
                  required
                  value={facEmail}
                  onChange={(e) => setFacEmail(e.target.value)}
                  placeholder="neha.k@camconx.me"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Designation</label>
                <input
                  type="text"
                  value={facDesignation}
                  onChange={(e) => setFacDesignation(e.target.value)}
                  placeholder="e.g. Assistant Professor / PGT"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Department / Wing</label>
                <input
                  type="text"
                  value={facDept}
                  onChange={(e) => setFacDept(e.target.value)}
                  placeholder="e.g. Mathematics / Computer Science"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Assign Subjects (comma-separated)</label>
                <input
                  type="text"
                  value={facSubjectsText}
                  onChange={(e) => setFacSubjectsText(e.target.value)}
                  placeholder="e.g. Physics, Applied Math"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Issued Login Password *</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    required
                    value={facPassword}
                    onChange={(e) => setFacPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFacPassword(
                        generateCampusPassword(currentInstitution.type === "COLLEGE" ? "ColFac" : "SchFac")
                      )
                    }
                    className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </div>

            {campusClasses.length > 0 && (
              <div className="text-xs">
                <label className="text-slate-400 block mb-1.5">Assign Classes / Batches</label>
                <div className="flex flex-wrap gap-2">
                  {campusClasses.map((cls) => {
                    const checked = facSelectedClasses.includes(cls.name);
                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() =>
                          setFacSelectedClasses((prev) =>
                            checked ? prev.filter((item) => item !== cls.name) : [...prev, cls.name]
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg border text-xs transition ${
                          checked
                            ? "bg-indigo-600 border-indigo-500 text-white"
                            : "bg-slate-900 border-slate-800 text-slate-300"
                        }`}
                      >
                        {cls.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
              >
                Create Faculty ID & Issue Password
              </button>
            </div>
          </form>
        )}

        {/* Faculty Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleFaculty.map((member) => {
            const isRevealed = Boolean(revealedPasswords[member.id]);
            const isEditing = editingFacultyId === member.id;
            const currentPass = member.loginPassword || "CamFac@2026";

            return (
              <div
                key={member.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {member.id}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(member.id)}
                        className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1"
                        title="Copy Faculty ID"
                      >
                        {copiedId === member.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copiedId === member.id ? "Copied" : "Copy ID"}
                      </button>
                    </div>
                    <div className="font-bold text-sm text-white mt-1">{member.name}</div>
                    <div className="text-xs text-slate-400">
                      {member.designation} • {member.departmentOrWing}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">{member.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      isEditing ? setEditingFacultyId(null) : handleStartEditFaculty(member)
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 shrink-0"
                  >
                    {isEditing ? "Cancel" : "Edit / Assign"}
                  </button>
                </div>

                {/* School/College-issued Credentials Box */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-slate-400">Issued Password:</span>
                    <span className="font-mono font-semibold text-white truncate">
                      {isRevealed ? currentPass : "••••••••••"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedPasswords((prev) => ({
                        ...prev,
                        [member.id]: !prev[member.id],
                      }))
                    }
                    className="text-indigo-400 hover:text-indigo-300 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {isRevealed ? "Hide" : "Show"}
                  </button>
                </div>

                {!isEditing ? (
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-[11px] text-slate-400 block mb-1">
                        Assigned Subjects:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(member.assignedSubjects && member.assignedSubjects.length > 0
                          ? member.assignedSubjects
                          : ["Unassigned"]
                        ).map((sub, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-medium"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block mb-1">
                        Assigned Classes / Batches:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {member.assignedClassesOrCourses.map((cls, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]"
                          >
                            {cls}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-2 border-t border-slate-800 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">
                        Subjects (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={editSubjectsInput}
                        onChange={(e) => setEditSubjectsInput(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">
                        Classes / Batches (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={editClassesInput}
                        onChange={(e) => setEditClassesInput(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">
                        Reset School/College Issued Password
                      </label>
                      <input
                        type="text"
                        value={editPasswordInput}
                        onChange={(e) => setEditPasswordInput(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSaveFacultyEdit(member.id)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                    >
                      Save Subject & Credential Updates
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Subject-Wise & Timetable Schedule Assignment */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="border-b border-slate-800 pb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            Assign Subject-Wise Timetable & Class Schedule
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Assign a faculty member, subject, day, period, and room to a class/batch. Updates sync immediately to both the Faculty Workspace and Student Timetable.
          </p>
        </div>

        <form onSubmit={handleAssignSchedule} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Class / Batch *</label>
            <select
              value={effectiveClassName}
              onChange={(e) => {
                const nextName = e.target.value;
                setSchedClassName(nextName);
                const found = campusClasses.find((c) => c.name === nextName);
                if (found) {
                  setSchedRoom(found.roomNumber);
                  if (found.subjects[0]) setSchedSubject(found.subjects[0]);
                }
              }}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              {campusClasses.map((cls) => (
                <option key={cls.id} value={cls.name}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Day of Week *</label>
            <select
              value={schedDay}
              onChange={(e) => setSchedDay(e.target.value as TimetableSlot["dayOfWeek"])}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              {DAY_OPTIONS.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Period & Time *</label>
            <select
              value={schedPeriod}
              onChange={(e) => {
                const p = Number(e.target.value);
                setSchedPeriod(p);
                const preset = PERIOD_PRESETS.find((item) => item.period === p);
                if (preset) setSchedTimeSlot(preset.time);
              }}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              {PERIOD_PRESETS.map((p) => (
                <option key={p.period} value={p.period}>
                  Period {p.period} ({p.time})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Subject *</label>
            <input
              type="text"
              list="campus-class-subjects"
              required
              value={schedSubject}
              onChange={(e) => setSchedSubject(e.target.value)}
              placeholder="Enter or pick subject"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
            <datalist id="campus-class-subjects">
              {(activeSelectedClass?.subjects || []).map((sub) => (
                <option key={sub} value={sub} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Assign Faculty (ID) *</label>
            <select
              value={activeFacultyId}
              onChange={(e) => setSchedFacultyId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              {visibleFaculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Room / Lab *</label>
            <input
              type="text"
              required
              value={schedRoom}
              onChange={(e) => setSchedRoom(e.target.value)}
              placeholder="e.g. Hall B-204"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Session Type</label>
            <select
              value={schedType}
              onChange={(e) => setSchedType(e.target.value as TimetableSlot["type"])}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              <option value="Lecture">Lecture</option>
              <option value="Lab">Lab</option>
              <option value="Tutorial">Tutorial</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> Assign Schedule Slot
            </button>
          </div>
        </form>

        {/* Assigned Schedule List */}
        <div className="space-y-3 pt-2 border-t border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              Assigned Timetable Slots for {effectiveClassName} ({campusScheduleSlots.length})
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              <button
                type="button"
                onClick={() => setFilterScheduleDay("ALL")}
                className={`px-2 py-1 rounded text-[11px] font-semibold ${
                  filterScheduleDay === "ALL"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-950 text-slate-400 border border-slate-800"
                }`}
              >
                All Days
              </button>
              {DAY_OPTIONS.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setFilterScheduleDay(d.key)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold ${
                    filterScheduleDay === d.key
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-950 text-slate-400 border border-slate-800"
                  }`}
                >
                  {d.key}
                </button>
              ))}
            </div>
          </div>

          {campusScheduleSlots.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
              No custom timetable slots assigned for this filter yet. Use the form above to assign subjects and faculty to periods.
            </div>
          ) : (
            <div className="space-y-2">
              {campusScheduleSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-center shrink-0">
                      <div>{slot.dayOfWeek}</div>
                      <div className="text-[10px]">P{slot.periodNumber}</div>
                    </div>
                    <div>
                      <div className="font-bold text-white flex items-center gap-2">
                        <span>{slot.subject}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                          {slot.type}
                        </span>
                      </div>
                      <div className="text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {slot.timeSlot}
                        </span>
                        <span>•</span>
                        <span className="text-slate-200 font-medium">
                          {slot.facultyName} ({slot.facultyId})
                        </span>
                        <span>•</span>
                        <span>{slot.room}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTimetableSlot(slot.id)}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-[11px] font-semibold inline-flex items-center gap-1 self-start sm:self-auto"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
