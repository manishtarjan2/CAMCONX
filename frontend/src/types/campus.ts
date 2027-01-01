export type InstitutionType = 'SCHOOL' | 'COLLEGE';
export type SubscriptionCadence = "MONTHLY" | "YEARLY";

export interface PlatformSubscriptionPrices {
  SCHOOL: Record<SubscriptionCadence, number>;
  COLLEGE: Record<SubscriptionCadence, number>;
}

export interface PlatformSubscriptionInvoice {
  id: string;
  institutionId: string;
  cadence: SubscriptionCadence;
  periodStart: string;
  periodEnd: string;
  issuedAt: string;
  dueDate: string;
  baseAmount: number;
  commissionRate: number;
  commissionAmount: number;
  amount: number;
  status: "PENDING" | "PAID";
  paidAt?: string;
  paymentReference?: string;
}

export interface PlatformCommissionRates {
  SCHOOL: Record<SubscriptionCadence, number>;
  COLLEGE: Record<SubscriptionCadence, number>;
}

export interface PlatformRegistrationPricing {
  SCHOOL: { amount: number; gstRate: number };
  COLLEGE: { amount: number; gstRate: number };
}

export interface PlatformRegistrationInvoice {
  id: string;
  institutionId: string;
  issuedAt: string;
  dueDate: string;
  baseAmount: number;
  gstRate: number;
  gstAmount: number;
  amount: number;
  status: "PENDING" | "PAID";
  paidAt?: string;
  paymentReference?: string;
}

export interface CampusFeatureModuleSettings {
  // Core Modules
  attendanceTracking: boolean;
  examinationsAndReportCards: boolean;
  feeCollectionGateway: boolean;
  admissionsFunnel: boolean;
  digitalLibrary: boolean;
  fleetTransport: boolean;
  residentialHostel: boolean;
  studentAcademicPassport: boolean;
  parentCommunicationSMS: boolean;
  noCodeWebsitePortal: boolean;

  // Specific to School vs College
  schoolHouseSystem: boolean;
  schoolPTMMeetings: boolean;
  collegePlacementCell: boolean;
  collegeSemesterCredits: boolean;
  collegeAlumniNetwork: boolean;
}

export interface Institution {
  id: string; // e.g. CAM-INS-000001
  tenantId: string;
  name: string;
  displayName: string;
  type: InstitutionType;
  subdomain: string;
  boardOrAffiliation: string;
  establishedYear: number;
  city: string;
  state: string;
  fullAddress?: string;
  authorityName?: string;
  authorityDesignation?: string;
  officialEmail?: string;
  officialPhone?: string;
  panNumber?: string;
  logoUrl?: string;
  gstNumber?: string;
  kycStatus?: "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED";
  kycDocumentNames?: string[];
  managedBy?: string; // "CAMCONX Cloud Network"
  status: 'PENDING' | 'APPROVED' | 'ACTIVE';
  stats: {
    students: number;
    faculty: number;
    coursesOrClasses: number;
    attendanceAvg: number;
    feeCollectionRate: number;
  };
  website: {
    heroTitle: string;
    heroSubtitle: string;
    tagline: string;
    primaryColor: string;
    secondaryColor: string;
    announcements: string[];
    isPublished: boolean;
  };
  modules: CampusFeatureModuleSettings;
}

export interface AuthenticatedUser {
  id: string;
  camId: string; // e.g. CAM-ADM-00000001 or CAM-STU-00045821
  fullName: string;
  email: string;
  role:
    | "SUPER_ADMIN"
    | "INSTITUTION_ADMIN"
    | "FACULTY"
    | "STUDENT"
    | "PARENT"
    | "LIBRARIAN"
    | "ACCOUNTANT"
    | "TRANSPORT_MANAGER"
    | "HOSTEL_WARDEN";
  institutionId?: string;
  institutionName?: string;
  avatarUrl: string;
}

export interface StudentRecord {
  id: string; // Permanent CAM-STU-00000001
  fullName: string;
  avatar: string;
  email: string;
  phone: string;
  address?: string;
  bloodGroup?: string;
  gender: string;
  dob: string;
  parentName: string;
  parentPhone: string;
  currentInstitutionId: string;
  currentInstitutionName: string;
  currentProgramOrClass: string;
  rollNo: string;
  enrollmentStatus: 'ACTIVE' | 'TRANSFERRED' | 'ALUMNI';
  attendancePercentage: number;
  overallGradeOrCGPA: string;
  feeStatus: 'PAID' | 'PARTIAL' | 'OVERDUE';
  feeDueAmount: number;
  academicPassport: {
    journey: Array<{
      year: string;
      institution: string;
      stage: string;
      status: 'Completed' | 'Current' | 'Transferred';
      gradeOrScore: string;
      creditsOrMarks: string;
      transferCertificateNo?: string;
    }>;
    verifiedSkills: string[];
    officialCertificatesCount: number;
  };
  attendanceSummary: {
    presentDays: number;
    totalDays: number;
    recentTimeline: Array<{ date: string; subject: string; status: 'Present' | 'Absent' | 'Late' }>;
  };
  academicScores: Array<{
    subject: string;
    internal: number;
    exam: number;
    total: number;
    grade: string;
  }>;
  loginPassword?: string;
}

export interface FacultyMember {
  id: string; // CAM-FAC-00000001
  institutionId?: string;
  name: string;
  email: string;
  designation: string;
  departmentOrWing: string;
  assignedClassesOrCourses: string[];
  assignedSubjects?: string[];
  attendanceRate: number;
  qualification: string;
  weeklyWorkloadHours: number;
  status: 'Active' | 'On Leave';
  loginPassword?: string;
}

export interface TimetableSlot {
  id: string;
  institutionId: string;
  targetClassOrCourse: string;
  dayOfWeek: 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT';
  periodNumber: number;
  timeSlot: string;
  subject: string;
  facultyId: string;
  facultyName: string;
  room: string;
  type: 'Lecture' | 'Lab' | 'Tutorial';
}

export interface FeeCharge {
  id: string;
  name: string;
  amount: number;
  mandatory: boolean;
}

export interface FeeStructure {
  id: string;
  institutionId: string;
  targetClassOrCourse: string;
  targetClassId?: string;
  targetSection?: string;
  academicYear: string;
  charges: FeeCharge[];
}

export interface FeeTransaction {
  id: string; // CAM-FEE-000001
  studentId: string;
  studentName: string;
  institutionId: string;
  libraryLoanId?: string;
  title: string;
  charges?: FeeCharge[];
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  paymentMode?: 'UPI' | 'NetBanking' | 'Card' | 'Cheque';
  receiptNo?: string;
}

export interface AdmissionInquiry {
  id: string; // CAM-ADM-000001
  applicantName: string;
  guardianName: string;
  contactEmail: string;
  contactPhone: string;
  targetProgramOrClass: string;
  institutionId: string;
  appliedDate: string;
  stage: 'INQUIRY' | 'DOCUMENT_VERIFIED' | 'ENTRANCE_TEST' | 'OFFERED' | 'ENROLLED';
  entranceScore?: string;
}

export interface TransportRoute {
  id: string; // CAM-TRP-000001
  routeNumber: string;
  routeName: string;
  vehicleNo: string;
  driverName: string;
  driverContact: string;
  capacity: number;
  allocatedStudents: number;
  status: 'On Route' | 'At Campus' | 'Maintenance';
  stops: string[];
}

export interface HostelBlock {
  id: string; // CAM-HST-000001
  institutionId?: string;
  blockName: string;
  type: 'Boys' | 'Girls';
  wardenName: string;
  wardenContact: string;
  totalFloors?: number;
  roomsPerFloor?: number;
  totalRooms: number;
  occupiedRooms: number;
  totalBeds: number;
  allocatedBeds: number;
  monthlyFee: number;
}

export interface HostelAllocation {
  id: string; // CAM-RM-000001
  institutionId: string;
  studentId: string;
  blockId: string;
  floor: string;
  roomNumber: string;
  bedCode: string;
  roomType: 'Single AC' | 'Twin Non-AC' | 'Twin AC' | 'Triple Dorm';
  messPlan: 'Veg + Standard Mess' | 'Special Diet + Mess' | 'Room Only (No Mess)';
  monthlyFee: number;
  checkInDate: string;
  emergencyContact: string;
  status: 'ACTIVE' | 'VACATED';
  remarks?: string;
}

export interface LibraryBook {
  id: string; // CAM-LIB-000001
  title: string;
  author: string;
  isbn: string;
  barcode?: string; // Shared barcode across all physical copies of the same book
  category: string;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string;
}

export interface LibraryLoan {
  id: string;
  bookId: string;
  studentId: string;
  institutionId: string;
  issuedAt: string;
  dueDate: string;
  returnedAt?: string;
}

export interface CampusAssignment {
  id: string; // CAM-ASG-000001
  institutionId?: string;
  title: string;
  subject: string;
  targetClassOrCourse: string;
  assignedBy: string;
  dueDate: string;
  totalSubmissions: number;
  maxMarks: number;
  status: 'Active' | 'Graded' | 'Closed';
}

export interface CollegePlacementDrive {
  id: string; // CAM-PLC-000001
  companyName: string;
  role: string;
  packageLPA: number;
  eligibilityCGPA: number;
  applicationsCount: number;
  shortlistedCount: number;
  interviewDate: string;
  status: 'Registrations Open' | 'Interviews Ongoing' | 'Completed';
}

export interface SecurityAuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  targetResource: string;
  institutionId: string;
  ipAddress: string;
  status: 'SUCCESS' | 'FLAGGED';
}

export interface CampusClass {
  id: string; // e.g. CLS-001
  institutionId: string;
  name: string; // "Class 11 - Science (PCM)" or "B.Tech Computer Science (1st Sem)"
  code: string; // "SCI-11-A"
  sectionOrBranch: string; // "Section A" / "Batch 2026"
  classTeacherOrMentor: string; // "Prof. Sarah Jenkins"
  roomNumber: string; // "Room 304, Academic Block"
  academicYear: string; // "2026-2027"
  subjects: string[]; // ["Physics", "Chemistry", "Mathematics", "Computer Science"]
  maxCapacity: number;
}

export interface SubjectMarksSubmission {
  id: string;
  institutionId: string;
  className: string;
  subject: string;
  facultyId: string;
  facultyName: string;
  examTerm: string;
  submittedAt: string;
  studentsGradedCount: number;
  status: 'SUBMITTED';
}

export interface ClassResultDeclaration {
  id: string;
  institutionId: string;
  className: string;
  examTerm: string;
  declarationDate: string;
  status: 'PENDING_TEACHERS' | 'READY_TO_DECLARE' | 'DECLARED';
  declaredBy?: string;
  declaredAt?: string;
  announcementNote?: string;
}

export interface CampusNotice {
  id: string;
  institutionId: string;
  title: string;
  message: string;
  category: 'CIRCULAR' | 'MESSAGE' | 'EXAM_NOTICE' | 'URGENT';
  audience: 'ALL' | 'STUDENTS' | 'PARENTS' | 'FACULTY' | 'CLASS';
  targetClassOrCourse?: string;
  sentBy: string;
  sentByRole: string;
  createdAt: string;
  publishToWebsite: boolean;
}

export interface ExamCycle {
  id: string;
  institutionId: string;
  name: string;
  maxInternal: number;
  maxTheory: number;
  startDate: string;
  endDate: string;
  targetDeclarationDate: string;
  status: 'SCHEDULED' | 'MARKS_OPEN' | 'DECLARED';
  controllerName: string;
}

export interface ExamSubjectAssignment {
  id: string;
  institutionId: string;
  examId: string;
  examTerm: string;
  className: string;
  subject: string;
  facultyId: string;
  facultyName: string;
  examDate: string;
  examTime: string;
  room: string;
}
