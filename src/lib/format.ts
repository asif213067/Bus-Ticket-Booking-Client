import type { BusCategory } from "@/types/booking";

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatDhakaTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

export function formatDhakaDate(isoOrDate: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)
    ? new Date(`${isoOrDate}T00:00:00+06:00`)
    : new Date(isoOrDate);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatDuration(departureIso: string, arrivalIso: string): string {
  const mins = Math.max(
    0,
    Math.round((new Date(arrivalIso).getTime() - new Date(departureIso).getTime()) / 60000),
  );
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

export function formatBusCategory(category: BusCategory): string {
  if (category === "non_ac") return "Non-AC";
  if (category === "ac") return "AC Coach";
  return "AC Sleeper";
}
