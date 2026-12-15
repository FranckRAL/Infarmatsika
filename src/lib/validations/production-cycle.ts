import { z } from "zod";

export const productionCycleSchema = z.object({
  name: z.string().min(2),
  breed: z.string().trim().optional(),
  startDate: z.coerce.date(),
  initialQuantity: z.int().positive(),
  status: z.enum(["ACTIVE", "COMPLETED"]),
  notes: z.string().trim().optional(),
});

export type ProductionCycleInput = z.infer<typeof productionCycleSchema>;
export type UpdateProductionCycleInput = Partial<ProductionCycleInput> 
