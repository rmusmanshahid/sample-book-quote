import { addDays, daysBetween, formatDisplayDate, isCalendarDate } from "./dates";

describe("isCalendarDate", () => {
  it.each(["2026-12-15", "2028-02-29", "2027-01-01"])("accepts %p", (text) => {
    expect(isCalendarDate(text)).toBe(true);
  });

  it.each([
    "2026-02-29",
    "2026-02-30",
    "2026-04-31",
    "2026-13-01",
    "2026-00-10",
    "2026-12-00",
    "2026-1-5",
    "15/12/2026",
    "2026-12-15T00:00",
    "next week",
    "",
  ])("rejects %p", (text) => {
    expect(isCalendarDate(text)).toBe(false);
  });
});

describe("daysBetween", () => {
  it.each([
    ["2026-12-15", "2026-12-15", 0],
    ["2026-12-15", "2026-12-22", 7],
    ["2026-12-28", "2027-01-04", 7],
    ["2028-02-28", "2028-03-01", 2],
    ["2027-03-27", "2027-03-29", 2], // UK clocks go forward on 28 March 2027
    ["2026-12-15", "2026-12-10", -5],
  ])("from %p to %p is %p days", (from, to, days) => {
    expect(daysBetween(from, to)).toBe(days);
  });
});

describe("addDays", () => {
  it.each([
    ["2026-12-15", 7, "2026-12-22"],
    ["2026-12-28", 7, "2027-01-04"],
    ["2028-02-25", 7, "2028-03-03"],
  ])("%p plus %p days is %p", (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });
});

describe("formatDisplayDate", () => {
  it.each([
    ["2026-12-22", "22 Dec 2026"],
    ["2027-01-04", "4 Jan 2027"],
    ["2027-09-01", "1 Sep 2027"],
  ])("writes %p as %p", (date, expected) => {
    expect(formatDisplayDate(date)).toBe(expected);
  });
});
