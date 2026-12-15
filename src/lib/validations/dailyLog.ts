import z, { nonnegative } from "zod";

export const dailyLogSchema = z.object({
  date: z.coerce.date(),
  deathCount: z.int().nonnegative(),
  feedKg: z.number().nonnegative().optional(),
  waterLiters: z.number().nonnegative().optional(),
  averageWeightKg: z.number().positive().optional(),
  notes: z.string().optional()
});

export type DailyLogInput = z.infer<typeof dailyLogSchema>;