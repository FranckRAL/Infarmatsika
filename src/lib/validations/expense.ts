import z from "zod";

export const expenseSchema = z.object({
  date: z.coerce.date(),
  category: z.string().min(2),
  description: z.string().optional(),
  amount: z.int().positive()
})

export type ExpenseInput = z.infer<typeof expenseSchema>;