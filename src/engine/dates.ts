import Decimal from "decimal.js";
import type { CalendarDate } from "./types";

// Calendar dates in the form "YYYY-MM-DD". Everything is worked out in UTC, so
// time zones and clock changes play no part, and nothing here reads the clock.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MS_PER_DAY = 86_400_000;

type DateParts = { year: number; month: number; day: number };

function utcDate({ year, month, day }: DateParts): Date {
  const date = new Date(0);
  // setUTCFullYear, unlike Date.UTC, keeps years 0 to 99 as written.
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function partsOf(date: Date): DateParts {
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

function parse(text: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return null;
  const wanted = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  // An impossible date such as 2026-02-30 rolls over into another month.
  const actual = partsOf(utcDate(wanted));
  const real =
    actual.year === wanted.year && actual.month === wanted.month && actual.day === wanted.day;
  return real ? wanted : null;
}

function mustParse(date: CalendarDate): DateParts {
  const parts = parse(date);
  if (!parts) throw new Error(`Not a calendar date: ${date}`);
  return parts;
}

const pad = (value: number, width: number) => String(value).padStart(width, "0");

/** True when the text is a real date in the form YYYY-MM-DD. */
export function isCalendarDate(text: string): boolean {
  return parse(text) !== null;
}

/** Whole calendar days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: CalendarDate, to: CalendarDate): number {
  return new Decimal(utcDate(mustParse(to)).getTime())
    .minus(utcDate(mustParse(from)).getTime())
    .dividedBy(MS_PER_DAY)
    .toNumber();
}

/** The calendar date a number of days after `date`. */
export function addDays(date: CalendarDate, days: number): CalendarDate {
  const time = new Decimal(utcDate(mustParse(date)).getTime()).plus(
    new Decimal(days).times(MS_PER_DAY),
  );
  const { year, month, day } = partsOf(new Date(time.toNumber()));
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** The date as the messages show it, for example "22 Dec 2026". */
export function formatDisplayDate(date: CalendarDate): string {
  const { year, month, day } = mustParse(date);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
