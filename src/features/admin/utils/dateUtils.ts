import { ADMIN_PREVIEW_TIME_ZONE } from "../config/admin-preview";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: ADMIN_PREVIEW_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function toDateInputValue(date = new Date()) {
  const parts = dateFormatter.formatToParts(date).reduce<Record<string, string>>((result, part) => {
    if (part.type !== "literal") result[part.type] = part.value;
    return result;
  }, {});
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function daysAgoDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toDateInputValue(date);
}

export function dateKey(value: string) {
  return toDateInputValue(new Date(value));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: ADMIN_PREVIEW_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00+05:30`));
}

export function formatDateTime(value?: string) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: ADMIN_PREVIEW_TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: ADMIN_PREVIEW_TIME_ZONE,
    timeStyle: "short",
  }).format(new Date(value));
}

export function isFutureDate(value: string) {
  return value > toDateInputValue();
}
