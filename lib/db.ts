import { PrismaClient } from "@prisma/client";

// Singleton pattern to prevent multiple instances of Prisma Client in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

let prisma: PrismaClient;

if (process.env.NODE_ENV === "production") {
  prisma = createPrismaClient();
} else {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  prisma = globalForPrisma.prisma;
}

function createPrismaClient(): PrismaClient {
  const dbUrl = process.env.DATABASE_URL || "file:./dev.db";

  // Check if we are running locally with SQLite or in the cloud with PostgreSQL
  if (dbUrl.startsWith("file:")) {
    const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
    const adapter = new PrismaBetterSqlite3({
      url: dbUrl,
    });
    return new PrismaClient({ adapter });
  } else {
    const { PrismaPg } = require("@prisma/adapter-pg");
    const pg = require("pg");
    
    // Create connection pool for PostgreSQL
    const pool = new pg.Pool({
      connectionString: dbUrl,
      // For serverless environments, adjust connection pool settings
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
    
    const adapter = new PrismaPg(pool);
    return new PrismaClient({ adapter });
  }
}

export { prisma };
