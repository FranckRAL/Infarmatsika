import { prisma } from "@/lib/prisma";
import type {
  ProductionCycleInput,
  UpdateProductionCycleInput,
} from "@/lib/validations/production-cycle";

export type ProductionCycleErrorCode =
  | "NOT_FOUND"
  | "ALREADY_COMPLETED"
  | "HAS_ASSOCIATED_RECORDS";

export class ProductionCycleServiceError extends Error {
  constructor(
    public readonly code: ProductionCycleErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ProductionCycleServiceError";
  }
}

export type DeleteProductionCycleResult =
  | {
      action: "deleted";
      id: number;
    }
  | {
      action: "completed";
      cycle: NonNullable<
        Awaited<ReturnType<typeof prisma.productionCycle.findUnique>>
      >;
      reason: "HAS_ASSOCIATED_RECORDS";
    };

//Detect prisma error by code
function hasPrismaCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export const productionCycleService = {
  async create(data: ProductionCycleInput) {
    return prisma.productionCycle.create({
      data,
    });
  },

  async findAll() {
    return prisma.productionCycle.findMany({
      orderBy: {
        startDate: "desc",
      },
      include: {
        _count: {
          select: {
            dailyLogs: true,
            expenses: true,
            sales: true,
          },
        },
      },
    });
  },

  async findById(id: number) {
    return prisma.productionCycle.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            dailyLogs: true,
            expenses: true,
            sales: true,
          },
        },
      },
    });
  },

  async update(id: number, data: UpdateProductionCycleInput) {
    const existing = await prisma.productionCycle.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!existing) {
      throw new ProductionCycleServiceError(
        "NOT_FOUND",
        "Ce cycle de production n'existe pas.",
      );
    }

    if (existing.status === "COMPLETED") {
      throw new ProductionCycleServiceError(
        "ALREADY_COMPLETED",
        "Impossible de modifier un cycle clôturé.",
      );
    }

    try {
      return await prisma.productionCycle.update({
        where: { id },
        data,
      });
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        throw new ProductionCycleServiceError(
          "NOT_FOUND",
          "Ce cycle de production n'existe plus.",
        );
      }

      throw error;
    }
  },

  async delete(id: number): Promise<DeleteProductionCycleResult> {
    try {
      return await prisma.$transaction(async (tx) => {
        const existing = await tx.productionCycle.findUnique({
          where: { id },
          include: {
            _count: {
              select: {
                dailyLogs: true,
                expenses: true,
                sales: true,
              },
            },
          },
        });

        if (!existing) {
          throw new ProductionCycleServiceError(
            "NOT_FOUND",
            "Ce cycle de production n'existe pas.",
          );
        }

        const hasHistory =
          existing._count.dailyLogs > 0 ||
          existing._count.expenses > 0 ||
          existing._count.sales > 0;

        if (hasHistory) {
          if (existing.status === "COMPLETED") {
            throw new ProductionCycleServiceError(
              "ALREADY_COMPLETED",
              "Ce cycle est déjà clôturé.",
            );
          }

          const cycle = await tx.productionCycle.update({
            where: { id },
            data: { status: "COMPLETED" },
          });

          return {
            action: "completed",
            cycle,
            reason: "HAS_ASSOCIATED_RECORDS",
          };
        }

        await tx.productionCycle.delete({
          where: { id },
        });

        return {
          action: "deleted",
          id,
        };
      });
    } catch (error) {
      // Une nouvelle donnée a éventuellement été créée
      // entre la vérification et la suppression.
      if (hasPrismaCode(error, "P2003")) {
        try {
          const cycle = await prisma.productionCycle.update({
            where: { id },
            data: { status: "COMPLETED" },
          });

          return {
            action: "completed",
            cycle,
            reason: "HAS_ASSOCIATED_RECORDS",
          };
        } catch (fallbackError) {
          if (hasPrismaCode(fallbackError, "P2025")) {
            throw new ProductionCycleServiceError(
              "NOT_FOUND",
              "Ce cycle de production n'existe plus.",
            );
          }

          throw fallbackError;
        }
      }

      throw error;
    }
  },

  async isCycleExistAndActive(cycleId: number): Promise<boolean> {
    const count = await prisma.productionCycle.count({
      where: {
        id: cycleId,
        status: "ACTIVE",
      },
    });

    return count > 0;
  },

  async getInitialQuantity(cycleId: number): Promise<number | null> {
    const cycle = await prisma.productionCycle.findUnique({
      where: { id: cycleId },
      select: { initialQuantity: true },
    });

    return cycle?.initialQuantity ?? null;
  }
};
