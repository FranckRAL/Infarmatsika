
import { z } from "zod";

export const productionCycleSchema = z.object({
  name: z.string().trim().min(2, "Name too short"),
  breed: z.string().trim().optional(),
  startDate: z.coerce.date(),
  initialQuantity: z.coerce.number().int().positive(),
  status: z.enum(["ACTIVE", "COMPLETED"]).default("ACTIVE"),
  notes: z.string().trim().optional(),
});

export const updateProductionCycleSchema = productionCycleSchema
  .omit({ status: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type ProductionCycleInput = z.infer<
  typeof productionCycleSchema
>;

export type UpdateProductionCycleInput = z.infer<
  typeof updateProductionCycleSchema
>;
