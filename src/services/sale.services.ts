import { prisma } from "@/lib/prisma";
import { CreateSaleInput, UpdateSaleInput } from "@/lib/validations/sale";

export type SaleErrorCode =
  | "QUANTITY_INVALID"
  | "INSUFFICIENT_HEADCOUNT"
  | "UNAVAILABLE_QTY"
  | "NOT_FOUND"
  | "INVALID_TOTAL_AMOUNT"
  | "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST";

export class SaleServiceError extends Error {
  constructor(
    public readonly code: SaleErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "SaleServiceError";
  }
}

export const SaleService = {
  async create(data: CreateSaleInput) {
    const result = await prisma.$transaction(
      async (tx) => {
        //check if the cycle exist and active
        const relatedCycle = await tx.productionCycle.findUnique({
          where: {
            id: data.cycleId,
          },
        });

        if (!relatedCycle || relatedCycle.status !== "ACTIVE") {
          throw new SaleServiceError(
            "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
            "The related cycle is completed or doesn't exist",
          );
        }

        //available effectif
        const relatedDeathCount = await tx.dailyLog.aggregate({
          where: {
            cycleId: data.cycleId,
          },
          _sum: {
            deathCount: true,
          },
        });

        const relatedSoldQty = await tx.sale.aggregate({
          where: {
            cycleId: data.cycleId,
          },
          _sum: {
            quantity: true,
          },
        });

        const cumulativeDeathCount = relatedDeathCount._sum.deathCount ?? 0;
        const cumulativeSoldQty = relatedSoldQty._sum.quantity ?? 0;

        const availableHeadCount =
          relatedCycle.initialQuantity -
          cumulativeDeathCount -
          cumulativeSoldQty;

        if (availableHeadCount <= 0) {
          throw new SaleServiceError(
            "INSUFFICIENT_HEADCOUNT",
            "HeadCount Unavalaible for Sale",
          );
        }

        if (!(data.quantity <= availableHeadCount)) {
          throw new SaleServiceError("UNAVAILABLE_QTY", "Unavalaible Quantity");
        }

        const totalAmount = Math.round(data.quantity * data.unitPrice);

        return tx.sale.create({ data: { ...data, totalAmount } });
      },
      {
        isolationLevel: "Serializable",
      },
    );

    return result;
  },

  async update(id: number, rawData: UpdateSaleInput) {
    const result = await prisma.$transaction(
      async (tx) => {
        const sale = await tx.sale.findUnique({ where: { id: id } });

        if (!sale) {
          throw new SaleServiceError("NOT_FOUND", "Sale Not Found");
        }

        const relatedCycle = await tx.productionCycle.findUnique({
          where: { id: sale.cycleId },
        });

        if (!relatedCycle || relatedCycle.status !== "ACTIVE") {
          throw new SaleServiceError(
            "CYCLE_ALREADY_COMPLETED_OR_NOT_EXIST",
            "The related cycle is completed or doesn't exist",
          );
        }

        //recalculate totalAmount
        const rawSales = await tx.sale.aggregate({
          where: { cycleId: relatedCycle.id },
          _sum: { quantity: true },
        });

        const rawDeathCount = await tx.dailyLog.aggregate({
          where: { cycleId: relatedCycle.id },
          _sum: { deathCount: true },
        });

        const currentDeathCount = rawDeathCount._sum.deathCount ?? 0;
        const previousSales = rawSales._sum.quantity ?? 0;

        // edit or not the quantity
        const newQuantity = rawData.quantity ?? sale.quantity;
        const newUnitPrice = rawData.unitPrice ?? sale.unitPrice;

        //Check the available headCount before edit
        const availableHeadCount = relatedCycle.initialQuantity - currentDeathCount - previousSales;

        
        if (newQuantity > availableHeadCount) {
          throw new SaleServiceError(
            "UNAVAILABLE_QTY",
            "Not enough birds available for this sale",
          );
        }

        // Recalculate the totalAmount
        const totalAmount = newQuantity * newUnitPrice;

        return tx.sale.update({
          where: {
            id: id,
          },
          data: {
            ...rawData,
            totalAmount,
          },
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );

    return result;
  },

  async findAllByCycle(cycleId: number) {
    return prisma.sale.findMany({
      where: {
        cycleId: cycleId,
      },
      orderBy: {
        date: "desc"
      }
    });
  },

  async findOne(id: number) {
    return prisma.sale.findUnique({
      where: {
        id: id,
      },
    });
  },
};
