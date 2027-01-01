import { expect, it, vi } from "vitest";
import { prisma } from "../src/db/client.js";
import { getMonthlyReport, getWeeklyReport } from "../src/features/activities/service.js";

vi.mock("../src/db/client.js", () => ({ prisma: { $queryRaw: vi.fn() } }));

const date = new Date("2024-02-14");

it("counts active days and picks the day with the most minutes", async () => {
  vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([
    { activity_date: date, total_sessions: 3, total_minutes: 45 },
    { activity_date: new Date("2024-02-15"), total_sessions: 1, total_minutes: 60 },
  ]);

  const report = await getMonthlyReport(date);

  expect(report.activeDays).toBe(2);
  expect(report.totalSessions).toBe(4);
  expect(report.totalMinutes).toBe(105);
  expect(report.mostProductiveDay).toEqual({ date: "2024-02-15", sessions: 1, minutes: 60 });
});

it("includes every day of an empty leap-year February", async () => {
  vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([]);

  const report = await getMonthlyReport(date);

  expect(report.activeDays).toBe(0);
  expect(report.mostProductiveDay).toBeNull();
  expect(report.dailyBreakdown).toHaveLength(29);
  expect(report.dailyBreakdown[28]).toEqual({ date: "2024-02-29", sessions: 0, minutes: 0 });
});

it("picks the earlier day when weekly minutes are tied", async () => {
  vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([
    { activity_date: new Date("2024-02-15"), total_sessions: 2, total_minutes: 60 },
    { activity_date: date, total_sessions: 1, total_minutes: 60 },
  ]);

  const report = await getWeeklyReport(date);

  expect(report.dailyBreakdown).toHaveLength(7);
  expect(report.activeDays).toBe(2);
  expect(report.mostProductiveDay?.date).toBe("2024-02-14");
});
