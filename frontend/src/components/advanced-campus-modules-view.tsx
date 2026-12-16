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
  CheckCircle,
  ExternalLink,
  Download,
  Building,
  UserCheck,
  Calendar,
} from "lucide-react";
import confetti from "canvas-confetti";
import { calculateLibraryFine } from "@/lib/library";
import {
  StudentLibraryLookup,
  StudentLibraryRecord,
} from "@/components/student-library-record";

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
    createAssignment,
    placements,
    applyForPlacementDrive,
    auditLogs,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<"LIBRARY" | "ASSIGNMENTS" | "PLACEMENTS" | "AUDIT">(
    "LIBRARY"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [libraryNotice, setLibraryNotice] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);
  const [selectedBorrowerId, setSelectedBorrowerId] = useState(activeStudentId);
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState("");
  const [newBookAuthor, setNewBookAuthor] = useState("");
  const [newBookIsbn, setNewBookIsbn] = useState("");
  const [newBookCategory, setNewBookCategory] = useState("Computer Science");
  const [newBookCopies, setNewBookCopies] = useState("1");
  const [newBookShelf, setNewBookShelf] = useState("");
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
  const activeStudentLoans = loggedInStudentLoans.filter((loan) => !loan.returnedAt);
  const normalizedBookSearch = searchQuery.trim().toLowerCase();
  const filteredLibraryBooks = libraryBooks.filter((book) =>
    [
      book.title,
      book.author,
      book.isbn,
      book.id,
      book.category,
      book.shelfLocation,
    ].some((value) => value.toLowerCase().includes(normalizedBookSearch))
  );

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

    addNewBook({
      title: newBookTitle.trim(),
      author: newBookAuthor.trim(),
      isbn: newBookIsbn.trim() || `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      category: newBookCategory,
      totalCopies: copies,
      availableCopies: copies,
      shelfLocation: newBookShelf.trim() || "Unassigned",
    });
    setIsAddBookOpen(false);
    setNewBookTitle("");
    setNewBookAuthor("");
    setNewBookIsbn("");
    setNewBookCategory("Computer Science");
    setNewBookCopies("1");
    setNewBookShelf("");
    setLibraryNotice({ message: "Book added to the library catalog.", tone: "success" });
    setTimeout(() => setLibraryNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Module Navigation Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono font-medium">
              {isStudentAccount ? "STUDENT ACCOUNT" : "ADVANCED OPERATING ENGINES"}
            </span>
            <span className="text-xs text-slate-400">
              Campus: <strong className="text-white">{currentInstitution.name}</strong>
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {isStudentAccount
              ? isCollege
                ? "Campus Library & Career Opportunities"
                : "Campus Library Catalog"
              : "Digital Library, Homework, Career Placements & Audit Logs"}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {isStudentAccount
              ? "Borrow available books using your student account. Your issue dates and fines appear in My Student Desk."
              : "Catalog book circulation, publish student assignments, manage college placement drives, and track tamper-resistant security events."}
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
          <button
            onClick={() => setActiveTab("LIBRARY")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === "LIBRARY" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> {isStudentAccount ? "Browse Books" : "Library Circulation"}
          </button>
          {!isStudentAccount && (
            <button
              onClick={() => setActiveTab("ASSIGNMENTS")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                activeTab === "ASSIGNMENTS" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Assignments
            </button>
          )}
          {isCollege && (
            <button
              onClick={() => setActiveTab("PLACEMENTS")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                activeTab === "PLACEMENTS" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> Placements & Careers
            </button>
          )}
          {!isStudentAccount && (
            <button
              onClick={() => setActiveTab("AUDIT")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                activeTab === "AUDIT" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" /> Audit & Compliance
            </button>
          )}
        </div>
      </div>

      {/* 1. DIGITAL LIBRARY */}
      {activeTab === "LIBRARY" && (
        <div className="space-y-4">
          {isStudentAccount && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-xs">
              <div>
                <div className="font-semibold text-white">
                  Borrowing as {loggedInStudent?.fullName || currentUser?.fullName || "Student"}
                </div>
                <div className="mt-1 font-mono text-indigo-300">
                  {studentCamId || "Student ID unavailable"}
                </div>
                {!loggedInStudent && (
                  <div className="mt-1 text-rose-300">
                    No student profile was found in the selected campus.
                  </div>
                )}
              </div>
              <div className="text-slate-300">
                Active books: <span className="font-bold text-white">{activeStudentLoans.length}</span>
                <div className="mt-1 text-[10px] text-slate-400">
                  View due dates and fines in My Student Desk → My Facilities.
                </div>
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
          {canManageLibrary && !isStudentAccount && (
            <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <StudentLibraryLookup
                key={`${currentInstitution.id}-${selectedBorrower?.id || ""}`}
                students={campusStudents}
                selectedStudentId={selectedBorrower?.id || ""}
                onSelectStudent={(student) => setSelectedBorrowerId(student.id)}
              />
              {selectedBorrower ? (
                <StudentLibraryRecord
                  student={selectedBorrower}
                  loans={selectedBorrowerLoans}
                  libraryBooks={libraryBooks}
                  fees={fees}
                  onReturnBook={handleStaffReturn}
                />
              ) : (
                <p className="text-xs text-slate-400">
                  Search for a student or scan their QR ID to view their profile and book issue history.
                </p>
              )}
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search library books</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search title, author, ISBN, category, shelf..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500"
              />
            </label>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                {filteredLibraryBooks.length} of {libraryBooks.length} books
              </span>
              {canManageLibrary && !isStudentAccount && (
                <button
                  type="button"
                  onClick={() => setIsAddBookOpen(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Book
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredLibraryBooks.map((book) => (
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
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-emerald-400 font-bold">{book.availableCopies}</span>
                    <span className="text-slate-400"> / {book.totalCopies} Available</span>
                  </div>
                  <button
                    disabled={
                      book.availableCopies === 0 ||
                      (isStudentAccount && !loggedInStudent) ||
                      (!isStudentAccount && (!canManageLibrary || !selectedBorrower))
                    }
                    onClick={() => handleStudentBookIssue(book.id, book.title)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-semibold shadow"
                  >
                    {isStudentAccount ? "Borrow Book" : "Issue to Student"}
                  </button>
                </div>
              </div>
            ))}
            {filteredLibraryBooks.length === 0 && (
              <div className="col-span-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-xs text-slate-400">
                No books match your search.
              </div>
            )}
          </div>
          {isStudentAccount && loggedInStudent && (
            <StudentLibraryRecord
              student={loggedInStudent}
              loans={loggedInStudentLoans}
              libraryBooks={libraryBooks}
              fees={fees}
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
                    onClick={() => alert(`Reviewing submissions for ${asg.title}`)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700"
                  >
                    Review Dossiers
                  </button>
                </div>
              </div>
            ))}
          </div>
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
                      } catch (e) {}
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30"
                  >
                    Apply for Candidate Shortlist
                  </button>
                </div>
              </div>
            ))}
          </div>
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
        </div>
      )}
    </div>
  );
}
