"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  Sparkles,
  Share2,
  Download,
  Building,
  GraduationCap,
  Calendar,
  CheckCircle,
  Clock,
  ArrowRightLeft,
  Award,
  BookOpen,
  Pencil,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import confetti from "canvas-confetti";
import { jsPDF } from "jspdf";
import { QRCodeSVG } from "qrcode.react";

const qrSvgToPngDataUrl = async (svg: SVGSVGElement) => {
  const svgUrl = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }),
  );
  try {
    const image = new Image();
    image.src = svgUrl;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the student ID barcode image.");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
};

const loadIdCardPhoto = async (source: string): Promise<string | null> => {
  try {
    const response = await fetch(source);
    if (!response.ok) return null;
    const blob = await response.blob();
    if (blob.type !== "image/jpeg" && blob.type !== "image/png") return null;

    const imageUrl = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = imageUrl;
      await image.decode();

      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 384;
      const context = canvas.getContext("2d");
      if (!context) return null;
      context.fillStyle = "#e2e8f0";
      context.fillRect(0, 0, canvas.width, canvas.height);

      const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      context.drawImage(
        image,
        (canvas.width - drawWidth) / 2,
        (canvas.height - drawHeight) / 2,
        drawWidth,
        drawHeight,
      );
      return canvas.toDataURL("image/jpeg", 0.82);
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  } catch {
    return null;
  }
};

export function AcademicPassportView() {
  const {
    students,
    activeStudentId,
    institutions,
    transferStudent,
    updateStudentIdDetails,
    currentInstitution,
    currentUser,
  } = usePlatform();
  const [selectedStudentId, setSelectedStudentId] = useState(activeStudentId);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isIdDetailsModalOpen, setIsIdDetailsModalOpen] = useState(false);
  const [idDetailsDraft, setIdDetailsDraft] = useState({ address: "", bloodGroup: "" });
  const [targetInstitutionId, setTargetInstitutionId] = useState("CAM-INS-000002");
  const [targetProgram, setTargetProgram] = useState("B.Tech Computer Science (1st Sem)");
  const isPersonalViewer = currentUser?.role === "STUDENT" || currentUser?.role === "PARENT";
  const isAdministrator = currentUser?.role === "INSTITUTION_ADMIN" || currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "FACULTY";
  const canEditStudentIdDetails = currentUser?.role === "INSTITUTION_ADMIN" || currentUser?.role === "SUPER_ADMIN";
  const campusStudents = students.filter((item) => item.currentInstitutionId === currentInstitution.id);

  const deriveClassName = (program: string) => {
    if (/^Class\s*\d+/i.test(program)) return program.match(/^Class\s*\d+/i)?.[0] || program;
    if (/B\.Tech/i.test(program)) return "B.Tech";
    if (/B\.Sc/i.test(program)) return "B.Sc";
    if (/B\.Com/i.test(program)) return "B.Com";
    if (/MBA/i.test(program)) return "MBA";
    if (/M\.Tech/i.test(program)) return "M.Tech";
    return program.split("(")[0].trim();
  };

  const deriveSectionName = (program: string) => {
    const sectionMatch = program.match(/Section\s+[A-Z]/i);
    if (sectionMatch) return sectionMatch[0];
    const semesterMatch = program.match(/\d+(st|nd|rd|th)\s+Semester/i);
    if (semesterMatch) return semesterMatch[0];
    const branchMatch = program.match(/Batch\s+[^\n,]+/i);
    if (branchMatch) return branchMatch[0];
    return "General";
  };
  const [selectedClassId, setSelectedClassId] = useState("ALL");
  const [selectedSection, setSelectedSection] = useState("ALL");

  const classOptions = Array.from(new Set(
    campusStudents.map((item) => deriveClassName(item.currentProgramOrClass)),
  ));

  const availableSections = Array.from(new Set(campusStudents
    .filter((item) => selectedClassId === "ALL" || deriveClassName(item.currentProgramOrClass) === selectedClassId)
    .map((item) => deriveSectionName(item.currentProgramOrClass))
  ));

  const visibleStudents = isPersonalViewer
    ? students.filter((item) => item.id === activeStudentId)
    : isAdministrator
      ? students.filter((item) => {
          if (item.currentInstitutionId !== currentInstitution.id) return false;
          if (selectedClassId !== "ALL" && deriveClassName(item.currentProgramOrClass) !== selectedClassId) return false;
          if (selectedSection !== "ALL" && deriveSectionName(item.currentProgramOrClass) !== selectedSection) return false;
          return true;
        })
      : [];

  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const student = visibleStudents.find((s) => s.id === selectedStudentId) || visibleStudents[0];
  if (!student) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
        No student profile found for the selected class and section.
      </div>
    );
  }
  const passport = student.academicPassport;

  const openIdDetailsEditor = () => {
    setIdDetailsDraft({
      address: student.address || "",
      bloodGroup: student.bloodGroup || "",
    });
    setIsIdDetailsModalOpen(true);
  };

  const saveIdDetails = () => {
    updateStudentIdDetails(student.id, idDetailsDraft);
    setIsIdDetailsModalOpen(false);
  };

  const downloadStudentIdCardsPdf = async () => {
    const cardWidth = 53.98;
    const cardHeight = 85.6;
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [cardWidth, cardHeight],
    });
    let missingPhotoCount = 0;
    const cardsPerBatch = 6;

    for (let batchStart = 0; batchStart < visibleStudents.length; batchStart += cardsPerBatch) {
      const currentBatch = visibleStudents.slice(batchStart, batchStart + cardsPerBatch);
      let preparedBatch: Array<{
        index: number;
        cardStudent: (typeof visibleStudents)[number];
        barcodePng: string;
        photoDataUrl: string | null;
      }>;
      try {
        preparedBatch = await Promise.all(
          currentBatch.map(async (cardStudent, batchIndex) => {
            const barcodeSvg = document.getElementById(`student-id-barcode-${cardStudent.id}`);
            if (!(barcodeSvg instanceof SVGSVGElement)) {
              throw new Error(`Could not create the barcode for ${cardStudent.fullName}'s ID card.`);
            }

            const [barcodePng, photoDataUrl] = await Promise.all([
              qrSvgToPngDataUrl(barcodeSvg),
              loadIdCardPhoto(cardStudent.avatar),
            ]);
            return { index: batchStart + batchIndex, cardStudent, barcodePng, photoDataUrl };
          }),
        );
      } catch (error) {
        window.alert(error instanceof Error ? error.message : "Could not prepare student ID cards.");
        return;
      }

      for (const { index, cardStudent, barcodePng, photoDataUrl } of preparedBatch) {
        if (index > 0) pdf.addPage([cardWidth, cardHeight], "portrait");
        if (!photoDataUrl) missingPhotoCount += 1;

        const initials = cardStudent.fullName
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase();
        const drawFitText = (
          text: string,
          x: number,
          y: number,
          maxWidth: number,
          initialFontSize: number,
        ) => {
          let fontSize = initialFontSize;
          pdf.setFontSize(fontSize);
          while (pdf.getTextWidth(text) > maxWidth && fontSize > 3) {
            fontSize = Math.max(3, Number((fontSize - 0.2).toFixed(1)));
            pdf.setFontSize(fontSize);
          }
          pdf.text(text, x, y);
        };

        pdf.setFillColor(248, 250, 252);
        pdf.roundedRect(1, 1, cardWidth - 2, cardHeight - 2, 2, 2, "F");
        pdf.setDrawColor(203, 213, 225);
        pdf.roundedRect(1, 1, cardWidth - 2, cardHeight - 2, 2, 2, "S");
        pdf.setFillColor(15, 23, 42);
        pdf.roundedRect(1, 1, cardWidth - 2, 15, 2, 2, "F");
        pdf.setFillColor(79, 70, 229);
        pdf.roundedRect(4, 4, 7, 7, 1, 1, "F");
        pdf.setTextColor(255, 255, 255);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(4.5);
        pdf.text("CX", 7.5, 8.6, { align: "center" });
        pdf.setFontSize(6.1);
        pdf.text("CAMCONX · STUDENT ID CARD", 13, 7);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(4.2);
        const institutionLines = pdf
          .splitTextToSize(currentInstitution.displayName || currentInstitution.name, cardWidth - 17)
          .slice(0, 2);
        pdf.text(institutionLines, 13, 11.5, { lineHeightFactor: 1.05 });

        pdf.setFillColor(226, 232, 240);
        pdf.roundedRect(4, 18, 16, 19, 1.5, 1.5, "F");
        if (photoDataUrl) {
          const photoFormat = photoDataUrl.startsWith("data:image/png") ? "PNG" : "JPEG";
          pdf.addImage(photoDataUrl, photoFormat, 4.4, 18.4, 15.2, 18.2);
        } else {
          pdf.setTextColor(79, 70, 229);
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(11);
          pdf.text(initials || "CX", 12, 29, { align: "center" });
        }

        const detailX = 23;
        const detailWidth = cardWidth - detailX - 4;
        pdf.setTextColor(15, 23, 42);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(6.2);
        const nameLines = pdf.splitTextToSize(cardStudent.fullName, detailWidth).slice(0, 2);
        pdf.text(nameLines, detailX, 20, { lineHeightFactor: 1.05 });
        const studentIdY = 20 + nameLines.length * 3.1;
        pdf.setFont("courier", "bold");
        pdf.setTextColor(79, 70, 229);
        drawFitText(cardStudent.id, detailX, studentIdY, detailWidth, 4.3);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(51, 65, 85);
        pdf.setFontSize(4);
        const classLines = pdf
          .splitTextToSize(cardStudent.currentProgramOrClass, detailWidth)
          .slice(0, 2);
        pdf.text(classLines, detailX, studentIdY + 4.2, { lineHeightFactor: 1.05 });

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(4.1);
        pdf.setTextColor(71, 85, 105);
        pdf.text("PERSONAL DETAILS", 4, 40);
        pdf.setDrawColor(203, 213, 225);
        pdf.line(4, 42, cardWidth - 4, 42);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(51, 65, 85);
        pdf.setFontSize(3.8);
        pdf.text("DOB", 4, 46);
        drawFitText(cardStudent.dob || "Not provided", 12, 46, 14, 4);
        pdf.text("BLOOD", 29, 46);
        drawFitText(cardStudent.bloodGroup || "—", 39, 46, 10, 4);
        pdf.text("GENDER", 4, 50);
        drawFitText(cardStudent.gender || "Not provided", 14, 50, 12, 4);
        pdf.text("ROLL NO", 29, 50);
        drawFitText(cardStudent.rollNo || "Not provided", 39, 50, 11, 4);

        pdf.setDrawColor(226, 232, 240);
        pdf.line(4, 53, cardWidth - 4, 53);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(4.1);
        pdf.setTextColor(71, 85, 105);
        pdf.text("CONTACT & GUARDIAN", 4, 56);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(51, 65, 85);
        const contactRows = [
          ["PHONE", cardStudent.phone || "Not provided"],
          ["EMAIL", cardStudent.email || "Not provided"],
          ["GUARDIAN", cardStudent.parentName || "Not provided"],
          ["GUARDIAN PHONE", cardStudent.parentPhone || "Not provided"],
        ] as const;
        contactRows.forEach(([label, value], index) => {
          const rowY = 60 + index * 3.5;
          pdf.setFontSize(3.6);
          pdf.text(label, 4, rowY);
          drawFitText(value, 18, rowY, cardWidth - 22, 4);
        });

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(4);
        pdf.setTextColor(71, 85, 105);
        pdf.text("ADDRESS", 4, 75);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(3.7);
        pdf.setTextColor(51, 65, 85);
        const addressLines = pdf
          .splitTextToSize(cardStudent.address?.trim() || "Not provided", 28)
          .slice(0, 3);
        pdf.text(addressLines, 4, 78, { lineHeightFactor: 1.05 });
        pdf.addImage(barcodePng, "PNG", 37, 72.5, 11, 11);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(3.8);
        pdf.text("SCAN ID", 42.5, 84.5, { align: "center" });
      }
    }

    const classSlug = selectedClassId === "ALL"
      ? "all-classes"
      : selectedClassId.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const sectionSlug = selectedSection === "ALL"
      ? "all-sections"
      : selectedSection.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    pdf.save(`student-id-cards-${currentInstitution.id}-${classSlug}-${sectionSlug}.pdf`);

    if (missingPhotoCount > 0) {
      window.alert(`${missingPhotoCount} student photo(s) could not be loaded. Initials were used on those ID cards.`);
    }
  };

  const handleExecuteTransfer = () => {
    const success = transferStudent(student.id, targetInstitutionId, targetProgram);
    if (success) {
      setIsTransferModalOpen(false);
      try {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.5 },
        });
      } catch (e) {}
    }
  };

  return (
    <div className="space-y-6">
      <div aria-hidden="true" className="pointer-events-none fixed left-[-10000px] top-0">
        {visibleStudents.map((item) => (
          <QRCodeSVG
            key={item.id}
            id={`student-id-barcode-${item.id}`}
            value={item.id}
            size={256}
            level="M"
            marginSize={4}
            bgColor="#ffffff"
            fgColor="#0f172a"
          />
        ))}
      </div>
      {/* Top Banner & Student Selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
        <div className="p-6 relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> CAMCONX PERMANENT ACADEMIC PASSPORT
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold">
                Cryptographically Verified
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Lifelong Education Identity
            </h1>
            <p className="text-xs text-slate-400 max-w-xl mt-1">
              One permanent global identity that stays with the learner from Nursery through Senior
              Secondary, Undergrad, and Postgrad across every CAMCONX-powered campus.
            </p>
          </div>

          {/* Class, Section and Student Switcher */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950/70 p-2 rounded-xl border border-slate-800">
            {canEditStudentIdDetails && (
              <>
                <label className="text-[10px] text-slate-400">Class</label>
                <select
                  value={selectedClassId}
                  onChange={(e) => {
                    setSelectedClassId(e.target.value);
                    setSelectedSection("ALL");
                  }}
                  className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs"
                >
                  <option value="ALL">All Classes</option>
                  {classOptions.map((className) => (
                    <option key={className} value={className}>{className}</option>
                  ))}
                </select>
                <label className="text-[10px] text-slate-400">Section / Branch</label>
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs"
                >
                  <option value="ALL">All Sections</option>
                  {availableSections.map((section) => (
                    <option key={section} value={section}>{section}</option>
                  ))}
                </select>
              </>
            )}
            <button
              onClick={() => void downloadStudentIdCardsPdf()}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center gap-1.5 transition border border-slate-700"
              title="Download portrait ID cards for all students matching the selected class and section"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              {visibleStudents.length > 1 ? `Download ${visibleStudents.length} ID Cards` : "Download ID Card"}
            </button>
            <button
              type="button"
              onClick={() => {
                const verifyUrl = `https://verify.camconx.me/passport/${student.id}`;
                navigator.clipboard?.writeText?.(verifyUrl);
                setShareFeedback(`Copied verification URL: ${verifyUrl}`);
                setTimeout(() => setShareFeedback(null), 4000);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center gap-1.5 transition border border-slate-700"
              title="Share Verification Link"
            >
              <Share2 className="w-3.5 h-3.5 text-sky-400" />
              {shareFeedback ? "Copied!" : "Share Link"}
            </button>
            <button
              onClick={() => setIsTransferModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-1.5 transition shadow-lg shadow-indigo-600/30"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Transfer Institution
            </button>
          </div>
        </div>
        </div>
      </div>

      {/* Filtered Student Directory */}
      {!isPersonalViewer && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-white">Student Profiles</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Select a student to open the complete CAMCONX academic profile.
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 font-mono font-bold">
              {visibleStudents.length} Student{visibleStudents.length === 1 ? "" : "s"}
            </span>
          </div>

          {visibleStudents.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No students found for this class and section.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {visibleStudents.map((item) => {
                const isSelected = item.id === selectedStudentId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedStudentId(item.id)}
                    className={`p-3 rounded-xl border text-left transition flex items-center gap-3 ${
                      isSelected
                        ? "bg-indigo-600/20 border-indigo-500 shadow-lg shadow-indigo-600/10"
                        : "bg-slate-950/70 border-slate-800 hover:border-indigo-500/50"
                    }`}
                  >
                    <img
                      src={item.avatar}
                      alt={item.fullName}
                      className="w-11 h-11 rounded-lg object-cover border border-slate-700"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{item.fullName}</div>
                      <div className="text-[10px] font-mono text-indigo-400 truncate">{item.id}</div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">{item.currentProgramOrClass}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Main Passport Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Official Digital ID Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden lg:sticky lg:top-28 lg:self-start">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-indigo-500 to-emerald-400" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-white text-xs">
                  CX
                </div>
                <div>
                  <div className="text-xs font-bold text-white tracking-wider">CAMCONX</div>
                  <div className="text-[10px] text-slate-400 font-mono">GLOBAL PASSPORT</div>
                </div>
              </div>
              <span className="font-mono text-[11px] text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 font-bold">
                VERIFIED ACTIVE
              </span>
            </div>

            <div className="flex items-center gap-4 my-5">
              <img
                src={student.avatar}
                alt={student.fullName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-500/40 shadow-md"
              />
              <div>
                <h2 className="text-lg font-bold text-white leading-snug">{student.fullName}</h2>
                <div className="text-xs font-mono text-indigo-400 font-semibold mt-0.5">
                  {student.id}
                </div>
                <div className="text-xs text-slate-300 mt-1 flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                  {student.currentProgramOrClass}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{student.currentInstitutionName}</div>
              </div>
            </div>

            <div className="space-y-2 py-3 border-y border-slate-800 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Date of Birth:</span>
                <span className="text-slate-200 font-mono">{student.dob}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Blood Group:</span>
                <span className="text-slate-200 font-mono">{student.bloodGroup || "Not provided"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Official Roll No:</span>
                <span className="text-slate-200 font-mono">{student.rollNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Student Contact:</span>
                <span className="text-slate-200">{student.phone || "Not provided"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Guardian:</span>
                <span className="text-slate-200">{student.parentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Guardian Contact:</span>
                <span className="text-slate-200">{student.parentPhone || "Not provided"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Attendance:</span>
                <span className="text-emerald-400 font-bold">{student.attendancePercentage}%</span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="shrink-0 text-slate-400">Address:</span>
                <span className="max-w-[70%] break-words text-right text-slate-200">
                  {student.address || "Not provided"}
                </span>
              </div>
              {isAdministrator && (
                <button
                  type="button"
                  onClick={openIdDetailsEditor}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-300 hover:border-indigo-500"
                >
                  <Pencil className="h-3 w-3" /> Edit address and blood group
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-white p-1">
                <QRCodeSVG value={student.id} size={40} level="M" marginSize={4} bgColor="#ffffff" fgColor="#0f172a" />
              </div>
              <div className="text-[10px] text-slate-400">
                Scan student
                <br />ID barcode
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                SECURITY CHIP
              </div>
              <div className="text-xs font-mono text-indigo-400 font-bold">SHA-256 SECURED</div>
            </div>
          </div>
        </div>

        {/* Right Column (2 cols wide): Chronological Academic Journey & Credentials */}
        <div className="lg:col-span-2 space-y-6">
          {/* Timeline of Institutions */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white text-base">Continuous Academic Journey</h3>
              </div>
              <span className="text-xs text-slate-400">
                {passport.journey.length} Verified Institutions/Stages Recorded
              </span>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
              {passport.journey.map((item, idx) => {
                const isCurrent = item.status === "Current";
                return (
                  <div key={idx} className="relative group">
                    {/* Dot on line */}
                    <div
                      className={`absolute -left-[27px] top-1.5 w-4 h-4 rounded-full border-2 transition ${
                        isCurrent
                          ? "bg-indigo-500 border-white shadow-lg shadow-indigo-500/50 scale-110"
                          : "bg-slate-900 border-slate-600 group-hover:border-indigo-400"
                      }`}
                    />

                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{item.stage}</span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                              item.status === "Current"
                                ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                                : item.status === "Transferred"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-slate-400">{item.year}</span>
                      </div>

                      <div className="text-xs text-indigo-300 font-medium flex items-center gap-1.5 mb-2">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        {item.institution}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800/60">
                        <div>
                          <span className="text-slate-500">Academic Standing: </span>
                          <span className="text-slate-200 font-semibold">{item.gradeOrScore}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Credits/Marks: </span>
                          <span className="text-slate-200 font-mono">{item.creditsOrMarks}</span>
                        </div>
                        {item.transferCertificateNo && (
                          <div className="col-span-2 text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-1">
                            <span>Transfer Certificate Ref:</span>
                            <span className="text-indigo-400">{item.transferCertificateNo}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Verified Skills & Academic Badges */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-white text-base">Endorsed Skills & Certifications</h3>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/20">
                {passport.officialCertificatesCount} Verified Credential Badges
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {passport.verifiedSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 shadow-sm"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isIdDetailsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-id-details-title"
            className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 id="student-id-details-title" className="font-bold text-white">Edit Student ID Details</h2>
                <p className="mt-1 text-xs text-slate-400">{student.fullName} · {student.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsIdDetailsModalOpen(false)}
                aria-label="Close ID details"
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="student-blood-group" className="mb-1 block text-xs text-slate-300">Blood Group</label>
                <input
                  id="student-blood-group"
                  type="text"
                  maxLength={3}
                  placeholder="e.g. O+"
                  value={idDetailsDraft.bloodGroup}
                  onChange={(event) => setIdDetailsDraft((draft) => ({ ...draft, bloodGroup: event.target.value }))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="student-address" className="mb-1 block text-xs text-slate-300">Home Address</label>
                <textarea
                  id="student-address"
                  rows={3}
                  value={idDetailsDraft.address}
                  onChange={(event) => setIdDetailsDraft((draft) => ({ ...draft, address: event.target.value }))}
                  placeholder="Street, locality, city, state, postal code"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setIsIdDetailsModalOpen(false)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveIdDetails}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Save ID Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Student Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-5 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-indigo-400 font-bold">
                <ArrowRightLeft className="w-5 h-5" />
                Transfer Student Between Institutions
              </div>
              <button
                onClick={() => setIsTransferModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-300">
              Moving student <strong>{student.fullName}</strong> ({student.id}) from{" "}
              <strong>{student.currentInstitutionName}</strong> to another CAMCONX institution.
              The permanent CAM ID will remain the same.
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Target Institution</label>
                <select
                  value={targetInstitutionId}
                  onChange={(e) => setTargetInstitutionId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                >
                  {institutions
                    .filter((ins) => ins.id !== student.currentInstitutionId && ins.status === "ACTIVE")
                    .map((ins) => (
                      <option key={ins.id} value={ins.id}>
                        {ins.name} ({ins.type})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  New Class / Department / Program
                </label>
                <input
                  type="text"
                  value={targetProgram}
                  onChange={(e) => setTargetProgram(e.target.value)}
                  placeholder="e.g., Class 11 Science (CBSE) or B.Tech CSE"
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
              ✓ Automated Transfer Certificate generation with tamper-proof cryptographic audit hash.
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsTransferModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteTransfer}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-lg shadow-indigo-600/30"
              >
                Confirm Transfer via Passport
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
