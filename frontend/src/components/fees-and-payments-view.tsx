"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  CreditCard,
  DollarSign,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Camera,
  UserRound,
  X,
  Plus,
  Trash2,
  Printer,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { FeeCharge, FeeTransaction, StudentRecord } from "@/types/campus";
import { StudentIdScanner } from "@/components/student-id-scanner";
import confetti from "canvas-confetti";
import { jsPDF } from "jspdf";

type FeePdfLayout = "FULL_A4" | "HALF_A4";

type PdfLayoutRequest = {
  title: string;
  description: string;
  onSelect: (layout: FeePdfLayout) => void | Promise<void>;
};

const mergeFeeCharges = (baseCharges: FeeCharge[], updatedCharges: FeeCharge[]) => {
  const mergedCharges = baseCharges.map((charge) => ({ ...charge }));

  updatedCharges
    .filter((charge) => charge.name.trim() && charge.amount > 0)
    .forEach((charge) => {
      const normalizedName = charge.name.trim().toLowerCase();
      const existingIndex = mergedCharges.findIndex(
        (existing) => existing.name.trim().toLowerCase() === normalizedName,
      );

      if (existingIndex >= 0) {
        mergedCharges[existingIndex] = {
          ...mergedCharges[existingIndex],
          amount: charge.amount,
        };
      } else {
        mergedCharges.push({
          ...charge,
          name: charge.name.trim(),
          mandatory: false,
        });
      }
    });

  return mergedCharges;
};

const formatFeeDate = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export function FeesAndPaymentsView() {
  const {
    currentInstitution,
    fees,
    payFeeTransaction,
    students,
    feeStructures,
    generateFeeBill,
    generateAllFeeBills,
    classes,
    currentUser,
    activeStudentId,
    updateFeeStructure,
  } = usePlatform();
  const [filterStatus, setFilterStatus] = useState<"ALL" | "PAID" | "PENDING" | "OVERDUE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activePaymentModal, setActivePaymentModal] = useState<FeeTransaction | null>(null);
  const [selectedPayMode, setSelectedPayMode] = useState<"UPI" | "NetBanking" | "Card">("UPI");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [studentLookupError, setStudentLookupError] = useState<string | null>(null);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const campusStudents = students.filter((student) => student.currentInstitutionId === currentInstitution.id);
  const campusClasses = classes.filter((item) => item.institutionId === currentInstitution.id);
  const campusTransactions = fees.filter((fee) => fee.institutionId === currentInstitution.id);
  const [billStudentId, setBillStudentId] = useState(campusStudents[0]?.id || "");
  const [billDueDate, setBillDueDate] = useState("2026-12-31");
  const [billClassId, setBillClassId] = useState(campusClasses[0]?.id || "");
  const [extraCharges, setExtraCharges] = useState([
    { id: "extra-late", name: "Late Fee", amount: 0, mandatory: false },
  ]);
  const [showBillToast, setShowBillToast] = useState(false);
  const [billToastMessage, setBillToastMessage] = useState("");
  const [billToastIsError, setBillToastIsError] = useState(false);
  const [pdfLayoutRequest, setPdfLayoutRequest] = useState<PdfLayoutRequest | null>(null);
  const [bulkBillDueDate, setBulkBillDueDate] = useState("2026-12-31");
  const [bulkClassId, setBulkClassId] = useState("ALL");
  const [bulkSection, setBulkSection] = useState("ALL");
  const [editCharges, setEditCharges] = useState<FeeCharge[]>([]);
  const bulkSections = Array.from(new Set(campusClasses
    .filter((item) => bulkClassId === "ALL" || item.id === bulkClassId)
    .map((item) => item.sectionOrBranch)
  ));

  const isFeeAdministrator = currentUser?.role === "ACCOUNTANT"
    || currentUser?.role === "INSTITUTION_ADMIN"
    || currentUser?.role === "SUPER_ADMIN";
  const isPersonalFeeViewer = currentUser?.role === "STUDENT" || currentUser?.role === "PARENT";
  const isAccountant = currentUser?.role === "ACCOUNTANT";

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const studentMatches = normalizedSearch
    ? campusStudents.filter((student) => {
        const studentClasses = campusClasses.filter((campusClass) =>
          student.currentProgramOrClass.toLowerCase().includes(campusClass.name.toLowerCase()),
        );
        const searchValues = [
          student.fullName,
          student.id,
          student.rollNo,
          student.currentProgramOrClass,
          ...studentClasses.flatMap((campusClass) => [
            campusClass.name,
            campusClass.code,
            campusClass.sectionOrBranch,
          ]),
        ];
        return searchValues.some((value) => value.toLowerCase().includes(normalizedSearch));
      })
    : [];
  const matchingStudentIds = new Set(studentMatches.map((student) => student.id));

  const selectedBulkClass = bulkClassId === "ALL"
    ? undefined
    : campusClasses.find((item) => item.id === bulkClassId);
  const bulkSelectedStudents = campusStudents.filter((student) => {
    const program = student.currentProgramOrClass.toLowerCase();
    const matchesClass = !selectedBulkClass || program.includes(selectedBulkClass.name.toLowerCase());
    if (!matchesClass || bulkSection === "ALL") return matchesClass;

    return program.includes(bulkSection.toLowerCase())
      || selectedBulkClass?.sectionOrBranch.toLowerCase() === bulkSection.toLowerCase();
  });
  const selectedClassStructure = feeStructures.find((structure) => {
    if (structure.institutionId !== currentInstitution.id) return false;
    if (selectedBulkClass) {
      return structure.targetClassId === selectedBulkClass.id
        || structure.targetClassOrCourse === `${selectedBulkClass.name} — ${selectedBulkClass.sectionOrBranch}`
        || structure.targetClassOrCourse.includes(selectedBulkClass.name);
    }
    return false;
  });
  const structureCharges = selectedClassStructure?.charges || [];
  const structureMandatoryTotal = structureCharges
    .filter((charge) => charge.mandatory)
    .reduce((sum, charge) => sum + charge.amount, 0);

  const syncChargesForClass = (classId: string) => {
    const cls = campusClasses.find((item) => item.id === classId);
    if (!cls) {
      setEditCharges([]);
      return;
    }
    const matchedStructure = feeStructures.find(
      (structure) =>
        structure.institutionId === currentInstitution.id &&
        (structure.targetClassId === cls.id ||
          structure.targetClassOrCourse === `${cls.name} — ${cls.sectionOrBranch}` ||
          structure.targetClassOrCourse.includes(cls.name))
    );
    setEditCharges((matchedStructure?.charges || []).map((charge) => ({ ...charge })));
  };

  const updateEditCharge = (index: number, field: "name" | "amount" | "mandatory", value: string | number | boolean) => {
    setEditCharges((previous) => previous.map((charge, chargeIndex) =>
      chargeIndex === index ? { ...charge, [field]: value } : charge
    ));
  };

  const saveFeeStructure = () => {
    if (!selectedBulkClass) return;
    updateFeeStructure({
      id: selectedClassStructure?.id || `FEE-${currentInstitution.id}-${selectedBulkClass.id}`,
      institutionId: currentInstitution.id,
      targetClassOrCourse: `${selectedBulkClass.name} — ${bulkSection === "ALL" ? selectedBulkClass.sectionOrBranch : bulkSection}`,
      targetClassId: selectedBulkClass.id,
      targetSection: bulkSection === "ALL" ? selectedBulkClass.sectionOrBranch : bulkSection,
      academicYear: "2026-2027",
      charges: editCharges,
    });
    setBillToastMessage("Fee structure saved.");
    setBillToastIsError(false);
    setShowBillToast(true);
    setTimeout(() => setShowBillToast(false), 3000);
  };

  const personalTransactions = campusTransactions.filter(
    (fee) => fee.studentId === activeStudentId
  );
  const personalBilled = personalTransactions.reduce((sum, fee) => sum + fee.amount, 0);
  const personalPaid = personalTransactions
    .filter((fee) => fee.status === "PAID")
    .reduce((sum, fee) => sum + fee.amount, 0);
  const personalDue = personalTransactions
    .filter((fee) => fee.status !== "PAID")
    .reduce((sum, fee) => sum + fee.amount, 0);
  const personalReceiptsCount = personalTransactions.filter(
    (fee) => fee.status === "PAID"
  ).length;

  const campusFees = campusTransactions.filter(
    (fee) =>
      (!isPersonalFeeViewer || fee.studentId === activeStudentId) &&
      (filterStatus === "ALL" || fee.status === filterStatus) &&
      (!normalizedSearch ||
        fee.id.toLowerCase().includes(normalizedSearch) ||
        fee.title.toLowerCase().includes(normalizedSearch) ||
        (fee.receiptNo || "").toLowerCase().includes(normalizedSearch) ||
        matchingStudentIds.has(fee.studentId)),
  );

  const totalBilled = campusTransactions.reduce((total, fee) => total + fee.amount, 0);
  const totalCollected = campusTransactions
    .filter((fee) => fee.status === "PAID")
    .reduce((total, fee) => total + fee.amount, 0);
  const totalPending = campusTransactions
    .filter((fee) => fee.status === "PENDING")
    .reduce((total, fee) => total + fee.amount, 0);
  const totalOverdue = campusTransactions
    .filter((fee) => fee.status === "OVERDUE")
    .reduce((total, fee) => total + fee.amount, 0);

  const selectedStudent = campusStudents.find((student) => student.id === selectedStudentId);
  const selectedStudentFees = selectedStudent
    ? campusTransactions.filter((fee) => fee.studentId === selectedStudent.id)
    : [];
  const selectedStudentBilled = selectedStudentFees.reduce((total, fee) => total + fee.amount, 0);
  const selectedStudentCollected = selectedStudentFees
    .filter((fee) => fee.status === "PAID")
    .reduce((total, fee) => total + fee.amount, 0);

  const selectedBillStudent = campusStudents.find((student) => student.id === billStudentId);
  const selectedStudentClass = classes.find((campusClass) => campusClass.id === billClassId)
    || classes.find((campusClass) =>
    campusClass.institutionId === currentInstitution.id
      && selectedBillStudent?.currentProgramOrClass.toLowerCase().includes(campusClass.name.toLowerCase())
    );
  const selectedFeeStructure = feeStructures.find((structure) =>
    structure.institutionId === currentInstitution.id
      && (selectedStudentClass
        ? structure.targetClassId === selectedStudentClass.id
          || structure.targetClassOrCourse === `${selectedStudentClass.name} — ${selectedStudentClass.sectionOrBranch}`
        : structure.targetClassOrCourse === selectedBillStudent?.currentProgramOrClass)
  );
  const activePaymentCharges = (() => {
    if (!activePaymentModal) return [];
    if (activePaymentModal.charges?.length) return activePaymentModal.charges;

    const paymentStudent = campusStudents.find((student) => student.id === activePaymentModal.studentId);
    const paymentClass = campusClasses.find((campusClass) =>
      paymentStudent?.currentProgramOrClass.toLowerCase().includes(campusClass.name.toLowerCase())
    );
    const paymentStructure = feeStructures.find((structure) =>
      structure.institutionId === currentInstitution.id
        && (paymentClass
          ? structure.targetClassId === paymentClass.id
            || structure.targetClassOrCourse === `${paymentClass.name} — ${paymentClass.sectionOrBranch}`
          : structure.targetClassOrCourse === paymentStudent?.currentProgramOrClass)
    );
    const matchingCharges = paymentStructure?.charges.filter((charge) => charge.mandatory || charge.amount > 0) || [];
    const matchingAmount = matchingCharges.reduce((total, charge) => total + charge.amount, 0);
    const matchingTitle = matchingCharges.map((charge) => charge.name).join(" + ");

    if (matchingAmount === activePaymentModal.amount && matchingTitle === activePaymentModal.title) {
      return matchingCharges;
    }

    return [{
      id: activePaymentModal.id,
      name: activePaymentModal.title,
      amount: activePaymentModal.amount,
      mandatory: true,
    }];
  })();
  const billBaseCharges = selectedFeeStructure?.charges.filter((charge) => charge.mandatory || charge.amount > 0) || [];
  const billPreviewCharges = mergeFeeCharges(billBaseCharges, extraCharges);
  const billTotal = billPreviewCharges.reduce((sum, charge) => sum + charge.amount, 0);

  const selectStudentForAccount = (student: StudentRecord) => {
    setSelectedStudentId(student.id);
    setSearchQuery(student.id);
    setFilterStatus("ALL");
    setStudentLookupError(null);
  };

  const handleStudentScan = (value: string) => {
    const scannedId = value.trim().toUpperCase();
    const student = campusStudents.find((record) => record.id.toUpperCase() === scannedId);
    setScannerOpen(false);
    setFilterStatus("ALL");
    setSearchQuery(scannedId);

    if (!student) {
      setSelectedStudentId(null);
      setStudentLookupError(
        scannedId
          ? `Student ID "${scannedId}" was not found in ${currentInstitution.name}.`
          : "The scanned QR code did not contain a student ID.",
      );
      return;
    }

    selectStudentForAccount(student);
  };

  const openBillForStudent = (student: StudentRecord) => {
    const matchedClass = campusClasses.find((campusClass) =>
      student.currentProgramOrClass.toLowerCase().includes(campusClass.name.toLowerCase()),
    );
    setBillStudentId(student.id);
    setBillClassId(matchedClass?.id || "");
    setIsBillModalOpen(true);
  };

  const loadCampusLogoForPdf = async () => {
    if (!currentInstitution.logoUrl) {
      return {
        warning: "Campus logo not configured; PDF includes campus initials instead.",
      };
    }

    const response = await fetch(currentInstitution.logoUrl).catch(() => undefined);
    if (!response?.ok) {
      return {
        warning: "Campus logo unavailable (check the URL, network, or CORS settings); PDF includes campus initials instead.",
      };
    }
    const blob = await response.blob();
    if (blob.type && !blob.type.startsWith("image/")) {
      return {
        warning: "Campus logo URL did not return an image; PDF includes campus initials instead.",
      };
    }

    const logoObjectUrl = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = logoObjectUrl;
      try {
        await image.decode();
      } catch {
        return {
          warning: "Campus logo image could not be decoded; PDF includes campus initials instead.",
        };
      }

      const scale = Math.min(1, 256 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        return {
          warning: "Campus logo could not be prepared; PDF includes campus initials instead.",
        };
      }
      try {
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return { dataUrl: canvas.toDataURL("image/png") };
      } catch {
        return {
          warning: "Campus logo could not be embedded; PDF includes campus initials instead.",
        };
      }
    } finally {
      URL.revokeObjectURL(logoObjectUrl);
    }
  };

  const addFeeDocumentPage = (
    pdf: jsPDF,
    fee: FeeTransaction,
    documentType: "BILL" | "RECEIPT",
    logoDataUrl?: string,
    layout: FeePdfLayout = "FULL_A4",
    halfPageOffset = 0,
  ) => {
    const pageWidth = pdf.internal.pageSize.getWidth();
    const isHalfPage = layout === "HALF_A4";
    const verticalScale = isHalfPage ? 0.82 : 1;
    const y = (position: number) =>
      (isHalfPage ? 6 + halfPageOffset : 0) + position * verticalScale;

    pdf.setFillColor(15, 23, 42);
    pdf.rect(0, y(0), pageWidth, 38 * verticalScale, "F");
    if (logoDataUrl) {
      const logoSize = 24 * verticalScale;
      pdf.addImage(logoDataUrl, "PNG", 28 - logoSize / 2, y(7), logoSize, logoSize);
    } else {
      const initials = currentInstitution.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase() || "CX";
      pdf.setFillColor(255, 255, 255);
      pdf.circle(28, y(19), 11 * verticalScale, "F");
      pdf.setTextColor(15, 23, 42);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.text(initials, 28, y(21), { align: "center" });
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(6);
      pdf.text("NO LOGO", 28, y(34), { align: "center" });
    }
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(currentInstitution.name.length > 38 ? 10 : 13);
    pdf.text(pdf.splitTextToSize(currentInstitution.name, pageWidth - 132).slice(0, 2), 46, y(14));
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "bold");
    pdf.text(`${currentInstitution.type === "COLLEGE" ? "COLLEGE" : "SCHOOL"} ${documentType === "RECEIPT" ? "PAYMENT RECEIPT" : "FEE BILL"}`, 46, y(27));
    pdf.text("POWERED BY CAMCONX", 46, y(33));

    pdf.setTextColor(203, 213, 225);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.text(`Document No: ${fee.id}`, pageWidth - 16, y(9), { align: "right" });
    pdf.text(`Generated: ${new Date().toLocaleDateString("en-IN")}`, pageWidth - 16, y(16), { align: "right" });
    pdf.text(`Institution ID: ${currentInstitution.id}`, pageWidth - 16, y(23), { align: "right" });
    pdf.text(`GSTIN: ${currentInstitution.gstNumber || "Not configured"}`, pageWidth - 16, y(30), { align: "right" });
    const student = students.find((record) => record.id === fee.studentId);

    pdf.setTextColor(30, 41, 59);
    pdf.setFontSize(9);
    pdf.setDrawColor(203, 213, 225);
    pdf.line(16, y(42), pageWidth - 16, y(42));

    pdf.setFont("helvetica", "bold");
    pdf.text("Student", 16, y(52));
    pdf.text("Permanent ID", 112, y(52));
    pdf.setFont("helvetica", "normal");
    pdf.text(fee.studentName, 16, y(58));
    pdf.text(fee.studentId, 112, y(58));

    pdf.setFont("helvetica", "bold");
    pdf.text("Class / Branch", 16, y(68));
    pdf.setFont("helvetica", "normal");
    pdf.text(student?.currentProgramOrClass || "Not recorded", 16, y(74));

    pdf.setFont("helvetica", "bold");
    pdf.text("Fee Description", 16, y(86));
    pdf.text("Amount", pageWidth - 16, y(86), { align: "right" });
    pdf.setDrawColor(226, 232, 240);
    pdf.line(16, y(90), pageWidth - 16, y(90));

    const documentCharges = fee.charges?.length
      ? fee.charges
      : [{ id: fee.id, name: fee.title, amount: fee.amount, mandatory: true }];
    let rowY = 98;
    documentCharges.forEach((charge) => {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      const descriptionLines = pdf.splitTextToSize(charge.name, pageWidth - 68);
      pdf.text(descriptionLines, 16, y(rowY));
      pdf.text(`INR ${charge.amount.toLocaleString("en-IN")}`, pageWidth - 16, y(rowY), { align: "right" });
      rowY += Math.max(7, descriptionLines.length * 5);
    });

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.text("TOTAL PAYABLE", 16, y(rowY + 8));
    pdf.text(`INR ${fee.amount.toLocaleString("en-IN")}`, pageWidth - 16, y(rowY + 8), { align: "right" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text(`Due Date: ${fee.dueDate}`, 16, y(rowY + 20));

    if (documentType === "RECEIPT") {
      pdf.text(`Receipt No: ${fee.receiptNo || "Not issued"}`, 16, y(rowY + 27));
      pdf.text(`Payment Mode: ${fee.paymentMode || "Not recorded"}`, 16, y(rowY + 34));
      pdf.setTextColor(5, 150, 105);
      pdf.setFont("helvetica", "bold");
      pdf.text("STATUS: PAID", pageWidth - 16, y(rowY + 27), { align: "right" });
    } else {
      pdf.setTextColor(180, 83, 9);
      pdf.setFont("helvetica", "bold");
      pdf.text(`STATUS: ${fee.status}`, pageWidth - 16, y(rowY + 27), { align: "right" });
    }

    if (!isHalfPage) {
      pdf.setTextColor(100, 116, 139);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.line(16, y(270), pageWidth - 16, y(270));
      pdf.text("Powered by CAMCONX | One Console. Every Campus.", 16, y(278));
      pdf.text("This is a digitally generated document.", pageWidth - 16, y(278), { align: "right" });
    }
  };

  const showPdfError = (error: unknown) => {
    setBillToastMessage(
      error instanceof Error ? `PDF download failed: ${error.message}` : "PDF download failed unexpectedly.",
    );
    setBillToastIsError(true);
    setShowBillToast(true);
    setTimeout(() => setShowBillToast(false), 5000);
  };

  const downloadFeeDocument = async (
    fee: FeeTransaction,
    documentType: "BILL" | "RECEIPT",
    layout: FeePdfLayout,
  ) => {
    try {
      const { dataUrl, warning } = await loadCampusLogoForPdf();
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      addFeeDocumentPage(pdf, fee, documentType, dataUrl, layout);
      if (layout === "HALF_A4") {
        const pageHeight = pdf.internal.pageSize.getHeight();
        pdf.setDrawColor(148, 163, 184);
        pdf.setLineWidth(0.25);
        pdf.line(16, pageHeight / 2, pdf.internal.pageSize.getWidth() - 16, pageHeight / 2);
      }
      const layoutFileSuffix = layout === "HALF_A4" ? "half-a4" : "full-a4";
      pdf.save(`${documentType.toLowerCase()}-${fee.id}-${layoutFileSuffix}.pdf`);
      return warning || null;
    } catch (error) {
      showPdfError(error);
      return false;
    }
  };

  const downloadFeeBatch = async (bills: FeeTransaction[], layout: FeePdfLayout) => {
    try {
      const { dataUrl, warning } = await loadCampusLogoForPdf();
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const pageHeight = pdf.internal.pageSize.getHeight();
      bills.forEach((bill, index) => {
        const startsNewPage = layout === "FULL_A4"
          ? index > 0
          : index > 0 && index % 2 === 0;
        if (startsNewPage) pdf.addPage();
        const halfPageOffset = layout === "HALF_A4" && index % 2 === 1
          ? pageHeight / 2
          : 0;
        addFeeDocumentPage(pdf, bill, "BILL", dataUrl, layout, halfPageOffset);
      });
      if (layout === "HALF_A4") {
        const pageCount = Math.ceil(bills.length / 2);
        for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
          pdf.setPage(pageNumber);
          pdf.setDrawColor(148, 163, 184);
          pdf.setLineWidth(0.25);
          pdf.line(16, pageHeight / 2, pdf.internal.pageSize.getWidth() - 16, pageHeight / 2);
        }
      }
      const layoutFileSuffix = layout === "HALF_A4" ? "half-a4" : "full-a4";
      pdf.save(`fee-bills-${currentInstitution.id}-${bulkBillDueDate}-${layoutFileSuffix}.pdf`);
      return warning || null;
    } catch (error) {
      showPdfError(error);
      return false;
    }
  };

  const handleGenerateAllBills = () => {
    if (bulkSelectedStudents.length === 0) {
      setBillToastMessage("No students match the selected class or section.");
      setBillToastIsError(true);
      setShowBillToast(true);
      setTimeout(() => setShowBillToast(false), 3500);
      return;
    }
    const dueDate = bulkBillDueDate;
    const targetClassId = bulkClassId === "ALL" ? undefined : bulkClassId;
    const targetSection = bulkSection;
    const selectedStudentIds = new Set(bulkSelectedStudents.map((student) => student.id));

    setPdfLayoutRequest({
      title: "Choose the A4 print size",
      description: `Generate bills for ${selectedStudentIds.size} selected students.`,
      onSelect: async (layout) => {
        const generatedBills = generateAllFeeBills(dueDate, targetClassId, targetSection);
        const existingBills = campusTransactions.filter(
          (fee) =>
            selectedStudentIds.has(fee.studentId)
            && fee.dueDate === dueDate
            && fee.status === "PENDING",
        );
        const billsForPdf = [...generatedBills, ...existingBills];
        if (billsForPdf.length === 0) {
          setBillToastMessage("No bills were created. Check the fee structure or existing bills.");
          setBillToastIsError(true);
          setShowBillToast(true);
          setTimeout(() => setShowBillToast(false), 3500);
          return;
        }
        const logoWarning = await downloadFeeBatch(billsForPdf, layout);
        if (logoWarning === false) return;
        const pagesPerSheet = layout === "HALF_A4" ? " two bills per A4 page" : " one bill per A4 page";
        setBillToastMessage(
          `${billsForPdf.length} student bills downloaded in one PDF (${generatedBills.length} newly generated),${pagesPerSheet}.${logoWarning ? ` ${logoWarning}` : ""}`,
        );
        setBillToastIsError(false);
        setShowBillToast(true);
        setTimeout(() => setShowBillToast(false), 3500);
      },
    });
  };

  const handleGenerateBill = () => {
    if (!billStudentId) return;
    const studentId = billStudentId;
    const dueDate = billDueDate;
    const charges = extraCharges.map((charge) => ({ ...charge }));
    const chargesToSave = charges.filter((charge) => charge.name.trim() && charge.amount > 0);
    const classId = billClassId;
    const targetClass = campusClasses.find((campusClass) => campusClass.id === classId);
    if (chargesToSave.length > 0 && !targetClass) {
      setBillToastMessage("Choose a class or branch before saving added charges.");
      setBillToastIsError(true);
      setShowBillToast(true);
      setTimeout(() => setShowBillToast(false), 3500);
      return;
    }
    const chargesForStructure = mergeFeeCharges(selectedFeeStructure?.charges || [], chargesToSave);
    const chargesForBill = chargesForStructure.filter((charge) => charge.mandatory || charge.amount > 0);
    setIsBillModalOpen(false);
    setPdfLayoutRequest({
      title: "Choose the A4 print size",
      description: `Generate a fee bill for ${campusStudents.find((student) => student.id === studentId)?.fullName || "the selected student"}.`,
      onSelect: async (layout) => {
        const bill = generateFeeBill(studentId, dueDate, [], classId, chargesForBill);
        if (!bill) {
          setBillToastMessage("The fee bill could not be generated. Check the student's fee structure.");
          setBillToastIsError(true);
          setShowBillToast(true);
          setTimeout(() => setShowBillToast(false), 3500);
          return;
        }
        if (chargesToSave.length > 0 && targetClass) {
          updateFeeStructure({
            id: selectedFeeStructure?.id || `FEE-${currentInstitution.id}-${targetClass.id}`,
            institutionId: currentInstitution.id,
            targetClassOrCourse: `${targetClass.name} — ${targetClass.sectionOrBranch}`,
            targetClassId: targetClass.id,
            targetSection: targetClass.sectionOrBranch,
            academicYear: selectedFeeStructure?.academicYear || targetClass.academicYear,
            charges: chargesForStructure,
          });
          setExtraCharges([{ id: "extra-late", name: "Late Fee", amount: 0, mandatory: false }]);
        }
        const logoWarning = await downloadFeeDocument(bill, "BILL", layout);
        if (logoWarning === false) return;
        const pagesPerSheet = layout === "HALF_A4" ? " half-page format." : " full-page format.";
        setBillToastMessage(
          `Fee bill generated and downloaded in${pagesPerSheet}${chargesToSave.length > 0 ? " Added charges were saved for future bills in this class or branch." : ""}${logoWarning ? ` ${logoWarning}` : ""}`,
        );
        setBillToastIsError(false);
        setShowBillToast(true);
        setTimeout(() => setShowBillToast(false), 3000);
      },
    });
  };

  const handlePayNow = () => {
    if (!activePaymentModal) return;
    payFeeTransaction(activePaymentModal.id, selectedPayMode);
    setActivePaymentModal(null);
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  const requestFeeDocument = (fee: FeeTransaction, documentType: "BILL" | "RECEIPT") => {
    const isReceipt = documentType === "RECEIPT";
    setPdfLayoutRequest({
      title: "Choose the A4 print size",
      description: `Download the ${isReceipt ? "payment receipt" : "fee invoice"} for ${fee.studentName}.`,
      onSelect: async (layout) => {
        const logoWarning = await downloadFeeDocument(fee, documentType, layout);
        if (logoWarning === false) return;
        const pagesPerSheet = layout === "HALF_A4"
          ? " half-page format."
          : " full-page format.";
        setBillToastMessage(
          isReceipt
            ? `Receipt downloaded in${pagesPerSheet}${logoWarning ? ` ${logoWarning}` : ""}`
            : `Fee invoice PDF downloaded.${logoWarning ? ` ${logoWarning}` : ""}`,
        );
        setBillToastIsError(false);
        setShowBillToast(true);
        setTimeout(() => setShowBillToast(false), 3500);
      },
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-2 sm:gap-3 md:gap-4">
        <div className="min-w-0">
          <div className="mb-1.5 sm:mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] sm:text-[10px] md:text-xs font-mono font-medium">
              CAMPUS FINANCE & ACCOUNTS
            </span>
            <span className="text-[10px] sm:text-[11px] md:text-xs text-slate-400">
              Institution: <strong className="text-white">{currentInstitution.name}</strong>
            </span>
          </div>
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight">
            {isPersonalFeeViewer
              ? "My Fee Invoices & Receipts"
              : isAccountant
                ? "Student Accounts & Receipts"
                : "Fee Structure, Student Accounts & Receipts"}
          </h1>
          <p className="mt-0.5 text-[10px] sm:mt-1 sm:text-[11px] md:text-xs text-slate-400">
            {isPersonalFeeViewer
              ? "View your fee invoices, pay pending dues online, and download official payment receipts."
              : "Student fee accounts, payment status, invoices, and receipt management."}
          </p>
        </div>

        {/* Quick Financial Summary */}
        <div className="flex flex-wrap items-start justify-start gap-2 md:items-end md:justify-end">
          {isFeeAdministrator ? (
            <>
              <div>
                <label className="mb-1 block text-[10px] text-slate-400">Class / Branch</label>
                <select
                  value={bulkClassId}
                  onChange={(event) => {
                    const nextClassId = event.target.value;
                    setBulkClassId(nextClassId);
                    setBulkSection("ALL");
                    syncChargesForClass(nextClassId);
                  }}
                  className="h-9 min-w-40 rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs text-white"
                >
                  <option value="ALL">All Classes</option>
                  {Array.from(new Set(campusClasses.map((item) => item.name))).map((className) => {
                    const classItem = campusClasses.find((item) => item.name === className);
                    return <option key={className} value={classItem?.id}>{className}</option>;
                  })}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] text-slate-400">Section / Batch</label>
                <select
                  value={bulkSection}
                  onChange={(event) => setBulkSection(event.target.value)}
                  className="h-9 min-w-32 rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs text-white"
                >
                  <option value="ALL">All Sections</option>
                  {bulkSections.map((section) => (
                    <option key={section} value={section}>{section}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] text-slate-400">Due Date</label>
                <input
                  type="date"
                  value={bulkBillDueDate}
                  onChange={(event) => setBulkBillDueDate(event.target.value)}
                  className="h-9 rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs text-white"
                  title="Bulk bill due date"
                />
              </div>
              <button
                type="button"
                onClick={handleGenerateAllBills}
                disabled={bulkSelectedStudents.length === 0}
                className="flex h-9 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white shadow-lg transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Receipt className="h-4 w-4" />
                Generate &amp; Download PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  const student = campusStudents.find((item) => item.id === billStudentId);
                  if (student) openBillForStudent(student);
                  else setIsBillModalOpen(true);
                }}
                className="flex h-9 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500"
              >
                <Plus className="h-4 w-4" /> Generate Bill
              </button>
              <span className="w-full text-right text-[11px] text-slate-400">
                {bulkSelectedStudents.length} students match this selection
              </span>
            </>
          ) : (
            <div
              className={`max-w-full rounded-xl border border-slate-800 bg-slate-950 ${
                isPersonalFeeViewer
                  ? "flex flex-wrap items-center gap-x-2 gap-y-0 px-2.5 py-1.5 text-left md:block md:px-3.5 md:py-2 md:text-right"
                  : "px-2.5 py-2 text-right sm:px-3.5"
              }`}
            >
              <div className={`uppercase text-slate-500 ${isPersonalFeeViewer ? "text-[8px] md:text-[10px]" : "text-[10px]"}`}>
                Your Account
              </div>
              <div className={`font-semibold text-indigo-300 ${isPersonalFeeViewer ? "text-[10px] leading-tight sm:text-xs md:leading-normal" : "text-xs"}`}>
                {currentUser?.fullName}
              </div>
              <div className={`font-mono text-slate-400 ${isPersonalFeeViewer ? "text-[9px] leading-tight sm:text-[10px] md:leading-normal" : "text-[10px]"}`}>
                {activeStudentId}
              </div>
            </div>
          )}
        </div>
      </div>

      {isFeeAdministrator && (
        <section aria-label="Campus finance summary" className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
          {[
            { label: "Total billed", amount: totalBilled, icon: DollarSign, tone: "text-indigo-500" },
            { label: "Collected", amount: totalCollected, icon: CheckCircle2, tone: "text-emerald-500" },
            { label: "Pending", amount: totalPending, icon: Clock, tone: "text-amber-500" },
            { label: "Overdue", amount: totalOverdue, icon: AlertCircle, tone: "text-rose-500" },
          ].map(({ label, amount, icon: Icon, tone }) => (
            <div
              key={label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-3 sm:p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {label}
                </span>
                <Icon className={`h-4 w-4 ${tone}`} />
              </div>
              <p className="mt-1.5 sm:mt-2 text-lg sm:text-xl font-bold text-white">{formatCurrency(amount)}</p>
            </div>
          ))}
        </section>
      )}

      {isPersonalFeeViewer && (
        <section aria-label="My fee summary" className="grid grid-cols-3 gap-1.5 sm:gap-2 md:grid-cols-4">
          {[
            { label: "Total Billed", value: formatCurrency(personalBilled), icon: DollarSign, tone: "text-indigo-500" },
            { label: "Total Paid", value: formatCurrency(personalPaid), icon: CheckCircle2, tone: "text-emerald-500" },
            { label: "Pending Dues", value: formatCurrency(personalDue), icon: AlertCircle, tone: personalDue > 0 ? "text-amber-500" : "text-emerald-500" },
            { label: "Paid Receipts", value: `${personalReceiptsCount}`, icon: Receipt, tone: "text-sky-500" },
          ].map(({ label, value, icon: Icon, tone }) => {
            const isPaidReceipts = label === "Paid Receipts";
            return (
              <div
                key={label}
                className={`min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-2 sm:p-3 md:p-4 shadow-sm ${
                  isPaidReceipts ? "hidden md:block" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="whitespace-nowrap text-[8px] font-semibold uppercase tracking-tight text-slate-400 sm:text-[10px] md:text-xs md:tracking-wide">
                    {label}
                  </span>
                  <Icon className={`h-3 w-3 shrink-0 ${tone} sm:h-3.5 sm:w-3.5 md:h-4 md:w-4`} />
                </div>
                <p className="mt-1 whitespace-nowrap font-mono text-[11px] font-bold text-white sm:mt-1.5 sm:text-base md:mt-2 md:text-xl">
                  {value}
                </p>
              </div>
            );
          })}
        </section>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-2 sm:gap-3 rounded-xl border border-slate-800 bg-slate-900 p-2.5 sm:p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 gap-2">
          <div className="relative min-w-0 flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              aria-label="Search fee invoices and students"
              placeholder={
                isPersonalFeeViewer
                  ? "Search by invoice ID, receipt ref, or fee description..."
                  : "Search name, CAM ID, roll no, class, branch, section, or invoice..."
              }
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSelectedStudentId(null);
                setStudentLookupError(null);
              }}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {isFeeAdministrator && normalizedSearch && !selectedStudentId && studentMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-700 bg-slate-900 p-1 shadow-xl">
                {studentMatches.slice(0, 8).map((student) => (
                  <button
                    type="button"
                    key={student.id}
                    onClick={() => selectStudentForAccount(student)}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-xs hover:bg-slate-800"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-white">{student.fullName}</span>
                      <span className="font-mono text-indigo-300">{student.id}</span>
                    </span>
                    <span className="shrink-0 text-slate-400">{student.rollNo}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {isFeeAdministrator && (
            <button
              type="button"
              onClick={() => {
                setStudentLookupError(null);
                setScannerOpen(true);
              }}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              <Camera className="h-4 w-4" />
              <span className="hidden sm:inline">Scan ID Card</span>
              <span className="sm:hidden">Scan ID</span>
            </button>
          )}
        </div>

        <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap sm:overflow-visible">
          {(["ALL", "PAID", "PENDING", "OVERDUE"] as const).map((status) => (
            <button
              type="button"
              key={status}
              onClick={() => setFilterStatus(status)}
              aria-pressed={filterStatus === status}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] sm:px-3 sm:text-xs font-medium transition ${
                filterStatus === status
                  ? "border-indigo-600 bg-indigo-600 text-white shadow"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {studentLookupError && (
        <p role="alert" className="flex items-center gap-2 text-sm text-rose-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {studentLookupError}
        </p>
      )}

      {isFeeAdministrator && selectedStudent && (
        <section
          aria-label={`${selectedStudent.fullName} student account`}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                <UserRound className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-white">{selectedStudent.fullName}</h2>
                <p className="font-mono text-xs text-indigo-500">{selectedStudent.id}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedStudent.currentProgramOrClass} · Roll no. {selectedStudent.rollNo}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                  selectedStudent.feeStatus === "PAID"
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                    : selectedStudent.feeStatus === "OVERDUE"
                      ? "border-rose-500/20 bg-rose-500/10 text-rose-500"
                      : "border-amber-500/20 bg-amber-500/10 text-amber-600"
                }`}
              >
                {selectedStudent.feeStatus}
              </span>
              <button
                type="button"
                onClick={() => openBillForStudent(selectedStudent)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Generate bill
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedStudentId(null);
                  setSearchQuery("");
                }}
                aria-label="Clear selected student"
                className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-950 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Balance due</p>
              <p className="mt-1 font-mono text-lg font-bold text-amber-500">
                {formatCurrency(selectedStudent.feeDueAmount)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-950 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Invoiced</p>
              <p className="mt-1 font-mono text-lg font-bold text-white">
                {formatCurrency(selectedStudentBilled)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-950 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Collected</p>
              <p className="mt-1 font-mono text-lg font-bold text-emerald-500">
                {formatCurrency(selectedStudentCollected)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {selectedStudentFees.length} invoice{selectedStudentFees.length === 1 ? "" : "s"} on record.
            The invoice list below is filtered to this student.
          </p>
        </section>
      )}

      {/* Invoices Table */}
      <section aria-label="Fee invoices" className="space-y-3 md:hidden">
        {campusFees.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-center text-sm text-slate-500">
            No fee transactions found for this query.
          </div>
        ) : (
          campusFees.map((fee) => (
            <article
              key={fee.id}
              aria-label={`Invoice ${fee.id}`}
              className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 sm:p-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words text-xs font-bold leading-snug text-white sm:text-sm">{fee.title}</h2>
                  <p className="mt-0.5 break-all font-mono text-[9px] text-slate-400">{fee.id}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-sm font-bold text-white sm:text-base">{formatCurrency(fee.amount)}</p>
                  <span
                    className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold ${
                      fee.status === "PAID"
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                        : fee.status === "PENDING"
                          ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                          : "border-rose-500/20 bg-rose-500/10 text-rose-400"
                    }`}
                  >
                    {fee.status}
                  </span>
                </div>
              </div>

              {fee.charges && fee.charges.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {fee.charges.map((charge) => (
                    <span
                      key={charge.id}
                      className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] text-slate-300"
                    >
                      {charge.name}: {formatCurrency(charge.amount)}
                    </span>
                  ))}
                </div>
              )}

              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-slate-800 pt-2 text-[10px]">
                {!isPersonalFeeViewer && (
                  <div className="min-w-0">
                    <dt className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">Student</dt>
                    <dd className="mt-0.5 truncate font-medium text-slate-200">{fee.studentName}</dd>
                    <dd className="break-all font-mono text-[10px] text-indigo-400">{fee.studentId}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[8px] font-semibold uppercase tracking-wide text-slate-500">Due date</dt>
                  <dd className="mt-0.5 font-mono text-slate-300">{formatFeeDate(fee.dueDate)}</dd>
                </div>
                {fee.receiptNo && (
                  <div className="min-w-0">
                    <dt className="text-[8px] font-semibold uppercase tracking-wide text-slate-500">Receipt</dt>
                    <dd className="mt-0.5 break-all font-mono text-slate-300">{fee.receiptNo}</dd>
                  </div>
                )}
                {fee.status === "PAID" && fee.paidDate && (
                  <div>
                    <dt className="text-[8px] font-semibold uppercase tracking-wide text-slate-500">Paid</dt>
                    <dd className="mt-0.5 text-emerald-400">
                      {formatFeeDate(fee.paidDate)}{fee.paymentMode ? ` · ${fee.paymentMode}` : ""}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-2 flex gap-2">
                {fee.status === "PAID" ? (
                  <button
                    type="button"
                    onClick={() => requestFeeDocument(fee, "RECEIPT")}
                    className="flex min-h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 text-[10px] font-medium text-slate-200 transition hover:bg-slate-700"
                  >
                    <Receipt className="h-3.5 w-3.5 text-emerald-400" />
                    Download receipt
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => requestFeeDocument(fee, "BILL")}
                      className="flex min-h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 text-[10px] font-medium text-slate-200 transition hover:bg-slate-700"
                    >
                      <Receipt className="h-3.5 w-3.5 text-indigo-400" />
                      Invoice PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePaymentModal(fee)}
                      className="flex min-h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600 px-2 text-[10px] font-semibold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-500"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      {isFeeAdministrator ? "Record payment" : "Pay now"}
                    </button>
                  </>
                )}
              </div>
            </article>
          ))
        )}
      </section>

      <div className="hidden overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Invoice ID & Description</th>
                <th className="py-3 px-4">Student & Permanent ID</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Receipt Ref</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {campusFees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No fee transactions found for this query.
                  </td>
                </tr>
              ) : (
                campusFees.map((fee) => (
                  <tr key={fee.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{fee.title}</div>
                      <div className="font-mono text-slate-400 text-[11px]">{fee.id}</div>
                      {fee.charges && fee.charges.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {fee.charges.map((charge) => (
                            <span
                              key={charge.id}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"
                            >
                              {charge.name}: {formatCurrency(charge.amount)}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-200">{fee.studentName}</div>
                      <div className="font-mono text-indigo-400 text-[11px]">{fee.studentId}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white font-mono text-sm">
                      {formatCurrency(fee.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono">{fee.dueDate}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          fee.status === "PAID"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : fee.status === "PENDING"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        {fee.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400">
                      <div>{fee.receiptNo || "—"}</div>
                      {fee.status === "PAID" && fee.paidDate && (
                        <div className="text-[10px] text-emerald-400 mt-0.5">
                          Paid {fee.paidDate}{fee.paymentMode ? ` • ${fee.paymentMode}` : ""}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {fee.status === "PAID" ? (
                        <button
                          type="button"
                          onClick={() => requestFeeDocument(fee, "RECEIPT")}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1 ml-auto"
                        >
                          <Receipt className="w-3.5 h-3.5 text-emerald-400" /> Download Receipt
                        </button>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => requestFeeDocument(fee, "BILL")}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1"
                          >
                            <Receipt className="w-3.5 h-3.5 text-indigo-400" /> Invoice PDF
                          </button>
                          <button
                            onClick={() => setActivePaymentModal(fee)}
                            className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 flex items-center gap-1"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            {isFeeAdministrator ? "Record Payment" : "Pay Now"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showBillToast && (
        <div className={`fixed bottom-5 right-5 z-[60] p-4 rounded-xl border text-xs shadow-xl flex items-center gap-2 ${
          billToastIsError
            ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
            : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
        }`}>
          {billToastIsError
            ? <AlertCircle className="w-4 h-4" />
            : <CheckCircle2 className="w-4 h-4" />}
          {billToastMessage}
        </div>
      )}

      {pdfLayoutRequest && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="fee-pdf-layout-title"
            className="w-full max-w-xl space-y-5 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="fee-pdf-layout-title" className="text-lg font-bold text-white">
                  {pdfLayoutRequest.title}
                </h2>
                <p className="mt-1 text-sm text-slate-400">{pdfLayoutRequest.description}</p>
              </div>
              <button
                type="button"
                aria-label="Cancel PDF layout selection"
                onClick={() => setPdfLayoutRequest(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  const request = pdfLayoutRequest;
                  setPdfLayoutRequest(null);
                  void request.onSelect("FULL_A4");
                }}
                className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-left transition hover:border-indigo-500 hover:bg-indigo-500/10"
              >
                <span className="block font-semibold text-white">Full A4</span>
                <span className="mt-1 block text-xs text-slate-400">One bill or receipt per page</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const request = pdfLayoutRequest;
                  setPdfLayoutRequest(null);
                  void request.onSelect("HALF_A4");
                }}
                className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-left transition hover:border-indigo-500 hover:bg-indigo-500/10"
              >
                <span className="block font-semibold text-white">Half A4</span>
                <span className="mt-1 block text-xs text-slate-400">Two bills or receipts per A4 page in a batch</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Half-page documents are stacked vertically with a divider for cutting.
            </p>
          </section>
        </div>
      )}

      {/* Bill Generation Modal */}
      {isBillModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2 text-indigo-400 font-bold">
                  <Receipt className="w-5 h-5" /> Generate Student Fee Bill
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Added or edited charges are saved for all future student bills in the selected class or branch.
                </p>
              </div>
              <button onClick={() => setIsBillModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Student</label>
                <select
                  value={billStudentId}
                  onChange={(e) => {
                    const studentId = e.target.value;
                    setBillStudentId(studentId);
                    const student = campusStudents.find((item) => item.id === studentId);
                    const matchedClass = campusClasses.find((item) =>
                      student?.currentProgramOrClass.toLowerCase().includes(item.name.toLowerCase())
                    );
                    if (matchedClass) setBillClassId(matchedClass.id);
                  }}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                >
                  {campusStudents.map((student) => (
                    <option key={student.id} value={student.id}>{student.fullName} - {student.id}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Class / Branch</label>
                <select
                  value={billClassId}
                  onChange={(e) => setBillClassId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                >
                  {classes.filter((item) => item.institutionId === currentInstitution.id).map((item) => (
                    <option key={item.id} value={item.id}>{item.name} — {item.sectionOrBranch}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Due Date</label>
                <input
                  type="date"
                  value={billDueDate}
                  onChange={(e) => setBillDueDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-300 pb-2 border-b border-slate-800">
                {selectedBillStudent?.currentProgramOrClass || "No class assigned"}
              </div>
              {billPreviewCharges.length === 0 ? (
                <div className="text-xs text-amber-400">No fee structure configured for this class. Add one in Campus Settings.</div>
              ) : billPreviewCharges.map((charge) => (
                <div key={charge.id} className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">{charge.name}{charge.mandatory ? " (Mandatory)" : ""}</span>
                  <span className="text-white font-mono">₹{charge.amount.toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">Extra / One-Time Charges</span>
                <button
                  type="button"
                  onClick={() => setExtraCharges((prev) => [...prev, {
                    id: `extra-${Date.now()}`,
                    name: "Additional Charge",
                    amount: 0,
                    mandatory: false,
                  }])}
                  className="text-xs text-indigo-400 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Charge
                </button>
              </div>
              {extraCharges.map((charge, index) => (
                <div key={charge.id} className="grid grid-cols-[1fr_150px_36px] gap-2">
                  <input
                    value={charge.name}
                    onChange={(e) => setExtraCharges((prev) => prev.map((item, itemIndex) => itemIndex === index ? { ...item, name: e.target.value } : item))}
                    className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                  />
                  <input
                    type="number"
                    min="0"
                    value={charge.amount}
                    onChange={(e) => setExtraCharges((prev) => prev.map((item, itemIndex) => itemIndex === index ? { ...item, amount: Number(e.target.value) || 0 } : item))}
                    className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs font-mono"
                  />
                  <button
                    onClick={() => setExtraCharges((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                    className="w-9 h-9 rounded-lg border border-slate-800 text-slate-500 hover:text-rose-400 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <span className="text-sm text-slate-400">Total Bill</span>
              <span className="text-xl font-bold text-emerald-400 font-mono">₹{billTotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button onClick={() => setIsBillModalOpen(false)} className="px-4 py-2 text-xs text-slate-400 hover:text-white">Cancel</button>
              <button
                onClick={handleGenerateBill}
                disabled={!billStudentId}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2"
              >
                <Printer className="w-4 h-4" /> Generate & Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Recording Modal */}
      {activePaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-5 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-indigo-400 font-bold">
                <CreditCard className="w-5 h-5" />
                {isFeeAdministrator ? "Record Campus Payment" : "Payment Preview"}
              </div>
              <button
                onClick={() => setActivePaymentModal(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Student:</span>
                <span className="font-semibold text-white">{activePaymentModal.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Permanent ID:</span>
                <span className="font-mono text-indigo-400">{activePaymentModal.studentId}</span>
              </div>
              <div className="space-y-1.5">
                <span className="text-slate-400">Description:</span>
                <div className="max-h-40 space-y-1 overflow-y-auto pl-2">
                  {activePaymentCharges.map((charge) => (
                    <div key={charge.id} className="flex items-start justify-between gap-3 text-slate-200">
                      <span>{charge.name}</span>
                      <span className="shrink-0 font-mono">{formatCurrency(charge.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-800 text-sm">
                <span className="text-slate-400">Total Payable:</span>
                <span className="font-bold text-emerald-400 font-mono">
                  {formatCurrency(activePaymentModal.amount)}
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-2 font-medium">
                Select Payment Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["UPI", "NetBanking", "Card"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setSelectedPayMode(m)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition ${
                      selectedPayMode === m
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-600 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              Demo only. No external payment provider is connected; confirming records the payment in this preview.
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setActivePaymentModal(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handlePayNow}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-lg shadow-emerald-600/30"
              >
                {isFeeAdministrator ? "Confirm Record" : "Confirm Demo Payment"}{" "}
                {formatCurrency(activePaymentModal.amount)}
              </button>
            </div>
          </div>
        </div>
      )}
      {scannerOpen && (
        <StudentIdScanner
          onClose={() => setScannerOpen(false)}
          onScan={handleStudentScan}
        />
      )}
    </div>
  );
}
