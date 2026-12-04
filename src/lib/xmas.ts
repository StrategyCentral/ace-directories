/**
 * The Christmas offer. Shared by server and client, so it holds dates and sums
 * only. It covers Suburb Exclusive, the one thing the founding rate does not:
 * half price for the first six months. On yearly billing that is the same
 * money as a quarter off the first year, so yearly cannot be used to stretch
 * the half price out to twelve months.
 */
export const XMAS = {
  /** 1 December 2026 to the end of 31 January 2027, Sydney time. */
  start: Date.UTC(2026, 10, 30, 13),
  end: Date.UTC(2027, 0, 31, 13),
  percent: 50,
  months: 6,
  yearlyPercent: 25,
  couponMonthly: "XMAS26-TOP-50-6M",
  couponYearly: "XMAS26-TOP-25-1Y",
  endsLabel: "31 January",
};

export const xmasActive = (now = Date.now()) => now >= XMAS.start && now < XMAS.end;

/** What Suburb Exclusive costs per period while the Christmas rate applies. */
export const xmasExclusivePrice = (cents: number, yearly: boolean) =>
  Math.round((cents * (100 - (yearly ? XMAS.yearlyPercent : XMAS.percent))) / 100);
