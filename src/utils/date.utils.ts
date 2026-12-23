import type { IsoDateOnly, IsoTimestamp } from "../types/api.contracts";

export const APP_TIMEZONE = "America/Sao_Paulo";

const ISO_DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATE_PREFIX_REGEX = /^(\d{4}-\d{2}-\d{2})(?:$|T|\s)/;
const BR_DATE_ONLY_REGEX = /^(\d{2})\/(\d{2})\/(\d{4})$/;

const TODAY_ISO_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const HOUR_SAO_PAULO_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TIMEZONE,
  hour: "numeric",
  hourCycle: "h23",
});

const BR_DATE_TIMESTAMP_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const BR_DATETIME_TIMESTAMP_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function isValidCalendarParts(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

function isoDateOnlyToUtcMs(value: IsoDateOnly): number | null {
  const match = ISO_DATE_ONLY_REGEX.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidCalendarParts(year, month, day)) return null;
  return Date.UTC(year, month - 1, day);
}

export function isValidIsoDateOnly(value: unknown): value is IsoDateOnly {
  if (typeof value !== "string") return false;
  return isoDateOnlyToUtcMs(value) !== null;
}

export function extractIsoDateOnly(value: string | Date | null | undefined): IsoDateOnly | null {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const iso = value.toISOString().slice(0, 10);
    return isValidIsoDateOnly(iso) ? iso : null;
  }
  const trimmed = value.trim();
  const match = ISO_DATE_PREFIX_REGEX.exec(trimmed);
  if (match && isValidIsoDateOnly(match[1])) {
    return match[1];
  }
  return null;
}

export function parseBrDateToIsoDateOnly(value: string): IsoDateOnly | null {
  if (!value) return null;
  const match = BR_DATE_ONLY_REGEX.exec(value.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (!isValidCalendarParts(year, month, day)) return null;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function formatDateOnlyToBr(value: string | Date | null | undefined): string {
  const dateOnly = extractIsoDateOnly(value);
  if (!dateOnly) return "";
  const [year, month, day] = dateOnly.split("-");
  return `${day}/${month}/${year}`;
}

export function getTodayIsoDate(now = new Date()): IsoDateOnly {
  return TODAY_ISO_FORMATTER.format(now);
}

export function isDateOnlyExpired(
  value: string | Date | null | undefined,
  now = new Date(),
): boolean {
  const dateOnly = extractIsoDateOnly(value);
  if (!dateOnly) return false;
  return dateOnly < getTodayIsoDate(now);
}

export function isDateOnlyAfterToday(
  value: string | Date | null | undefined,
  now = new Date(),
): boolean {
  const dateOnly = extractIsoDateOnly(value);
  if (!dateOnly) return false;
  return dateOnly > getTodayIsoDate(now);
}

export function diffDateOnlyDays(
  target: string | Date,
  base: string | Date = getTodayIsoDate(),
): number | null {
  const targetIso = extractIsoDateOnly(target);
  const baseIso = extractIsoDateOnly(base);
  if (!targetIso || !baseIso) return null;
  const targetMs = isoDateOnlyToUtcMs(targetIso);
  const baseMs = isoDateOnlyToUtcMs(baseIso);
  if (targetMs === null || baseMs === null) return null;
  return Math.round((targetMs - baseMs) / 86_400_000);
}

export function formatTimestampToBrDate(value: IsoTimestamp | Date | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return BR_DATE_TIMESTAMP_FORMATTER.format(date);
}

export function formatTimestampToBrDateTime(value: IsoTimestamp | Date | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return BR_DATETIME_TIMESTAMP_FORMATTER.format(date).replace(",", "");
}

export function getGreeting(now = new Date()): string {
  const hour = Number(HOUR_SAO_PAULO_FORMATTER.format(now));
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function getFormattedDate(now = new Date()): string {
  return now.toLocaleDateString("pt-BR", {
    timeZone: APP_TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
