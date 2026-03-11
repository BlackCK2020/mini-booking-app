import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.resource.count();
  if (existing > 0) {
    console.log("Resources already seeded — skipping.");
    return;
  }

  await prisma.resource.createMany({
    data: [
      { name: "Conference Room A", description: "10-person room with projector" },
      { name: "Conference Room B", description: "6-person room with whiteboard" },
      { name: "Hot Desk 1", description: "Standing desk by the window" },
    ],
  });

  console.log("Seeded 3 resources.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
