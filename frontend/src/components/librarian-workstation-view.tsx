"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  BookOpen,
  Search,
  Plus,
  CheckCircle,
  Clock,
  Bookmark,
  Layers,
  AlertCircle,
  Tag,
  ChevronDown,
  ChevronUp,
  RotateCcw,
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

export function LibrarianWorkstationView() {
  const {
    institutions,
    currentInstitution,
    selectInstitution,
    libraryBooks,
    libraryLoans,
    students,
    fees,
    borrowBook,
    returnBook,
    addNewBook,
  } = usePlatform();
  const campusStudents = students.filter(
    (student) => student.currentInstitutionId === currentInstitution.id
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);

  // New book form state
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newIsbn, setNewIsbn] = useState("");
  const [newBarcode, setNewBarcode] = useState("");
  const [newCategory, setNewCategory] = useState("Computer Science");
  const [newCopies, setNewCopies] = useState("10");
  const [newShelf, setNewShelf] = useState("Bay 3 / Rack A");
  const [barcodeScannerTarget, setBarcodeScannerTarget] = useState<"SEARCH" | "ADD_BOOK" | null>(null);

  // Circulation quick issue state
  const [issueStudentCamId, setIssueStudentCamId] = useState(campusStudents[0]?.id || "");
  const [showFullBorrowerProfile, setShowFullBorrowerProfile] = useState(false);
  const [workspaceView, setWorkspaceView] = useState<"ISSUE" | "SHELF">("ISSUE");
  const [selectedShelf, setSelectedShelf] = useState<string>("ALL");
  const [actionNotice, setActionNotice] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);
  const selectedStudent = campusStudents.find((student) => student.id === issueStudentCamId) || campusStudents[0];
  const availableBooks = libraryBooks.filter((book) => book.availableCopies > 0);
  const [selectedBookForIssue, setSelectedBookForIssue] = useState(
    availableBooks[0]?.id || ""
  );
  const effectiveSelectedBookId = availableBooks.some(
    (book) => book.id === selectedBookForIssue
  )
    ? selectedBookForIssue
    : availableBooks[0]?.id || "";
  const selectedBook = libraryBooks.find((book) => book.id === effectiveSelectedBookId);
  const showActionNotice = (message: string, tone: "success" | "error" = "success") => {
    setActionNotice({ message, tone });
  };

  const handleCampusChange = (institutionId: string) => {
    const firstCampusStudent = students.find(
      (student) => student.currentInstitutionId === institutionId
    );
    selectInstitution(institutionId);
    setIssueStudentCamId(firstCampusStudent?.id || "");
    setActionNotice(null);
  };

  // Filter books
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredBooks = libraryBooks.filter((book) => {
    const matchesSearch =
      !normalizedSearch ||
      book.title.toLowerCase().includes(normalizedSearch) ||
      book.author.toLowerCase().includes(normalizedSearch) ||
      book.isbn.toLowerCase().includes(normalizedSearch) ||
      book.id.toLowerCase().includes(normalizedSearch) ||
      book.shelfLocation.toLowerCase().includes(normalizedSearch) ||
      getBookBarcode(book).toLowerCase().includes(normalizedSearch);

    const matchesCategory =
      selectedCategory === "ALL" || book.category === selectedCategory;
    const matchesShelf =
      selectedShelf === "ALL" || book.shelfLocation === selectedShelf;

    return matchesSearch && matchesCategory && matchesShelf;
  });

  const shelfLocations = [
    "ALL",
    ...Array.from(new Set(libraryBooks.map((b) => b.shelfLocation))),
  ];

  const resolvedModalBarcode = normalizeBarcodeValue(
    newBarcode || deriveBookBarcode(newIsbn)
  );
  const matchingCatalogBook =
    newBarcode.trim() || newIsbn.trim()
      ? findBookByBarcodeOrIsbn(libraryBooks, resolvedModalBarcode)
      : undefined;

  const handleBookBarcodeScanned = (rawValue: string) => {
    const code = normalizeBarcodeValue(rawValue);
    setBarcodeScannerTarget(null);
    if (!code) return;

    if (barcodeScannerTarget === "ADD_BOOK") {
      setNewBarcode(code);
      const existing = findBookByBarcodeOrIsbn(libraryBooks, code);
      if (existing) {
        setNewTitle((prev) => prev || existing.title);
        setNewAuthor((prev) => prev || existing.author);
        setNewIsbn((prev) => prev || existing.isbn);
        setNewCategory(existing.category);
        setNewShelf((prev) => prev || existing.shelfLocation);
      }
      return;
    }

    setSearchQuery(code);
    const matched = findBookByBarcodeOrIsbn(libraryBooks, code);
    if (matched) {
      if (matched.availableCopies > 0) {
        setSelectedBookForIssue(matched.id);
      }
      showActionNotice(
        `Scanned barcode ${code} → Matched "${matched.title}" (${matched.availableCopies}/${matched.totalCopies} available).`
      );
    } else {
      showActionNotice(`No book in catalog matched barcode "${code}".`, "error");
    }
  };

  const categories = [
    "ALL",
    ...Array.from(new Set(libraryBooks.map((b) => b.category))),
  ];

  const totalCopies = libraryBooks.reduce((acc, b) => acc + b.totalCopies, 0);
  const totalAvailable = libraryBooks.reduce((acc, b) => acc + b.availableCopies, 0);
  const activeLoans = libraryLoans.filter(
    (loan) => loan.institutionId === currentInstitution.id && !loan.returnedAt
  );
  const selectedStudentLoans = selectedStudent
    ? libraryLoans.filter(
        (loan) =>
          loan.institutionId === currentInstitution.id &&
          loan.studentId === selectedStudent.id
      )
    : [];
  const totalIssued = activeLoans.length;
  const overdueLoans = activeLoans.filter((loan) => calculateLibraryFine(loan) > 0);
  const selectedStudentActiveLoans = selectedStudentLoans.filter((loan) => !loan.returnedAt);
  const selectedStudentFineDue = selectedStudentLoans.reduce((sum, loan) => {
    const fine = calculateLibraryFine(loan);
    const paid = fees
      .filter((fee) => fee.libraryLoanId === loan.id && fee.status === "PAID")
      .reduce((acc, fee) => acc + fee.amount, 0);
    return sum + Math.max(0, fine - paid);
  }, 0);

  const handleIssueBook = (bookId: string, title: string) => {
    const targetStudentId = selectedStudent?.id || "";
    const loan = borrowBook(bookId, targetStudentId);
    if (!loan) {
      showActionNotice("Select a valid campus student and check that a copy is available.", "error");
      return;
    }
    showActionNotice(
      `Issued "${title}" to ${selectedStudent?.fullName || targetStudentId}. Due ${loan.dueDate}.`
    );
    try {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
    } catch {}
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleReturnBook = (loanId: string, title: string) => {
    const loan = returnBook(loanId);
    if (!loan) {
      showActionNotice("This loan has already been returned or could not be found.", "error");
      return;
    }
    const fine = calculateLibraryFine(loan);
    showActionNotice(
      fine > 0
        ? `Returned "${title}". A late fine of ₹${fine.toLocaleString("en-IN")} is due.`
        : `Returned "${title}" back to library inventory.`
    );
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAuthor.trim()) return;

    const copies = parseInt(newCopies, 10) || 5;
    const generatedIsbn =
      newIsbn.trim() || `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    const sharedBarcode = normalizeBarcodeValue(
      newBarcode || deriveBookBarcode(generatedIsbn)
    );
    const result = addNewBook({
      title: newTitle.trim(),
      author: newAuthor.trim(),
      isbn: generatedIsbn,
      barcode: sharedBarcode,
      category: newCategory,
      totalCopies: copies,
      availableCopies: copies,
      shelfLocation: newShelf.trim() || "Bay 1 / Rack A",
    });

    setIsAddBookModalOpen(false);
    setNewTitle("");
    setNewAuthor("");
    setNewIsbn("");
    setNewBarcode("");
    showActionNotice(
      result.merged
        ? `Added +${copies} copies to "${result.book.title}" under shared barcode ${getBookBarcode(result.book)}.`
        : `Added "${result.book.title}" (${copies} copies) with shared barcode ${getBookBarcode(result.book)}.`
    );
    try {
      confetti({ particleCount: 40, spread: 60 });
    } catch {}
    setTimeout(() => setActionNotice(null), 4000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Librarian Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500" />
        <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-medium flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> 📚 LIBRARIAN INCHARGE WORKSTATION
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {currentInstitution.name}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              📚 Campus Library & Circulation Console
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1">
              Look up students by ID or QR, issue & return books, manage catalog stock, and track overdue fines.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-3 shrink-0">
            <div className="space-y-1">
              <label htmlFor="library-campus-select" className="text-[11px] font-semibold text-slate-400 block">
                🏫 Library Campus
              </label>
              <select
                id="library-campus-select"
                value={currentInstitution.id}
                onChange={(event) => handleCampusChange(event.target.value)}
                className="w-full sm:max-w-xs px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
              >
                {institutions
                  .filter((institution) => institution.status === "ACTIVE")
                  .map((institution) => (
                    <option key={institution.id} value={institution.id}>
                      {institution.displayName} ({institution.type})
                    </option>
                  ))}
              </select>
            </div>
            <button
              onClick={() => setIsAddBookModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow flex items-center gap-1.5 transition shrink-0"
            >
              <Plus className="w-4 h-4" /> Add Book
            </button>
          </div>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionNotice && (
        <div
          role={actionNotice.tone === "error" ? "alert" : "status"}
          className={`p-3 rounded-xl text-xs flex items-center justify-between animate-fadeIn ${
            actionNotice.tone === "error"
              ? "bg-rose-500/10 border border-rose-500/30 text-rose-300"
              : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {actionNotice.tone === "error" ? (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-400" />
            )}
            <span>{actionNotice.message}</span>
          </div>
          <button
            onClick={() => setActionNotice(null)}
            className="text-slate-400 hover:text-white text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Telemetry Stat Cards for Library Only */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setWorkspaceView("SHELF")}
          className="text-left bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-5 rounded-2xl relative shadow-sm transition"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Total Catalog Titles</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {libraryBooks.length} Titles
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">
            {categories.length - 1} Subject Categories • View Shelf →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setWorkspaceView("SHELF")}
          className="text-left bg-slate-900 border border-slate-800 hover:border-sky-500/40 p-5 rounded-2xl relative shadow-sm transition"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Total Volume Stock</span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight font-mono">
            {totalCopies} Copies
          </div>
          <div className="text-[11px] text-sky-400 mt-1">
            {shelfLocations.length - 1} physical shelf bays
          </div>
        </button>

        <button
          type="button"
          onClick={() => setWorkspaceView("ISSUE")}
          className="text-left bg-slate-900 border border-slate-800 hover:border-amber-500/40 p-5 rounded-2xl relative shadow-sm transition"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Currently Issued to Students</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-400 tracking-tight font-mono">
            {totalIssued} Issued
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {overdueLoans.length > 0
              ? `${overdueLoans.length} overdue • Open Issue Desk →`
              : "Active 14-day circulation • Open Issue Desk →"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setWorkspaceView("ISSUE")}
          className="text-left bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-5 rounded-2xl relative shadow-sm transition"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Available on Shelves</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Bookmark className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight font-mono">
            {totalAvailable} Ready
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">
            {Math.round((totalAvailable / (totalCopies || 1)) * 100)}% Available • Go to Issue Desk →
          </div>
        </button>
      </div>

      {/* Divided Mode Tabs: Issue Desk || Shelf & Catalog */}
      <div className="bg-slate-900 border border-slate-800 p-2 rounded-2xl flex flex-wrap items-center gap-2 shadow-sm">
        <button
          type="button"
          onClick={() => setWorkspaceView("ISSUE")}
          className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
            workspaceView === "ISSUE"
              ? "bg-emerald-600 text-white shadow"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          📖 Issue Desk
          {selectedStudent && (
            <span className="px-1.5 py-0.5 rounded-md bg-black/20 text-[10px] font-mono">
              {selectedStudent.fullName.split(" ")[0]}
            </span>
          )}
        </button>

        <div className="hidden sm:block h-7 w-px bg-slate-800" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setWorkspaceView("SHELF")}
          className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
            workspaceView === "SHELF"
              ? "bg-emerald-600 text-white shadow"
              : "text-slate-400 hover:text-white hover:bg-slate-800/60"
          }`}
        >
          <Layers className="w-4 h-4" />
          🗄️ Shelf &amp; Catalog ({libraryBooks.length})
        </button>
      </div>

      {workspaceView === "ISSUE" && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-end gap-3">
              <div className="flex-1 space-y-2">
                <StudentLibraryLookup
                  key={`${currentInstitution.id}-${selectedStudent?.id || ""}`}
                  students={campusStudents}
                  selectedStudentId={selectedStudent?.id || ""}
                  onSelectStudent={(student) => setIssueStudentCamId(student.id)}
                />
              </div>
              <div className="space-y-2 lg:w-72">
                <label htmlFor="library-issue-student" className="text-xs font-semibold text-slate-300 block">
                  Or select a campus student
                </label>
                <select
                  id="library-issue-student"
                  value={selectedStudent?.id || ""}
                  onChange={(event) => {
                    setIssueStudentCamId(event.target.value);
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                >
                  <option value="">Select a student</option>
                  {campusStudents.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.fullName} ({student.id})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedStudent && (
              <div className="rounded-xl border border-emerald-500/20 bg-slate-950/70 p-3.5 text-xs space-y-3">
                {/* Single Clean Selected Borrower Summary Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
                      {selectedStudent.fullName
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {selectedStudent.fullName}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 font-mono text-[11px] text-emerald-400">
                          {selectedStudent.id}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          Roll: {selectedStudent.rollNo}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {selectedStudent.currentProgramOrClass} • Enrollment:{" "}
                        <strong className="text-slate-200">{selectedStudent.enrollmentStatus}</strong>{" "}
                        • Fee: <strong className="text-slate-200">{selectedStudent.feeStatus}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                        selectedStudentActiveLoans.length > 0
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-slate-900 text-slate-400 border-slate-800"
                      }`}
                    >
                      📖 {selectedStudentActiveLoans.length} Issued
                    </span>
                    {selectedStudentFineDue > 0 && (
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        Fine: ₹{selectedStudentFineDue.toLocaleString("en-IN")}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowFullBorrowerProfile((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-semibold text-slate-300 hover:text-white"
                    >
                      {showFullBorrowerProfile ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" /> Hide Full Profile
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" /> Full Student Details
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Quick Book Issue Bar */}
                <div className="flex flex-col sm:flex-row sm:items-end gap-2 border-t border-slate-800 pt-3">
                  <div className="flex-1 space-y-1">
                    <label htmlFor="student-issue-book" className="text-[11px] font-semibold text-slate-400 block">
                      Quick issue a book to {selectedStudent.fullName}
                    </label>
                    <select
                      id="student-issue-book"
                      value={effectiveSelectedBookId}
                      onChange={(event) => setSelectedBookForIssue(event.target.value)}
                      disabled={availableBooks.length === 0}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                    >
                      {libraryBooks.length === 0 || availableBooks.length === 0 ? (
                        <option value="">No books available</option>
                      ) : (
                        libraryBooks.map((book) => (
                          <option key={book.id} value={book.id} disabled={book.availableCopies === 0}>
                            {book.title} • [{getBookBarcode(book)}] ({book.availableCopies} available)
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBarcodeScannerTarget("SEARCH")}
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:text-white text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Camera className="w-3.5 h-3.5 text-emerald-400" /> Scan Barcode
                  </button>
                  <button
                    type="button"
                    disabled={!selectedStudent || !selectedBook || selectedBook.availableCopies === 0}
                    onClick={() => {
                      if (selectedBook && selectedBook.availableCopies > 0) {
                        handleIssueBook(selectedBook.id, selectedBook.title);
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold shadow shrink-0"
                  >
                    📖 Issue Book to Student
                  </button>
                </div>
              </div>
            )}
          </div>

          {selectedStudent && (
            <StudentLibraryRecord
              student={selectedStudent}
              loans={selectedStudentLoans}
              libraryBooks={libraryBooks}
              fees={fees}
              onReturnBook={handleReturnBook}
              hideProfileDetails={!showFullBorrowerProfile}
            />
          )}
        </div>
      )}

      {workspaceView === "SHELF" && (
        <div className="space-y-4">
          {/* Shelf & Category Filter Toolbar */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto lg:flex-1">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search or scan title, author, ISBN, barcode, or shelf..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchQuery.trim()) {
                        const matched = findBookByBarcodeOrIsbn(libraryBooks, searchQuery);
                        if (matched) {
                          if (matched.availableCopies > 0) setSelectedBookForIssue(matched.id);
                          showActionNotice(
                            `Matched barcode ${getBookBarcode(matched)} → "${matched.title}"`
                          );
                        }
                      }
                    }}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setBarcodeScannerTarget("SEARCH")}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 shadow"
                >
                  <Camera className="w-3.5 h-3.5" /> Scan Book Barcode
                </button>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0">
                <span className="text-[11px] text-slate-400 font-medium px-1 shrink-0">Category:</span>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition shrink-0 ${
                      selectedCategory === cat
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Shelf Location Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-800/70">
              <span className="text-[11px] text-slate-400 font-medium px-1 shrink-0">🗄️ Shelf Bay:</span>
              {shelfLocations.map((shelf) => (
                <button
                  key={shelf}
                  type="button"
                  onClick={() => setSelectedShelf(shelf)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition shrink-0 ${
                    selectedShelf === shelf
                      ? "bg-indigo-600 text-white shadow"
                      : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
                  }`}
                >
                  {shelf === "ALL" ? "All Shelves" : shelf}
                </button>
              ))}
            </div>
          </div>

          {/* Library Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.length === 0 ? (
              <div className="col-span-full py-12 text-center bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-500 text-xs">
                No library books match your search query, shelf bay, or category filter.
              </div>
            ) : (
              filteredBooks.map((book) => {
                const isOutOfStock = book.availableCopies <= 0;
                const activeLoanForSelected = selectedStudentActiveLoans.find(
                  (loan) => loan.bookId === book.id
                );

                return (
                  <div
                    key={book.id}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-sm transition"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                          {book.id}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                          {book.category}
                        </span>
                      </div>

                      <h3 className="font-bold text-white text-base leading-snug">
                        {book.title}
                      </h3>
                      <div className="text-xs text-slate-300 mt-1">Author: {book.author}</div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        ISBN: {book.isbn}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                        <div className="text-slate-400 flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Shelf: <strong className="text-white font-mono">{book.shelfLocation}</strong></span>
                        </div>
                        <div className="font-mono">
                          <span
                            className={`font-bold ${
                              isOutOfStock ? "text-rose-400" : "text-emerald-400"
                            }`}
                          >
                            {book.availableCopies}
                          </span>
                          <span className="text-slate-500"> / {book.totalCopies} Available</span>
                        </div>
                      </div>

                      <div className="mt-3">
                        <BookBarcodeBadge
                          barcode={getBookBarcode(book)}
                          title={book.title}
                          shelfLocation={book.shelfLocation}
                          totalCopies={book.totalCopies}
                          compact
                          allowDownload
                        />
                      </div>
                    </div>

                    {/* Circulation Operations: Issue & Return Buttons */}
                    <div className="pt-2 flex items-center gap-2 border-t border-slate-800/60">
                      {activeLoanForSelected ? (
                        <button
                          type="button"
                          onClick={() => handleReturnBook(activeLoanForSelected.id, book.title)}
                          className="flex-1 py-2 px-3 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 border border-amber-400 shadow-sm transition flex items-center justify-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Return ({selectedStudent?.fullName.split(" ")[0]})
                        </button>
                      ) : (
                        <button
                          disabled={isOutOfStock || !selectedStudent}
                          onClick={() => handleIssueBook(book.id, book.title)}
                          className={`flex-1 py-2 px-3 rounded-xl font-semibold text-xs transition flex items-center justify-center gap-1.5 ${
                            isOutOfStock || !selectedStudent
                              ? "bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed"
                              : "bg-emerald-600 hover:bg-emerald-500 text-white shadow"
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          {isOutOfStock
                            ? "All Issued"
                            : selectedStudent
                              ? `Issue to ${selectedStudent.fullName.split(" ")[0]}`
                              : "Select Student"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Add New Book Modal */}
      {isAddBookModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 max-h-[92vh] overflow-y-auto">
            <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Add New Book to Catalog</h3>
                  <p className="text-[11px] text-slate-400">
                    All copies of the same book share one barcode
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddBookModalOpen(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBook} className="p-6 space-y-3.5 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Book Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Operating System Concepts"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Author(s) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Abraham Silberschatz, Peter Baer Galvin"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Physics & Science">Physics & Science</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Literature & Arts">Literature & Arts</option>
                    <option value="Business & Finance">Business & Finance</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Quantity (Copies)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newCopies}
                    onChange={(e) => setNewCopies(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">ISBN Number</label>
                  <input
                    type="text"
                    placeholder="978-0131873254"
                    value={newIsbn}
                    onChange={(e) => setNewIsbn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Shelf Location</label>
                  <input
                    type="text"
                    placeholder="Bay 2 / Rack C"
                    value={newShelf}
                    onChange={(e) => setNewShelf(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="librarian-book-barcode" className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <Barcode className="w-3.5 h-3.5 text-emerald-400" />
                    Shared Book Barcode (Same for all copies)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNewBarcode(deriveBookBarcode(newIsbn))}
                      className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
                    >
                      {newIsbn.trim() ? "Sync ISBN" : "Generate"}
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
                  id="librarian-book-barcode"
                  type="text"
                  placeholder="Scan or enter shared barcode (defaults to ISBN)"
                  value={newBarcode}
                  onChange={(e) => setNewBarcode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                />
                <BookBarcodeBadge
                  barcode={resolvedModalBarcode}
                  title={newTitle || "New Library Book"}
                  shelfLocation={newShelf}
                  totalCopies={parseInt(newCopies, 10) || 1}
                  compact
                />
                {matchingCatalogBook && (
                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-[11px] text-indigo-300">
                    Same barcode already belongs to{" "}
                    <strong className="text-white">&ldquo;{matchingCatalogBook.title}&rdquo;</strong> (
                    {matchingCatalogBook.totalCopies} existing copies). Saving will add +
                    {parseInt(newCopies, 10) || 1} copies to that same book &amp; barcode.
                  </div>
                )}
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddBookModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-600/30 flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Save Book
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
  );
}
