import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const site = await prisma.website.findFirst({ where: { slug: "main-site" } });
  if (site) {
    await prisma.domain.upsert({
      where: { domain: "test.localhost:3000" },
      update: {},
      create: {
        domain: "test.localhost:3000",
        websiteId: site.id,
        status: "active",
      },
    });
    console.log("Added test domain test.localhost:3000");
  }
}
main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
