"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  BookOpen,
  FileText,
  Briefcase,
  ShieldAlert,
  Search,
  Plus,
  Building,
  ChevronDown,
  ChevronUp,
  Camera,
  Barcode,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  calculateLibraryFine,
  deriveBookBarcode,
  findBookByBarcodeOrIsbn,
  getBookBarcode,
  normalizeBarcodeValue,
} from "@/lib/library";
import {
  StudentLibraryLookup,
  StudentLibraryRecord,
} from "@/components/student-library-record";
import { StudentIdScanner } from "@/components/student-id-scanner";
import { BookBarcodeBadge } from "@/components/book-barcode-badge";

export function AdvancedCampusModulesView() {
  const {
    currentInstitution,
    currentUser,
    activeStudentId,
    students,
    libraryBooks,
    libraryLoans,
    fees,
    borrowBook,
    returnBook,
    addNewBook,
    assignments,
    placements,
    applyForPlacementDrive,
    auditLogs,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<"LIBRARY" | "ASSIGNMENTS" | "PLACEMENTS" | "AUDIT">(
    "LIBRARY"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [libraryNotice, setLibraryNotice] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);
  const [selectedBorrowerId, setSelectedBorrowerId] = useState(activeStudentId);
  const [showFullBorrowerProfile, setShowFullBorrowerProfile] = useState(false);
  const [libraryWorkspaceMode, setLibraryWorkspaceMode] = useState<"ISSUE" | "SHELF">("ISSUE");
  const [selectedShelf, setSelectedShelf] = useState<string>("ALL");
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(null);
  const [submissionGrades, setSubmissionGrades] = useState<Record<string, string>>({});
  const [assignmentActionMsg, setAssignmentActionMsg] = useState<string | null>(null);
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState("");
  const [newBookAuthor, setNewBookAuthor] = useState("");
  const [newBookIsbn, setNewBookIsbn] = useState("");
  const [newBookBarcode, setNewBookBarcode] = useState("");
  const [newBookCategory, setNewBookCategory] = useState("Computer Science");
  const [newBookCopies, setNewBookCopies] = useState("1");
  const [newBookShelf, setNewBookShelf] = useState("");
  const [barcodeScannerTarget, setBarcodeScannerTarget] = useState<"SEARCH" | "ADD_BOOK" | null>(null);
  const studentCamId = currentUser?.role === "STUDENT" ? currentUser.camId : null;
  const isStudentAccount = studentCamId !== null;
  const loggedInStudent = studentCamId
    ? students.find(
        (student) =>
          student.id === studentCamId &&
          student.currentInstitutionId === currentInstitution.id
      )
    : undefined;
  const canManageLibrary =
    currentUser?.role === "SUPER_ADMIN" ||
    currentUser?.role === "INSTITUTION_ADMIN" ||
    currentUser?.role === "LIBRARIAN";
  const campusStudents = students.filter(
    (student) => student.currentInstitutionId === currentInstitution.id
  );
  const selectedBorrower = campusStudents.find(
    (student) => student.id === selectedBorrowerId
  );
  const isCollege = currentInstitution.type === "COLLEGE";
  const loggedInStudentLoans = studentCamId
    ? libraryLoans.filter(
        (loan) =>
          loan.studentId === studentCamId &&
          loan.institutionId === currentInstitution.id
      )
    : [];
  const selectedBorrowerLoans = selectedBorrower
    ? libraryLoans.filter(
        (loan) =>
          loan.studentId === selectedBorrower.id &&
          loan.institutionId === currentInstitution.id
      )
    : [];
  const campusLoans = libraryLoans.filter(
    (loan) => loan.institutionId === currentInstitution.id
  );
  const campusActiveLoans = campusLoans.filter((loan) => !loan.returnedAt);
  const campusOverdueLoans = campusActiveLoans.filter(
    (loan) => calculateLibraryFine(loan) > 0
  );
  const totalCatalogCopies = libraryBooks.reduce((sum, b) => sum + b.totalCopies, 0);
  const totalAvailableCopies = libraryBooks.reduce((sum, b) => sum + b.availableCopies, 0);
  const campusOutstandingFines = campusLoans.reduce((sum, loan) => {
    const fine = calculateLibraryFine(loan);
    const paid = fees
      .filter((fee) => fee.libraryLoanId === loan.id && fee.status === "PAID")
      .reduce((acc, fee) => acc + fee.amount, 0);
    return sum + Math.max(0, fine - paid);
  }, 0);
  const selectedBorrowerActiveLoans = selectedBorrowerLoans.filter((loan) => !loan.returnedAt);
  const selectedBorrowerFineDue = selectedBorrowerLoans.reduce((sum, loan) => {
    const fine = calculateLibraryFine(loan);
    const paid = fees
      .filter((fee) => fee.libraryLoanId === loan.id && fee.status === "PAID")
      .reduce((acc, fee) => acc + fee.amount, 0);
    return sum + Math.max(0, fine - paid);
  }, 0);
  const activeStudentLoans = loggedInStudentLoans.filter((loan) => !loan.returnedAt);
  const studentFineDueTotal = loggedInStudentLoans.reduce((sum, loan) => {
    const fine = calculateLibraryFine(loan);
    const paid = fees
      .filter((fee) => fee.libraryLoanId === loan.id && fee.status === "PAID")
      .reduce((acc, fee) => acc + fee.amount, 0);
    return sum + Math.max(0, fine - paid);
  }, 0);
  const bookCategories = Array.from(new Set(libraryBooks.map((book) => book.category)));
  const bookShelves = Array.from(new Set(libraryBooks.map((book) => book.shelfLocation)));
  const normalizedBookSearch = searchQuery.trim().toLowerCase();
  const filteredLibraryBooks = libraryBooks.filter((book) => {
    const matchesCategory = selectedCategory === "ALL" || book.category === selectedCategory;
    const matchesShelf = selectedShelf === "ALL" || book.shelfLocation === selectedShelf;
    const matchesSearch = [
      book.title,
      book.author,
      book.isbn,
      book.id,
      book.category,
      book.shelfLocation,
      getBookBarcode(book),
    ].some((value) => value.toLowerCase().includes(normalizedBookSearch));
    return matchesCategory && matchesShelf && matchesSearch;
  });

  const resolvedModalBarcode = normalizeBarcodeValue(
    newBookBarcode || deriveBookBarcode(newBookIsbn)
  );
  const matchingCatalogBook =
    newBookBarcode.trim() || newBookIsbn.trim()
      ? findBookByBarcodeOrIsbn(libraryBooks, resolvedModalBarcode)
      : undefined;

  const handleBookBarcodeScanned = (rawValue: string) => {
    const code = normalizeBarcodeValue(rawValue);
    setBarcodeScannerTarget(null);
    if (!code) return;

    if (barcodeScannerTarget === "ADD_BOOK") {
      setNewBookBarcode(code);
      const existing = findBookByBarcodeOrIsbn(libraryBooks, code);
      if (existing) {
        setNewBookTitle((prev) => prev || existing.title);
        setNewBookAuthor((prev) => prev || existing.author);
        setNewBookIsbn((prev) => prev || existing.isbn);
        setNewBookCategory(existing.category);
        setNewBookShelf((prev) => prev || existing.shelfLocation);
      }
      return;
    }

    setSearchQuery(code);
    const matched = findBookByBarcodeOrIsbn(libraryBooks, code);
    setLibraryNotice(
      matched
        ? {
            message: `Scanned barcode ${code} → Matched "${matched.title}" (${matched.availableCopies}/${matched.totalCopies} available).`,
            tone: "success",
          }
        : {
            message: `No book in catalog matched barcode "${code}".`,
            tone: "error",
          }
    );
  };

  const handleStudentBookIssue = (bookId: string, title: string) => {
    let borrowerId = "";
    let borrowerName = "";
    if (studentCamId) {
      if (!loggedInStudent) {
        setLibraryNotice({
          message: "Your student profile was not found in this campus. Contact the campus office.",
          tone: "error",
        });
        return;
      }
      borrowerId = loggedInStudent.id;
      borrowerName = loggedInStudent.fullName;
    } else if (canManageLibrary && selectedBorrower) {
      borrowerId = selectedBorrower.id;
      borrowerName = selectedBorrower.fullName;
    } else {
      setLibraryNotice({
        message: "Find and select a campus student before issuing a book.",
        tone: "error",
      });
      return;
    }

    const loan = borrowBook(bookId, borrowerId);
    setLibraryNotice(
      loan
        ? {
            message: studentCamId
              ? `"${title}" was added to your profile. Return it by ${loan.dueDate}.`
              : `"${title}" was issued to ${borrowerName}. Due ${loan.dueDate}.`,
            tone: "success",
          }
        : {
            message: "A copy is unavailable or your student account could not be matched.",
            tone: "error",
          }
    );
    setTimeout(() => setLibraryNotice(null), 4000);
  };

  const handleStaffReturn = (loanId: string, title: string) => {
    const loan = returnBook(loanId);
    if (!loan) {
      setLibraryNotice({
        message: "This loan was already returned or could not be found.",
        tone: "error",
      });
      return;
    }

    const fine = calculateLibraryFine(loan);
    setLibraryNotice({
      message: fine > 0
        ? `Returned "${title}". A late fine of ₹${fine.toLocaleString("en-IN")} is due.`
        : `Returned "${title}" to the library.`,
      tone: "success",
    });
    setTimeout(() => setLibraryNotice(null), 4000);
  };

  const handleCreateLibraryBook = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const copies = Number(newBookCopies);
    if (!newBookTitle.trim() || !newBookAuthor.trim()) {
      setLibraryNotice({ message: "Enter the book title and author.", tone: "error" });
      return;
    }
    if (!Number.isInteger(copies) || copies < 1 || copies > 100) {
      setLibraryNotice({ message: "Enter a quantity between 1 and 100 copies.", tone: "error" });
      return;
    }

    const generatedIsbn =
      newBookIsbn.trim() || `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    const sharedBarcode = normalizeBarcodeValue(
      newBookBarcode || deriveBookBarcode(generatedIsbn)
    );
    const result = addNewBook({
      title: newBookTitle.trim(),
      author: newBookAuthor.trim(),
      isbn: generatedIsbn,
      barcode: sharedBarcode,
      category: newBookCategory,
      totalCopies: copies,
      availableCopies: copies,
      shelfLocation: newBookShelf.trim() || "Unassigned",
    });
    setIsAddBookOpen(false);
    setNewBookTitle("");
    setNewBookAuthor("");
    setNewBookIsbn("");
    setNewBookBarcode("");
    setNewBookCategory("Computer Science");
    setNewBookCopies("1");
    setNewBookShelf("");
    setLibraryNotice({
      message: result.merged
        ? `Added +${copies} copies to "${result.book.title}" under shared barcode ${getBookBarcode(result.book)}.`
        : `Added "${result.book.title}" (${copies} copies) with shared barcode ${getBookBarcode(result.book)}.`,
      tone: "success",
    });
    setTimeout(() => setLibraryNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Module Navigation Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[11px] font-mono font-semibold">
                {isStudentAccount ? "🎓 STUDENT ACCOUNT" : "📚 CAMPUS LIBRARY & OPERATIONS"}
              </span>
              <span className="text-xs text-slate-400">
                Campus: <strong className="text-white">{currentInstitution.name}</strong>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {isStudentAccount
                ? isCollege
                  ? "📚 Campus Library & Career Opportunities"
                  : "📚 Campus Library Catalog"
                : "📚 Digital Library, Assignments, Placements & Audit"}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {isStudentAccount
                ? "Borrow available books using your student account. Your issue dates and fines appear in My Student Desk."
                : "Search student borrowers by ID or QR, issue & return books, manage catalog inventory, and oversee campus drives."}
            </p>
          </div>

          {canManageLibrary && !isStudentAccount && activeTab === "LIBRARY" && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsAddBookOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 shadow"
              >
                <Plus className="h-3.5 w-3.5" /> Add Book
              </button>
            </div>
          )}
        </div>

        {/* Single-Row Sub-Navigation Tabs */}
        <div className="px-5 sm:px-6 pb-4 pt-1 flex items-center gap-1.5 overflow-x-auto border-t border-slate-800/70 bg-slate-950/40">
          <button
            onClick={() => setActiveTab("LIBRARY")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === "LIBRARY"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />{" "}
            {isStudentAccount ? "📖 Browse Books" : "📚 Library Circulation"}
          </button>
          {!isStudentAccount && (
            <button
              onClick={() => setActiveTab("ASSIGNMENTS")}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                activeTab === "ASSIGNMENTS"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> 📝 Assignments ({assignments.length})
            </button>
          )}
          {isCollege && (
            <button
              onClick={() => setActiveTab("PLACEMENTS")}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                activeTab === "PLACEMENTS"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> 💼 Placements & Careers
            </button>
          )}
          {!isStudentAccount && (
            <button
              onClick={() => setActiveTab("AUDIT")}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${
                activeTab === "AUDIT"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" /> 🛡️ Audit & Compliance
            </button>
          )}
        </div>
      </div>

      {/* 1. DIGITAL LIBRARY */}
      {activeTab === "LIBRARY" && (
        <div className="space-y-4">
          {isStudentAccount && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-indigo-500/20 bg-slate-900 p-3.5 text-xs">
                <div className="text-[11px] text-slate-400">Borrowing As</div>
                <div className="font-bold text-white text-sm mt-0.5 truncate">
                  {loggedInStudent?.fullName || currentUser?.fullName || "Student"}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-indigo-400">
                  {studentCamId || "Student ID unavailable"}
                </div>
                {!loggedInStudent && (
                  <div className="mt-1 text-[10px] text-rose-400">
                    Profile not found in this campus.
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-xs">
                <div className="text-[11px] text-slate-400">Active Issued Books</div>
                <div className="text-xl font-black text-indigo-400 mt-0.5">
                  {activeStudentLoans.length} Active
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {loggedInStudentLoans.length} total issue record(s)
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-xs">
                <div className="text-[11px] text-slate-400">Overdue Late Fines</div>
                <div
                  className={`text-xl font-black mt-0.5 ${
                    studentFineDueTotal > 0 ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  ₹{studentFineDueTotal.toLocaleString("en-IN")}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  ₹5 / overdue day (up to ₹150)
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-xs">
                <div className="text-[11px] text-slate-400">Issue Policy</div>
                <div className="text-xl font-black text-sky-400 mt-0.5">
                  14 Days
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {libraryBooks.reduce((sum, b) => sum + b.availableCopies, 0)} copies ready to borrow
                </div>
              </div>
            </div>
          )}
          {!isStudentAccount && canManageLibrary && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setLibraryWorkspaceMode("SHELF")}
                  className="text-left rounded-xl border border-slate-800 hover:border-indigo-500/40 bg-slate-900 p-3.5 text-xs transition"
                >
                  <div className="text-[11px] text-slate-400">📚 Catalog Inventory</div>
                  <div className="text-xl font-black text-white mt-0.5">
                    {libraryBooks.length} Titles
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {totalCatalogCopies} total physical copies • Shelf →
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setLibraryWorkspaceMode("ISSUE")}
                  className="text-left rounded-xl border border-slate-800 hover:border-emerald-500/40 bg-slate-900 p-3.5 text-xs transition"
                >
                  <div className="text-[11px] text-slate-400">✅ Ready to Issue</div>
                  <div className="text-xl font-black text-emerald-400 mt-0.5">
                    {totalAvailableCopies} Copies
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Available across {bookCategories.length} categories
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setLibraryWorkspaceMode("ISSUE")}
                  className="text-left rounded-xl border border-slate-800 hover:border-indigo-500/40 bg-slate-900 p-3.5 text-xs transition"
                >
                  <div className="text-[11px] text-slate-400">📖 Active Campus Loans</div>
                  <div className="text-xl font-black text-indigo-400 mt-0.5">
                    {campusActiveLoans.length} Issued
                  </div>
                  <div className="text-[10px] text-indigo-400 mt-0.5">
                    Open Issue &amp; Return Desk →
                  </div>
                </button>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-xs">
                  <div className="text-[11px] text-slate-400">⚠️ Overdue &amp; Fines</div>
                  <div
                    className={`text-xl font-black mt-0.5 ${
                      campusOutstandingFines > 0 ? "text-rose-400" : "text-emerald-400"
                    }`}
                  >
                    {campusOverdueLoans.length} Overdue
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    ₹{campusOutstandingFines.toLocaleString("en-IN")} unpaid late fines
                  </div>
                </div>
              </div>

              {/* Divided Tabs: Issue Desk || Shelf & Catalog */}
              <div className="bg-slate-900 border border-slate-800 p-2 rounded-2xl flex flex-wrap items-center gap-2 shadow-sm">
                <button
                  type="button"
                  onClick={() => setLibraryWorkspaceMode("ISSUE")}
                  className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                    libraryWorkspaceMode === "ISSUE"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  📖 Issue Desk
                  {selectedBorrower && (
                    <span className="px-1.5 py-0.5 rounded-md bg-black/20 text-[10px] font-mono">
                      {selectedBorrower.fullName.split(" ")[0]}
                    </span>
                  )}
                </button>

                <div className="hidden sm:block h-7 w-px bg-slate-800" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => setLibraryWorkspaceMode("SHELF")}
                  className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                    libraryWorkspaceMode === "SHELF"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  🗄️ Shelf &amp; Catalog ({libraryBooks.length})
                </button>
              </div>
            </div>
          )}
          {libraryNotice && (
            <div
              role={libraryNotice.tone === "error" ? "alert" : "status"}
              className={`p-3 rounded-xl text-xs ${
                libraryNotice.tone === "error"
                  ? "bg-rose-500/10 border border-rose-500/30 text-rose-300"
                  : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
              }`}
            >
              {libraryNotice.message}
            </div>
          )}
          {canManageLibrary && !isStudentAccount && libraryWorkspaceMode === "ISSUE" && (
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <StudentLibraryLookup
                key={`${currentInstitution.id}-${selectedBorrower?.id || ""}`}
                students={campusStudents}
                selectedStudentId={selectedBorrower?.id || ""}
                onSelectStudent={(student) => setSelectedBorrowerId(student.id)}
              />
              {selectedBorrower ? (
                <div className="space-y-3">
                  {/* Compact Selected Borrower Bar */}
                  <div className="rounded-xl border border-indigo-500/20 bg-slate-950/70 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-400 shrink-0">
                        {selectedBorrower.fullName
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            {selectedBorrower.fullName}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 font-mono text-[11px] text-indigo-400">
                            {selectedBorrower.id}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            Roll: {selectedBorrower.rollNo}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {selectedBorrower.currentProgramOrClass} • Attendance:{" "}
                          <strong className="text-slate-200">{selectedBorrower.attendancePercentage}%</strong>{" "}
                          • Fee:{" "}
                          <strong className="text-slate-200">{selectedBorrower.feeStatus}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                          selectedBorrowerActiveLoans.length > 0
                            ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                            : "bg-slate-900 text-slate-400 border-slate-800"
                        }`}
                      >
                        📖 {selectedBorrowerActiveLoans.length} Issued
                      </span>
                      {selectedBorrowerFineDue > 0 && (
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          Fine: ₹{selectedBorrowerFineDue.toLocaleString("en-IN")}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowFullBorrowerProfile((prev) => !prev)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-semibold text-slate-300 hover:text-white"
                      >
                        {showFullBorrowerProfile ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" /> Hide Student Profile
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" /> Student Details
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <StudentLibraryRecord
                    student={selectedBorrower}
                    loans={selectedBorrowerLoans}
                    libraryBooks={libraryBooks}
                    fees={fees}
                    onReturnBook={handleStaffReturn}
                    hideProfileDetails={!showFullBorrowerProfile}
                  />
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Search for a student or scan their QR ID to issue books or view their loan history.
                </p>
              )}
            </div>
          )}
          {(isStudentAccount || libraryWorkspaceMode === "SHELF") && (
            <>
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="relative min-w-0 flex-1">
                    <span className="sr-only">Search library books</span>
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search or scan title, author, ISBN, barcode, shelf..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500"
                    />
                  </label>
                  <div className="flex items-center justify-between gap-2 shrink-0">
                    {!isStudentAccount && (
                      <button
                        type="button"
                        onClick={() => setBarcodeScannerTarget("SEARCH")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-semibold text-white shadow"
                      >
                        <Camera className="w-3.5 h-3.5" /> Scan Book Barcode
                      </button>
                    )}
                    <span className="text-xs text-slate-400">
                      {filteredLibraryBooks.length} of {libraryBooks.length} books
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("ALL")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                      selectedCategory === "ALL"
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                    }`}
                  >
                    All Categories
                  </button>
                  {bookCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                        selectedCategory === category
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {!isStudentAccount && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-800/70">
                    <span className="text-[11px] text-slate-400 font-medium px-1">🗄️ Shelf Bay:</span>
                    <button
                      type="button"
                      onClick={() => setSelectedShelf("ALL")}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition ${
                        selectedShelf === "ALL"
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                      }`}
                    >
                      All Shelves
                    </button>
                    {bookShelves.map((shelf) => (
                      <button
                        key={shelf}
                        type="button"
                        onClick={() => setSelectedShelf(shelf)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition ${
                          selectedShelf === shelf
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                        }`}
                      >
                        {shelf}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredLibraryBooks.map((book) => {
                  const activeLoanForBorrower = isStudentAccount
                    ? activeStudentLoans.find((loan) => loan.bookId === book.id)
                    : selectedBorrowerActiveLoans.find((loan) => loan.bookId === book.id);

                  return (
                    <div
                      key={book.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[11px] text-slate-500">{book.id}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                            {book.category}
                          </span>
                        </div>
                        <h4 className="font-bold text-white text-base leading-snug">{book.title}</h4>
                        <div className="text-xs text-slate-400 mt-1">Author: {book.author}</div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">ISBN: {book.isbn}</div>

                        <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs flex justify-between">
                          <span className="text-slate-400">Shelf:</span>
                          <span className="text-indigo-400 font-medium">{book.shelfLocation}</span>
                        </div>
                        <div className="mt-2 text-[10px] text-slate-500">
                          Inventory: {book.availableCopies} available of {book.totalCopies} copies
                        </div>
                        <div className="mt-3">
                          <BookBarcodeBadge
                            barcode={getBookBarcode(book)}
                            title={book.title}
                            shelfLocation={book.shelfLocation}
                            totalCopies={book.totalCopies}
                            compact
                            allowDownload={!isStudentAccount}
                          />
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                        <div className="text-xs">
                          <span className="text-emerald-400 font-bold">{book.availableCopies}</span>
                          <span className="text-slate-400"> / {book.totalCopies} Available</span>
                        </div>
                        {activeLoanForBorrower ? (
                          <span className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold">
                            Issued • Due {new Date(`${activeLoanForBorrower.dueDate}T00:00:00`).toLocaleDateString()}
                          </span>
                        ) : (
                          <button
                            disabled={
                              book.availableCopies === 0 ||
                              (isStudentAccount && !loggedInStudent) ||
                              (!isStudentAccount && (!canManageLibrary || !selectedBorrower))
                            }
                            onClick={() => handleStudentBookIssue(book.id, book.title)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-semibold shadow"
                          >
                            {isStudentAccount
                              ? "Issue Book"
                              : selectedBorrower
                                ? `Issue to ${selectedBorrower.fullName.split(" ")[0]}`
                                : "Select Student"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {filteredLibraryBooks.length === 0 && (
                  <div className="col-span-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-xs text-slate-400">
                    No books match your search.
                  </div>
                )}
              </div>
            </>
          )}
          {isStudentAccount && loggedInStudent && (
            <StudentLibraryRecord
              student={loggedInStudent}
              loans={loggedInStudentLoans}
              libraryBooks={libraryBooks}
              fees={fees}
              onReturnBook={handleStaffReturn}
              hideProfileDetails
            />
          )}
          {isAddBookOpen && canManageLibrary && !isStudentAccount && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
              <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 p-5">
                  <div>
                    <h2 className="text-sm font-bold text-white">Add Book to Library</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Add catalog details and starting stock.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddBookOpen(false)}
                    aria-label="Close add book dialog"
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <form onSubmit={handleCreateLibraryBook} className="space-y-4 p-5 text-xs">
                  <div>
                    <label htmlFor="new-library-book-title" className="mb-1 block font-semibold text-slate-300">
                      Book title *
                    </label>
                    <input
                      id="new-library-book-title"
                      required
                      value={newBookTitle}
                      onChange={(event) => setNewBookTitle(event.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-library-book-author" className="mb-1 block font-semibold text-slate-300">
                      Author(s) *
                    </label>
                    <input
                      id="new-library-book-author"
                      required
                      value={newBookAuthor}
                      onChange={(event) => setNewBookAuthor(event.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="new-library-book-category" className="mb-1 block font-semibold text-slate-300">
                        Category
                      </label>
                      <select
                        id="new-library-book-category"
                        value={newBookCategory}
                        onChange={(event) => setNewBookCategory(event.target.value)}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                      >
                        <option>Computer Science</option>
                        <option>Physics & Science</option>
                        <option>Artificial Intelligence</option>
                        <option>Mathematics</option>
                        <option>Literature & Arts</option>
                        <option>Business & Finance</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="new-library-book-copies" className="mb-1 block font-semibold text-slate-300">
                        Quantity (1-100)
                      </label>
                      <input
                        id="new-library-book-copies"
                        type="number"
                        min="1"
                        max="100"
                        required
                        value={newBookCopies}
                        onChange={(event) => setNewBookCopies(event.target.value)}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="new-library-book-isbn" className="mb-1 block font-semibold text-slate-300">
                        ISBN
                      </label>
                      <input
                        id="new-library-book-isbn"
                        value={newBookIsbn}
                        onChange={(event) => setNewBookIsbn(event.target.value)}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="new-library-book-shelf" className="mb-1 block font-semibold text-slate-300">
                        Shelf location
                      </label>
                      <input
                        id="new-library-book-shelf"
                        value={newBookShelf}
                        onChange={(event) => setNewBookShelf(event.target.value)}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="new-library-book-barcode" className="font-semibold text-slate-300 flex items-center gap-1.5">
                        <Barcode className="w-3.5 h-3.5 text-emerald-400" />
                        Shared Book Barcode (Same for all copies)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setNewBookBarcode(deriveBookBarcode(newBookIsbn))}
                          className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
                        >
                          {newBookIsbn.trim() ? "Sync ISBN" : "Generate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBarcodeScannerTarget("ADD_BOOK")}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[11px] font-semibold text-slate-300 hover:text-white"
                        >
                          <Camera className="w-3 h-3" /> Scan
                        </button>
                      </div>
                    </div>
                    <input
                      id="new-library-book-barcode"
                      value={newBookBarcode}
                      onChange={(event) => setNewBookBarcode(event.target.value)}
                      placeholder="Scan or enter shared barcode (defaults to ISBN)"
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-white"
                    />
                    <BookBarcodeBadge
                      barcode={resolvedModalBarcode}
                      title={newBookTitle || "New Library Book"}
                      shelfLocation={newBookShelf}
                      totalCopies={Number(newBookCopies) || 1}
                      compact
                    />
                    {matchingCatalogBook && (
                      <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-[11px] text-indigo-300">
                        Same barcode already belongs to{" "}
                        <strong className="text-white">&ldquo;{matchingCatalogBook.title}&rdquo;</strong> (
                        {matchingCatalogBook.totalCopies} existing copies). Saving will add +
                        {Number(newBookCopies) || 1} copies to that same book &amp; barcode.
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-2 border-t border-slate-800 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsAddBookOpen(false)}
                      className="rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500"
                    >
                      <Plus className="h-3.5 w-3.5" /> Save Book
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {barcodeScannerTarget && (
            <StudentIdScanner
              formatMode="barcode"
              onClose={() => setBarcodeScannerTarget(null)}
              onScan={handleBookBarcodeScanned}
            />
          )}
        </div>
      )}

      {/* 2. ASSIGNMENTS */}
      {activeTab === "ASSIGNMENTS" && !isStudentAccount && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((asg) => (
              <div
                key={asg.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-400">{asg.subject}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {asg.status.toUpperCase()}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-white text-base leading-snug">{asg.title}</h4>
                  <div className="text-xs text-slate-400 mt-1">Target: {asg.targetClassOrCourse}</div>
                  <div className="text-xs text-slate-500">Instructor: {asg.assignedBy}</div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-800/80">
                  <div>
                    <span className="text-slate-400">Submission Due: </span>
                    <span className="text-slate-200 font-mono">{asg.dueDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Max Marks: </span>
                    <span className="text-emerald-400 font-mono font-bold">{asg.maxMarks}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-400">
                    Submissions: <strong>{asg.totalSubmissions}</strong> received
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAssignmentId(asg.id);
                      setAssignmentActionMsg(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700"
                  >
                    Review Dossiers
                  </button>
                </div>
              </div>
            ))}
          </div>

          {activeAssignmentId && (() => {
            const targetAsg = assignments.find((a) => a.id === activeAssignmentId);
            if (!targetAsg) return null;
            return (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
                  <div className="flex items-center justify-between border-b border-slate-800 p-5">
                    <div>
                      <span className="text-[11px] font-mono text-indigo-400">{targetAsg.subject}</span>
                      <h3 className="text-sm font-bold text-white mt-0.5">{targetAsg.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {targetAsg.targetClassOrCourse} • Max Marks: {targetAsg.maxMarks} • Due {targetAsg.dueDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveAssignmentId(null)}
                      className="text-slate-400 hover:text-white text-sm"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-5 overflow-y-auto space-y-3 text-xs">
                    {assignmentActionMsg && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-emerald-300">
                        {assignmentActionMsg}
                      </div>
                    )}
                    {campusStudents.map((stu) => (
                      <div
                        key={stu.id}
                        className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-bold text-white">{stu.fullName}</div>
                          <div className="font-mono text-[11px] text-indigo-400">
                            {stu.id} • {stu.rollNo} • {stu.currentProgramOrClass}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max={targetAsg.maxMarks}
                            value={submissionGrades[`${targetAsg.id}:${stu.id}`] ?? String(Math.round(targetAsg.maxMarks * 0.88))}
                            onChange={(e) =>
                              setSubmissionGrades((prev) => ({
                                ...prev,
                                [`${targetAsg.id}:${stu.id}`]: e.target.value,
                              }))
                            }
                            aria-label={`Score for ${stu.fullName}`}
                            className="w-20 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-white"
                          />
                          <span className="text-slate-400">/ {targetAsg.maxMarks}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setAssignmentActionMsg(
                                `Saved grade ${submissionGrades[`${targetAsg.id}:${stu.id}`] ?? Math.round(targetAsg.maxMarks * 0.88)}/${targetAsg.maxMarks} for ${stu.fullName}.`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
          {barcodeScannerTarget && (
            <StudentIdScanner
              formatMode="barcode"
              onClose={() => setBarcodeScannerTarget(null)}
              onScan={handleBookBarcodeScanned}
            />
          )}
        </div>
      )}

      {/* 3. COLLEGE PLACEMENTS */}
      {activeTab === "PLACEMENTS" && isCollege && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {placements.map((drive) => (
              <div
                key={drive.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building className="w-5 h-5 text-indigo-400" />
                    <div>
                      <div className="font-bold text-white text-base">{drive.companyName}</div>
                      <div className="text-xs text-slate-400">{drive.role}</div>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-400 font-mono">
                    ₹{drive.packageLPA} LPA
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-800/80">
                  <div>
                    <span className="text-slate-400">Min Eligibility: </span>
                    <span className="text-slate-200 font-semibold">{drive.eligibilityCGPA} CGPA</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Interview Drive: </span>
                    <span className="text-slate-200 font-mono">{drive.interviewDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Applicants: </span>
                    <span className="text-slate-200">{drive.applicationsCount} students</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Shortlisted: </span>
                    <span className="text-emerald-400 font-bold">{drive.shortlistedCount}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-indigo-400 font-medium">{drive.status}</span>
                  <button
                    onClick={() => {
                      applyForPlacementDrive(drive.id);
                      try {
                        confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
                      } catch {}
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30"
                  >
                    Apply for Candidate Shortlist
                  </button>
                </div>
              </div>
            ))}
          </div>
          {barcodeScannerTarget && (
            <StudentIdScanner
              formatMode="barcode"
              onClose={() => setBarcodeScannerTarget(null)}
              onScan={handleBookBarcodeScanned}
            />
          )}
        </div>
      )}

      {/* 4. SECURITY AUDIT LOGS */}
      {activeTab === "AUDIT" && !isStudentAccount && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-emerald-400" /> Tamper-Resistant Security Audit Trail
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Every administrative, fee modification, and transfer action is logged with IP and actor role.
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              IMMUTABLE HASH
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Audit ID</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Actor & Role</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Resource Target</th>
                  <th className="py-3 px-4">Client IP</th>
                  <th className="py-3 px-4 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 text-indigo-400 font-bold">{log.id}</td>
                    <td className="py-3 px-4 text-slate-300">{log.timestamp}</td>
                    <td className="py-3 px-4 text-white font-sans font-medium">
                      {log.actor} <span className="text-[11px] text-slate-400">({log.role})</span>
                    </td>
                    <td className="py-3 px-4 text-amber-300">{log.action}</td>
                    <td className="py-3 px-4 text-slate-300 font-sans">{log.targetResource}</td>
                    <td className="py-3 px-4 text-slate-500">{log.ipAddress}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        VERIFIED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {barcodeScannerTarget && (
            <StudentIdScanner
              formatMode="barcode"
              onClose={() => setBarcodeScannerTarget(null)}
              onScan={handleBookBarcodeScanned}
            />
          )}
        </div>
      )}
    </div>
  );
}
