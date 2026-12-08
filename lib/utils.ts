export { cn } from "cn";
import { format, isValid, parse, parseISO } from "date-fns";

export function formatDate(date: Date | string) {
  if (!date) return null;
  return `${format(date, "dd/MM/yyyy")}`;
}

export function formatDate2(date: Date | string) {
  if (!date) return null;
  return `${format(date, "y-M-dd")}`;
}

export function formatDate3(date: Date | string, wComma: boolean = true) {
  if (!date) return null;
  return `${format(date, `do LLL${wComma ? "," : ""} y`)}`;
}

export function formatTime(date: Date | string) {
  if (!date) return null;
  return `${format(date, "h:mm")}`;
}

export function formatTime2(time: string) {
  if (!time) return null;

  // parse the time string against a "today" anchor Date
  const parsed = parse(time.trim(), "HH:mm", new Date());
  if (!isValid(parsed)) return null;

  return `${format(parsed, "h:mm a")}`;
}

export function formatTime3(date: Date | string) {
  if (!date) return null;
  return `${format(date, "h:mm a")}`;
}

export const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const formatNumber = (value: string) => {
  if (!value) return "";
  const number = value.replace(/\D/g, ""); // remove non-digits
  return new Intl.NumberFormat("en-US").format(Number(number));
};

export const formatDateForInput = (dateString: string) => {
  if (!dateString) return "";
  // If it's already exactly YYYY-MM-DD, return it as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;

  const parsed = parseISO(dateString);
  return isValid(parsed) ? format(parsed, "yyyy-MM-dd") : "";
};

export const formatTimeForInput = (timeString: string) => {
  if (!timeString) return "";
  // If backend sends a simple time string like "14:30:00", just slice it
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(timeString)) {
    return timeString.slice(0, 5);
  }

  const parsed = parseISO(timeString);
  return isValid(parsed) ? format(parsed, "HH:mm") : "";
};

/**
 * Formats a time string that could be either a simple time (e.g., "14:30")
 * OR a full ISO string from the backend (e.g., "2026-12-08T13:56:00.000Z")
 */
export function formatISOTimeStr(timeStr: string | null | undefined) {
  if (!timeStr) return null;

  // 1. Handle full ISO strings from the backend (contains 'T')
  if (timeStr.includes("T")) {
    const parsed = parseISO(timeStr);
    return isValid(parsed) ? format(parsed, "h:mm a") : null;
  }

  // 2. Handle simple time strings from your form inputs (e.g., "14:30")
  const parsed = parse(timeStr.trim(), "HH:mm", new Date());
  return isValid(parsed) ? format(parsed, "h:mm a") : null;
}
