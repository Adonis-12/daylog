import { Prisma, type Activity } from "@prisma/client";
import { AppError } from "../../shared/errors/AppError.js";
import { prisma } from "../../db/client.ts";
import type { Summary, WeeklyActivity, WeeklyReport } from "./types.d.ts";
import { getStartOfWeek, getEndOfWeek, generateWeekDays } from "@src/utils/date.utils.js";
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

export const getWeeklyReport = async (date: Date): Promise<WeeklyReport> => {
  const startDate = getStartOfWeek(date);
  const endDate = getEndOfWeek(date);
  const result = await prisma.$queryRaw<WeeklyActivity[]>`
    SELECT
            activity_date,
            COUNT(*)::int AS total_sessions,
            SUM(minutes)::double precision AS total_minutes
        FROM activities
        WHERE activity_date BETWEEN ${startDate}::date AND ${endDate}::date
        GROUP BY activity_date
    `;
  return generateWeeklyReport(startDate, endDate, result);
};

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function generateWeeklyReport(
  startDate: Date,
  endDate: Date,
  rows: WeeklyActivity[],
): WeeklyReport {
  const byDate = new Map(rows.map((row) => [formatDate(row.activity_date), row]));
  const dailyBreakdown = generateWeekDays(startDate).map((day) => {
    const date = formatDate(day);
    const row = byDate.get(date);
    return { date, sessions: row?.total_sessions ?? 0, minutes: row?.total_minutes ?? 0 };
  });

  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
    totalMinutes: dailyBreakdown.reduce((sum, day) => sum + day.minutes, 0),
    totalSessions: dailyBreakdown.reduce((sum, day) => sum + day.sessions, 0),
    dailyBreakdown,
  };
}
