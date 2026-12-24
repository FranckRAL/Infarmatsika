
import { describe, it, expect, afterAll, beforeEach } from "vitest";
import { SaleService } from "../../services/sale.services";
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

describe("SaleService", () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe("create", () => {
    it("should create a sale and calculate totalAmount", async () => {
      const cycle = await createCycle();

      const result = await SaleService.create({
        cycleId: cycle.id,
        date: new Date("2026-12-03"),
        quantity: 10,
        unitPrice: 2000,
      });

      expect(result).toMatchObject({
        cycleId: cycle.id,
        quantity: 10,
        unitPrice: 2000,
        totalAmount: 20000,
      });
    });

    it("should reject a sale for a nonexistent cycle", async () => {
      await expect(
        SaleService.create({
          cycleId: 99999,
          date: new Date("2026-12-2"),
          quantity: 10,
          unitPrice: 2000,
        }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });

    it("should reject a sale for a completed cycle", async () => {
      const cycle = await createCycle("COMPLETED");

      await expect(
        SaleService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-2"),
          quantity: 10,
          unitPrice: 2000,
        }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });

    it("should reject a sale exceeding available quantity", async () => {
      const cycle = await createCycle();

      await expect(
        SaleService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-2"),
          quantity: 101,
          unitPrice: 2000,
        }),
      ).rejects.toMatchObject({
        code: "UNAVAILABLE_QTY",
      });
    });

    it("should reject a sale when no birds are available", async () => {
      const cycle = await createCycle();

      await prisma.dailyLog.create({
        data: {
          cycleId: cycle.id,
          date: new Date("2026-12-03"),
          deathCount: 100,
          feedKg: 5,
        },
      });

      await expect(
        SaleService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-2"),
          quantity: 1,
          unitPrice: 2000,
        }),
      ).rejects.toMatchObject({
        code: "INSUFFICIENT_HEADCOUNT",
      });
    });

    it("should consider cumulative mortality when calculating available stock", async () => {
      const cycle = await createCycle();

      await prisma.dailyLog.create({
        data: {
          cycleId: cycle.id,
          date: new Date("2026-12-03"),
          deathCount: 30,
          feedKg: 5,
        },
      });

      await expect(
        SaleService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-2"),
          quantity: 71,
          unitPrice: 2000,
        }),
      ).rejects.toMatchObject({
        code: "UNAVAILABLE_QTY",
      });
    });

    it("should consider previous sales when calculating available stock", async () => {
      const cycle = await createCycle();

      await SaleService.create({
        cycleId: cycle.id,
        date: new Date("2026-12-2"),
        quantity: 60,
        unitPrice: 2000,
      });

      await expect(
        SaleService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-2"),
          quantity: 41,
          unitPrice: 2000,
        }),
      ).rejects.toMatchObject({
        code: "UNAVAILABLE_QTY",
      });
    });
  });

  describe("update", () => {
    it("should update a sale and recalculate totalAmount", async () => {
      const cycle = await createCycle();

      const sale = await prisma.sale.create({
        data: {
          cycleId: cycle.id,
          quantity: 10,
          unitPrice: 2000,
          totalAmount: 20000,
        },
      });

      const result = await SaleService.update(sale.id, {
        quantity: 15,
        unitPrice: 3000,
      });

      expect(result.quantity).toBe(15);
      expect(result.unitPrice).toBe(3000);
      expect(result.totalAmount).toBe(45000);
    });

    it("should recalculate totalAmount for a partial update", async () => {
      const cycle = await createCycle();

      const sale = await prisma.sale.create({
        data: {
          cycleId: cycle.id,
          quantity: 10,
          unitPrice: 2000,
          totalAmount: 20000,
        },
      });

      const result = await SaleService.update(sale.id, {
        unitPrice: 2500,
      });

      expect(result.quantity).toBe(10);
      expect(result.unitPrice).toBe(2500);
      expect(result.totalAmount).toBe(25000);
    });

    it("should reject an update for a nonexistent sale", async () => {
      await expect(
        SaleService.update(99999, { quantity: 5 }),
      ).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    });

    it("should reject an update when the cycle is completed", async () => {
      const cycle = await createCycle();

      const sale = await prisma.sale.create({
        data: {
          cycleId: cycle.id,
          quantity: 10,
          unitPrice: 2000,
          totalAmount: 20000,
        },
      });

      await prisma.productionCycle.update({
        where: { id: cycle.id },
        data: { status: "COMPLETED" },
      });

      await expect(
        SaleService.update(sale.id, { quantity: 5 }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });

    it("should reject an update exceeding available stock", async () => {
      const cycle = await createCycle();

      const sale = await prisma.sale.create({
        data: {
          cycleId: cycle.id,
          quantity: 20,
          unitPrice: 2000,
          totalAmount: 40000,
        },
      });

      await expect(
        SaleService.update(sale.id, { quantity: 90 }),
      ).rejects.toMatchObject({
        code: "UNAVAILABLE_QTY",
      });
    });
  });

  describe("findAllByCycle", () => {
    it("should return sales ordered by date descending", async () => {
      const cycle = await createCycle();

      await prisma.sale.createMany({
        data: [
          {
            cycleId: cycle.id,
            quantity: 10,
            unitPrice: 2000,
            totalAmount: 20000,
            date: new Date("2026-12-03"),
          },
          {
            cycleId: cycle.id,
            quantity: 5,
            unitPrice: 3000,
            totalAmount: 15000,
            date: new Date("2026-12-05"),
          },
          {
            cycleId: cycle.id,
            quantity: 8,
            unitPrice: 2500,
            totalAmount: 20000,
            date: new Date("2026-12-04"),
          },
        ],
      });

      const result = await SaleService.findAllByCycle(cycle.id);

      expect(result).toHaveLength(3);
      expect(result[0].date).toEqual(new Date("2026-12-05"));
      expect(result[1].date).toEqual(new Date("2026-12-04"));
      expect(result[2].date).toEqual(new Date("2026-12-03"));
    });

    it("should return an empty array when no sales exist", async () => {
      const cycle = await createCycle();

      const result = await SaleService.findAllByCycle(cycle.id);

      expect(result).toEqual([]);
    });
  });

  describe("findOne", () => {
    it("should return an existing sale", async () => {
      const cycle = await createCycle();

      const sale = await prisma.sale.create({
        data: {
          cycleId: cycle.id,
          quantity: 10,
          unitPrice: 2000,
          totalAmount: 20000,
        },
      });

      const result = await SaleService.findOne(sale.id);

      expect(result).toMatchObject({
        id: sale.id,
        cycleId: cycle.id,
        quantity: 10,
        totalAmount: 20000,
      });
    });

    it("should return null for a nonexistent sale", async () => {
      const result = await SaleService.findOne(99999);

      expect(result).toBeNull();
    });
  });
});
