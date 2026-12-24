
import { describe, it, expect, afterAll, beforeEach } from "vitest";
import { ExpenseService } from "../../services/expense.services";
import { cleanDatabase } from "../helpers/cleanup";
import { prisma } from "../helpers/database-test";

async function createCycle(status: "ACTIVE" | "COMPLETED" = "ACTIVE") {
  return prisma.productionCycle.create({
    data: {
      name: "Test cycle",
      startDate: new Date("2026-12-02"),
      initialQuantity: 100,
      status,
    },
  });
}

describe("ExpenseService", () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe("create", () => {
    it("should create an expense and calculate totalAmount", async () => {
      const cycle = await createCycle();

      const result = await ExpenseService.create({
        cycleId: cycle.id,
        date: new Date("2026-12-03"),
        category: "Feed",
        quantity: 10,
        unit: "kg",
        unitPrice: 500,
      });

      expect(result).toMatchObject({
        cycleId: cycle.id,
        category: "Feed",
        quantity: 10,
        unit: "kg",
        unitPrice: 500,
        totalAmount: 5000,
      });
    });

    it("should reject an expense with an invalid quantity", async () => {
      const cycle = await createCycle();

      await expect(
        ExpenseService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-23"),
          category: "Feed",
          quantity: 0,
          unit: "kg",
          unitPrice: 500,
        }),
      ).rejects.toMatchObject({
        code: "QUANTITY_INVALID",
      });
    });

    it("should reject an expense for a nonexistent cycle", async () => {
      await expect(
        ExpenseService.create({
          cycleId: 99999,
          date: new Date("2026-12-23"),
          category: "Feed",
          quantity: 10,
          unit: "kg",
          unitPrice: 500,
        }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });

    it("should reject an expense for a completed cycle", async () => {
      const cycle = await createCycle("COMPLETED");

      await expect(
        ExpenseService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-23"),
          category: "Feed",
          quantity: 10,
          unit: "kg",
          unitPrice: 500,
        }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });
  });

  describe("update", () => {
    it("should update an expense and recalculate totalAmount", async () => {
      const cycle = await createCycle();

      const expense = await prisma.expense.create({
        data: {
          cycleId: cycle.id,
          category: "Feed",
          quantity: 10,
          unit: "kg",
          unitPrice: 500,
          totalAmount: 5000,
        },
      });

      const result = await ExpenseService.update(expense.id, {
        quantity: 5,
        unitPrice: 1000,
      });

      expect(result.quantity).toBe(5);
      expect(result.unitPrice).toBe(1000);
      expect(result.totalAmount).toBe(5000);
    });

    it("should recalculate totalAmount for a partial update", async () => {
      const cycle = await createCycle();

      const expense = await prisma.expense.create({
        data: {
          cycleId: cycle.id,
          category: "Feed",
          quantity: 10,
          unit: "kg",
          unitPrice: 500,
          totalAmount: 5000,
        },
      });

      const result = await ExpenseService.update(expense.id, {
        quantity: 4,
      });

      expect(result.quantity).toBe(4);
      expect(result.unitPrice).toBe(500);
      expect(result.totalAmount).toBe(2000);
    });

    it("should reject an update for a nonexistent expense", async () => {
      await expect(
        ExpenseService.update(99999, { quantity: 5 }),
      ).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    });

    it("should reject an update when the cycle is completed", async () => {
      const cycle = await createCycle();

      const expense = await prisma.expense.create({
        data: {
          cycleId: cycle.id,
          category: "Feed",
          quantity: 10,
          unit: "kg",
          unitPrice: 500,
          totalAmount: 5000,
        },
      });

      await prisma.productionCycle.update({
        where: { id: cycle.id },
        data: { status: "COMPLETED" },
      });

      await expect(
        ExpenseService.update(expense.id, { quantity: 5 }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });
  });

  describe("findAllByCycle", () => {
    it("should return expenses ordered by date descending", async () => {
      const cycle = await createCycle();

      await prisma.expense.createMany({
        data: [
          {
            cycleId: cycle.id,
            category: "Feed",
            quantity: 10,
            unit: "kg",
            unitPrice: 500,
            totalAmount: 5000,
            date: new Date("2026-12-03"),
          },
          {
            cycleId: cycle.id,
            category: "Medicine",
            quantity: 2,
            unit: "unit",
            unitPrice: 1000,
            totalAmount: 2000,
            date: new Date("2026-12-05"),
          },
          {
            cycleId: cycle.id,
            category: "Transport",
            quantity: 1,
            unit: "trip",
            unitPrice: 3000,
            totalAmount: 3000,
            date: new Date("2026-12-04"),
          },
        ],
      });

      const result = await ExpenseService.findAllByCycle(cycle.id);

      expect(result).toHaveLength(3);
      expect(result[0].date).toEqual(new Date("2026-12-05"));
      expect(result[1].date).toEqual(new Date("2026-12-04"));
      expect(result[2].date).toEqual(new Date("2026-12-03"));
    });

    it("should return an empty array when no expenses exist", async () => {
      const cycle = await createCycle();

      const result = await ExpenseService.findAllByCycle(cycle.id);

      expect(result).toEqual([]);
    });
  });

  describe("findOne", () => {
    it("should return an existing expense", async () => {
      const cycle = await createCycle();

      const expense = await prisma.expense.create({
        data: {
          cycleId: cycle.id,
          category: "Feed",
          quantity: 10,
          unit: "kg",
          unitPrice: 500,
          totalAmount: 5000,
        },
      });

      const result = await ExpenseService.findOne(expense.id);

      expect(result).toMatchObject({
        id: expense.id,
        cycleId: cycle.id,
        totalAmount: 5000,
      });
    });

    it("should return null for a nonexistent expense", async () => {
      const result = await ExpenseService.findOne(99999);

      expect(result).toBeNull();
    });
  });
});
