import type { SubscriptionCadence } from "@/types/campus";

export function getPlatformBillingPeriod(
  cadence: SubscriptionCadence,
  periodStartDate: Date = new Date()
) {
  const year = periodStartDate.getUTCFullYear();
  const month = periodStartDate.getUTCMonth();
  const day = periodStartDate.getUTCDate();
  const nextMonthIndex = cadence === "MONTHLY" ? month + 1 : month;
  const nextYear = year + (cadence === "YEARLY" ? 1 : Math.floor(nextMonthIndex / 12));
  const nextMonth = nextMonthIndex % 12;
  const nextPeriodDay = Math.min(
    day,
    new Date(Date.UTC(nextYear, nextMonth + 1, 0)).getUTCDate()
  );
  const nextPeriodStart = Date.UTC(nextYear, nextMonth, nextPeriodDay);
  const periodStart = new Date(Date.UTC(year, month, day));
  const periodEnd = new Date(nextPeriodStart - 24 * 60 * 60 * 1000);

  return {
    start: periodStart.toISOString().slice(0, 10),
    end: periodEnd.toISOString().slice(0, 10),
  };
}
