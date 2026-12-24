
import { describe, it, expect, afterAll, beforeEach } from "vitest";
import { dailyLogService } from "../../services/daily-log.services";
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

describe("DailyLogService", () => {
  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe("create", () => {
    it("should create a daily log", async () => {
      const cycle = await createCycle();

      const result = await dailyLogService.create({
        cycleId: cycle.id,
        date: new Date("2026-12-03"),
        deathCount: 5,
        feedKg: 10,
      });

      expect(result).toMatchObject({
        cycleId: cycle.id,
        deathCount: 5,
        feedKg: 10,
      });
    });

    it("should reject a nonexistent cycle", async () => {
      await expect(
        dailyLogService.create({
          cycleId: 99999,
          date: new Date("2026-12-03"),
          deathCount: 2,
          feedKg: 5,
        }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });

    it("should reject a completed cycle", async () => {
      const cycle = await createCycle("COMPLETED");

      await expect(
        dailyLogService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-03"),
          deathCount: 2,
          feedKg: 5,
        }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });

    it("should reject mortality exceeding initial quantity", async () => {
      const cycle = await createCycle();

      await dailyLogService.create({
        cycleId: cycle.id,
        date: new Date("2026-12-03"),
        deathCount: 60,
        feedKg: 5,
      });

      await expect(
        dailyLogService.create({
          cycleId: cycle.id,
          date: new Date("2026-12-04"),
          deathCount: 50,
          feedKg: 5,
        }),
      ).rejects.toMatchObject({
        code: "DEATH_GT_QUANTITY",
      });
    });
  });

  describe("update", () => {
    it("should update a daily log", async () => {
      const cycle = await createCycle();

      const log = await prisma.dailyLog.create({
        data: {
          cycleId: cycle.id,
          date: new Date("2026-12-03"),
          deathCount: 5,
          feedKg: 10,
        },
      });

      const result = await dailyLogService.update(log.id, {
        deathCount: 8,
        feedKg: 12,
      });

      expect(result.deathCount).toBe(8);
      expect(result.feedKg).toBe(12);
    });

    it("should reject an update for a nonexistent daily log", async () => {
      await expect(
        dailyLogService.update(99999, { deathCount: 5 }),
      ).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    });

    it("should reject an update when the cycle is completed", async () => {
      const cycle = await createCycle();

      const log = await prisma.dailyLog.create({
        data: {
          cycleId: cycle.id,
          date: new Date("2026-12-03"),
          deathCount: 5,
          feedKg: 10,
        },
      });

      await prisma.productionCycle.update({
        where: { id: cycle.id },
        data: { status: "COMPLETED" },
      });

      await expect(
        dailyLogService.update(log.id, { deathCount: 8 }),
      ).rejects.toMatchObject({
        code: "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
      });
    });

    it("should reject an update exceeding initial quantity", async () => {
      const cycle = await createCycle();

      const firstLog = await prisma.dailyLog.create({
        data: {
          cycleId: cycle.id,
          date: new Date("2026-12-03"),
          deathCount: 40,
          feedKg: 5,
        },
      });

      await prisma.dailyLog.create({
        data: {
          cycleId: cycle.id,
          date: new Date("2026-12-04"),
          deathCount: 30,
          feedKg: 5,
        },
      });

      await expect(
        dailyLogService.update(firstLog.id, { deathCount: 80 }),
      ).rejects.toMatchObject({
        code: "DEATH_GT_QUANTITY",
      });
    });
  });

  describe("findAllByCycle", () => {
    it("should return daily logs ordered by date descending", async () => {
      const cycle = await createCycle();

      await prisma.dailyLog.createMany({
        data: [
          {
            cycleId: cycle.id,
            date: new Date("2026-12-03"),
            deathCount: 2,
            feedKg: 5,
          },
          {
            cycleId: cycle.id,
            date: new Date("2026-12-05"),
            deathCount: 3,
            feedKg: 6,
          },
          {
            cycleId: cycle.id,
            date: new Date("2026-12-04"),
            deathCount: 1,
            feedKg: 4,
          },
        ],
      });

      const result = await dailyLogService.findAllByCycle(cycle.id);

      expect(result).toHaveLength(3);
      expect(result[0].date).toEqual(new Date("2026-12-05"));
      expect(result[1].date).toEqual(new Date("2026-12-04"));
      expect(result[2].date).toEqual(new Date("2026-12-03"));
    });

    it("should return an empty array when no logs exist", async () => {
      const cycle = await createCycle();

      const result = await dailyLogService.findAllByCycle(cycle.id);

      expect(result).toEqual([]);
    });
  });

  describe("findOne", () => {
    it("should return an existing daily log", async () => {
      const cycle = await createCycle();

      const log = await prisma.dailyLog.create({
        data: {
          cycleId: cycle.id,
          date: new Date("2026-12-03"),
          deathCount: 2,
          feedKg: 5,
        },
      });

      const result = await dailyLogService.findOne(log.id);

      expect(result).toMatchObject({
        id: log.id,
        cycleId: cycle.id,
        deathCount: 2,
      });
    });

    it("should return null for a nonexistent daily log", async () => {
      const result = await dailyLogService.findOne(99999);

      expect(result).toBeNull();
    });
  });
});
