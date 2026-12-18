import { prisma } from "@/lib/prisma";
import type {
  CreateDailyLog,
  UpdateDailyLogInput,
} from "@/lib/validations/daily-log";

export type DailyLogErrorCode =
  | "DEATH_GT_QUANTITY"
  | "INITIAL_QUANTITY_ERROR"
  | "NOT_FOUND"
  | "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST";

export class DailyLogServiceError extends Error {
  constructor(
    public readonly code: DailyLogErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DailyLogServiceError";
  }
}

export const dailyLogService = {
  async create(data: CreateDailyLog) {
    const result = await prisma.$transaction(
      async (tx) => {
        const cycle = await tx.productionCycle.findUnique({
          where: { id: data.cycleId },
        });
        //check if the cycle exist and active
        if (!cycle || cycle.status !== "ACTIVE") {
          throw new DailyLogServiceError(
            "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
            "Cycle already completed or doesn't exist",
          );
        }

        //get the sum of all record deathCount of previous daily Logs
        const cumulativeDeathCount = await tx.dailyLog.aggregate({
          where: {
            cycleId: data.cycleId,
          },
          _sum: {
            deathCount: true,
          },
        });

        const previousDeathCount = cumulativeDeathCount._sum.deathCount ?? 0;

        const currentDeathCount = previousDeathCount + data.deathCount;

        // check if cumulativeDeathCount is lesser than initial count

        if (cycle.initialQuantity === null) {
          throw new DailyLogServiceError(
            "INITIAL_QUANTITY_ERROR",
            "The related cycle initial quantity doesn't exist",
          );
        }

        if (currentDeathCount > cycle.initialQuantity) {
          throw new DailyLogServiceError(
            "DEATH_GT_QUANTITY",
            "Current Death count exceed the initial Quantity",
          );
        }

        return tx.dailyLog.create({
          data,
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );
    return result;
  },

  async update(dailyLogId: number, data: UpdateDailyLogInput) {
    const result = await prisma.$transaction(
      async (tx) => {
        //check if the daily log exist
        const dailyLog = await tx.dailyLog.findUnique({
          where: {
            id: dailyLogId,
          },
        });

        if (!dailyLog) {
          throw new DailyLogServiceError(
            "NOT_FOUND",
            "Daily Log doesn't exist",
          );
        }
        //check if the related cycle is active
        const relatedCycle = await tx.productionCycle.findUnique({
          where: {
            id: dailyLog.cycleId,
          },
        });

        if (!relatedCycle || relatedCycle.status !== "ACTIVE") {
          throw new DailyLogServiceError(
            "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
            "The related cycle is completed or doesn't exist",
          );
        }

        //get the current deathcount
        const rawDeathCount = await tx.dailyLog.aggregate({
          where: {
            cycleId: dailyLog.cycleId,
          },
          _sum: {
            deathCount: true,
          },
        });

        //Remove the old deathCount and add the updated value
        //and check if the result doesn't exceed the initial count

        const oldDeathCount = rawDeathCount._sum.deathCount ?? 0;
        const newDeathCount = data.deathCount ?? dailyLog.deathCount;
        const updatedDeathCount =
          oldDeathCount - dailyLog.deathCount + newDeathCount;

        if (relatedCycle?.initialQuantity === undefined) {
          throw new DailyLogServiceError(
            "INITIAL_QUANTITY_ERROR",
            "The related cycle's initial quantity doesn't exist",
          );
        }

        if (updatedDeathCount > relatedCycle?.initialQuantity) {
          throw new DailyLogServiceError(
            "DEATH_GT_QUANTITY",
            "Current Death count exceed the initial Quantity",
          );
        }

        // Update the daily log
        return tx.dailyLog.update({
          where: {
            id: dailyLogId,
          },
          data: data,
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );

    return result;
  },

  async findAllByCycle(cycleId: number) {
    return prisma.dailyLog.findMany({
      where: { cycleId },
      orderBy: { date: "desc" },
    });
  },

  async findOne(dailyLogId: number) {
    return prisma.dailyLog.findUnique({
      where: {
        id: dailyLogId,
      },
    });
  },
};
