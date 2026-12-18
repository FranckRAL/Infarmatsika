
import { z } from "zod";

export const saleSchema = z.object({
  date: z.coerce.date(),
  quantity: z.coerce.number().int().positive(),
  unitPrice: z.coerce.number().int().positive(),
  customer: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export type SaleInput = z.infer<typeof saleSchema>;
