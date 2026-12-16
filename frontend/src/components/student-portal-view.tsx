"use client";

import React, { useRef, useState } from "react";
import { usePlatform } from "@/context/platform-context";
import { QRCodeSVG } from "qrcode.react";
import {
  GraduationCap,
  ShieldCheck,
  Calendar,
  Clock,
  BookOpen,
  Award,
  CheckCircle2,
  AlertCircle,
  FileText,
  CreditCard,
  ArrowRight,
  TrendingUp,
  Download,
  ExternalLink,
  Briefcase,
  Bus,
  Home,
  Check,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import confetti from "canvas-confetti";
import { calculateLibraryFine } from "@/lib/library";

export function StudentPortalView({
  onNavigateTab,
}: {
  onNavigateTab: (
    tab: "PLATFORM" | "DASHBOARD" | "ACADEMICS" | "PASSPORT" | "FEES" | "OPERATIONS" | "ADVANCED" | "SETTINGS" | "WEBSITE"
  ) => void;
}) {
  const {
    currentInstitution,
    students,
    activeStudentId,
    assignments,
    fees,
    libraryBooks,
    libraryLoans,
    transportRoutes,
    hostelBlocks,
    createLibraryFineInvoice,
  } = usePlatform();
  const [activeSubTab, setActiveSubTab] = useState<
    "ACADEMICS" | "TIMETABLE" | "HOMEWORK" | "FACILITIES" | "FINANCES"
  >("ACADEMICS");
  const [submittedAssignments, setSubmittedAssignments] = useState<Record<string, boolean>>({});
  const [selectedUploadAsg, setSelectedUploadAsg] = useState<string | null>(null);
  const studentQrCodeRef = useRef<SVGSVGElement>(null);

  const student = students.find((s) => s.id === activeStudentId) || students[0];
  const passport = student.academicPassport;
  const isCollege = currentInstitution.type === "COLLEGE";
  const modules = currentInstitution.modules;

  const studentAssignments = assignments;
  const studentFees = fees.filter((f) => f.studentId === student.id);
  const studentLibraryLoans = libraryLoans.filter((loan) => loan.studentId === student.id);

  const downloadStudentQrCode = () => {
    const svg = studentQrCodeRef.current;
    if (!svg) return;

    const qrBlob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml;charset=utf-8",
    });
    const downloadUrl = URL.createObjectURL(qrBlob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `${student.id}-qr.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  };

  const studentSchedule = [
    { time: "08:30 - 09:15 AM", subject: isCollege ? "Distributed Cloud Architectures" : "Mathematics (Linear Algebra)", faculty: "Prof. Rajeshwar Sen", room: "Hall B-204", status: "Completed" },
    { time: "09:20 - 10:05 AM", subject: isCollege ? "Deep Neural Networks & Computer Vision" : "Advanced Physics (Optics)", faculty: "Dr. Arvind Raghavan", room: "AI Lab 3", status: "Ongoing" },
    { time: "10:20 - 11:05 AM", subject: isCollege ? "Advanced Database Internals" : "Chemistry (Organic)", faculty: "Mrs. Meenakshi S.", room: "Science Wing 101", status: "Upcoming" },
    { time: "11:15 - 12:00 PM", subject: isCollege ? "Compiler Engineering & Lexing" : "English Literature", faculty: "Dr. Arvind Raghavan", room: "Hall B-204", status: "Upcoming" },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Student Banner - Personalized for Learner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={student.avatar}
              alt={student.fullName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/50 shadow-xl"
            />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Student Learner
                </span>
                <span className="font-mono text-xs text-indigo-400 font-bold">
                  {student.id}
                </span>
                <span className="text-xs text-slate-400">
                  • Roll: {student.rollNo}
                </span>
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                {student.fullName}
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                {student.currentProgramOrClass} • {student.currentInstitutionName}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-start md:self-auto">
            <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 p-2.5">
              <div className="rounded-lg bg-white p-1.5">
                <QRCodeSVG
                  ref={studentQrCodeRef}
                  value={student.id}
                  size={88}
                  level="M"
                  marginSize={4}
                  title={`QR code for student ${student.id}`}
                />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-white">Student QR ID</p>
                <p className="max-w-32 text-[10px] leading-relaxed text-slate-400">
                  Scan to look up this student
                </p>
                <button
                  type="button"
                  onClick={downloadStudentQrCode}
                  className="flex items-center gap-1 text-[10px] font-semibold text-indigo-300 hover:text-indigo-200"
                >
                  <Download className="h-3 w-3" /> Download QR
                </button>
              </div>
            </div>
            <button
              onClick={() => onNavigateTab("PASSPORT")}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition"
            >
              <ShieldCheck className="w-4 h-4" />
              My Academic Passport
            </button>
          </div>
        </div>

        {/* Essential Student Status Strip - Only what student needs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[11px] text-slate-400">Attendance Rate</div>
            <div className="text-xl font-black text-emerald-400 mt-0.5">
              {student.attendancePercentage}%
            </div>
            <div className="text-[10px] text-slate-500">{student.attendanceSummary.presentDays} of {student.attendanceSummary.totalDays} Days Present</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[11px] text-slate-400">Grade / CGPA</div>
            <div className="text-xl font-black text-indigo-400 mt-0.5">
              {student.overallGradeOrCGPA}
            </div>
            <div className="text-[10px] text-slate-500">Term Ranking: Top 5%</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[11px] text-slate-400">Pending Dues</div>
            <div className={`text-xl font-black mt-0.5 ${student.feeDueAmount > 0 ? "text-amber-400" : "text-emerald-400"}`}>
              {student.feeDueAmount > 0 ? `₹${student.feeDueAmount.toLocaleString()}` : "Fully Cleared"}
            </div>
            <div className="text-[10px] text-slate-500">{student.feeStatus}</div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <div className="text-[11px] text-slate-400">Homework Submissions</div>
            <div className="text-xl font-black text-sky-400 mt-0.5">
              {studentAssignments.length} Assigned
            </div>
            <div className="text-[10px] text-slate-500">2 Due this week</div>
          </div>
        </div>
      </div>

      {/* Student Sub-Tabs - Clean & Focused on Student Needs */}
      <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab("ACADEMICS")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "ACADEMICS" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          My Courses & Marks
        </button>
        <button
          onClick={() => setActiveSubTab("TIMETABLE")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "TIMETABLE" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          Class Timetable
        </button>
        <button
          onClick={() => setActiveSubTab("HOMEWORK")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "HOMEWORK" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          Homework & Assignments
        </button>
        <button
          onClick={() => setActiveSubTab("FACILITIES")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "FACILITIES" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          My Facilities (Bus / Hostel / Library)
        </button>
        <button
          onClick={() => setActiveSubTab("FINANCES")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            activeSubTab === "FINANCES" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          }`}
        >
          Fee Invoices & Receipts
        </button>
      </div>

      {/* SUBTAB: Academics & Marks */}
      {activeSubTab === "ACADEMICS" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-white mb-4">Current Term Marks & Assessments</h2>
              <div className="space-y-3">
                {student.academicScores.map((score, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sm text-white">{score.subject}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Internal Test: <span className="text-slate-200">{score.internal}/30</span> • Exam: <span className="text-slate-200">{score.exam}/70</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-emerald-400 text-sm">
                        {score.total} / 100
                      </div>
                      <div className="text-[10px] text-slate-400">{score.grade}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                Verified Digital Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {passport.verifiedSkills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium"
                  >
                    {sk}
                  </span>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 text-xs text-slate-400">
                Permanent Identity: <span className="text-white font-mono">{student.id}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-indigo-300">
              <p className="font-semibold mb-1">Campus Exam Notice</p>
              Autonomous examination hall tickets are available for digital download in your Academic Passport.
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: Timetable */}
      {activeSubTab === "TIMETABLE" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-bold text-white mb-1">Daily Timetable & Classroom Allocation</h2>
          <p className="text-xs text-slate-400 mb-4">Classroom venues, subject teachers, and period times.</p>

          <div className="space-y-3">
            {studentSchedule.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">{item.subject}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{item.time}</span>
                      <span>•</span>
                      <span className="text-slate-300 font-medium">{item.faculty}</span>
                      <span>•</span>
                      <span>{item.room}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                      item.status === "Completed"
                        ? "bg-slate-800 text-slate-400"
                        : item.status === "Ongoing"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse"
                        : "bg-indigo-500/10 text-indigo-300"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: Homework */}
      {activeSubTab === "HOMEWORK" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Active Homework & Assignments</h2>
          <div className="space-y-3">
            {studentAssignments.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{a.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono">
                      {a.maxMarks} Pts
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                    <span>{a.subject}</span>
                    <span>•</span>
                    <span>Due: {a.dueDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {submittedAssignments[a.id] ? (
                    <span className="px-3.5 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold text-xs flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-400" /> Submitted (Grading In-Progress)
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        setSubmittedAssignments((prev) => ({ ...prev, [a.id]: true }));
                        try {
                          confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
                        } catch (e) {}
                        alert(`Homework "${a.title}" submitted successfully to course faculty! Stored cryptographically in your academic repository.`);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow flex items-center gap-1.5"
                    >
                      <UploadCloud className="w-3.5 h-3.5" /> Submit Solution PDF
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: Student Facilities - Only What Student Needs */}
      {activeSubTab === "FACILITIES" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Transport Card */}
          {modules.fleetTransport ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
                  <Bus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">My Bus Route</h3>
                  <p className="text-xs text-slate-400">GPS live tracking enabled</p>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Route Number:</span>
                  <span className="font-bold text-white">Route #12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Bus Plate:</span>
                  <span className="font-mono text-indigo-300">DL-01-AB-4491</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pickup Stop:</span>
                  <span className="text-white">Sector 14 Main Gate</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Morning Pickup:</span>
                  <span className="text-emerald-400 font-semibold">07:45 AM</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-5 text-center text-xs text-slate-500">
              <Bus className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Campus Fleet Transport not opted for this term.
            </div>
          )}

          {/* Hostel Card */}
          {modules.residentialHostel ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Home className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Hostel Residence</h3>
                  <p className="text-xs text-slate-400">Boarding & Mess Pass</p>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Block Name:</span>
                  <span className="font-bold text-white">Aryabhata Block (East)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Room Allocated:</span>
                  <span className="font-mono text-emerald-400 font-bold">Room 304 - Bed B</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Resident Warden:</span>
                  <span className="text-white">Dr. K. S. Murthy</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Night Curfew:</span>
                  <span className="text-amber-400 font-semibold">09:30 PM</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-5 text-center text-xs text-slate-500">
              <Home className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Day Scholar Student (Hostel module inactive).
            </div>
          )}

          {/* Library Card */}
          {modules.digitalLibrary ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Digital Library Pass</h3>
                  <p className="text-xs text-slate-400">Books borrowed & catalog</p>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs space-y-2">
                <div className="text-slate-400 text-[11px]">
                  My book issue history ({studentLibraryLoans.length})
                </div>
                <p className="text-[10px] text-slate-500">
                  Late fine: ₹5 per overdue day, up to ₹150 per book.
                </p>
                {studentLibraryLoans.length === 0 ? (
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-400">
                    No books have been issued to you yet.
                  </div>
                ) : (
                  studentLibraryLoans.map((loan) => {
                    const book = libraryBooks.find((item) => item.id === loan.bookId);
                    const fine = calculateLibraryFine(loan);
                    const paidFine = fees
                      .filter((fee) => fee.libraryLoanId === loan.id && fee.status === "PAID")
                      .reduce((total, fee) => total + fee.amount, 0);
                    const fineDue = Math.max(0, fine - paidFine);

                    return (
                      <div key={loan.id} className="p-2 rounded bg-slate-900 border border-slate-800 space-y-1.5">
                        <div className="font-bold text-white">{book?.title || "Library book"}</div>
                        <div className="text-[10px] text-slate-400">Issue ID: {loan.id}</div>
                        <div className="text-[10px] text-slate-400">
                          Issued: {new Date(`${loan.issuedAt}T00:00:00`).toLocaleDateString()}
                          {" · "}Due: {new Date(`${loan.dueDate}T00:00:00`).toLocaleDateString()}
                        </div>
                        {loan.returnedAt && (
                          <div className="text-[10px] text-slate-400">
                            Returned: {new Date(loan.returnedAt).toLocaleDateString()}
                          </div>
                        )}
                        <div className={`text-[10px] font-semibold ${fineDue > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                          {loan.returnedAt ? "Returned" : fine > 0 ? "Overdue" : "On loan"}
                          {fine > 0 && (
                            <>
                              {" · "}
                              {fineDue > 0
                                ? `Fine due: ₹${fineDue.toLocaleString("en-IN")}`
                                : "Fine paid"}
                            </>
                          )}
                        </div>
                        {fineDue > 0 && (
                          <button
                            onClick={() => {
                              createLibraryFineInvoice(loan.id);
                              onNavigateTab("FEES");
                            }}
                            className="mt-1 px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-semibold"
                          >
                            Pay Fine
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
                <button
                  onClick={() => onNavigateTab("ADVANCED")}
                  className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-400 font-medium text-xs transition"
                >
                  Browse Campus Library Catalog
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-5 text-center text-xs text-slate-500">
              <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Campus Library offline.
            </div>
          )}
        </div>
      )}

      {/* SUBTAB: Finances */}
      {activeSubTab === "FINANCES" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">My Fee Invoices & Receipts</h2>
              <p className="text-xs text-slate-400">Download fee vouchers and view payment status.</p>
            </div>
            <button
              onClick={() => onNavigateTab("FEES")}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <CreditCard className="w-3.5 h-3.5" /> Pay Tuition Online
            </button>
          </div>

          <div className="space-y-3">
            {studentFees.map((fee) => (
              <div
                key={fee.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-sm text-white">{fee.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Invoice: <span className="font-mono text-slate-300">{fee.id}</span> • Due Date: {fee.dueDate}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-white text-sm">
                    ₹{fee.amount.toLocaleString()}
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      fee.status === "PAID"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-rose-500/20 text-rose-400"
                    }`}
                  >
                    {fee.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
