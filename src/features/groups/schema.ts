import { z } from "zod";

export const groupSchema = z.object({
  name: z.string().trim().min(1).max(80),
});
export type CreateGroupInput = z.infer<typeof groupSchema>;
