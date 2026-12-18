
import { z } from "zod";

export const saleSchema = z.object({
  date: z.coerce.date(),
  quantity: z.coerce.number().int().positive(),
  unitPrice: z.coerce.number().int().positive(),
  customer: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});


export const createSaleSchema = saleSchema.extend({
  cycleId: z.coerce.number().int().positive(),
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>;

export const updateSaleSchema = saleSchema
  .partial()
  .refine(
    (data) =>
      Object.values(data).some((value) => value !== undefined && value !== ""),
    { message: "At least one field must be provided" },
  );

export type UpdateSaleInput = z.infer<typeof updateSaleSchema>;
