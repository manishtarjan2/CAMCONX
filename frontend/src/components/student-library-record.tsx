"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  BadgeCheck,
  Barcode,
  BookCopy,
  BookOpen,
  ChevronDown,
  ChevronUp,
  CircleDollarSign,
  Search,
} from "lucide-react";
import type { FeeTransaction, LibraryBook, LibraryLoan, StudentRecord } from "@/types/campus";
import { calculateLibraryFine } from "@/lib/library";
import { StudentIdScanner } from "@/components/student-id-scanner";

export function StudentLibraryLookup({
  students,
  selectedStudentId,
  onSelectStudent,
}: {
  students: StudentRecord[];
  selectedStudentId: string;
  onSelectStudent: (student: StudentRecord) => void;
}) {
  const selectedStudent = students.find((student) => student.id === selectedStudentId);
  const [query, setQuery] = useState(selectedStudent?.id || "");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const matches = normalizedQuery
    ? students.filter((student) =>
        student.id.toLowerCase().includes(normalizedQuery) ||
        student.fullName.toLowerCase().includes(normalizedQuery) ||
        student.rollNo.toLowerCase().includes(normalizedQuery)
      )
    : [];
  const showResults =
    normalizedQuery.length > 0 &&
    normalizedQuery !== selectedStudent?.id.toLowerCase();

  const selectStudent = (student: StudentRecord) => {
    setQuery(student.id);
    setError(null);
    onSelectStudent(student);
  };

  const findStudent = () => {
    if (!normalizedQuery) {
      setError("Enter a student name, CAM ID, or roll number.");
      return;
    }

    if (matches.length === 1) {
      selectStudent(matches[0]);
    } else if (matches.length > 1) {
      setError("More than one student matched. Choose the correct student below.");
    } else {
      setError(`No student matching "${query.trim()}" was found in this campus.`);
    }
  };

  const handleScan = (value: string) => {
    setScannerOpen(false);
    const scannedId = value.trim().toUpperCase();
    const student = students.find((record) => record.id.toUpperCase() === scannedId);
    if (!student) {
      setError(`Student ID "${scannedId}" was not found in this campus.`);
      return;
    }

    selectStudent(student);
  };

  return (
    <div className="space-y-2">
      <label htmlFor="student-library-search" className="block text-xs font-semibold text-slate-300">
        Search student by name, ID, or roll number
      </label>
      <div className="flex min-w-0 items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <input
            id="student-library-search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") findStudent();
            }}
            placeholder="e.g. Aarav Sharma or CAM-STU-00045821"
            className="w-full pl-3 pr-12 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs font-mono"
          />
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            title="Scan Student ID Barcode / QR"
            aria-label="Scan Student ID Barcode"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition flex items-center gap-1 text-[11px]"
          >
            <span aria-hidden="true">📷</span>
            <Barcode className="h-3.5 w-3.5" />
          </button>
        </div>
        <button
          type="button"
          onClick={findStudent}
          className="shrink-0 rounded-lg bg-slate-800 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 flex items-center justify-center gap-1.5 sm:px-3"
        >
          <Search className="h-3.5 w-3.5" /> Find Student
        </button>
      </div>
      {showResults && matches.length > 0 && (
        <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-700 bg-slate-950 p-1">
          {matches.slice(0, 8).map((student) => (
            <button
              type="button"
              key={student.id}
              onClick={() => selectStudent(student)}
              className="w-full rounded-md px-3 py-2 text-left text-xs hover:bg-slate-800"
            >
              <span className="font-semibold text-white">{student.fullName}</span>
              <span className="ml-2 font-mono text-indigo-300">{student.id}</span>
              <span className="ml-2 text-slate-400">{student.rollNo}</span>
            </button>
          ))}
          {matches.length > 8 && (
            <p className="px-3 py-2 text-[10px] text-slate-500">
              Showing 8 of {matches.length} results. Refine your search.
            </p>
          )}
        </div>
      )}
      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
      {scannerOpen && (
        <StudentIdScanner
          onClose={() => setScannerOpen(false)}
          onScan={handleScan}
        />
      )}
    </div>
  );
}

export function StudentLibraryRecord({
  student,
  loans,
  libraryBooks,
  fees,
  onReturnBook,
  hideProfileDetails = false,
  onToggleProfileDetails,
  children,
}: {
  student: StudentRecord;
  loans: LibraryLoan[];
  libraryBooks: LibraryBook[];
  fees: FeeTransaction[];
  onReturnBook?: (loanId: string, title: string) => void;
  hideProfileDetails?: boolean;
  onToggleProfileDetails?: () => void;
  children?: ReactNode;
}) {
  const sortedLoans = [...loans].sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
  const formatDate = (date: string) =>
    new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString();

  const activeLoansCount = sortedLoans.filter((loan) => !loan.returnedAt).length;
  const studentInitials = student.fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const fineSummary = sortedLoans.reduce(
    (acc, loan) => {
      const fine = calculateLibraryFine(loan);
      const paid = fees
        .filter((fee) => fee.libraryLoanId === loan.id && fee.status === "PAID")
        .reduce((total, fee) => total + fee.amount, 0);
      acc.totalFine += fine;
      acc.paidFine += Math.min(fine, paid);
      acc.dueFine += Math.max(0, fine - paid);
      return acc;
    },
    { totalFine: 0, paidFine: 0, dueFine: 0 }
  );

  return (
    <section className="space-y-2 sm:space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-2.5 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 items-start gap-2 sm:gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-400/20 bg-indigo-500/10 text-[10px] font-bold text-indigo-300 sm:h-10 sm:w-10 sm:rounded-xl sm:text-xs">
            {studentInitials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className="text-xs font-bold text-white sm:text-sm">
                {hideProfileDetails ? "Library Record" : "Student Profile & Library Record"}
              </h2>
              <span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-indigo-300">
                Student
              </span>
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] sm:mt-1 sm:text-[11px]">
              <span className="font-semibold text-white">{student.fullName}</span>
              <span className="font-mono text-indigo-300">{student.id}</span>
              <span className="text-slate-400">Roll {student.rollNo}</span>
              <span className="text-slate-400">{student.currentProgramOrClass}</span>
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1 text-[9px] sm:mt-2 sm:gap-1.5 sm:text-[10px]">
              <span className="rounded-full border border-sky-400/20 bg-sky-500/10 px-1.5 py-0.5 text-sky-300 sm:px-2">
                Attendance {student.attendancePercentage}%
              </span>
              <span className={`rounded-full border px-2 py-0.5 ${
                student.feeStatus === "PAID"
                  ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-400/20 bg-amber-500/10 text-amber-300"
              }`}>
                Fee {student.feeStatus}
              </span>
              <span className="text-slate-500">Late fee ₹5/day · max ₹150</span>
            </div>
          </div>
        </div>
        {onToggleProfileDetails && (
          <button
            type="button"
            aria-expanded={!hideProfileDetails}
            onClick={onToggleProfileDetails}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-[11px] font-semibold text-slate-300 transition hover:border-indigo-500/40 hover:text-white"
          >
            {hideProfileDetails ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {hideProfileDetails ? "Details" : "Hide details"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-4 gap-1 text-[8px] sm:gap-2 sm:text-[10px]">
        <div className="flex min-w-0 flex-col items-start gap-1 rounded-lg border border-slate-800 bg-slate-950/50 px-1.5 py-1.5 sm:flex-row sm:items-center sm:gap-2.5 sm:rounded-xl sm:px-3 sm:py-2.5">
          <BookOpen className="h-3 w-3 shrink-0 text-indigo-300 sm:h-4 sm:w-4" />
          <div className="min-w-0">
            <div className="leading-tight text-slate-400">Books on loan</div>
            <div className="mt-0.5 text-[9px] font-mono font-bold text-white sm:text-[10px]">{activeLoansCount} active</div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1 rounded-lg border border-slate-800 bg-slate-950/50 px-1.5 py-1.5 sm:flex-row sm:items-center sm:gap-2.5 sm:rounded-xl sm:px-3 sm:py-2.5">
          <BookCopy className="h-3 w-3 shrink-0 text-slate-300 sm:h-4 sm:w-4" />
          <div className="min-w-0">
            <div className="leading-tight text-slate-400">Total issues</div>
            <div className="mt-0.5 text-[9px] font-mono font-bold text-slate-200 sm:text-[10px]">{sortedLoans.length} records</div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1 rounded-lg border border-slate-800 bg-slate-950/50 px-1.5 py-1.5 sm:flex-row sm:items-center sm:gap-2.5 sm:rounded-xl sm:px-3 sm:py-2.5">
          <CircleDollarSign className={`h-3 w-3 shrink-0 sm:h-4 sm:w-4 ${
            fineSummary.dueFine > 0 ? "text-rose-400" : "text-emerald-400"
          }`} />
          <div className="min-w-0">
            <div className="leading-tight text-slate-400">Late charges due</div>
            <div className={`mt-0.5 text-[9px] font-mono font-bold sm:text-[10px] ${
              fineSummary.dueFine > 0 ? "text-rose-400" : "text-emerald-400"
            }`}>₹{fineSummary.dueFine.toLocaleString("en-IN")}</div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1 rounded-lg border border-slate-800 bg-slate-950/50 px-1.5 py-1.5 sm:flex-row sm:items-center sm:gap-2.5 sm:rounded-xl sm:px-3 sm:py-2.5">
          <BadgeCheck className="h-3 w-3 shrink-0 text-emerald-400 sm:h-4 sm:w-4" />
          <div className="min-w-0">
            <div className="leading-tight text-slate-400">Charges paid</div>
            <div className="mt-0.5 text-[9px] font-mono font-bold text-emerald-400 sm:text-[10px]">₹{fineSummary.paidFine.toLocaleString("en-IN")}</div>
          </div>
        </div>
      </div>

      {!hideProfileDetails && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {[
            ["Student", student.fullName],
            ["CAM Student ID", student.id],
            ["Roll Number", student.rollNo],
            ["Class / Program", student.currentProgramOrClass],
            ["Campus", student.currentInstitutionName],
            ["Enrollment", student.enrollmentStatus],
            ["Attendance", `${student.attendancePercentage}%`],
            ["Grade / CGPA", student.overallGradeOrCGPA],
            ["Fee Status", `${student.feeStatus} · ₹${student.feeDueAmount.toLocaleString("en-IN")} due`],
            ["Email", student.email],
            ["Phone", student.phone],
            ["Guardian", student.parentName],
            ["Guardian Phone", student.parentPhone],
            ["Date of Birth", student.dob],
            ["Gender", student.gender],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0 rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-[10px] text-slate-500">{label}</div>
              <div className="mt-1 break-words font-medium text-slate-200">{value}</div>
            </div>
          ))}
        </div>
      )}

      {children}

      <div className="space-y-2 border-t border-slate-800 pt-2 sm:pt-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-indigo-300" />
          <h3 className="text-xs font-bold text-white">Book issues</h3>
        </div>
        {sortedLoans.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-950/30 px-2.5 py-2.5 sm:gap-3 sm:px-3 sm:py-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800/80 text-slate-400 sm:h-9 sm:w-9">
              <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-300">No book issues yet</p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Issued books and their return status will appear here.
              </p>
            </div>
          </div>
        ) : (
          sortedLoans.map((loan) => {
            const book = libraryBooks.find((item) => item.id === loan.bookId);
            const title = book?.title || "Library book";
            const fine = calculateLibraryFine(loan);
            const paidFine = fees
              .filter((fee) => fee.libraryLoanId === loan.id && fee.status === "PAID")
              .reduce((total, fee) => total + fee.amount, 0);
            const fineDue = Math.max(0, fine - paidFine);
            const finePaymentStatus = fine === 0
              ? "No fine due"
              : fineDue > 0
                ? `₹${paidFine.toLocaleString("en-IN")} paid · ₹${fineDue.toLocaleString("en-IN")} unpaid`
                : "Fine paid";

            return (
              <div
                key={loan.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3"
              >
                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-white">{title}</div>
                  <div className="text-[10px] text-slate-400">Issue ID: {loan.id}</div>
                  <div className="text-[10px] text-slate-400">
                    Issued {formatDate(loan.issuedAt)} · Due {formatDate(loan.dueDate)}
                    {loan.returnedAt && ` · Returned ${formatDate(loan.returnedAt)}`}
                  </div>
                  <div className={`text-[10px] font-semibold ${fineDue > 0 ? "text-rose-300" : "text-emerald-300"}`}>
                    {loan.returnedAt ? "Returned" : fine > 0 ? "Overdue" : "On loan"}
                    {fine > 0 && ` · Fine ₹${fine.toLocaleString("en-IN")}`}
                    {` · ${finePaymentStatus}`}
                  </div>
                </div>
                {!loan.returnedAt && onReturnBook && (
                  <button
                    type="button"
                    onClick={() => onReturnBook(loan.id, title)}
                    className="rounded-lg border border-amber-400 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm transition"
                  >
                    Return Book
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
