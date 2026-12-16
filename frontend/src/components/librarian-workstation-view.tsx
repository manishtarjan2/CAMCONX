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
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Sparkles,
  Tag,
  Building,
  UserCheck,
} from "lucide-react";
import confetti from "canvas-confetti";
import { calculateLibraryFine } from "@/lib/library";
import {
  StudentLibraryLookup,
  StudentLibraryRecord,
} from "@/components/student-library-record";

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
  const [newCategory, setNewCategory] = useState("Computer Science");
  const [newCopies, setNewCopies] = useState("10");
  const [newShelf, setNewShelf] = useState("Bay 3 / Rack A");

  // Circulation quick issue state
  const [issueStudentCamId, setIssueStudentCamId] = useState(campusStudents[0]?.id || "");
  const [actionNotice, setActionNotice] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);
  const selectedStudent = campusStudents.find((student) => student.id === issueStudentCamId);
  const availableBooks = libraryBooks.filter((book) => book.availableCopies > 0);
  const [selectedBookForIssue, setSelectedBookForIssue] = useState(
    availableBooks[0]?.id || ""
  );
  const selectedBook = libraryBooks.find((book) => book.id === selectedBookForIssue);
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
  const filteredBooks = libraryBooks.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn.includes(searchQuery) ||
      book.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "ALL" || book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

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

  const handleIssueBook = (bookId: string, title: string) => {
    const loan = borrowBook(bookId, issueStudentCamId);
    if (!loan) {
      showActionNotice("Select a valid campus student and check that a copy is available.", "error");
      return;
    }
    const student = campusStudents.find((item) => item.id === issueStudentCamId);
    showActionNotice(
      `Issued "${title}" to ${student?.fullName || issueStudentCamId}. Due ${loan.dueDate}.`
    );
    try {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
    } catch (e) {}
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

    const copies = parseInt(newCopies) || 5;
    addNewBook({
      title: newTitle.trim(),
      author: newAuthor.trim(),
      isbn: newIsbn.trim() || `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      category: newCategory,
      totalCopies: copies,
      availableCopies: copies,
      shelfLocation: newShelf.trim() || "Bay 1 / Rack A",
    });

    setIsAddBookModalOpen(false);
    setNewTitle("");
    setNewAuthor("");
    setNewIsbn("");
    showActionNotice(`Added "${newTitle}" to the library catalog.`);
    try {
      confetti({ particleCount: 40, spread: 60 });
    } catch (e) {}
    setTimeout(() => setActionNotice(null), 3000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Librarian Header */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/30 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-medium flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> LIBRARIAN INCHARGE WORKSTATION
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {currentInstitution.name}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Campus Library & Circulation Console
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1">
              Dedicated inventory catalog, ISBN lookup, real-time book issue/return circulation, and shelf location management.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="space-y-1.5">
              <label htmlFor="library-campus-select" className="text-[11px] font-semibold text-slate-400">
                Library campus
              </label>
              <select
                id="library-campus-select"
                value={currentInstitution.id}
                onChange={(event) => handleCampusChange(event.target.value)}
                className="w-full sm:max-w-xs px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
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
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition shrink-0"
            >
              <Plus className="w-4 h-4" /> Add New Book to Catalog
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
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative shadow-sm">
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
            {categories.length - 1} Subject Categories
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Total Volume Stock</span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight font-mono">
            {totalCopies} Copies
          </div>
          <div className="text-[11px] text-sky-400 mt-1">Physical hardcovers in stacks</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative shadow-sm">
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
            Active 14-day loan circulation
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative shadow-sm">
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
            {Math.round((totalAvailable / (totalCopies || 1)) * 100)}% Available for issue
          </div>
        </div>
      </div>

      {/* Search and Category Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Search catalog by title, author, ISBN, or shelf location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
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

      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end gap-3">
          <div className="flex-1 space-y-2">
            <StudentLibraryLookup
              key={`${currentInstitution.id}-${issueStudentCamId}`}
              students={campusStudents}
              selectedStudentId={issueStudentCamId}
              onSelectStudent={(student) => setIssueStudentCamId(student.id)}
            />
          </div>
          <div className="space-y-2 lg:w-72">
            <label htmlFor="library-issue-student" className="text-xs font-semibold text-slate-300">
              Or select a campus student
            </label>
            <select
              id="library-issue-student"
              value={campusStudents.some((student) => student.id === issueStudentCamId) ? issueStudentCamId : ""}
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs">
            <div>
              <div className="text-slate-400">Student</div>
              <div className="mt-1 font-semibold text-white">{selectedStudent.fullName}</div>
            </div>
            <div>
              <div className="text-slate-400">CAM ID / Roll</div>
              <div className="mt-1 font-mono text-emerald-300">{selectedStudent.id}</div>
              <div className="text-slate-300">{selectedStudent.rollNo}</div>
            </div>
            <div>
              <div className="text-slate-400">Class / Program</div>
              <div className="mt-1 text-slate-200">{selectedStudent.currentProgramOrClass}</div>
            </div>
            <div>
              <div className="text-slate-400">Enrollment</div>
              <div className="mt-1 text-slate-200">{selectedStudent.enrollmentStatus}</div>
            </div>
            <div className="col-span-2 md:col-span-4 flex flex-col sm:flex-row sm:items-end gap-2 border-t border-emerald-500/20 pt-3">
              <div className="flex-1 space-y-1.5">
                <label htmlFor="student-issue-book" className="text-slate-400">
                  Issue a book to {selectedStudent.fullName}
                </label>
                <select
                  id="student-issue-book"
                  value={selectedBookForIssue}
                  onChange={(event) => setSelectedBookForIssue(event.target.value)}
                  disabled={availableBooks.length === 0}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                >
                  {libraryBooks.length === 0 || availableBooks.length === 0 ? (
                    <option value="">No books available</option>
                  ) : (
                    libraryBooks.map((book) => (
                      <option key={book.id} value={book.id} disabled={book.availableCopies === 0}>
                        {book.title} ({book.availableCopies} available)
                      </option>
                    ))
                  )}
                </select>
              </div>
              <button
                type="button"
                disabled={!selectedStudent || !selectedBook || selectedBook.availableCopies === 0}
                onClick={() => {
                  if (selectedBook && selectedBook.availableCopies > 0) {
                    handleIssueBook(selectedBook.id, selectedBook.title);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold"
              >
                Issue Book to Student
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
        />
      )}

      {/* Library Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBooks.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-500 text-xs">
            No library books match your search query or category filter.
          </div>
        ) : (
          filteredBooks.map((book) => {
            const isOutOfStock = book.availableCopies <= 0;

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
                </div>

                {/* Circulation Operations: Issue & Return Buttons */}
                <div className="pt-2 flex items-center gap-2 border-t border-slate-800/60">
                  <button
                    disabled={isOutOfStock || !campusStudents.some((student) => student.id === issueStudentCamId)}
                    onClick={() => handleIssueBook(book.id, book.title)}
                    className={`flex-1 py-2 px-3 rounded-xl font-semibold text-xs transition flex items-center justify-center gap-1.5 ${
                      isOutOfStock || !campusStudents.some((student) => student.id === issueStudentCamId)
                        ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {isOutOfStock ? "All Issued" : "Issue Book"}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add New Book Modal */}
      {isAddBookModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
            <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Add New Book to Catalog</h3>
                  <p className="text-[11px] text-slate-400">Expand institutional library stock</p>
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
    </div>
  );
}
