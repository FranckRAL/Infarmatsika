import { z } from "zod";

export const expenseSchema = z.object({
  date: z.coerce.date(),
  category: z.string().trim().min(2, "Category is Required"),
  description: z.string().trim().optional(),
  quantity: z.coerce.number(),
  unit: z.string().min(2, "Init is Required"),
  unitPrice: z.coerce.number().int().positive(),
});

export type ExpenseInput = z.infer<typeof expenseSchema>;

export const createExpenseSchema = expenseSchema.extend({
  cycleId: z.coerce.number().int().positive(),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export const updateExpenseSchema = expenseSchema
  .partial()
  .refine(
    (data) =>
      Object.values(data).some((value) => value !== undefined && value !== ""),
    { message: "At least one field must be provided" },
  );

export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
