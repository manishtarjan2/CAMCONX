import type { TimetableSlot } from "@/types/campus";

export type WeekdayKey = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT";

export interface StudentWeekDay {
  key: WeekdayKey;
  dayName: string;
  shortDay: string;
  formattedDate: string;
  shortDate: string;
  fullLabel: string;
  isToday: boolean;
  isPast: boolean;
}

export interface StudentScheduleSlot {
  periodNo: number;
  time: string;
  startMinutes: number;
  endMinutes: number;
  subject: string;
  faculty: string;
  room: string;
  type: "Lecture" | "Lab" | "Tutorial";
  status: "Completed" | "Ongoing" | "Upcoming" | "Scheduled";
}

export interface StudentExamItem {
  subject: string;
  examType: string;
  dayAndDate: string;
  time: string;
  room: string;
}

const WEEKDAY_META: Array<{ key: WeekdayKey; dayName: string; shortDay: string; offsetFromMonday: number }> = [
  { key: "MON", dayName: "Monday", shortDay: "Mon", offsetFromMonday: 0 },
  { key: "TUE", dayName: "Tuesday", shortDay: "Tue", offsetFromMonday: 1 },
  { key: "WED", dayName: "Wednesday", shortDay: "Wed", offsetFromMonday: 2 },
  { key: "THU", dayName: "Thursday", shortDay: "Thu", offsetFromMonday: 3 },
  { key: "FRI", dayName: "Friday", shortDay: "Fri", offsetFromMonday: 4 },
  { key: "SAT", dayName: "Saturday", shortDay: "Sat", offsetFromMonday: 5 },
];

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatTodayBanner(date: Date): {
  dayName: string;
  formattedDate: string;
  fullLabel: string;
  isWeekendSunday: boolean;
} {
  const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
  const formattedDate = formatFullDate(date);
  return {
    dayName,
    formattedDate,
    fullLabel: `${dayName}, ${formattedDate}`,
    isWeekendSunday: date.getDay() === 0,
  };
}

export function getDefaultWeekdayKey(date: Date): WeekdayKey {
  const jsDay = date.getDay(); // 0=Sun, 1=Mon ... 6=Sat
  const matched = WEEKDAY_META.find((d) => d.offsetFromMonday === jsDay - 1);
  return matched ? matched.key : "MON";
}

export function buildStudentWeekDays(referenceDate: Date): StudentWeekDay[] {
  const normalizedRef = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const jsDay = normalizedRef.getDay(); // 0=Sun
  const diffToMonday = jsDay === 0 ? 1 : 1 - jsDay;
  const monday = new Date(normalizedRef);
  monday.setDate(normalizedRef.getDate() + diffToMonday);

  return WEEKDAY_META.map((meta) => {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + meta.offsetFromMonday);

    const isToday = dayDate.getTime() === normalizedRef.getTime();
    const isPast = dayDate.getTime() < normalizedRef.getTime();
    const formattedDate = formatFullDate(dayDate);

    return {
      key: meta.key,
      dayName: meta.dayName,
      shortDay: meta.shortDay,
      formattedDate,
      shortDate: formatShortDate(dayDate),
      fullLabel: `${meta.dayName}, ${formattedDate}`,
      isToday,
      isPast,
    };
  });
}

type RawSlot = Omit<StudentScheduleSlot, "periodNo" | "status">;

function resolveSlotStatus(
  slot: RawSlot,
  dayRelation: "past" | "today" | "future",
  currentMinutes: number
): StudentScheduleSlot["status"] {
  if (dayRelation === "past") return "Completed";
  if (dayRelation === "future") return "Scheduled";
  if (currentMinutes >= slot.endMinutes) return "Completed";
  if (currentMinutes >= slot.startMinutes && currentMinutes < slot.endMinutes) return "Ongoing";
  return "Upcoming";
}

export function getStudentScheduleForDay(
  dayKey: WeekdayKey,
  isCollege: boolean,
  dayRelation: "past" | "today" | "future",
  referenceDate: Date
): StudentScheduleSlot[] {
  const schoolSchedules: Record<WeekdayKey, RawSlot[]> = {
    MON: [
      { time: "08:30 - 09:15 AM", startMinutes: 510, endMinutes: 555, subject: "Mathematics (Linear Algebra)", faculty: "Prof. Rajeshwar Sen", room: "Hall B-204", type: "Lecture" },
      { time: "09:20 - 10:05 AM", startMinutes: 560, endMinutes: 605, subject: "Science & Technology", faculty: "Mrs. Meenakshi S.", room: "Science Wing 101", type: "Lecture" },
      { time: "10:20 - 11:05 AM", startMinutes: 620, endMinutes: 665, subject: "English Communicative", faculty: "Dr. Arvind Raghavan", room: "Hall B-204", type: "Lecture" },
      { time: "11:15 - 12:00 PM", startMinutes: 675, endMinutes: 720, subject: "Artificial Intelligence Lab", faculty: "Mr. Vikram Nair", room: "AI Lab 3", type: "Lab" },
    ],
    TUE: [
      { time: "08:30 - 09:15 AM", startMinutes: 510, endMinutes: 555, subject: "Advanced Physics (Optics)", faculty: "Dr. Arvind Raghavan", room: "Physics Lab 2", type: "Lab" },
      { time: "09:20 - 10:05 AM", startMinutes: 560, endMinutes: 605, subject: "Social Science (Civics & Econ)", faculty: "Mrs. Kavita Rao", room: "Hall B-201", type: "Lecture" },
      { time: "10:20 - 11:05 AM", startMinutes: 620, endMinutes: 665, subject: "Mathematics (Trigonometry)", faculty: "Prof. Rajeshwar Sen", room: "Hall B-204", type: "Tutorial" },
      { time: "11:15 - 12:00 PM", startMinutes: 675, endMinutes: 720, subject: "Chemistry (Organic)", faculty: "Mrs. Meenakshi S.", room: "Science Wing 101", type: "Lecture" },
    ],
    WED: [
      { time: "08:30 - 09:15 AM", startMinutes: 510, endMinutes: 555, subject: "Mathematics (Linear Algebra)", faculty: "Prof. Rajeshwar Sen", room: "Hall B-204", type: "Lecture" },
      { time: "09:20 - 10:05 AM", startMinutes: 560, endMinutes: 605, subject: "Advanced Physics (Optics)", faculty: "Dr. Arvind Raghavan", room: "AI Lab 3", type: "Lab" },
      { time: "10:20 - 11:05 AM", startMinutes: 620, endMinutes: 665, subject: "Chemistry (Organic)", faculty: "Mrs. Meenakshi S.", room: "Science Wing 101", type: "Lecture" },
      { time: "11:15 - 12:00 PM", startMinutes: 675, endMinutes: 720, subject: "English Literature", faculty: "Dr. Arvind Raghavan", room: "Hall B-204", type: "Lecture" },
    ],
    THU: [
      { time: "08:30 - 09:15 AM", startMinutes: 510, endMinutes: 555, subject: "Artificial Intelligence & Python", faculty: "Mr. Vikram Nair", room: "Computer Lab 1", type: "Lab" },
      { time: "09:20 - 10:05 AM", startMinutes: 560, endMinutes: 605, subject: "Mathematics (Coordinate Geometry)", faculty: "Prof. Rajeshwar Sen", room: "Hall B-204", type: "Lecture" },
      { time: "10:20 - 11:05 AM", startMinutes: 620, endMinutes: 665, subject: "Social Science (History)", faculty: "Mrs. Kavita Rao", room: "Hall B-201", type: "Lecture" },
      { time: "11:15 - 12:00 PM", startMinutes: 675, endMinutes: 720, subject: "Biology & Life Sciences", faculty: "Mrs. Meenakshi S.", room: "Bio Lab 1", type: "Lab" },
    ],
    FRI: [
      { time: "08:30 - 09:15 AM", startMinutes: 510, endMinutes: 555, subject: "English Grammar & Composition", faculty: "Dr. Arvind Raghavan", room: "Hall B-204", type: "Tutorial" },
      { time: "09:20 - 10:05 AM", startMinutes: 560, endMinutes: 605, subject: "Chemistry Practical", faculty: "Mrs. Meenakshi S.", room: "Chem Lab 2", type: "Lab" },
      { time: "10:20 - 11:05 AM", startMinutes: 620, endMinutes: 665, subject: "Mathematics Problem Solving", faculty: "Prof. Rajeshwar Sen", room: "Hall B-204", type: "Tutorial" },
      { time: "11:15 - 12:00 PM", startMinutes: 675, endMinutes: 720, subject: "STEM Innovation Club", faculty: "Mr. Vikram Nair", room: "Robotics Studio", type: "Lab" },
    ],
    SAT: [
      { time: "09:00 - 09:45 AM", startMinutes: 540, endMinutes: 585, subject: "Weekly Mock Assessment", faculty: "Prof. Rajeshwar Sen", room: "Exam Hall A", type: "Tutorial" },
      { time: "10:00 - 10:45 AM", startMinutes: 600, endMinutes: 645, subject: "Olympiad & Coding Mentorship", faculty: "Mr. Vikram Nair", room: "AI Lab 3", type: "Lab" },
      { time: "11:00 - 11:45 AM", startMinutes: 660, endMinutes: 705, subject: "Library & Self-Study Seminar", faculty: "Mrs. Kavita Rao", room: "Central Library", type: "Tutorial" },
    ],
  };

  const collegeSchedules: Record<WeekdayKey, RawSlot[]> = {
    MON: [
      { time: "09:00 - 10:00 AM", startMinutes: 540, endMinutes: 600, subject: "Distributed Cloud Architectures", faculty: "Prof. Rajeshwar Sen", room: "CS Block 302", type: "Lecture" },
      { time: "10:15 - 11:15 AM", startMinutes: 615, endMinutes: 675, subject: "Deep Neural Networks & Vision", faculty: "Dr. Arvind Raghavan", room: "AI Lab 3", type: "Lecture" },
      { time: "11:30 - 01:00 PM", startMinutes: 690, endMinutes: 780, subject: "Database Internals Lab", faculty: "Mrs. Meenakshi S.", room: "Systems Lab 2", type: "Lab" },
      { time: "02:00 - 03:00 PM", startMinutes: 840, endMinutes: 900, subject: "Cybersecurity & Cryptography", faculty: "Prof. K. Subramanian", room: "CS Block 204", type: "Lecture" },
    ],
    TUE: [
      { time: "09:00 - 10:00 AM", startMinutes: 540, endMinutes: 600, subject: "Compiler Design & Lexing", faculty: "Dr. Arvind Raghavan", room: "CS Block 301", type: "Lecture" },
      { time: "10:15 - 11:15 AM", startMinutes: 615, endMinutes: 675, subject: "Advanced Database Internals", faculty: "Mrs. Meenakshi S.", room: "CS Block 302", type: "Lecture" },
      { time: "11:30 - 12:30 PM", startMinutes: 690, endMinutes: 750, subject: "Distributed Systems Tutorial", faculty: "Prof. Rajeshwar Sen", room: "Seminar Hall 1", type: "Tutorial" },
      { time: "02:00 - 03:30 PM", startMinutes: 840, endMinutes: 930, subject: "PyTorch Vision Practical", faculty: "Dr. Arvind Raghavan", room: "AI Lab 3", type: "Lab" },
    ],
    WED: [
      { time: "08:30 - 09:15 AM", startMinutes: 510, endMinutes: 555, subject: "Distributed Cloud Architectures", faculty: "Prof. Rajeshwar Sen", room: "Hall B-204", type: "Lecture" },
      { time: "09:20 - 10:05 AM", startMinutes: 560, endMinutes: 605, subject: "Deep Neural Networks & Computer Vision", faculty: "Dr. Arvind Raghavan", room: "AI Lab 3", type: "Lab" },
      { time: "10:20 - 11:05 AM", startMinutes: 620, endMinutes: 665, subject: "Advanced Database Internals", faculty: "Mrs. Meenakshi S.", room: "Science Wing 101", type: "Lecture" },
      { time: "11:15 - 12:00 PM", startMinutes: 675, endMinutes: 720, subject: "Compiler Engineering & Lexing", faculty: "Dr. Arvind Raghavan", room: "Hall B-204", type: "Lecture" },
    ],
    THU: [
      { time: "09:00 - 10:00 AM", startMinutes: 540, endMinutes: 600, subject: "Kubernetes & Microservices Lab", faculty: "Prof. Rajeshwar Sen", room: "Cloud Lab 4", type: "Lab" },
      { time: "10:15 - 11:15 AM", startMinutes: 615, endMinutes: 675, subject: "Cybersecurity & Cryptography", faculty: "Prof. K. Subramanian", room: "CS Block 204", type: "Lecture" },
      { time: "11:30 - 12:30 PM", startMinutes: 690, endMinutes: 750, subject: "Compiler Design Tutorial", faculty: "Dr. Arvind Raghavan", room: "CS Block 301", type: "Tutorial" },
      { time: "02:00 - 03:00 PM", startMinutes: 840, endMinutes: 900, subject: "Placement & System Design Prep", faculty: "Career Cell Mentor", room: "Auditorium B", type: "Tutorial" },
    ],
    FRI: [
      { time: "09:00 - 10:00 AM", startMinutes: 540, endMinutes: 600, subject: "Deep Neural Networks & Vision", faculty: "Dr. Arvind Raghavan", room: "CS Block 302", type: "Lecture" },
      { time: "10:15 - 11:15 AM", startMinutes: 615, endMinutes: 675, subject: "Distributed Cloud Architectures", faculty: "Prof. Rajeshwar Sen", room: "CS Block 302", type: "Lecture" },
      { time: "11:30 - 01:00 PM", startMinutes: 690, endMinutes: 780, subject: "Capstone Project Studio", faculty: "Department Faculty", room: "Innovation Hub", type: "Lab" },
    ],
    SAT: [
      { time: "09:30 - 11:00 AM", startMinutes: 570, endMinutes: 660, subject: "Hackathon & Research Colloquium", faculty: "AI Research Group", room: "Main Seminar Hall", type: "Tutorial" },
      { time: "11:15 - 12:15 PM", startMinutes: 675, endMinutes: 735, subject: "Competitive Coding & Mock Interview", faculty: "Placement Cell", room: "CS Lab 1", type: "Lab" },
    ],
  };

  const currentMinutes = referenceDate.getHours() * 60 + referenceDate.getMinutes();
  const rawList = isCollege ? collegeSchedules[dayKey] : schoolSchedules[dayKey];

  return rawList.map((slot, index) => ({
    ...slot,
    periodNo: index + 1,
    status: resolveSlotStatus(slot, dayRelation, currentMinutes),
  }));
}

export function getStudentScheduleWithAssignments(
  dayKey: WeekdayKey,
  isCollege: boolean,
  dayRelation: "past" | "today" | "future",
  referenceDate: Date,
  assignedSlots: TimetableSlot[]
): StudentScheduleSlot[] {
  const base = getStudentScheduleForDay(dayKey, isCollege, dayRelation, referenceDate);
  const matchingCustom = assignedSlots
    .filter((slot) => slot.dayOfWeek === dayKey)
    .sort((a, b) => a.periodNumber - b.periodNumber);

  if (matchingCustom.length === 0) return base;

  const byPeriod = new Map<number, StudentScheduleSlot>();
  for (const slot of base) {
    byPeriod.set(slot.periodNo, slot);
  }
  for (const custom of matchingCustom) {
    byPeriod.set(custom.periodNumber, {
      periodNo: custom.periodNumber,
      time: custom.timeSlot,
      startMinutes: 510 + (custom.periodNumber - 1) * 55,
      endMinutes: 555 + (custom.periodNumber - 1) * 55,
      subject: custom.subject,
      faculty: custom.facultyName,
      room: custom.room,
      type: custom.type,
      status: dayRelation === "past" ? "Completed" : dayRelation === "today" ? "Upcoming" : "Scheduled",
    });
  }

  return Array.from(byPeriod.values()).sort((a, b) => a.periodNo - b.periodNo);
}

export function getStudentUpcomingExams(isCollege: boolean): StudentExamItem[] {
  if (isCollege) {
    return [
      { subject: "Distributed Cloud Architectures", examType: "Mid-Sem Exam", dayAndDate: "Monday, 21 Dec 2026", time: "10:00 AM - 12:30 PM", room: "Exam Block E-102" },
      { subject: "Deep Neural Networks & Vision", examType: "Practical Viva", dayAndDate: "Wednesday, 23 Dec 2026", time: "09:30 AM - 11:30 AM", room: "AI Lab 3" },
      { subject: "Advanced Database Internals", examType: "Mid-Sem Exam", dayAndDate: "Friday, 25 Dec 2026", time: "10:00 AM - 12:30 PM", room: "Exam Block E-104" },
    ];
  }
  return [
    { subject: "Mathematics (Standard)", examType: "Unit Test III", dayAndDate: "Monday, 21 Dec 2026", time: "09:00 AM - 11:00 AM", room: "Exam Hall A" },
    { subject: "Science & Technology", examType: "Unit Test III", dayAndDate: "Wednesday, 23 Dec 2026", time: "09:00 AM - 11:00 AM", room: "Exam Hall A" },
    { subject: "Artificial Intelligence", examType: "Practical Assessment", dayAndDate: "Saturday, 26 Dec 2026", time: "10:00 AM - 11:30 AM", room: "AI Lab 3" },
  ];
}
