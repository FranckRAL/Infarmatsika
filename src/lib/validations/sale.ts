import z from "zod";

export const saleSchema = z.object({
  date: z.coerce.date(),
  quantity: z.int().positive(),
  unitPrice: z.int().positive(),
  customer: z.string().optional(),
  notes: z.string().optional(),
});


export type Sale = z.infer<typeof saleSchema>
