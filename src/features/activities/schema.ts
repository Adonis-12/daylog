import { z } from "zod";

export const activitySchema = z.object({
  title: z.string().trim().min(1).max(100),
  date: z.iso.date(),
  minutes: z.number().int().positive().max(2_147_483_647),
});

export const reportDateSchema = z.object({
  date: z.iso.date(),
});

export const updateActivitySchema = activitySchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, "Provide at least one activity field");

export const idSchema = z.object({
  id: z.coerce.number().int().positive().max(2_147_483_647),
});

export type CreateActivityInput = z.infer<typeof activitySchema>;

export type UpdateActivityInput = z.infer<typeof updateActivitySchema>;
export type ReportQuery = z.infer<typeof reportDateSchema>;
export type ActivityParams = z.infer<typeof idSchema>;
