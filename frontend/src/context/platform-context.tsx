"use client";

import React, { createContext, useContext, useState } from "react";
import {
  Institution,
  StudentRecord,
  FacultyMember,
  FeeTransaction,
  AdmissionInquiry,
  TransportRoute,
  HostelBlock,
  HostelAllocation,
  LibraryBook,
  CampusAssignment,
  CollegePlacementDrive,
  SecurityAuditRecord,
  AuthenticatedUser,
  CampusClass,
  FeeStructure,
  FeeCharge,
  LibraryLoan,
  PlatformCommissionRates,
  PlatformRegistrationInvoice,
  PlatformRegistrationPricing,
  PlatformSubscriptionInvoice,
  PlatformSubscriptionPrices,
  SubscriptionCadence,
  InstitutionType,
  TimetableSlot,
  SubjectMarksSubmission,
  ClassResultDeclaration,
  CampusNotice,
  ExamCycle,
  ExamSubjectAssignment,
} from "@/types/campus";
import {
  calculateLibraryFine,
  deriveBookBarcode,
  findBookByBarcodeOrIsbn,
  getBookBarcode,
  LIBRARY_LOAN_PERIOD_DAYS,
  normalizeBarcodeValue,
} from "@/lib/library";
import { getPlatformBillingPeriod } from "@/lib/platform-billing";
import {
  INITIAL_INSTITUTIONS,
  INITIAL_STUDENTS,
  INITIAL_FACULTY,
  INITIAL_FEES,
  INITIAL_ADMISSIONS,
  INITIAL_ROUTES,
  INITIAL_HOSTELS,
  INITIAL_HOSTEL_ALLOCATIONS,
  INITIAL_BOOKS,
  INITIAL_ASSIGNMENTS,
  INITIAL_PLACEMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CLASSES,
  INITIAL_FEE_STRUCTURES,
  INITIAL_TIMETABLE_SLOTS,
  INITIAL_MARKS_SUBMISSIONS,
  INITIAL_RESULT_DECLARATIONS,
  INITIAL_CAMPUS_NOTICES,
  INITIAL_EXAM_CYCLES,
  INITIAL_EXAM_SUBJECT_ASSIGNMENTS,
} from "@/lib/seed-data";

interface PlatformContextType {
  institutions: Institution[];
  currentInstitution: Institution;
  students: StudentRecord[];
  faculty: FacultyMember[];
  fees: FeeTransaction[];
  feeStructures: FeeStructure[];
  admissions: AdmissionInquiry[];
  transportRoutes: TransportRoute[];
  addTransportRoute: (data: Omit<TransportRoute, "id" | "allocatedStudents">) => TransportRoute;
  updateTransportRouteStatus: (routeId: string, status: TransportRoute["status"]) => void;
  adjustTransportRouteSeats: (routeId: string, delta: 1 | -1) => void;
  hostelBlocks: HostelBlock[];
  hostelAllocations: HostelAllocation[];
  allotHostelRoom: (data: Omit<HostelAllocation, "id" | "status">) => {
    ok: boolean;
    allocation?: HostelAllocation;
    error?: string;
  };
  vacateHostelRoom: (allocationId: string) => void;
  addHostelBlock: (
    data: Omit<HostelBlock, "id" | "occupiedRooms" | "allocatedBeds">
  ) => HostelBlock;
  libraryBooks: LibraryBook[];
  libraryLoans: LibraryLoan[];
  assignments: CampusAssignment[];
  placements: CollegePlacementDrive[];
  auditLogs: SecurityAuditRecord[];
  platformSubscriptionPrices: PlatformSubscriptionPrices;
  platformCommissionRates: PlatformCommissionRates;
  platformRegistrationPricing: PlatformRegistrationPricing;
  platformSubscriptionInvoices: PlatformSubscriptionInvoice[];
  platformRegistrationInvoices: PlatformRegistrationInvoice[];
  activeRole:
  | "SUPER_ADMIN"
  | "INSTITUTION_ADMIN"
  | "FACULTY"
  | "STUDENT"
  | "PARENT"
  | "LIBRARIAN"
  | "ACCOUNTANT"
  | "TRANSPORT_MANAGER"
  | "HOSTEL_WARDEN";
  activeStudentId: string;
  selectInstitution: (id: string) => void;
  setActiveRole: (
    role:
      | "SUPER_ADMIN"
      | "INSTITUTION_ADMIN"
      | "FACULTY"
      | "STUDENT"
      | "PARENT"
      | "LIBRARIAN"
      | "ACCOUNTANT"
      | "TRANSPORT_MANAGER"
      | "HOSTEL_WARDEN"
  ) => void;
  registerInstitution: (data: Partial<Institution>) => Institution;
  transferStudent: (studentId: string, toInstitutionId: string, newProgramOrClass: string) => boolean;
  updateStudentIdDetails: (studentId: string, details: Pick<StudentRecord, "address" | "bloodGroup">) => void;
  updateStudentAttendance: (studentId: string, subject: string, status: "Present" | "Absent" | "Late") => void;
  updateWebsiteContent: (heroTitle: string, heroSubtitle: string, isPublished: boolean) => void;
  payFeeTransaction: (transactionId: string, mode: "UPI" | "NetBanking" | "Card") => void;
  advanceAdmissionStage: (inquiryId: string, nextStage: AdmissionInquiry["stage"]) => boolean;
  addAdmissionInquiry: (data: Partial<AdmissionInquiry>) => void;
  enrollStudent: (studentData: Partial<StudentRecord>) => StudentRecord | null;
  borrowBook: (bookId: string, studentId: string) => LibraryLoan | null;
  returnBook: (loanId: string) => LibraryLoan | null;
  createLibraryFineInvoice: (loanId: string) => FeeTransaction | null;
  addNewBook: (book: Omit<LibraryBook, "id">) => { book: LibraryBook; merged: boolean };
  createAssignment: (data: Partial<CampusAssignment>) => void;
  applyForPlacementDrive: (driveId: string) => void;
  currentUser: AuthenticatedUser | null;
  loginUser: (
    identifier: string,
    role?: AuthenticatedUser["role"],
    password?: string
  ) => { ok: boolean; error?: string };
  logoutUser: () => void;
  classes: CampusClass[];
  createClass: (classData: Omit<CampusClass, "id">) => CampusClass;
  timetableSlots: TimetableSlot[];
  createFacultyMember: (data: {
    name: string;
    email: string;
    designation: string;
    departmentOrWing: string;
    qualification: string;
    assignedSubjects: string[];
    assignedClassesOrCourses: string[];
    weeklyWorkloadHours?: number;
    loginPassword: string;
  }) => FacultyMember;
  updateFacultyAssignment: (
    facultyId: string,
    updates: Partial<Pick<FacultyMember, "assignedSubjects" | "assignedClassesOrCourses" | "loginPassword" | "designation" | "departmentOrWing" | "status">>
  ) => void;
  resetStudentPassword: (studentId: string, newPassword: string) => void;
  assignTimetableSlot: (slotData: Omit<TimetableSlot, "id" | "institutionId">) => TimetableSlot;
  deleteTimetableSlot: (slotId: string) => void;
  uploadStudentMarks: (
    studentId: string,
    subject: string,
    marks: { internal: number; exam: number }
  ) => void;
  subjectMarksSubmissions: SubjectMarksSubmission[];
  classResultDeclarations: ClassResultDeclaration[];
  submitClassSubjectMarks: (data: {
    className: string;
    subject: string;
    facultyId: string;
    facultyName: string;
    examTerm: string;
    entries: Array<{ studentId: string; internal: number; exam: number }>;
  }) => SubjectMarksSubmission;
  announceClassResultDeclaration: (data: {
    className: string;
    examTerm: string;
    declarationDate: string;
    declareNow: boolean;
    announcementNote?: string;
  }) => ClassResultDeclaration;
  campusNotices: CampusNotice[];
  circulateCampusNotice: (data: {
    title: string;
    message: string;
    category: CampusNotice["category"];
    audience: CampusNotice["audience"];
    targetClassOrCourse?: string;
    publishToWebsite?: boolean;
  }) => CampusNotice;
  deleteCampusNotice: (noticeId: string) => void;
  examCycles: ExamCycle[];
  examSubjectAssignments: ExamSubjectAssignment[];
  createExamCycle: (data: {
    name: string;
    maxInternal: number;
    maxTheory: number;
    startDate: string;
    endDate: string;
    targetDeclarationDate: string;
    controllerName?: string;
  }) => ExamCycle;
  updateExamCycleStatus: (examId: string, status: ExamCycle["status"]) => void;
  assignExamSubjectTeacher: (data: {
    examId: string;
    examTerm: string;
    className: string;
    subject: string;
    facultyId: string;
    facultyName: string;
    examDate: string;
    examTime: string;
    room: string;
  }) => ExamSubjectAssignment;
  removeExamSubjectAssignment: (assignmentId: string) => void;
  updateInstitutionModules: (modules: Partial<Institution['modules']>, institutionId?: string) => void;
  updateInstitutionDetails: (data: Partial<Institution>) => void;
  updateFeeStructure: (structure: FeeStructure) => void;
  generateFeeBill: (
    studentId: string,
    dueDate: string,
    extraCharges: FeeCharge[],
    targetClassId?: string,
    baseChargesOverride?: FeeCharge[],
  ) => FeeTransaction | null;
  generateAllFeeBills: (dueDate: string, targetClassId?: string, targetSection?: string) => FeeTransaction[];
  updatePlatformSubscriptionPrice: (
    institutionType: InstitutionType,
    cadence: SubscriptionCadence,
    amount: number
  ) => boolean;
  updatePlatformCommissionRate: (
    institutionType: InstitutionType,
    cadence: SubscriptionCadence,
    rate: number
  ) => boolean;
  updatePlatformRegistrationPricing: (
    institutionType: InstitutionType,
    amount: number,
    gstRate: number
  ) => boolean;
  reviewInstitutionKyc: (
    institutionId: string,
    decision: "APPROVED" | "REJECTED",
    dueDate: string
  ) => boolean;
  markPlatformRegistrationInvoicePaid: (
    invoiceId: string,
    paymentReference?: string
  ) => boolean;
  createPlatformSubscriptionInvoice: (
    institutionId: string,
    cadence: SubscriptionCadence,
    dueDate: string
  ) => PlatformSubscriptionInvoice | null;
  markPlatformSubscriptionInvoicePaid: (invoiceId: string, paymentReference?: string) => boolean;
}

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [institutions, setInstitutions] = useState<Institution[]>(INITIAL_INSTITUTIONS);
  const [currentInstitutionId, setCurrentInstitutionId] = useState<string>("CAM-INS-000001");
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [faculty, setFaculty] = useState<FacultyMember[]>(INITIAL_FACULTY);
  const [fees, setFees] = useState<FeeTransaction[]>(INITIAL_FEES);
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>(INITIAL_FEE_STRUCTURES);
  const [admissions, setAdmissions] = useState<AdmissionInquiry[]>(INITIAL_ADMISSIONS);
  const [transportRoutes, setTransportRoutes] = useState<TransportRoute[]>(INITIAL_ROUTES);
  const [hostelBlocks, setHostelBlocks] = useState<HostelBlock[]>(INITIAL_HOSTELS);
  const [hostelAllocations, setHostelAllocations] = useState<HostelAllocation[]>(
    INITIAL_HOSTEL_ALLOCATIONS
  );
  const [libraryBooks, setLibraryBooks] = useState<LibraryBook[]>(INITIAL_BOOKS);
  const [libraryLoans, setLibraryLoans] = useState<LibraryLoan[]>([]);
  const [assignments, setAssignments] = useState<CampusAssignment[]>(INITIAL_ASSIGNMENTS);
  const [placements, setPlacements] = useState<CollegePlacementDrive[]>(INITIAL_PLACEMENTS);
  const [auditLogs, setAuditLogs] = useState<SecurityAuditRecord[]>(INITIAL_AUDIT_LOGS);
  const [classes, setClasses] = useState<CampusClass[]>(INITIAL_CLASSES);
  const [timetableSlots, setTimetableSlots] = useState<TimetableSlot[]>(INITIAL_TIMETABLE_SLOTS);
  const [subjectMarksSubmissions, setSubjectMarksSubmissions] = useState<SubjectMarksSubmission[]>(
    INITIAL_MARKS_SUBMISSIONS
  );
  const [classResultDeclarations, setClassResultDeclarations] = useState<ClassResultDeclaration[]>(
    INITIAL_RESULT_DECLARATIONS
  );
  const [campusNotices, setCampusNotices] = useState<CampusNotice[]>(INITIAL_CAMPUS_NOTICES);
  const [examCycles, setExamCycles] = useState<ExamCycle[]>(INITIAL_EXAM_CYCLES);
  const [examSubjectAssignments, setExamSubjectAssignments] = useState<ExamSubjectAssignment[]>(
    INITIAL_EXAM_SUBJECT_ASSIGNMENTS
  );
  const [platformSubscriptionPrices, setPlatformSubscriptionPrices] =
    useState<PlatformSubscriptionPrices>({
      SCHOOL: { MONTHLY: 0, YEARLY: 0 },
      COLLEGE: { MONTHLY: 0, YEARLY: 0 },
    });
  const [platformCommissionRates, setPlatformCommissionRates] =
    useState<PlatformCommissionRates>({
      SCHOOL: { MONTHLY: 0, YEARLY: 0 },
      COLLEGE: { MONTHLY: 0, YEARLY: 0 },
    });
  const [platformRegistrationPricing, setPlatformRegistrationPricing] =
    useState<PlatformRegistrationPricing>({
      SCHOOL: { amount: 0, gstRate: 18 },
      COLLEGE: { amount: 0, gstRate: 18 },
    });
  const [platformSubscriptionInvoices, setPlatformSubscriptionInvoices] =
    useState<PlatformSubscriptionInvoice[]>([]);
  const [platformRegistrationInvoices, setPlatformRegistrationInvoices] =
    useState<PlatformRegistrationInvoice[]>([]);

  const [activeRole, setActiveRole] = useState<
    | "SUPER_ADMIN"
    | "INSTITUTION_ADMIN"
    | "FACULTY"
    | "STUDENT"
    | "PARENT"
    | "LIBRARIAN"
    | "ACCOUNTANT"
    | "TRANSPORT_MANAGER"
    | "HOSTEL_WARDEN"
  >("INSTITUTION_ADMIN");
  const [activeStudentId, setActiveStudentId] = useState<string>("CAM-STU-00045821");

  const currentInstitution =
    institutions.find((ins) => ins.id === currentInstitutionId) || institutions[0];

  const selectInstitution = (id: string) => {
    setCurrentInstitutionId(id);
    const studentInTarget = students.find((s) => s.currentInstitutionId === id);
    if (studentInTarget) {
      setActiveStudentId(studentInTarget.id);
    }
  };

  const updateStudentIdDetails = (
    studentId: string,
    details: Pick<StudentRecord, "address" | "bloodGroup">,
  ) => {
    setStudents((prev) => prev.map((student) =>
      student.id === studentId
        ? {
          ...student,
          address: details.address?.trim() || "",
          bloodGroup: details.bloodGroup?.trim().toUpperCase() || "",
        }
        : student
    ));
  };

  const updatePlatformSubscriptionPrice = (
    institutionType: InstitutionType,
    cadence: SubscriptionCadence,
    amount: number
  ): boolean => {
    if (!Number.isFinite(amount) || amount < 0) return false;
    setPlatformSubscriptionPrices((previous) => ({
      ...previous,
      [institutionType]: {
        ...previous[institutionType],
        [cadence]: amount,
      },
    }));
    return true;
  };

  const updatePlatformCommissionRate = (
    institutionType: InstitutionType,
    cadence: SubscriptionCadence,
    rate: number
  ): boolean => {
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) return false;
    setPlatformCommissionRates((previous) => ({
      ...previous,
      [institutionType]: { ...previous[institutionType], [cadence]: rate },
    }));
    return true;
  };

  const updatePlatformRegistrationPricing = (
    institutionType: InstitutionType,
    amount: number,
    gstRate: number
  ): boolean => {
    if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100) {
      return false;
    }
    setPlatformRegistrationPricing((previous) => ({
      ...previous,
      [institutionType]: { amount, gstRate },
    }));
    return true;
  };

  const reviewInstitutionKyc = (
    institutionId: string,
    decision: "APPROVED" | "REJECTED",
    dueDate: string
  ): boolean => {
    const institution = institutions.find((item) => item.id === institutionId);
    if (!institution || institution.kycStatus !== "PENDING") return false;

    if (decision === "REJECTED") {
      setInstitutions((previous) => previous.map((item) =>
        item.id === institutionId ? { ...item, kycStatus: "REJECTED", status: "PENDING" } : item
      ));
      return true;
    }

    const pricing = platformRegistrationPricing[institution.type];
    if (pricing.amount <= 0 || !dueDate || dueDate < new Date().toISOString().slice(0, 10)) return false;
    if (platformRegistrationInvoices.some((invoice) => invoice.institutionId === institutionId)) return false;

    const now = new Date();
    const gstAmount = Math.round(pricing.amount * pricing.gstRate) / 100;
    const invoice: PlatformRegistrationInvoice = {
      id: `CAM-REG-INV-${String(platformRegistrationInvoices.length + 1).padStart(6, "0")}`,
      institutionId,
      issuedAt: now.toISOString().slice(0, 10),
      dueDate,
      baseAmount: pricing.amount,
      gstRate: pricing.gstRate,
      gstAmount,
      amount: Math.round((pricing.amount + gstAmount) * 100) / 100,
      status: "PENDING",
    };
    setInstitutions((previous) => previous.map((item) =>
      item.id === institutionId ? { ...item, kycStatus: "APPROVED", status: "APPROVED" } : item
    ));
    setPlatformRegistrationInvoices((previous) => [invoice, ...previous]);
    return true;
  };

  const markPlatformRegistrationInvoicePaid = (
    invoiceId: string,
    paymentReference?: string
  ): boolean => {
    const invoice = platformRegistrationInvoices.find((item) => item.id === invoiceId);
    if (!invoice || invoice.status === "PAID") return false;
    const institution = institutions.find((item) => item.id === invoice.institutionId);
    if (!institution || institution.kycStatus !== "APPROVED") return false;
    setPlatformRegistrationInvoices((previous) => previous.map((item) =>
      item.id === invoiceId
        ? {
          ...item,
          status: "PAID",
          paidAt: new Date().toISOString().slice(0, 10),
          paymentReference: paymentReference?.trim() || undefined,
        }
        : item
    ));
    setInstitutions((previous) => previous.map((item) =>
      item.id === institution.id ? { ...item, status: "ACTIVE" } : item
    ));
    return true;
  };

  const createPlatformSubscriptionInvoice = (
    institutionId: string,
    cadence: SubscriptionCadence,
    dueDate: string
  ): PlatformSubscriptionInvoice | null => {
    const institution = institutions.find((item) => item.id === institutionId);
    if (!institution || !dueDate || dueDate < new Date().toISOString().slice(0, 10)) return null;

    const amount = platformSubscriptionPrices[institution.type][cadence];
    if (amount <= 0) return null;
    const commissionRate = platformCommissionRates[institution.type][cadence];
    const commissionAmount = Math.round(amount * commissionRate) / 100;

    const now = new Date();
    const period = getPlatformBillingPeriod(cadence, now);
    const overlapsExistingInvoice = platformSubscriptionInvoices.some((invoice) =>
      invoice.institutionId === institutionId &&
      invoice.periodStart <= period.end &&
      invoice.periodEnd >= period.start
    );
    if (overlapsExistingInvoice) return null;

    const invoice: PlatformSubscriptionInvoice = {
      id: `CAM-PLAT-INV-${String(platformSubscriptionInvoices.length + 1).padStart(6, "0")}`,
      institutionId,
      cadence,
      periodStart: period.start,
      periodEnd: period.end,
      issuedAt: now.toISOString().slice(0, 10),
      dueDate,
      baseAmount: amount,
      commissionRate,
      commissionAmount,
      amount: Math.round((amount + commissionAmount) * 100) / 100,
      status: "PENDING",
    };
    setPlatformSubscriptionInvoices((previous) => [invoice, ...previous]);
    return invoice;
  };

  const markPlatformSubscriptionInvoicePaid = (
    invoiceId: string,
    paymentReference?: string
  ): boolean => {
    const invoice = platformSubscriptionInvoices.find((item) => item.id === invoiceId);
    if (!invoice || invoice.status === "PAID") return false;
    setPlatformSubscriptionInvoices((previous) => previous.map((item) =>
      item.id === invoiceId
        ? {
          ...item,
          status: "PAID",
          paidAt: new Date().toISOString().slice(0, 10),
          paymentReference: paymentReference?.trim() || undefined,
        }
        : item
    ));
    return true;
  };

  const registerInstitution = (data: Partial<Institution>): Institution => {
    const nextNum = institutions.length + 1;
    const padded = String(nextNum).padStart(6, "0");
    const newId = `CAM-INS-${padded}`;
    const cleanSubdomain = (data.name || "campus")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 10);

    const newInstitution: Institution = {
      id: newId,
      tenantId: `tenant_${cleanSubdomain}_${Date.now()}`,
      name: data.name || "New Educational Campus",
      displayName: data.displayName || data.name || "New Educational Campus",
      type: data.type || "SCHOOL",
      subdomain: `${cleanSubdomain}.camconx.com`,
      boardOrAffiliation: data.boardOrAffiliation || "State Education Board",
      establishedYear: data.establishedYear || new Date().getFullYear(),
      city: data.city || "New Delhi",
      state: data.state || "Delhi",
      fullAddress: data.fullAddress,
      authorityName: data.authorityName,
      authorityDesignation: data.authorityDesignation,
      officialEmail: data.officialEmail,
      officialPhone: data.officialPhone,
      panNumber: data.panNumber,
      gstNumber: data.gstNumber,
      kycStatus: data.kycStatus || "PENDING",
      kycDocumentNames: data.kycDocumentNames || [],
      logoUrl: data.logoUrl || (data.type === "COLLEGE"
        ? "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=160&auto=format&fit=crop&q=80"
        : "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=160&auto=format&fit=crop&q=80"),
      managedBy: "CAMCONX Cloud Network",
      status: data.status || "PENDING",
      stats: {
        students: 0,
        faculty: 0,
        coursesOrClasses: 0,
        attendanceAvg: 100,
        feeCollectionRate: 100,
      },
      website: {
        heroTitle: `Welcome to ${data.name || "Our Campus"}`,
        heroSubtitle: "Transforming education with digital innovation, discipline, and excellence.",
        tagline: "One Console. Every Campus.",
        primaryColor: data.type === "COLLEGE" ? "#6366f1" : "#0284c7",
        secondaryColor: "#0f172a",
        announcements: ["New Academic Session Setup Complete. Admissions Now Open!"],
        isPublished: true,
      },
      modules: {
        attendanceTracking: true,
        examinationsAndReportCards: true,
        feeCollectionGateway: true,
        admissionsFunnel: true,
        digitalLibrary: true,
        fleetTransport: true,
        residentialHostel: data.type === "COLLEGE",
        studentAcademicPassport: true,
        parentCommunicationSMS: true,
        noCodeWebsitePortal: true,
        schoolHouseSystem: data.type === "SCHOOL",
        schoolPTMMeetings: data.type === "SCHOOL",
        collegePlacementCell: data.type === "COLLEGE",
        collegeSemesterCredits: data.type === "COLLEGE",
        collegeAlumniNetwork: data.type === "COLLEGE",
      },
    };

    setInstitutions((prev) => [newInstitution, ...prev]);
    setCurrentInstitutionId(newId);
    return newInstitution;
  };

  const transferStudent = (
    studentId: string,
    toInstitutionId: string,
    newProgramOrClass: string
  ) => {
    const targetIns = institutions.find((i) => i.id === toInstitutionId);
    if (!targetIns || targetIns.status !== "ACTIVE") return false;

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;

        const currentInsName = s.currentInstitutionName;
        const currentStage = s.currentProgramOrClass;

        const newJourneyItem = {
          year: "2026-2027",
          institution: currentInsName,
          stage: `${currentStage} (Transferred out)`,
          status: "Transferred" as const,
          gradeOrScore: s.overallGradeOrCGPA,
          creditsOrMarks: "Verified Records Transferred",
          transferCertificateNo: `CAM/TC/2026/${Math.floor(1000 + Math.random() * 9000)}`,
        };

        const currentJourneyItem = {
          year: "2026-2027",
          institution: targetIns.name,
          stage: `${newProgramOrClass} (Enrolled via Passport)`,
          status: "Current" as const,
          gradeOrScore: "In-Progress",
          creditsOrMarks: "Active Session",
        };

        return {
          ...s,
          currentInstitutionId: targetIns.id,
          currentInstitutionName: targetIns.name,
          currentProgramOrClass: newProgramOrClass,
          enrollmentStatus: "ACTIVE",
          academicPassport: {
            ...s.academicPassport,
            journey: [...s.academicPassport.journey, newJourneyItem, currentJourneyItem],
          },
        };
      })
    );

    // Audit log
    const auditRecord: SecurityAuditRecord = {
      id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      actor: "Campus Dean/Principal",
      role: "INSTITUTION_ADMIN",
      action: "STUDENT_CROSS_TENANT_TRANSFER",
      targetResource: `Student ${studentId} -> ${targetIns.name}`,
      institutionId: currentInstitution.id,
      ipAddress: "127.0.0.1",
      status: "SUCCESS",
    };
    setAuditLogs((prev) => [auditRecord, ...prev]);

    return true;
  };

  const updateStudentAttendance = (
    studentId: string,
    subject: string,
    status: "Present" | "Absent" | "Late"
  ) => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;

        const updatedTimeline = [
          { date: today, subject, status },
          ...s.attendanceSummary.recentTimeline,
        ];

        const isPresent = status === "Present" || status === "Late";
        const newPresent = s.attendanceSummary.presentDays + (isPresent ? 1 : 0);
        const newTotal = s.attendanceSummary.totalDays + 1;
        const newPct = Number(((newPresent / newTotal) * 100).toFixed(1));

        return {
          ...s,
          attendancePercentage: newPct,
          attendanceSummary: {
            presentDays: newPresent,
            totalDays: newTotal,
            recentTimeline: updatedTimeline,
          },
        };
      })
    );
  };

  const updateWebsiteContent = (
    heroTitle: string,
    heroSubtitle: string,
    isPublished: boolean
  ) => {
    setInstitutions((prev) =>
      prev.map((ins) => {
        if (ins.id !== currentInstitution.id) return ins;
        return {
          ...ins,
          website: {
            ...ins.website,
            heroTitle,
            heroSubtitle,
            isPublished,
          },
        };
      })
    );
  };

  const payFeeTransaction = (transactionId: string, mode: "UPI" | "NetBanking" | "Card") => {
    const now = new Date().toISOString().split("T")[0];
    const receipt = `REC-2026-${Math.floor(10000 + Math.random() * 90000)}`;

    setFees((prev) =>
      prev.map((f) => {
        if (f.id !== transactionId) return f;
        return {
          ...f,
          status: "PAID",
          paidDate: now,
          paymentMode: mode,
          receiptNo: receipt,
        };
      })
    );

    const targetFee = fees.find((f) => f.id === transactionId);
    if (targetFee && !targetFee.libraryLoanId) {
      setStudents((prev) =>
        prev.map((stu) => {
          if (stu.id !== targetFee.studentId) return stu;
          const newDue = Math.max(0, stu.feeDueAmount - targetFee.amount);
          return {
            ...stu,
            feeDueAmount: newDue,
            feeStatus: newDue === 0 ? "PAID" : "PARTIAL",
          };
        })
      );
    }
  };

  const advanceAdmissionStage = (inquiryId: string, nextStage: AdmissionInquiry["stage"]): boolean => {
    if (nextStage === "ENROLLED" && currentInstitution.status !== "ACTIVE") return false;

    setAdmissions((prev) =>
      prev.map((adm) => {
        if (adm.id !== inquiryId) return adm;

        // Systematic link: If advancing to ENROLLED, auto-create student record with permanent CAM-ID
        if (nextStage === "ENROLLED" && adm.stage !== "ENROLLED") {
          enrollStudent({
            fullName: adm.applicantName,
            parentName: adm.guardianName,
            parentPhone: adm.contactPhone,
            phone: adm.contactPhone,
            email: adm.contactEmail,
            currentProgramOrClass: adm.targetProgramOrClass,
          });
        }

        return { ...adm, stage: nextStage };
      })
    );
    return true;
  };

  const addAdmissionInquiry = (data: Partial<AdmissionInquiry>) => {
    const nextId = `CAM-ADM-${String(admissions.length + 50).padStart(6, "0")}`;
    const newInquiry: AdmissionInquiry = {
      id: nextId,
      applicantName: data.applicantName || "Prospective Scholar",
      guardianName: data.guardianName || "Guardian",
      contactEmail: data.contactEmail || "applicant@example.com",
      contactPhone: data.contactPhone || "+91 98000 00000",
      targetProgramOrClass: data.targetProgramOrClass || "New Academic Program",
      institutionId: currentInstitution.id,
      appliedDate: new Date().toISOString().split("T")[0],
      stage: "INQUIRY",
    };
    setAdmissions((prev) => [newInquiry, ...prev]);
  };

  const enrollStudent = (studentData: Partial<StudentRecord>): StudentRecord | null => {
    if (currentInstitution.status !== "ACTIVE") return null;

    const highestStudentNumber = students.reduce((highest, student) => {
      const match = /^CAM-STU-(\d+)$/.exec(student.id);
      return match ? Math.max(highest, Number(match[1])) : highest;
    }, 0);
    const newStudentId = `CAM-STU-${String(highestStudentNumber + 1).padStart(8, "0")}`;
    const newRollNo = studentData.rollNo || `R-${Math.floor(100 + Math.random() * 900)}`;

    const newStudent: StudentRecord = {
      id: newStudentId,
      fullName: studentData.fullName || "New Enrolled Student",
      avatar:
        studentData.avatar ||
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      email: studentData.email || `${(studentData.fullName || "student").toLowerCase().replace(/\s+/g, ".")}@camconx.edu`,
      phone: studentData.phone || "+91 98765 43210",
      address: studentData.address?.trim() || "",
      bloodGroup: studentData.bloodGroup?.trim().toUpperCase() || "",
      gender: studentData.gender || "Female",
      dob: studentData.dob || "2008-04-15",
      parentName: studentData.parentName || "Guardian",
      parentPhone: studentData.parentPhone || "+91 98765 43211",
      currentInstitutionId: currentInstitution.id,
      currentInstitutionName: currentInstitution.name,
      currentProgramOrClass: studentData.currentProgramOrClass || (currentInstitution.type === "COLLEGE" ? "B.Tech CSE - 1st Year" : "Grade 11 - Science"),
      rollNo: newRollNo,
      enrollmentStatus: "ACTIVE",
      attendancePercentage: 100,
      overallGradeOrCGPA: "A+",
      feeStatus: "PAID",
      feeDueAmount: 0,
      academicPassport: {
        journey: [
          {
            year: "2026-2027",
            institution: currentInstitution.name,
            stage: `${studentData.currentProgramOrClass || "Direct Admission"} (Enrolled)`,
            status: "Current",
            gradeOrScore: "A+",
            creditsOrMarks: "Initial Induction",
          },
        ],
        verifiedSkills: ["Digital Literacy", "Foundational Science & Mathematics"],
        officialCertificatesCount: 1,
      },
      attendanceSummary: {
        presentDays: 1,
        totalDays: 1,
        recentTimeline: [
          {
            date: new Date().toISOString().split("T")[0],
            subject: "Orientation & Academic Induction",
            status: "Present",
          },
        ],
      },
      academicScores: [
        {
          subject: "Foundational Induction",
          internal: 25,
          exam: 75,
          total: 100,
          grade: "A+",
        },
      ],
    };

    setStudents((prev) => [newStudent, ...prev]);
    setActiveStudentId(newStudentId);

    // Update institution student stats
    setInstitutions((prev) =>
      prev.map((ins) =>
        ins.id === currentInstitution.id
          ? {
            ...ins,
            stats: {
              ...ins.stats,
              students: ins.stats.students + 1,
            },
          }
          : ins
      )
    );

    // Add security audit record
    const auditRecord: SecurityAuditRecord = {
      id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
      institutionId: currentInstitution.id,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      actor: "Head of Admissions & Academic Dean",
      role: "INSTITUTION_ADMIN",
      action: "STUDENT_ADMISSION_ENROLLED",
      targetResource: `${newStudent.fullName} (${newStudent.id}) enrolled in ${newStudent.currentProgramOrClass}`,
      ipAddress: "127.0.0.1",
      status: "SUCCESS",
    };
    setAuditLogs((prev) => [auditRecord, ...prev]);

    return newStudent;
  };

  const createLibraryFineInvoiceForLoan = (
    loan: LibraryLoan,
    totalFine: number
  ): FeeTransaction | null => {
    const loanFees = fees.filter((fee) => fee.libraryLoanId === loan.id);
    const alreadyInvoiced = loanFees.reduce((total, fee) => total + fee.amount, 0);
    const additionalAmount = totalFine - alreadyInvoiced;
    const openInvoice = loanFees.find((fee) => fee.status !== "PAID");

    if (additionalAmount <= 0) return openInvoice || null;

    if (openInvoice) {
      const updatedInvoice = { ...openInvoice, amount: openInvoice.amount + additionalAmount };
      setFees((prev) => prev.map((fee) =>
        fee.id === openInvoice.id ? updatedInvoice : fee
      ));
      return updatedInvoice;
    }

    const student = students.find((item) => item.id === loan.studentId);
    const book = libraryBooks.find((item) => item.id === loan.bookId);
    if (!student) return null;

    const invoice: FeeTransaction = {
      id: `CAM-FEE-LIB-${loan.id}-${Date.now()}`,
      studentId: student.id,
      studentName: student.fullName,
      institutionId: loan.institutionId,
      libraryLoanId: loan.id,
      title: `Library late return fine${book ? `: ${book.title}` : ""}`,
      amount: additionalAmount,
      dueDate: new Date().toISOString().slice(0, 10),
      status: "PENDING",
    };
    setFees((prev) => [invoice, ...prev]);
    return invoice;
  };

  const createLibraryFineInvoice = (loanId: string): FeeTransaction | null => {
    const loan = libraryLoans.find((item) => item.id === loanId);
    if (!loan) return null;
    return createLibraryFineInvoiceForLoan(loan, calculateLibraryFine(loan));
  };

  const addTransportRoute = (
    data: Omit<TransportRoute, "id" | "allocatedStudents">
  ): TransportRoute => {
    const newRoute: TransportRoute = {
      ...data,
      id: `CAM-TRP-${String(transportRoutes.length + 1).padStart(6, "0")}`,
      allocatedStudents: 0,
    };
    setTransportRoutes((prev) => [...prev, newRoute]);
    return newRoute;
  };

  const updateTransportRouteStatus = (routeId: string, status: TransportRoute["status"]) => {
    setTransportRoutes((prev) =>
      prev.map((route) => (route.id === routeId ? { ...route, status } : route))
    );
  };

  const adjustTransportRouteSeats = (routeId: string, delta: 1 | -1) => {
    setTransportRoutes((prev) =>
      prev.map((route) => {
        if (route.id !== routeId) return route;
        const nextSeats = Math.max(0, Math.min(route.capacity, route.allocatedStudents + delta));
        return { ...route, allocatedStudents: nextSeats };
      })
    );
  };

  const borrowBook = (bookId: string, studentId: string): LibraryLoan | null => {
    const book = libraryBooks.find((item) => item.id === bookId);
    const student = students.find((item) =>
      item.id === studentId && item.currentInstitutionId === currentInstitutionId
    );
    if (!book || book.availableCopies <= 0 || !student) return null;

    const issuedAt = new Date();
    const issueDate = issuedAt.toISOString().slice(0, 10);
    const dueDate = new Date(Date.UTC(
      issuedAt.getUTCFullYear(),
      issuedAt.getUTCMonth(),
      issuedAt.getUTCDate() + LIBRARY_LOAN_PERIOD_DAYS
    )).toISOString().slice(0, 10);
    const loan: LibraryLoan = {
      id: `CAM-LON-${String(libraryLoans.length + 1).padStart(6, "0")}`,
      bookId,
      studentId,
      institutionId: currentInstitutionId,
      issuedAt: issueDate,
      dueDate,
    };

    setLibraryBooks((prev) => prev.map((item) =>
      item.id === bookId ? { ...item, availableCopies: item.availableCopies - 1 } : item
    ));
    setLibraryLoans((prev) => [loan, ...prev]);
    return loan;
  };

  const returnBook = (loanId: string): LibraryLoan | null => {
    const loan = libraryLoans.find((item) => item.id === loanId && !item.returnedAt);
    if (!loan) return null;

    const returnedLoan: LibraryLoan = {
      ...loan,
      returnedAt: new Date().toISOString(),
    };
    setLibraryLoans((prev) => prev.map((item) =>
      item.id === loanId ? returnedLoan : item
    ));
    setLibraryBooks((prev) => prev.map((item) =>
      item.id === loan.bookId
        ? { ...item, availableCopies: Math.min(item.totalCopies, item.availableCopies + 1) }
        : item
    ));

    const fine = calculateLibraryFine(returnedLoan);
    if (fine > 0) createLibraryFineInvoiceForLoan(returnedLoan, fine);
    return returnedLoan;
  };

  const addNewBook = (bookData: Omit<LibraryBook, "id">) => {
    const resolvedBarcode = normalizeBarcodeValue(
      bookData.barcode || deriveBookBarcode(bookData.isbn)
    );
    const existingMatch =
      findBookByBarcodeOrIsbn(libraryBooks, resolvedBarcode) ||
      (bookData.isbn.trim() ? findBookByBarcodeOrIsbn(libraryBooks, bookData.isbn) : undefined);

    if (existingMatch) {
      const mergedBook: LibraryBook = {
        ...existingMatch,
        barcode: getBookBarcode(existingMatch),
        totalCopies: existingMatch.totalCopies + bookData.totalCopies,
        availableCopies: existingMatch.availableCopies + bookData.availableCopies,
      };
      setLibraryBooks((prev) =>
        prev.map((item) => (item.id === existingMatch.id ? mergedBook : item))
      );
      return { book: mergedBook, merged: true };
    }

    const nextId = `CAM-LIB-${String(libraryBooks.length + 1).padStart(6, "0")}`;
    const newBook: LibraryBook = {
      ...bookData,
      barcode: resolvedBarcode || deriveBookBarcode(bookData.isbn, nextId),
      id: nextId,
    };
    setLibraryBooks((prev) => [newBook, ...prev]);
    return { book: newBook, merged: false };
  };

  const createAssignment = (data: Partial<CampusAssignment>) => {
    const nextId = `CAM-ASG-${String(assignments.length + 10).padStart(6, "0")}`;
    const newAssignment: CampusAssignment = {
      id: nextId,
      title: data.title || "New Project Assignment",
      subject: data.subject || "Computer Science",
      targetClassOrCourse: data.targetClassOrCourse || "Current Cohort",
      assignedBy: data.assignedBy || "Faculty In-Charge",
      dueDate: data.dueDate || "2026-10-31",
      totalSubmissions: 0,
      maxMarks: data.maxMarks || 50,
      status: "Active",
    };
    setAssignments((prev) => [newAssignment, ...prev]);
  };

  const applyForPlacementDrive = (driveId: string) => {
    setPlacements((prev) =>
      prev.map((d) =>
        d.id === driveId ? { ...d, applicationsCount: d.applicationsCount + 1 } : d
      )
    );
  };

  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(null);

  const loginUser = (
    identifier: string,
    requestedRole?: AuthenticatedUser["role"],
    password?: string
  ): { ok: boolean; error?: string } => {
    const cleanRaw = identifier.trim();
    const cleanId = cleanRaw.toUpperCase();
    const cleanLower = cleanRaw.toLowerCase();
    const providedPassword = password?.trim() ?? "";

    if (!cleanRaw) {
      return { ok: false, error: "Please enter your CAMCONX ID or email." };
    }

    let userRole = requestedRole || "INSTITUTION_ADMIN";
    let userName = "Dr. Rajeshwar Sen (Admin)";
    let camId = "CAM-ADM-00000001";
    let targetInsId: string | undefined = currentInstitution.id;
    let targetInsName: string | undefined = currentInstitution.name;
    let userEmail = cleanRaw.includes("@") ? cleanRaw : "";

    const matchedFacultyByInput = faculty.find(
      (f) => f.id.toUpperCase() === cleanId || f.email.toLowerCase() === cleanLower
    );
    const matchedStudentByInput = students.find(
      (s) => s.id.toUpperCase() === cleanId || s.email.toLowerCase() === cleanLower
    );

    if (userRole === "SUPER_ADMIN") {
      userName = "CAMCONX Platform Owner";
      camId = "CAM-PLAT-00000001";
      targetInsId = undefined;
      targetInsName = undefined;
    } else if (cleanId.startsWith("CAM-FAC") || userRole === "FACULTY" || (!requestedRole && matchedFacultyByInput)) {
      if (!matchedFacultyByInput) {
        return {
          ok: false,
          error: "Faculty ID or email not found. Ask your school/college admin for your CAM-FAC ID.",
        };
      }
      const expectedPassword = matchedFacultyByInput.loginPassword || "CamFac@2026";
      if (!providedPassword || providedPassword !== expectedPassword) {
        return {
          ok: false,
          error: "Invalid password. Enter the faculty password issued by your school or college.",
        };
      }
      userRole = "FACULTY";
      userName = matchedFacultyByInput.name;
      camId = matchedFacultyByInput.id;
      userEmail = matchedFacultyByInput.email;
      const facInstitution = institutions.find((ins) => ins.id === matchedFacultyByInput.institutionId);
      if (facInstitution) {
        targetInsId = facInstitution.id;
        targetInsName = facInstitution.name;
      }
    } else if (cleanId.startsWith("CAM-STU") || userRole === "STUDENT" || (!requestedRole && matchedStudentByInput)) {
      if (!matchedStudentByInput) {
        return {
          ok: false,
          error: "Student ID or email not found. Check the CAM-STU ID issued by your school or college.",
        };
      }
      const expectedPassword = matchedStudentByInput.loginPassword || "CamStu@2026";
      if (!providedPassword || providedPassword !== expectedPassword) {
        return {
          ok: false,
          error: "Invalid password. Enter the student password issued by your school or college.",
        };
      }
      userRole = "STUDENT";
      userName = matchedStudentByInput.fullName;
      camId = matchedStudentByInput.id;
      userEmail = matchedStudentByInput.email;
      targetInsId = matchedStudentByInput.currentInstitutionId;
      targetInsName = matchedStudentByInput.currentInstitutionName;
      setActiveStudentId(matchedStudentByInput.id);
    } else if (userRole === "PARENT") {
      if (!providedPassword) {
        return { ok: false, error: "Password is required." };
      }
      userRole = "PARENT";
      userName = "Vikram Sharma (Guardian)";
      camId = "CAM-PAR-00000001";
      if (students[0]) setActiveStudentId(students[0].id);
    } else if (cleanId.startsWith("CAM-LIB") || userRole === "LIBRARIAN") {
      if (!providedPassword) {
        return { ok: false, error: "Password is required." };
      }
      userRole = "LIBRARIAN";
      userName = "Mrs. Sunita Ramanathan (Chief Librarian)";
      camId = "CAM-LIB-00000001";
    } else if (userRole === "ACCOUNTANT") {
      if (!providedPassword) {
        return { ok: false, error: "Password is required." };
      }
      userRole = "ACCOUNTANT";
      userName = "Finance Accountant";
      camId = "CAM-ACC-00000001";
    } else if (cleanId.startsWith("CAM-TRP") || userRole === "TRANSPORT_MANAGER") {
      if (!providedPassword) {
        return { ok: false, error: "Password is required." };
      }
      userRole = "TRANSPORT_MANAGER";
      userName = "Sardar Harpreet Singh (Fleet Incharge)";
      camId = "CAM-TRP-00000001";
    } else if (cleanId.startsWith("CAM-HST") || userRole === "HOSTEL_WARDEN") {
      if (!providedPassword) {
        return { ok: false, error: "Password is required." };
      }
      userRole = "HOSTEL_WARDEN";
      userName = "Dr. K. S. Murthy (Chief Residential Warden)";
      camId = "CAM-HST-00000001";
    } else if (!providedPassword) {
      return { ok: false, error: "Password is required." };
    }

    const newUser: AuthenticatedUser = {
      id: `usr_${Date.now()}`,
      camId,
      fullName: userName,
      email: userEmail || `${camId.toLowerCase()}@camconx.me`,
      role: userRole,
      institutionId: targetInsId,
      institutionName: targetInsName,
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    };

    setCurrentUser(newUser);
    setActiveRole(userRole);
    if (targetInsId) {
      setCurrentInstitutionId(targetInsId);
    }
    return { ok: true };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setActiveRole("INSTITUTION_ADMIN");
  };

  const updateFeeStructure = (structure: FeeStructure) => {
    setFeeStructures((prev) => {
      const exists = prev.some((item) => item.id === structure.id);
      return exists
        ? prev.map((item) => item.id === structure.id ? structure : item)
        : [structure, ...prev];
    });
  };

  const generateFeeBill = (
    studentId: string,
    dueDate: string,
    extraCharges: FeeCharge[],
    targetClassId?: string,
    baseChargesOverride?: FeeCharge[],
  ): FeeTransaction | null => {
    const student = students.find((item) => item.id === studentId);
    if (!student) return null;

    const matchedClass = targetClassId
      ? classes.find((campusClass) => campusClass.id === targetClassId)
      : classes.find((campusClass) =>
        campusClass.institutionId === student.currentInstitutionId
        && student.currentProgramOrClass.toLowerCase().includes(campusClass.name.toLowerCase())
      );
    const structure = feeStructures.find((item) =>
      item.institutionId === student.currentInstitutionId
      && (matchedClass
        ? item.targetClassId === matchedClass.id
        || item.targetClassOrCourse === `${matchedClass.name} — ${matchedClass.sectionOrBranch}`
        : item.targetClassOrCourse === student.currentProgramOrClass)
    );
    const baseCharges = baseChargesOverride
      ?? structure?.charges.filter((charge) => charge.mandatory || charge.amount > 0)
      ?? [];
    const validExtraCharges = extraCharges.filter((charge) => charge.amount > 0);
    const amount = [...baseCharges, ...validExtraCharges].reduce((sum, charge) => sum + charge.amount, 0);
    const chargeNames = [...baseCharges, ...validExtraCharges].map((charge) => charge.name);

    const transaction: FeeTransaction = {
      id: `CAM-FEE-${String(fees.length + 101).padStart(6, "0")}`,
      studentId: student.id,
      studentName: student.fullName,
      institutionId: student.currentInstitutionId,
      title: chargeNames.length > 0 ? chargeNames.join(" + ") : "Fee Invoice",
      charges: [...baseCharges, ...validExtraCharges],
      amount,
      dueDate,
      status: "PENDING",
    };

    setFees((prev) => [transaction, ...prev]);
    setStudents((prev) => prev.map((item) => item.id === studentId
      ? { ...item, feeStatus: "PARTIAL", feeDueAmount: item.feeDueAmount + amount }
      : item));
    return transaction;
  };

  const generateAllFeeBills = (
    dueDate: string,
    targetClassId?: string,
    targetSection?: string
  ): FeeTransaction[] => {
    const targetClass = targetClassId
      ? classes.find((campusClass) => campusClass.id === targetClassId)
      : undefined;
    const campusStudents = students.filter((student) => {
      if (student.currentInstitutionId !== currentInstitution.id) return false;
      if (targetClass && !student.currentProgramOrClass.toLowerCase().includes(targetClass.name.toLowerCase())) return false;
      if (targetSection && targetSection !== "ALL") {
        const sectionMatches = student.currentProgramOrClass.toLowerCase().includes(targetSection.toLowerCase());
        const classMatchesSection = targetClass?.sectionOrBranch.toLowerCase() === targetSection.toLowerCase();
        if (!sectionMatches && !classMatchesSection) return false;
      }
      return true;
    });
    const generatedBills: FeeTransaction[] = [];

    campusStudents.forEach((student) => {
      const duplicate = fees.some((fee) =>
        fee.studentId === student.id && fee.dueDate === dueDate && fee.status === "PENDING"
      );
      if (duplicate) return;

      const matchedClass = classes.find((campusClass) =>
        campusClass.institutionId === student.currentInstitutionId
        && student.currentProgramOrClass.toLowerCase().includes(campusClass.name.toLowerCase())
      );
      const structure = feeStructures.find((item) =>
        item.institutionId === student.currentInstitutionId
        && (matchedClass
          ? item.targetClassId === matchedClass.id
          || item.targetClassOrCourse === `${matchedClass.name} — ${matchedClass.sectionOrBranch}`
          : item.targetClassOrCourse === student.currentProgramOrClass)
      );
      const baseCharges = structure?.charges.filter((charge) => charge.mandatory || charge.amount > 0) ?? [];
      const amount = baseCharges.reduce((sum, charge) => sum + charge.amount, 0);
      if (amount <= 0) return;

      generatedBills.push({
        id: `CAM-FEE-${String(fees.length + 101 + generatedBills.length).padStart(6, "0")}`,
        studentId: student.id,
        studentName: student.fullName,
        institutionId: student.currentInstitutionId,
        title: baseCharges.map((charge) => charge.name).join(" + "),
        charges: baseCharges,
        amount,
        dueDate,
        status: "PENDING",
      });
    });

    if (generatedBills.length > 0) {
      setFees((prev) => [...generatedBills, ...prev]);
      setStudents((prev) => prev.map((student) => {
        const generatedBill = generatedBills.find((bill) => bill.studentId === student.id);
        return generatedBill
          ? { ...student, feeStatus: "PARTIAL", feeDueAmount: student.feeDueAmount + generatedBill.amount }
          : student;
      }));
    }

    return generatedBills;
  };

  const updateInstitutionModules = (
    modulesUpdate: Partial<Institution['modules']>,
    institutionId = currentInstitution.id
  ) => {
    setInstitutions((prev) =>
      prev.map((ins) =>
        ins.id === institutionId
          ? { ...ins, modules: { ...ins.modules, ...modulesUpdate } }
          : ins
      )
    );
  };

  const createClass = (classData: Omit<CampusClass, "id">): CampusClass => {
    const nextId = `CLS-${String(classes.length + 1).padStart(3, "0")}`;
    const newClass: CampusClass = {
      ...classData,
      id: nextId,
      institutionId: currentInstitution.id,
    };
    setClasses((prev) => [newClass, ...prev]);

    // Audit log
    const auditRecord: SecurityAuditRecord = {
      id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
      institutionId: currentInstitution.id,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      actor: "Academic Dean / Principal",
      role: "INSTITUTION_ADMIN",
      action: "CLASS_BATCH_PROVISIONED",
      targetResource: `Class ${newClass.name} (${newClass.code}) created`,
      ipAddress: "127.0.0.1",
      status: "SUCCESS",
    };
    setAuditLogs((prev) => [auditRecord, ...prev]);

    return newClass;
  };

  const createFacultyMember = (data: {
    name: string;
    email: string;
    designation: string;
    departmentOrWing: string;
    qualification: string;
    assignedSubjects: string[];
    assignedClassesOrCourses: string[];
    weeklyWorkloadHours?: number;
    loginPassword: string;
  }): FacultyMember => {
    const nextNum = 1001 + faculty.length;
    const nextId = `CAM-FAC-${String(nextNum).padStart(8, "0")}`;
    const newFaculty: FacultyMember = {
      id: nextId,
      institutionId: currentInstitution.id,
      name: data.name.trim(),
      email: data.email.trim() || `${nextId.toLowerCase()}@camconx.me`,
      designation: data.designation.trim() || "Subject Faculty",
      departmentOrWing: data.departmentOrWing.trim() || "Academic Department",
      qualification: data.qualification.trim() || "Postgraduate",
      assignedSubjects: data.assignedSubjects,
      assignedClassesOrCourses: data.assignedClassesOrCourses,
      attendanceRate: 100,
      weeklyWorkloadHours: data.weeklyWorkloadHours ?? 18,
      status: "Active",
      loginPassword: data.loginPassword.trim() || "CamFac@2026",
    };

    setFaculty((prev) => [newFaculty, ...prev]);
    setInstitutions((prev) =>
      prev.map((ins) =>
        ins.id === currentInstitution.id
          ? { ...ins, stats: { ...ins.stats, faculty: ins.stats.faculty + 1 } }
          : ins
      )
    );
    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
        institutionId: currentInstitution.id,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: "Institution Admin",
        role: "INSTITUTION_ADMIN",
        action: "FACULTY_CREDENTIALS_ISSUED",
        targetResource: `${newFaculty.name} (${newFaculty.id}) provisioned with subjects`,
        ipAddress: "127.0.0.1",
        status: "SUCCESS",
      },
      ...prev,
    ]);
    return newFaculty;
  };

  const updateFacultyAssignment = (
    facultyId: string,
    updates: Partial<
      Pick<
        FacultyMember,
        "assignedSubjects" | "assignedClassesOrCourses" | "loginPassword" | "designation" | "departmentOrWing" | "status"
      >
    >
  ) => {
    setFaculty((prev) =>
      prev.map((member) => (member.id === facultyId ? { ...member, ...updates } : member))
    );
    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
        institutionId: currentInstitution.id,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: "Institution Admin",
        role: "INSTITUTION_ADMIN",
        action: "FACULTY_ASSIGNMENT_UPDATED",
        targetResource: `Updated subjects/classes/credentials for ${facultyId}`,
        ipAddress: "127.0.0.1",
        status: "SUCCESS",
      },
      ...prev,
    ]);
  };

  const resetStudentPassword = (studentId: string, newPassword: string) => {
    const cleanPassword = newPassword.trim();
    if (!cleanPassword) return;
    setStudents((prev) =>
      prev.map((stu) => (stu.id === studentId ? { ...stu, loginPassword: cleanPassword } : stu))
    );
    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
        institutionId: currentInstitution.id,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: "Institution Admin",
        role: "INSTITUTION_ADMIN",
        action: "STUDENT_PASSWORD_ISSUED",
        targetResource: `Issued new login password for ${studentId}`,
        ipAddress: "127.0.0.1",
        status: "SUCCESS",
      },
      ...prev,
    ]);
  };

  const assignTimetableSlot = (
    slotData: Omit<TimetableSlot, "id" | "institutionId">
  ): TimetableSlot => {
    const existing = timetableSlots.find(
      (slot) =>
        slot.institutionId === currentInstitution.id &&
        slot.targetClassOrCourse === slotData.targetClassOrCourse &&
        slot.dayOfWeek === slotData.dayOfWeek &&
        slot.periodNumber === slotData.periodNumber
    );

    const nextSlot: TimetableSlot = {
      ...slotData,
      id: existing?.id || `TT-${Date.now()}`,
      institutionId: currentInstitution.id,
    };

    setTimetableSlots((prev) =>
      existing
        ? prev.map((slot) => (slot.id === existing.id ? nextSlot : slot))
        : [...prev, nextSlot]
    );

    setFaculty((prev) =>
      prev.map((member) => {
        if (member.id !== slotData.facultyId) return member;
        const subjects = new Set(member.assignedSubjects || []);
        subjects.add(slotData.subject);
        const classList = new Set(member.assignedClassesOrCourses || []);
        classList.add(slotData.targetClassOrCourse);
        return {
          ...member,
          assignedSubjects: Array.from(subjects),
          assignedClassesOrCourses: Array.from(classList),
        };
      })
    );

    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
        institutionId: currentInstitution.id,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: "Academic Coordinator",
        role: "INSTITUTION_ADMIN",
        action: "TIMETABLE_SCHEDULE_ASSIGNED",
        targetResource: `${slotData.dayOfWeek} P${slotData.periodNumber}: ${slotData.subject} -> ${slotData.facultyName} (${slotData.targetClassOrCourse})`,
        ipAddress: "127.0.0.1",
        status: "SUCCESS",
      },
      ...prev,
    ]);

    return nextSlot;
  };

  const deleteTimetableSlot = (slotId: string) => {
    setTimetableSlots((prev) => prev.filter((slot) => slot.id !== slotId));
  };

  const computeGradeFromTotal = (total: number): string => {
    if (total >= 90) return "A+";
    if (total >= 80) return "A";
    if (total >= 70) return "B+";
    if (total >= 60) return "B";
    if (total >= 50) return "C";
    return "D";
  };

  const applyScoreToStudent = (
    student: StudentRecord,
    subject: string,
    marks: { internal: number; exam: number }
  ): StudentRecord => {
    const total = marks.internal + marks.exam;
    const grade = computeGradeFromTotal(total);
    const existingScoreIdx = student.academicScores.findIndex(
      (sc) => sc.subject.toLowerCase() === subject.toLowerCase()
    );
    const newScores = [...student.academicScores];

    if (existingScoreIdx >= 0) {
      newScores[existingScoreIdx] = {
        subject,
        internal: marks.internal,
        exam: marks.exam,
        total,
        grade,
      };
    } else {
      newScores.push({
        subject,
        internal: marks.internal,
        exam: marks.exam,
        total,
        grade,
      });
    }

    const avgScore = Math.round(newScores.reduce((acc, curr) => acc + curr.total, 0) / newScores.length);
    let overallGrade = "A";
    if (avgScore >= 90) overallGrade = "A+";
    else if (avgScore >= 75) overallGrade = "A";
    else if (avgScore >= 60) overallGrade = "B";

    return {
      ...student,
      academicScores: newScores,
      overallGradeOrCGPA:
        currentInstitution.type === "COLLEGE" ? `${(avgScore / 10).toFixed(1)} CGPA` : overallGrade,
    };
  };

  const uploadStudentMarks = (
    studentId: string,
    subject: string,
    marks: { internal: number; exam: number }
  ) => {
    const total = marks.internal + marks.exam;
    const grade = computeGradeFromTotal(total);

    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? applyScoreToStudent(s, subject, marks) : s))
    );

    const auditRecord: SecurityAuditRecord = {
      id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
      institutionId: currentInstitution.id,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      actor: "Subject Faculty / Examination Board",
      role: "FACULTY",
      action: "MARKS_EVALUATION_UPLOADED",
      targetResource: `Marks for ${studentId} in ${subject} (${total}/100 - ${grade})`,
      ipAddress: "127.0.0.1",
      status: "SUCCESS",
    };
    setAuditLogs((prev) => [auditRecord, ...prev]);
  };

  const submitClassSubjectMarks = (data: {
    className: string;
    subject: string;
    facultyId: string;
    facultyName: string;
    examTerm: string;
    entries: Array<{ studentId: string; internal: number; exam: number }>;
  }): SubjectMarksSubmission => {
    const entryMap = new Map(data.entries.map((entry) => [entry.studentId, entry]));

    setStudents((prev) =>
      prev.map((student) => {
        const entry = entryMap.get(student.id);
        if (!entry) return student;
        return applyScoreToStudent(student, data.subject, {
          internal: entry.internal,
          exam: entry.exam,
        });
      })
    );

    const nowStamp = new Date().toISOString().replace("T", " ").slice(0, 16);
    const existing = subjectMarksSubmissions.find(
      (sub) =>
        sub.institutionId === currentInstitution.id &&
        sub.className === data.className &&
        sub.subject.toLowerCase() === data.subject.toLowerCase() &&
        sub.examTerm === data.examTerm
    );

    const submissionRecord: SubjectMarksSubmission = {
      id: existing?.id || `SUBM-${Date.now()}`,
      institutionId: currentInstitution.id,
      className: data.className,
      subject: data.subject,
      facultyId: data.facultyId,
      facultyName: data.facultyName,
      examTerm: data.examTerm,
      submittedAt: nowStamp,
      studentsGradedCount: data.entries.length,
      status: "SUBMITTED",
    };

    const nextSubmissions = existing
      ? subjectMarksSubmissions.map((s) => (s.id === existing.id ? submissionRecord : s))
      : [submissionRecord, ...subjectMarksSubmissions];
    setSubjectMarksSubmissions(nextSubmissions);

    const targetClass = classes.find(
      (cls) => cls.institutionId === currentInstitution.id && cls.name === data.className
    );
    if (targetClass) {
      const submittedSubjectsForClass = new Set(
        nextSubmissions
          .filter(
            (sub) =>
              sub.institutionId === currentInstitution.id &&
              sub.className === data.className &&
              sub.examTerm === data.examTerm
          )
          .map((sub) => sub.subject.toLowerCase())
      );
      const allSubjectsSubmitted = targetClass.subjects.every((sub) =>
        submittedSubjectsForClass.has(sub.toLowerCase())
      );
      if (allSubjectsSubmitted) {
        setClassResultDeclarations((prev) => {
          const idx = prev.findIndex(
            (decl) => decl.institutionId === currentInstitution.id && decl.className === data.className
          );
          if (idx >= 0 && prev[idx].status === "DECLARED") return prev;
          if (idx >= 0) {
            return prev.map((decl, i) =>
              i === idx ? { ...decl, status: "READY_TO_DECLARE" } : decl
            );
          }
          return [
            {
              id: `DECL-${Date.now()}`,
              institutionId: currentInstitution.id,
              className: data.className,
              examTerm: data.examTerm,
              declarationDate: new Date().toISOString().slice(0, 10),
              status: "READY_TO_DECLARE",
              announcementNote: "All subject teachers have submitted marks. Ready for official declaration.",
            },
            ...prev,
          ];
        });
      }
    }

    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
        institutionId: currentInstitution.id,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: `${data.facultyName} (${data.facultyId})`,
        role: "FACULTY",
        action: "CLASS_SUBJECT_MARKS_SUBMITTED",
        targetResource: `${data.className} • ${data.subject} (${data.entries.length} students)`,
        ipAddress: "127.0.0.1",
        status: "SUCCESS",
      },
      ...prev,
    ]);

    return submissionRecord;
  };

  const announceClassResultDeclaration = (data: {
    className: string;
    examTerm: string;
    declarationDate: string;
    declareNow: boolean;
    announcementNote?: string;
  }): ClassResultDeclaration => {
    const existing = classResultDeclarations.find(
      (decl) =>
        decl.institutionId === currentInstitution.id &&
        decl.className === data.className &&
        decl.examTerm === data.examTerm
    );
    const nowStamp = new Date().toISOString().replace("T", " ").slice(0, 16);
    const declaration: ClassResultDeclaration = {
      id: existing?.id || `DECL-${Date.now()}`,
      institutionId: currentInstitution.id,
      className: data.className,
      examTerm: data.examTerm,
      declarationDate: data.declarationDate,
      status: data.declareNow ? "DECLARED" : existing?.status === "READY_TO_DECLARE" ? "READY_TO_DECLARE" : "PENDING_TEACHERS",
      declaredBy: data.declareNow ? currentUser?.fullName || "Principal / Exam Controller" : existing?.declaredBy,
      declaredAt: data.declareNow ? nowStamp : existing?.declaredAt,
      announcementNote:
        data.announcementNote?.trim() ||
        (data.declareNow
          ? `Official ${data.examTerm} results declared for ${data.className}.`
          : `Result declaration scheduled for ${data.declarationDate}.`),
    };

    setClassResultDeclarations((prev) =>
      existing
        ? prev.map((item) => (item.id === existing.id ? declaration : item))
        : [declaration, ...prev]
    );

    const formattedAnnDate = new Date(`${data.declarationDate}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const newAnnouncement = data.declareNow
      ? `Results Declared (${data.className} • ${data.examTerm}): Official marks published on ${formattedAnnDate}. Check Student Desk & Academic Passport.`
      : `Result Declaration Date Announced (${data.className} • ${data.examTerm}): Results will be declared on ${formattedAnnDate}.`;

    setInstitutions((prev) =>
      prev.map((ins) =>
        ins.id === currentInstitution.id
          ? {
            ...ins,
            website: {
              ...ins.website,
              announcements: [
                newAnnouncement,
                ...ins.website.announcements.filter((a) => !a.includes(`(${data.className} • ${data.examTerm})`)),
              ],
            },
          }
          : ins
      )
    );

    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
        institutionId: currentInstitution.id,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: currentUser?.fullName || "Principal / Exam Controller",
        role: "INSTITUTION_ADMIN",
        action: data.declareNow ? "CLASS_RESULTS_DECLARED" : "RESULT_DECLARATION_DATE_ANNOUNCED",
        targetResource: `${data.className} (${data.examTerm}) — Date: ${data.declarationDate}`,
        ipAddress: "127.0.0.1",
        status: "SUCCESS",
      },
      ...prev,
    ]);

    return declaration;
  };

  const circulateCampusNotice = (data: {
    title: string;
    message: string;
    category: CampusNotice["category"];
    audience: CampusNotice["audience"];
    targetClassOrCourse?: string;
    publishToWebsite?: boolean;
  }): CampusNotice => {
    const newNotice: CampusNotice = {
      id: `NTC-${Date.now()}`,
      institutionId: currentInstitution.id,
      title: data.title.trim(),
      message: data.message.trim(),
      category: data.category,
      audience: data.audience,
      targetClassOrCourse:
        data.audience === "CLASS" ? data.targetClassOrCourse : undefined,
      sentBy: currentUser?.fullName || `${currentInstitution.name} Admin`,
      sentByRole: currentUser?.role || activeRole,
      createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
      publishToWebsite: Boolean(data.publishToWebsite),
    };

    setCampusNotices((prev) => [newNotice, ...prev]);

    if (newNotice.publishToWebsite) {
      setInstitutions((prev) =>
        prev.map((ins) =>
          ins.id === currentInstitution.id
            ? {
              ...ins,
              website: {
                ...ins.website,
                announcements: [
                  `${newNotice.title}: ${newNotice.message}`,
                  ...ins.website.announcements,
                ],
              },
            }
            : ins
        )
      );
    }

    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
        institutionId: currentInstitution.id,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: newNotice.sentBy,
        role: newNotice.sentByRole,
        action: "CAMPUS_NOTICE_CIRCULATED",
        targetResource: `[${newNotice.category}] ${newNotice.title} -> ${newNotice.audience}${newNotice.targetClassOrCourse ? ` (${newNotice.targetClassOrCourse})` : ""
          }`,
        ipAddress: "127.0.0.1",
        status: "SUCCESS",
      },
      ...prev,
    ]);

    return newNotice;
  };

  const deleteCampusNotice = (noticeId: string) => {
    setCampusNotices((prev) => prev.filter((item) => item.id !== noticeId));
  };

  const createExamCycle = (data: {
    name: string;
    maxInternal: number;
    maxTheory: number;
    startDate: string;
    endDate: string;
    targetDeclarationDate: string;
    controllerName?: string;
  }): ExamCycle => {
    const newExam: ExamCycle = {
      id: `EXM-${String(examCycles.length + 1).padStart(3, "0")}`,
      institutionId: currentInstitution.id,
      name: data.name.trim(),
      maxInternal: data.maxInternal,
      maxTheory: data.maxTheory,
      startDate: data.startDate,
      endDate: data.endDate,
      targetDeclarationDate: data.targetDeclarationDate,
      status: "MARKS_OPEN",
      controllerName: data.controllerName?.trim() || currentUser?.fullName || "Examination Controller",
    };

    setExamCycles((prev) => [newExam, ...prev]);

    const classRecords = classes.filter((c) => c.institutionId === currentInstitution.id);
    const defaultFaculty = faculty.find((f) => f.institutionId === currentInstitution.id) || faculty[0];
    if (defaultFaculty && classRecords.length > 0) {
      const generatedAssignments: ExamSubjectAssignment[] = [];
      classRecords.forEach((cls) => {
        cls.subjects.forEach((subject, idx) => {
          const matchingFaculty =
            faculty.find(
              (f) =>
                f.institutionId === currentInstitution.id &&
                (f.assignedSubjects || []).some((sub) =>
                  sub.toLowerCase().includes(subject.toLowerCase())
                )
            ) || defaultFaculty;
          generatedAssignments.push({
            id: `EXA-${Date.now()}-${cls.id}-${idx}`,
            institutionId: currentInstitution.id,
            examId: newExam.id,
            examTerm: newExam.name,
            className: cls.name,
            subject,
            facultyId: matchingFaculty.id,
            facultyName: matchingFaculty.name,
            examDate: newExam.startDate,
            examTime: "09:00 AM - 12:00 PM",
            room: cls.roomNumber,
          });
        });
      });
      if (generatedAssignments.length > 0) {
        setExamSubjectAssignments((prev) => [...prev, ...generatedAssignments]);
      }
    }

    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
        institutionId: currentInstitution.id,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        actor: newExam.controllerName,
        role: "INSTITUTION_ADMIN",
        action: "EXAM_CYCLE_CREATED",
        targetResource: `Exam "${newExam.name}" (${newExam.startDate} to ${newExam.endDate})`,
        ipAddress: "127.0.0.1",
        status: "SUCCESS",
      },
      ...prev,
    ]);

    return newExam;
  };

  const updateExamCycleStatus = (examId: string, status: ExamCycle["status"]) => {
    setExamCycles((prev) =>
      prev.map((exam) => (exam.id === examId ? { ...exam, status } : exam))
    );
  };

  const assignExamSubjectTeacher = (data: {
    examId: string;
    examTerm: string;
    className: string;
    subject: string;
    facultyId: string;
    facultyName: string;
    examDate: string;
    examTime: string;
    room: string;
  }): ExamSubjectAssignment => {
    const existing = examSubjectAssignments.find(
      (item) =>
        item.institutionId === currentInstitution.id &&
        item.examTerm === data.examTerm &&
        item.className === data.className &&
        item.subject.toLowerCase() === data.subject.toLowerCase()
    );

    const nextItem: ExamSubjectAssignment = {
      ...data,
      id: existing?.id || `EXA-${Date.now()}`,
      institutionId: currentInstitution.id,
    };

    setExamSubjectAssignments((prev) =>
      existing
        ? prev.map((item) => (item.id === existing.id ? nextItem : item))
        : [...prev, nextItem]
    );

    setFaculty((prev) =>
      prev.map((member) => {
        if (member.id !== data.facultyId) return member;
        const subjects = new Set(member.assignedSubjects || []);
        subjects.add(data.subject);
        const classList = new Set(member.assignedClassesOrCourses || []);
        classList.add(data.className);
        return {
          ...member,
          assignedSubjects: Array.from(subjects),
          assignedClassesOrCourses: Array.from(classList),
        };
      })
    );

    return nextItem;
  };

  const allotHostelRoom = (
    data: Omit<HostelAllocation, "id" | "status">
  ): { ok: boolean; allocation?: HostelAllocation; error?: string } => {
    const cleanRoom = data.roomNumber.trim().toUpperCase();
    if (!cleanRoom) {
      return { ok: false, error: "Enter a room number to allot." };
    }

    const bedOccupiedByOther = hostelAllocations.find(
      (item) =>
        item.status === "ACTIVE" &&
        item.blockId === data.blockId &&
        item.floor === data.floor &&
        item.roomNumber.toUpperCase() === cleanRoom &&
        item.bedCode === data.bedCode &&
        item.studentId !== data.studentId
    );
    if (bedOccupiedByOther) {
      const occupant = students.find((s) => s.id === bedOccupiedByOther.studentId);
      return {
        ok: false,
        error: `${data.bedCode} in Room ${cleanRoom} (${data.floor}) is already allotted to ${occupant?.fullName || bedOccupiedByOther.studentId}. Choose another bed or room.`,
      };
    }

    const existingStudentActive = hostelAllocations.find(
      (item) => item.status === "ACTIVE" && item.studentId === data.studentId
    );

    const newAllocation: HostelAllocation = {
      ...data,
      roomNumber: cleanRoom,
      id: `CAM-RM-${String(hostelAllocations.length + 1).padStart(6, "0")}`,
      status: "ACTIVE",
    };

    setHostelAllocations((prev) => [
      newAllocation,
      ...prev.map((item) =>
        item.status === "ACTIVE" && item.studentId === data.studentId
          ? { ...item, status: "VACATED" as const }
          : item
      ),
    ]);

    setHostelBlocks((prev) =>
      prev.map((block) => {
        const wasHere = existingStudentActive?.blockId === block.id;
        const isHere = data.blockId === block.id;
        if (!wasHere && !isHere) return block;
        const bedDelta = (isHere ? 1 : 0) - (wasHere ? 1 : 0);
        const nextBeds = Math.max(0, Math.min(block.totalBeds, block.allocatedBeds + bedDelta));
        const nextRooms = Math.max(
          0,
          Math.min(block.totalRooms, block.occupiedRooms + (bedDelta > 0 ? 1 : 0))
        );
        return {
          ...block,
          allocatedBeds: nextBeds,
          occupiedRooms: nextRooms,
        };
      })
    );

    return { ok: true, allocation: newAllocation };
  };

  const vacateHostelRoom = (allocationId: string) => {
    const target = hostelAllocations.find((item) => item.id === allocationId && item.status === "ACTIVE");
    if (!target) return;

    setHostelAllocations((prev) =>
      prev.map((item) => (item.id === allocationId ? { ...item, status: "VACATED" } : item))
    );
    setHostelBlocks((prev) =>
      prev.map((block) =>
        block.id === target.blockId
          ? {
            ...block,
            allocatedBeds: Math.max(0, block.allocatedBeds - 1),
          }
          : block
      )
    );
  };

  const addHostelBlock = (
    data: Omit<HostelBlock, "id" | "occupiedRooms" | "allocatedBeds">
  ): HostelBlock => {
    const newBlock: HostelBlock = {
      ...data,
      id: `CAM-HST-${String(hostelBlocks.length + 1).padStart(6, "0")}`,
      occupiedRooms: 0,
      allocatedBeds: 0,
    };
    setHostelBlocks((prev) => [...prev, newBlock]);
    return newBlock;
  };

  const removeExamSubjectAssignment = (assignmentId: string) => {
    setExamSubjectAssignments((prev) => prev.filter((item) => item.id !== assignmentId));
  };

  return (
    <PlatformContext.Provider
      value={{
        institutions,
        currentInstitution,
        students,
        faculty,
        fees,
        feeStructures,
        admissions,
        transportRoutes,
        addTransportRoute,
        updateTransportRouteStatus,
        adjustTransportRouteSeats,
        hostelBlocks,
        hostelAllocations,
        allotHostelRoom,
        vacateHostelRoom,
        addHostelBlock,
        libraryBooks,
        libraryLoans,
        assignments,
        placements,
        auditLogs,
        platformSubscriptionPrices,
        platformCommissionRates,
        platformRegistrationPricing,
        platformSubscriptionInvoices,
        platformRegistrationInvoices,
        activeRole,
        activeStudentId,
        selectInstitution,
        setActiveRole,
        registerInstitution,
        transferStudent,
        updateStudentIdDetails,
        updateStudentAttendance,
        updateWebsiteContent,
        payFeeTransaction,
        advanceAdmissionStage,
        addAdmissionInquiry,
        enrollStudent,
        borrowBook,
        returnBook,
        createLibraryFineInvoice,
        addNewBook,
        createAssignment,
        applyForPlacementDrive,
        currentUser,
        loginUser,
        logoutUser,
        classes,
        createClass,
        timetableSlots,
        createFacultyMember,
        updateFacultyAssignment,
        resetStudentPassword,
        assignTimetableSlot,
        deleteTimetableSlot,
        uploadStudentMarks,
        subjectMarksSubmissions,
        classResultDeclarations,
        submitClassSubjectMarks,
        announceClassResultDeclaration,
        campusNotices,
        circulateCampusNotice,
        deleteCampusNotice,
        examCycles,
        examSubjectAssignments,
        createExamCycle,
        updateExamCycleStatus,
        assignExamSubjectTeacher,
        removeExamSubjectAssignment,
        updateInstitutionModules,
        updateInstitutionDetails: (data: Partial<Institution>) => {
          setInstitutions((prev) =>
            prev.map((ins) =>
              ins.id === currentInstitution.id
                ? { ...ins, ...data }
                : ins
            )
          );
        },
        updateFeeStructure,
        generateFeeBill,
        generateAllFeeBills,
        updatePlatformSubscriptionPrice,
        updatePlatformCommissionRate,
        updatePlatformRegistrationPricing,
        reviewInstitutionKyc,
        markPlatformRegistrationInvoicePaid,
        createPlatformSubscriptionInvoice,
        markPlatformSubscriptionInvoicePaid,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return context;
}
