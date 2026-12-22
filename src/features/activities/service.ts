import { Activity } from "@prisma/client";
import { prisma } from "../../db/client.ts";
import type { partialActivity, summary } from "./types.d.ts";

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
    throw new Error("Failed to create activity")
  }
};

export const dailyLog = async (date: Date): Promise<summary[]> => {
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

export const updateActivity = async(id:number, activity : partialActivity) : Promise<Activity> => {
    try{
      const {date, ...rest} = activity
      const result = await prisma.activity.update({
        where : { 
          id : id
        },
        data : {
          ...rest,
          ...(date && {date : new Date(date)})
        } 
      })
      return result
    }catch(err:any){
      console.log(err)
      throw new Error("Failed to update activity")
    }
}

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
