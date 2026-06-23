import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  let dbUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";

  // Redirect root dev.db to prisma/dev.db
  if (dbUrl === "file:./dev.db") {
    dbUrl = "file:./prisma/dev.db";
  }

  const adapter = new PrismaBetterSqlite3({
    url: dbUrl,
  });
  return new PrismaClient({ adapter });
}

// Clear cache in development during hot-reload to force recreation of the client
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = undefined;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
