import { Activity } from "@prisma/client";
import { prisma } from "../../db/client.ts";
import type { activity, summary } from "./types.d.ts";

export const getActivities = async (): Promise<Activity[]> => {
  console.log("here3");
  const activities = await prisma.activity.findMany();
  return activities;
};

export const addActivity = async (activity: activity): Promise<boolean> => {
  try {
    await prisma.activity.create({
      data: {
        title: activity.title,
        date: new Date(`${activity.date}T00:00:00.000Z`),
        minutes: activity.minutes,
      },
    });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const dailyLog = async (date: any): Promise<summary[]> => {
  //type will be fixed later when adding validation layer
  const summary = prisma.$queryRaw<summary[]>`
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
