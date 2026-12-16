import type { LibraryBook, LibraryLoan } from "@/types/campus";

export const LIBRARY_LOAN_PERIOD_DAYS = 14;
export const LIBRARY_FINE_PER_DAY = 5;
export const LIBRARY_FINE_CAP = 150;

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

export function normalizeBarcodeValue(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export function deriveBookBarcode(isbn?: string, fallbackId?: string): string {
  const cleanedIsbn = (isbn || "").replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  if (cleanedIsbn.length >= 6) return cleanedIsbn;
  const cleanedId = (fallbackId || "").replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  return cleanedId || `LIB${String(Date.now()).slice(-8)}`;
}

export function getBookBarcode(
  book: Pick<LibraryBook, "id" | "isbn" | "barcode">
): string {
  return normalizeBarcodeValue(book.barcode || deriveBookBarcode(book.isbn, book.id));
}

export function findBookByBarcodeOrIsbn<T extends Pick<LibraryBook, "id" | "isbn" | "barcode">>(
  books: T[],
  rawCode: string
): T | undefined {
  const normalized = normalizeBarcodeValue(rawCode);
  const compact = normalized.replace(/[^0-9A-Za-z]/g, "");
  if (!normalized) return undefined;

  return books.find((book) => {
    const bookBarcode = getBookBarcode(book);
    const bookIsbn = normalizeBarcodeValue(book.isbn).replace(/[^0-9A-Za-z]/g, "");
    const bookId = normalizeBarcodeValue(book.id);
    return (
      bookBarcode === normalized ||
      bookBarcode.replace(/[^0-9A-Za-z]/g, "") === compact ||
      (compact.length > 0 && bookIsbn === compact) ||
      bookId === normalized
    );
  });
}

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
