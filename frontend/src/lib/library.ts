import type { LibraryLoan } from "@/types/campus";

export const LIBRARY_LOAN_PERIOD_DAYS = 14;
export const LIBRARY_FINE_PER_DAY = 5;
export const LIBRARY_FINE_CAP = 150;

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

export function calculateLibraryFine(
  loan: LibraryLoan,
  asOfDate: Date = new Date()
): number {
  const dueDate = new Date(`${loan.dueDate}T00:00:00.000Z`);
  const endDate = loan.returnedAt ? new Date(loan.returnedAt) : asOfDate;
  const today = Date.UTC(
    endDate.getUTCFullYear(),
    endDate.getUTCMonth(),
    endDate.getUTCDate()
  );
  const overdueDays = Math.max(0, Math.floor((today - dueDate.getTime()) / DAY_IN_MILLISECONDS));

  return Math.min(overdueDays * LIBRARY_FINE_PER_DAY, LIBRARY_FINE_CAP);
}
