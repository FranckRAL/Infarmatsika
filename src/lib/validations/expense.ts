
import { z } from "zod";

export const expenseSchema = z.object({
  date: z.coerce.date(),
  category: z.string().trim().min(2, "Category is Required"),
  description: z.string().trim().optional(),
  amount: z.coerce.number().int().positive(),
});

export type ExpenseInput = z.infer<typeof expenseSchema>;
