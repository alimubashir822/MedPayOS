// @ts-nocheck
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "./prisma/schema.prisma",
  migrate: {
    adapter: async () => {
      const { PrismaBetterSqlite3 } = await import(
        "@prisma/adapter-better-sqlite3"
      );
      return new PrismaBetterSqlite3({
        url: "file:./prisma/dev.db",
      });
    },
  },
  datasource: {
    url: "file:./prisma/dev.db",
  },
});
