import { Activity } from "@prisma/client";
import { prisma } from "../../db/client.ts";
import type { PartialActivity, Summary,WeeklyActivity, WeeklyReport  } from "./types.d.ts";
import { getStartOfWeek, getEndOfWeek, generateWeekDays } from "@src/utils/date.utils.js";

export const getActivities = async (): Promise<Activity[]> => {
  console.log("here3");
  const activities = await prisma.activity.findMany();
  return activities;
};

export const addActivity = async (activity: Activity): Promise<Activity> => {
  try {
    const result = await prisma.activity.create({
      data: {
        title: activity.title,
        date: new Date(`${activity.date}T00:00:00.000Z`),
        minutes: activity.minutes,
      },
    });
    return result;
  } catch (err) {
    throw new Error("Failed to create activity");
  }
};

export const dailyLog = async (date: Date): Promise<Summary[]> => {
  //type will be fixed later when adding validation layer
  const summary = prisma.$queryRaw<Summary[]>`
  SELECT
    title,
    COUNT(*)::int AS sessions,
    COALESCE(SUM(minutes)::int,0) AS "totalMinutes"
  FROM activities
  WHERE  activity_date = ${date}::date
  GROUP BY title
  ORDER BY title
`;

  return summary;
};

export const updateActivity = async (id: number, activity: PartialActivity): Promise<Activity> => {
  try {
    const { date, ...rest } = activity;
    const result = await prisma.activity.update({
      where: {
        id: id,
      },
      data: {
        ...rest,
        ...(date && { date: new Date(date) }),
      },
    });
    return result;
  } catch (err: any) {
    console.log(err);
    throw new Error("Failed to update activity");
  }
};

export const deleteActivity = async (id: number): Promise<Activity | undefined> => {
  try {
    const result = await prisma.activity.delete({
      where: {
        id: id,
      },
    });
    return result;
  } catch (err: any) {
    if (err.code == "P2025") {
      throw new Error(`Activity with id ${id} doesn't exists`);
    }
  }
};

export const getWeeklyReport = async (date: Date): Promise<WeeklyReport> => {
  const startDate = getStartOfWeek(date);
  const endDate = getEndOfWeek(date);
  const result = await prisma.$queryRaw<WeeklyActivity[]>`
    SELECT
            activity_date,
            COUNT(*)::int AS total_sessions,
            SUM(minutes)::int AS total_minutes
        FROM activity
        WHERE date BETWEEN ${startDate}::date AND ${endDate}::date
        GROUP BY activity_date
        ORDER BY activity_date
    `;
  const weeklyReport = generateWeeklyReport(startDate,endDate,result)
  return weeklyReport;
};

const generateWeeklyReport = (startDate:Date, endDate : Date,weeklyActivity: WeeklyActivity[]) => {
    const weekDays = generateWeekDays(startDate);
    const activityMap = new Map(
      weeklyActivity.map((activity) => [
        activity.activity_date?.toISOString().slice(0, 10),
        {
          sessions: activity.total_sessions,
          minutes: activity.total_minutes,
        },
      ]),
    );
    const report = {
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
      totalMinutes: weeklyActivity.reduce((acc: number, curr: WeeklyActivity) => {
        return acc + curr.total_minutes;
      }, 0),
      totalSessions: weeklyActivity.reduce((acc: number, curr: WeeklyActivity) => {
        return acc + curr.total_sessions;
      }, 0),
      dailyBreakdown: weekDays.map((day) => {
        const date = day.toISOString().slice(0,10)
        const activity = activityMap.get(date);
        return {
          date,
          sessions : activity?.sessions ?? 0,
          minutes : activity?.minutes ?? 0
        }
      }),
    };
    return report
  };