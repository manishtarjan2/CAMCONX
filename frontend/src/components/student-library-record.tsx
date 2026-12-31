"use client";

import { useState } from "react";
import { Barcode, Search } from "lucide-react";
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
      <div className="flex flex-col sm:flex-row gap-2">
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
          className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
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
}: {
  student: StudentRecord;
  loans: LibraryLoan[];
  libraryBooks: LibraryBook[];
  fees: FeeTransaction[];
  onReturnBook?: (loanId: string, title: string) => void;
  hideProfileDetails?: boolean;
}) {
  const sortedLoans = [...loans].sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
  const formatDate = (date: string) =>
    new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString();

  const activeLoansCount = sortedLoans.filter((loan) => !loan.returnedAt).length;
  const returnedLoansCount = sortedLoans.length - activeLoansCount;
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
    <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-white">
            {hideProfileDetails ? "Books on Loan & Late Charges" : "Student Profile, Loans & Late Charges"}
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {student.fullName} ({student.id}) • ₹5/day overdue rate (cap ₹150)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold">
            {activeLoansCount} On Loan
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-300">
            {returnedLoansCount} Returned
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border font-semibold ${
              fineSummary.dueFine > 0
                ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
            }`}
          >
            Charges Due: ₹{fineSummary.dueFine.toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      {/* Compact Books Loan & Charges Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2">
          <div className="text-[10px] text-slate-400">Books on Loan</div>
          <div className="font-bold text-white font-mono mt-0.5">{activeLoansCount} Active</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2">
          <div className="text-[10px] text-slate-400">Total Issues</div>
          <div className="font-bold text-slate-200 font-mono mt-0.5">{sortedLoans.length} Records</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2">
          <div className="text-[10px] text-slate-400">Late Charges Due</div>
          <div
            className={`font-bold font-mono mt-0.5 ${
              fineSummary.dueFine > 0 ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            ₹{fineSummary.dueFine.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2">
          <div className="text-[10px] text-slate-400">Charges Paid</div>
          <div className="font-bold text-emerald-400 font-mono mt-0.5">
            ₹{fineSummary.paidFine.toLocaleString("en-IN")}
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

      <div className={`space-y-2 ${hideProfileDetails ? "" : "border-t border-slate-800 pt-4"}`}>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white">Book Issues ({sortedLoans.length})</h3>
          <span className="text-[10px] text-slate-400">
            {sortedLoans.filter((loan) => !loan.returnedAt).length} currently on loan
          </span>
        </div>
        {sortedLoans.length === 0 ? (
          <p className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-400">
            No book issue history for this student.
          </p>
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
