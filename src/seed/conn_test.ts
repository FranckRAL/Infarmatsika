
import { prisma } from "@/lib/prisma";

async function runGlobalTests() {
  console.log("\n========== BROILER MANAGER TESTS ==========\n");

  let cycleId: number | undefined;

  const assert = (condition: boolean, message: string) => {
    if (!condition) {
      throw new Error(`❌ FAILED: ${message}`);
    }

    console.log(`✅ PASSED: ${message}`);
  };

  try {
    // =========================================
    // 1. CREATE PRODUCTION CYCLE
    // =========================================

    console.log("\n--- PRODUCTION CYCLE ---");

    const cycle = await prisma.productionCycle.create({
      data: {
        name: "BM-TEST-2026",
        initialQuantity: 100,
        status: "ACTIVE",
      },
    });

    cycleId = cycle.id;

    assert(cycle.initialQuantity === 100, "Create production cycle");

    // =========================================
    // 2. DAILY LOG
    // =========================================

    console.log("\n--- DAILY LOG ---");

    const dailyLog = await prisma.dailyLog.create({
      data: {
        cycleId,
        date: new Date("2026-12-01"),
        deathCount: 5,
        feedKg: 20,
        waterLiters: 30,
      },
    });

    assert(dailyLog.deathCount === 5, "Create daily log");

    const updatedLog = await prisma.dailyLog.update({
      where: { id: dailyLog.id },
      data: {
        deathCount: 10,
      },
    });

    assert(updatedLog.deathCount === 10, "Update daily log");

    const mortality = await prisma.dailyLog.aggregate({
      where: { cycleId },
      _sum: { deathCount: true },
    });

    assert(
      mortality._sum.deathCount === 10,
      "Calculate cumulative mortality",
    );

    // =========================================
    // 3. EXPENSE
    // =========================================

    console.log("\n--- EXPENSE ---");

    const expense = await prisma.expense.create({
      data: {
        cycleId,
        date: new Date("2026-12-02"),
        category: "Alimentation",
        quantity: 50,
        unit: "kg",
        unitPrice: 3500,
        totalAmount: 175000,
      },
    });

    assert(expense.totalAmount === 175000, "Create expense");

    const updatedExpense = await prisma.expense.update({
      where: { id: expense.id },
      data: {
        quantity: 60,
        totalAmount: 210000,
      },
    });

    assert(
      updatedExpense.totalAmount === 210000,
      "Update expense",
    );

    // Second expense
    await prisma.expense.create({
      data: {
        cycleId,
        category: "Vaccin",
        quantity: 10,
        unit: "dose",
        unitPrice: 1500,
        totalAmount: 15000,
      },
    });

    // =========================================
    // 4. SALE
    // =========================================

    console.log("\n--- SALE ---");

    const sale = await prisma.sale.create({
      data: {
        cycleId,
        date: new Date("2026-12-03"),
        quantity: 20,
        unitPrice: 15000,
        totalAmount: 300000,
      },
    });

    assert(sale.totalAmount === 300000, "Create first sale");

    // Second sale
    const secondSale = await prisma.sale.create({
      data: {
        cycleId,
        date: new Date("2026-12-04"),
        quantity: 10,
        unitPrice: 16000,
        totalAmount: 160000,
      },
    });

    assert(secondSale.quantity === 10, "Create second sale");

    // Update first sale
    const updatedSale = await prisma.sale.update({
      where: { id: sale.id },
      data: {
        quantity: 25,
        totalAmount: 375000,
      },
    });

    assert(
      updatedSale.totalAmount === 375000,
      "Update sale",
    );

    // =========================================
    // 5. VERIFY CURRENT HEADCOUNT
    // =========================================

    console.log("\n--- HEADCOUNT ---");

    const totalDeaths = await prisma.dailyLog.aggregate({
      where: { cycleId },
      _sum: { deathCount: true },
    });

    const totalSales = await prisma.sale.aggregate({
      where: { cycleId },
      _sum: { quantity: true },
    });

    const deaths = totalDeaths._sum.deathCount ?? 0;
    const sold = totalSales._sum.quantity ?? 0;

    const currentHeadCount =
      cycle.initialQuantity - deaths - sold;

    assert(deaths === 10, "Verify total mortality");
    assert(sold === 35, "Verify total sales");
    assert(currentHeadCount === 55, "Verify remaining headcount");

    // =========================================
    // 6. FINANCIAL SUMMARY
    // =========================================

    console.log("\n--- FINANCIAL SUMMARY ---");

    const expenses = await prisma.expense.aggregate({
      where: { cycleId },
      _sum: { totalAmount: true },
    });

    const sales = await prisma.sale.aggregate({
      where: { cycleId },
      _sum: { totalAmount: true },
    });

    const totalExpenses = expenses._sum.totalAmount ?? 0;
    const totalRevenue = sales._sum.totalAmount ?? 0;

    const balance = totalRevenue - totalExpenses;

    console.log("Total expenses:", totalExpenses, "Ar");
    console.log("Total revenue:", totalRevenue, "Ar");
    console.log("Balance:", balance, "Ar");

    assert(totalExpenses === 225000, "Verify total expenses");
    assert(totalRevenue === 675000, "Verify total revenue");
    assert(balance === 450000, "Verify financial balance");

    // =========================================
    // 7. COMPLETE CYCLE
    // =========================================

    console.log("\n--- COMPLETE CYCLE ---");

    const completedCycle = await prisma.productionCycle.update({
      where: { id: cycleId },
      data: { status: "COMPLETED" },
    });

    assert(
      completedCycle.status === "COMPLETED",
      "Complete production cycle",
    );

    console.log("\n========== ALL TESTS PASSED ==========\n");

  } catch (error) {
    console.error("\n❌ GLOBAL TEST FAILED:", error);
    throw error;

  } finally {
    // Clean only the dedicated test cycle
    if (cycleId !== undefined) {
      await prisma.productionCycle.delete({
        where: { id: cycleId },
      }).catch((error) => {
        console.error("Test cleanup failed:", error);
      });
    }

    await prisma.$disconnect();
  }
}

runGlobalTests();
