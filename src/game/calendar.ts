const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Day 1 of the story is October 1. The calendar runs a full year, then rolls. */
export type CalendarDate = {
  year: number;
  month: number;
  date: number;
  monthName: string;
  short: string;
  season: "winter" | "spring" | "summer" | "fall";
  label: string;
};

export function calendar(day: number): CalendarDate {
  let n = Math.max(1, Math.floor(day));
  let year = 1;
  const yearLen = 365;
  while (n > yearLen) {
    n -= yearLen;
    year += 1;
  }
  // October 1 is day index 273 (0-based) in a non-leap year.
  let index = 273 + (n - 1);
  if (index >= yearLen) index -= yearLen;
  let month = 0;
  let left = index;
  for (; month < 12; month += 1) {
    if (left < DAYS_IN[month]) break;
    left -= DAYS_IN[month];
  }
  const date = left + 1;
  const monthName = MONTHS[month] ?? "October";
  const season = month === 11 || month <= 1 ? "winter" : month <= 4 ? "spring" : month <= 7 ? "summer" : "fall";
  const short = `${monthName.slice(0, 3)} ${date}`;
  return {
    year,
    month,
    date,
    monthName,
    short,
    season,
    label: `${monthName} ${date}, Year ${year}`,
  };
}
