import { z } from "zod";

export const dailyLogSchema = z.object({
  date: z.coerce.date(),
  deathCount: z.coerce.number().int().nonnegative(),
  feedKg: z.coerce.number().nonnegative(),
  waterLiters: z.coerce.number().nonnegative().optional(),
  averageWeightKg: z.coerce.number().positive().optional(),
  notes: z.string().trim().optional(),
});

export type DailyLogInput = z.infer<typeof dailyLogSchema>;

export const cycleIdSchema = z.preprocess(
  (val) => (typeof val === "string" && val.trim() !== "" ? Number(val) : val),
  z.number().int().positive("A valid cycle ID is required."),
);

export const createDailyLogSchema = dailyLogSchema.extend({
  cycleId: z.coerce.number().int().positive(),
});

export type CreateDailyLog = z.output<typeof createDailyLogSchema>;

export const updateDailyLogSchema = dailyLogSchema
  .partial()
  .refine(
    (data) =>
      Object.values(data).some(
        (value) => value !== undefined && value !== "",
      ),
    { message: "At least one field must be provided" },
  );

export type UpdateDailyLogInput = z.infer<
  typeof updateDailyLogSchema
>;

