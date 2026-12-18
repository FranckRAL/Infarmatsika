import { prisma } from "@/lib/prisma";
import {
  CreateExpenseInput,
  UpdateExpenseInput,
} from "@/lib/validations/expense";

export type ExpenseErrorCode =
  | "QUANTITY_INVALID"
  | "NOT_FOUND"
  | "INVALID_TOTAL_AMOUNT"
  | "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST";

export class ExpenseServiceError extends Error {
  constructor(
    public readonly code: ExpenseErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ExpenseServiceError";
  }
}

export const ExpenseService = {
  async create(data: CreateExpenseInput) {
    //check if the related cycle exist and ACTIVE
    const relatedCycle = await prisma.productionCycle.findUnique({
      where: {
        id: data.cycleId,
      },
    });

    if (!relatedCycle || relatedCycle.status !== "ACTIVE") {
      throw new ExpenseServiceError(
        "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
        "The related cycle is completed or doesn't exist",
      );
    }

    //check if the quantity is positive
    if (!(data.quantity > 0)) {
      throw new ExpenseServiceError(
        "QUANTITY_INVALID",
        "Quantity must be positive",
      );
    }

    //calculate the total amount serverside
    const totalAmount = Math.round(data.quantity * data.unitPrice);

    return prisma.expense.create({ data: { ...data, totalAmount } });
  },

  async update(id: number, data: UpdateExpenseInput) {
    //check if the expense exist
    const expense = await prisma.expense.findUnique({ where: { id: id } });

    if (!expense) {
      throw new ExpenseServiceError("NOT_FOUND", "Expense Not Found");
    }

    //check if the relatedCycle exist and active
    const relatedCycle = await prisma.productionCycle.findUnique({
      where: { id: expense.cycleId },
    });

    if (!relatedCycle || relatedCycle.status !== "ACTIVE") {
      throw new ExpenseServiceError(
        "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
        "The related cycle is completed or doesn't exist",
      );
    }

    //manage partial update
    const quantity = data.quantity ?? expense.quantity;
    const unitPrice = data.unitPrice ?? expense.unitPrice;

    //recalculate totalAmount
    const totalAmount = Math.round(quantity * unitPrice);

    //save the expense
    return prisma.expense.update({
      where: {
        id: id,
      },
      data: {
        ...data,
        totalAmount,
      },
    });
  },

  async findAllByCycle(cycleId: number) {
    return prisma.expense.findMany({
      where: { cycleId: cycleId },
      orderBy: { date: "desc" },
    });
  },

  async findOne(id: number) {
    return prisma.expense.findUnique({ where: { id: id } });
  },
};
