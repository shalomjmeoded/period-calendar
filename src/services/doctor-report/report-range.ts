import {
  endOfYear,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from "date-fns";

export type DoctorReportDateRange = {
  startIso: string;
  endIso: string;
  label: string;
};

export type DoctorReportRangeKey =
  | "30d"
  | "3m"
  | "6m"
  | "1y"
  | "all"
  | `year:${number}`
  | "custom";

export function todayIso(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatRangeLabel(startIso: string, endIso: string): string {
  const start = parseISO(startIso);
  const end = parseISO(endIso);
  if (startIso.slice(0, 4) === endIso.slice(0, 4)) {
    return `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
  }
  return `${format(start, "MMM d, yyyy")} – ${format(end, "MMM d, yyyy")}`;
}

export function normalizeCustomRange(startIso: string, endIso: string): DoctorReportDateRange {
  let start = startIso;
  let end = endIso;
  if (isAfter(parseISO(start), parseISO(end))) {
    [start, end] = [end, start];
  }
  const cappedEnd = isAfter(parseISO(end), new Date()) ? todayIso() : end;
  return {
    startIso: start,
    endIso: cappedEnd,
    label: formatRangeLabel(start, cappedEnd),
  };
}

export function rangeFromKey(
  key: DoctorReportRangeKey,
  custom?: { startIso: string; endIso: string },
): DoctorReportDateRange {
  const today = new Date();
  const endIso = todayIso();

  switch (key) {
    case "30d":
      return { startIso: format(subDays(today, 30), "yyyy-MM-dd"), endIso, label: "Last 30 days" };
    case "3m":
      return { startIso: format(subMonths(today, 3), "yyyy-MM-dd"), endIso, label: "Last 3 months" };
    case "6m":
      return { startIso: format(subMonths(today, 6), "yyyy-MM-dd"), endIso, label: "Last 6 months" };
    case "1y":
      return { startIso: format(subYears(today, 1), "yyyy-MM-dd"), endIso, label: "Last 12 months" };
    case "all":
      return { startIso: "1970-01-01", endIso, label: "All time" };
    case "custom":
      if (!custom?.startIso || !custom?.endIso) {
        throw new Error("Choose a start and end date.");
      }
      return normalizeCustomRange(custom.startIso, custom.endIso);
    default: {
      if (key.startsWith("year:")) {
        const year = Number(key.slice(5));
        const yearStart = format(startOfYear(new Date(year, 0, 1)), "yyyy-MM-dd");
        const yearEndRaw = format(endOfYear(new Date(year, 0, 1)), "yyyy-MM-dd");
        const yearEnd = isBefore(parseISO(yearEndRaw), today) ? yearEndRaw : endIso;
        return { startIso: yearStart, endIso: yearEnd, label: String(year) };
      }
      return { startIso: format(subMonths(today, 3), "yyyy-MM-dd"), endIso, label: "Last 3 months" };
    }
  }
}

export function recentYearKeys(count = 5): DoctorReportRangeKey[] {
  const year = new Date().getFullYear();
  return Array.from({ length: count }, (_, i) => `year:${year - i}` as DoctorReportRangeKey);
}
