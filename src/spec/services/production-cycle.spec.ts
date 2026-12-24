import { describe, it, expect, afterAll, beforeEach } from "vitest";
import { productionCycleService } from "../../services/production-cycle.services";
import { cleanDatabase } from "../helpers/cleanup";
import { prisma } from "../helpers/database-test";

describe("ProductionCycleService", () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe("create", () => {
    it("should create a production cycle", async () => {
      // 1. Arrange
      const data = {
        name: "Test cycle",
        startDate: new Date("2026-12-02"),
        status: "ACTIVE" as const,
        initialQuantity: 100,
      };

      // 2. Act
      const created = await productionCycleService.create(data);

      // 3. Assert
      expect(created).toMatchObject({
        name: "Test cycle",
        status: "ACTIVE",
        initialQuantity: 100,
      });

      expect(created.status).toBe("ACTIVE");
    });
  });

  describe("update", () => {
    it("should update the targeted value", async () => {
      const data = {
        name: "Test cycle",
        startDate: new Date("2026-12-02"),
        status: "ACTIVE" as const,
        initialQuantity: 100,
      };

      const created = await productionCycleService.create(data);

      const updated = await productionCycleService.update(created.id, {
        initialQuantity: 30,
        name: "Franck",
      });

      expect(updated.initialQuantity).toBe(30);
      expect(updated.name).toBe("Franck");
    });

    it("should throw error", async () => {
      const data = {
        name: "Test cycle",
        startDate: new Date("2026-12-02"),
        status: "COMPLETED" as const,
        initialQuantity: 100,
      };

      const created = await productionCycleService.create(data);

      await expect(
        productionCycleService.update(created.id, { name: "Test" }),
      ).rejects.toMatchObject({
        code: "ALREADY_COMPLETED",
      });

      await expect(
        productionCycleService.update(40, { name: "Test" }),
      ).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    });
  });

  describe("findAll", () => {
    it("should return all the cycle", async () => {
      const datas = [
        {
          name: "Test cycle",
          startDate: new Date("2026-12-02"),
          status: "ACTIVE" as const,
          initialQuantity: 100,
        },
        {
          name: "Middle cycle",
          startDate: new Date("2027-01-20"),
          status: "ACTIVE" as const,
          initialQuantity: 200,
        },
        {
          name: "User cycle",
          startDate: new Date("2027-03-02"),
          status: "ACTIVE" as const,
          initialQuantity: 150,
        },
      ];

      const createdCount = await prisma.productionCycle.createMany({
        data: datas,
      });

      const result = await productionCycleService.findAll();

      expect(result.length).toBe(createdCount.count);
      expect(result[0].name).toBe("User cycle");
      expect(result[1].name).toBe("Middle cycle");
      expect(result[2].name).toBe("Test cycle");
      expect(result[0]._count).toEqual({
        dailyLogs: 0,
        expenses: 0,
        sales: 0,
      });

      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: "User cycle",
            startDate: expect.any(Date),
            status: "ACTIVE",
            initialQuantity: 150,
          }),
        ]),
      );
    });
  });

  describe("findById", () => {
    it("should return item for an exist cycle", async () => {
      const data = {
        name: "Test cycle",
        startDate: new Date("2026-12-02"),
        status: "ACTIVE" as const,
        initialQuantity: 100,
      };

      const created = await productionCycleService.create(data);

      const result = await productionCycleService.findById(created.id);
      expect(result).toMatchObject({
        name: "Test cycle",
        startDate: expect.any(Date),
        status: "ACTIVE",
        initialQuantity: 100,
      });
    });

    it("should retun null for non-existente cycle", async () => {
      const result = await productionCycleService.findById(40);
      expect(result).toBeNull();
    });
  });

  describe("deleteProductionCycle", () => {
    it("should delete cycle without history", async () => {
      const data = {
        name: "Test cycle",
        startDate: new Date("2026-12-02"),
        status: "ACTIVE" as const,
        initialQuantity: 100,
      };

      const created = await productionCycleService.create(data);

      await productionCycleService.delete(created.id);

      const deleted = await prisma.productionCycle.findUnique({
        where: { id: created.id },
      });

      expect(deleted).toBeNull();
    });

    it("should terminate cycle with history instead of delete it", async () => {
      const cycle = await productionCycleService.create({
        name: "Test cycle",
        startDate: new Date("2026-12-02"),
        status: "ACTIVE",
        initialQuantity: 100,
      });

      await prisma.dailyLog.create({
        data: {
          date: new Date("2026-12-03"),
          deathCount: 2,
          feedKg: 5,
          cycleId: cycle.id,
        },
      });

      await productionCycleService.delete(cycle.id);

      const completedCycle = await productionCycleService.findById(cycle.id);

      expect(completedCycle?.status).toBe("COMPLETED");

      const dailyLogs = await prisma.dailyLog.findMany({
        where: { cycleId: cycle.id },
      });

      expect(dailyLogs).toHaveLength(1);
    });

    it("should throw an error for non-existente cycle", async () => {
      await expect(productionCycleService.delete(20)).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    });
  });
});
