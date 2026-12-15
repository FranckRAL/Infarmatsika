import { prisma } from "@/lib/prisma";
import type {
  ProductionCycleInput,
  UpdateProductionCycleInput,
} from "@/lib/validations/production-cycle";

export type DeleteProductionCycleResult =
  | {
      action: "deleted";
      id: string;
    }
  | {
      action: "completed";
      cycle: Awaited<ReturnType<typeof prisma.productionCycle.update>>;
      reason: "HAS_ASSOCIATED_RECORDS";
    };

function isForeignKeyRestrictError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const prismaError = error as { code?: string; message?: string };
  return (
    prismaError.code === "P2003" ||
    /foreign key constraint failed|violates foreign key constraint|restrict/i.test(
      prismaError.message ?? "",
    )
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
      orderBy: { startDate: "desc" },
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
    return prisma.productionCycle.update({
      where: { id },
      data,
    });
  },

  /**
   * Supprime le cycle s'il n'a aucune donnée liée ;
   * sinon le passe en statut "COMPLETED" pour préserver l'historique.
   */
  async delete(id: number): Promise<DeleteProductionCycleResult> {
    const existing = await prisma.productionCycle.findUnique({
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
      throw new Error(`ProductionCycle introuvable (id: ${id})`);
    }

    const hasHistory =
      existing._count.dailyLogs > 0 ||
      existing._count.expenses > 0 ||
      existing._count.sales > 0;

    if (hasHistory) {
      const completedCycle = await prisma.productionCycle.update({
        where: { id },
        data: { status: "COMPLETED" },
      });

      return {
        action: "completed",
        cycle: completedCycle,
        reason: "HAS_ASSOCIATED_RECORDS",
      };
    }

    try {
      await prisma.productionCycle.delete({
        where: { id },
      });

      return {
        action: "deleted",
        id: id.toString(),
      };
    } catch (error) {
      if (isForeignKeyRestrictError(error)) {
        const completedCycle = await prisma.productionCycle.update({
          where: { id },
          data: { status: "COMPLETED" },
        });

        return {
          action: "completed",
          cycle: completedCycle,
          reason: "HAS_ASSOCIATED_RECORDS",
        };
      }

      throw error;
    }
  },
};