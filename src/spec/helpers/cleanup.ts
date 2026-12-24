import { prisma } from "./database-test";

export async function cleanDatabase() {
  await prisma.dailyLog.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.productionCycle.deleteMany();
}