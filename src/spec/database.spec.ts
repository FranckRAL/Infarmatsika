import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "./helpers/database-test";

describe("Test database connection", () => {
  it("should connect to the test database", async () => {
    const result = await prisma.$queryRaw<{ result: number }[]>`
      SELECT 1 AS result
    `;

    const count = await prisma.productionCycle.count();

    expect(count).toBe(0);

    expect(result[0].result).toBe(1);
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});