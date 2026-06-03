import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const website = await prisma.website.findFirst({
    where: { slug: "crudex-controls" },
    include: {
      pages: {
        where: { slug: "home" },
        include: {
          sections: {
            orderBy: { order: "asc" }
          },
        },
      },
    },
  });
  console.log(JSON.stringify(website?.pages[0]?.sections, null, 2));
}

main().finally(() => prisma.$disconnect());
