import "dotenv/config";

const testDatabaseUrl = process.env.DATABASE_URL_TEST;

if (!testDatabaseUrl) {
  throw new Error("DATABASE_URL_TEST is not defined.");
}

const databaseName = new URL(testDatabaseUrl).pathname.slice(1);

if (databaseName !== "broiler_db_test") {
  throw new Error(
    `Unsafe test database: ${databaseName}. Expected broiler_db_test.`,
  );
}

// Force Prisma to use the test database.
process.env.DATABASE_URL = testDatabaseUrl;

const { prisma } = await import("../../../src/lib/prisma");

export { prisma };