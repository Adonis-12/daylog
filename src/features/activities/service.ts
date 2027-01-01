import { Prisma, type Activity } from "@prisma/client";
import { AppError } from "../../shared/errors/AppError.js";
import { prisma } from "../../db/client.ts";
import type { Summary, DailyActivityTotals, ActivityReport } from "./types.d.ts";
import { generateMonthDays, generateWeekDays, getStartOfWeek } from "@src/utils/date.utils.js";
import type { CreateActivityInput, UpdateActivityInput } from "./schema.ts";

export const getActivities = async (): Promise<Activity[]> => {
  return prisma.activity.findMany();
};

export const addActivity = async (activity: CreateActivityInput): Promise<Activity> => {
  return prisma.activity.create({
    data: { ...activity, date: new Date(activity.date) },
  });
};

export const dailyLog = async (date: Date): Promise<Summary[]> => {
  return prisma.$queryRaw<Summary[]>`
  SELECT
    title,
    COUNT(*)::int AS sessions,
    COALESCE(SUM(minutes)::double precision,0) AS "totalMinutes"
  FROM activities
  WHERE  activity_date = ${date}::date
  GROUP BY title
  ORDER BY title
`;
};

function handleActivityWriteError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    throw new AppError(404, "ActivityNotFound", "Activity not found");
  }
  throw error;
}

export const updateActivity = async (
  id: number,
  activity: UpdateActivityInput,
): Promise<Activity> => {
  const { date, ...rest } = activity;
  return prisma.activity
    .update({
      where: { id },
      data: { ...rest, ...(date && { date: new Date(date) }) },
    })
    .catch(handleActivityWriteError);
};

export const deleteActivity = async (id: number): Promise<Activity> => {
  return prisma.activity.delete({ where: { id } }).catch(handleActivityWriteError);
};

export const getWeeklyReport = (date: Date): Promise<ActivityReport> =>
  getActivityReport(generateWeekDays(getStartOfWeek(date)));

export const getMonthlyReport = (date: Date): Promise<ActivityReport> =>
  getActivityReport(generateMonthDays(date));

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function getActivityReport(days: Date[]): Promise<ActivityReport> {
  const startDate = days[0];
  const endDate = days[days.length - 1];
  const rows = await prisma.$queryRaw<DailyActivityTotals[]>`
    SELECT
            activity_date,
            COUNT(*)::int AS total_sessions,
            SUM(minutes)::double precision AS total_minutes
        FROM activities
        WHERE activity_date BETWEEN ${startDate}::date AND ${endDate}::date
        GROUP BY activity_date
    `;
  const byDate = new Map(rows.map((row) => [formatDate(row.activity_date), row]));
  const dailyBreakdown = days.map((day) => {
    const date = formatDate(day);
    const row = byDate.get(date);
    return { date, sessions: row?.total_sessions ?? 0, minutes: row?.total_minutes ?? 0 };
  });

  let activeDays = 0;
  let mostProductiveDay: ActivityReport["mostProductiveDay"] = null;
  for (const day of dailyBreakdown) {
    if (day.sessions === 0) continue;
    activeDays++;
    if (!mostProductiveDay || day.minutes > mostProductiveDay.minutes) {
      mostProductiveDay = day;
    }
  }

  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
    activeDays,
    mostProductiveDay,
    totalMinutes: dailyBreakdown.reduce((sum, day) => sum + day.minutes, 0),
    totalSessions: dailyBreakdown.reduce((sum, day) => sum + day.sessions, 0),
    dailyBreakdown,
  };
}
