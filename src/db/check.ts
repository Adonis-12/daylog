import { prisma } from "./client.ts";

try {
  await prisma.activity.findFirst({ select: { id: true } });
  console.log("Connected to PostgreSQL. The activities table is ready.");
} finally {
  await prisma.$disconnect();
}
