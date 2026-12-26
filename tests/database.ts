import "dotenv/config"
import { beforeEach, afterAll } from "vitest";
import { prisma } from "../src/db/client.js";
beforeEach(async () => {
  if (
    process.env.NODE_ENV !== "test" ||
    !process.env.DATABASE_URL ||
    new globalThis.URL(process.env.DATABASE_URL).pathname !== "/daylog_test"
  ) {
    throw new Error("Unsafe test database");
  }

  await prisma.activity.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
