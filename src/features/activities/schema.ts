import { z } from "zod";

export const activitySchema = z.object({
  title: z.string().trim().min(1).max(100),
  date: z.iso.date(),
  minutes: z.number().int().positive(),
});

export const dailyReportSchema = z.object({
  date: z.iso.date(),
});

export const updateActivitySchema = activitySchema.partial()

export const idSchema = z.object({
  id : z.coerce.number().int().positive()
})