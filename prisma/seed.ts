import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const pw = await bcrypt.hash("Admin@123", 10);

  const tenant = await prisma.tenant.upsert({
    where: { slug: "demo" },
    update: {},
    create: { name: "Demo Company", slug: "demo", plan: "enterprise", status: "active" },
  });

  const adminRole = await prisma.role.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: "admin" } },
    update: {},
    create: {
      tenantId: tenant.id, name: "Administrator", slug: "admin",
      permissions: JSON.stringify({ pages: ["read","write","delete"], users: ["read","write"], websites: ["read","write"] }),
      isSystem: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      tenantId: tenant.id, roleId: adminRole.id,
      name: "Admin User", email: "admin@demo.com",
      password: pw, status: "active",
    },
  });

  const website = await prisma.website.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: "main-site" } },
    update: {},
    create: {
      tenantId: tenant.id, name: "Main Website", slug: "main-site",
      businessType: "technology", status: "active",
    },
  });

  await prisma.websiteBranding.upsert({
    where: { websiteId: website.id },
    update: {},
    create: {
      websiteId: website.id,
      primaryColor: "#2563eb", secondaryColor: "#1e40af", accentColor: "#f59e0b",
      fontHeading: "Inter", fontBody: "Inter",
      footerCopyright: "© 2025 Demo Company. All rights reserved.",
    },
  });

  const homePage = await prisma.page.findFirst({ where: { websiteId: website.id, slug: "home" } });
  const page = homePage ?? await prisma.page.create({
    data: {
      tenantId: tenant.id, websiteId: website.id,
      title: "Home", slug: "home", type: "page", status: "published",
    },
  });

  await prisma.pageSection.deleteMany({ where: { pageId: page.id } });

  const sections = [
    {
      type: "hero", order: 0, visible: true,
      settings: JSON.stringify({
        heading: "Build Amazing Digital Experiences",
        subheading: "ENTERPRISE PLATFORM",
        description: "The most powerful website builder for modern businesses. Create, manage, and scale without limits.",
        layout: "centered", bgColor: "#0f172a", textColor: "#ffffff",
        paddingTop: "120", paddingBottom: "120",
        buttons: [{ label: "Get Started Free", url: "#", style: "primary", size: "lg" }, { label: "Watch Demo", url: "#", style: "outline", size: "lg" }],
      }),
    },
    {
      type: "stats", order: 1, visible: true,
      settings: JSON.stringify({
        heading: "Trusted by Thousands Worldwide",
        subheading: "BY THE NUMBERS",
        bgColor: "#1e40af", textColor: "#ffffff",
        paddingTop: "80", paddingBottom: "80",
        stats: [
          { value: "5000", suffix: "+", label: "Happy Clients" },
          { value: "12000", suffix: "+", label: "Projects Delivered" },
          { value: "99", suffix: "%", label: "Satisfaction Rate" },
          { value: "24", suffix: "/7", label: "Support Available" },
        ],
      }),
    },
    {
      type: "services", order: 2, visible: true,
      settings: JSON.stringify({
        heading: "Everything You Need to Succeed",
        subheading: "OUR SERVICES",
        description: "A complete suite of tools to build, manage, and grow your online presence.",
        columns: 3, paddingTop: "80", paddingBottom: "80",
        items: [
          { id: "1", icon: "🚀", title: "Page Builder", description: "Drag-and-drop builder with 20+ section types." },
          { id: "2", icon: "📊", title: "Analytics", description: "Real-time insights and conversion tracking." },
          { id: "3", icon: "🛡️", title: "Security", description: "Enterprise-grade security and compliance." },
          { id: "4", icon: "🌐", title: "Multi-site", description: "Manage unlimited websites from one dashboard." },
          { id: "5", icon: "📧", title: "CRM", description: "Built-in lead management and email automation." },
          { id: "6", icon: "⚙️", title: "Integrations", description: "Connect with 100+ apps and services." },
        ],
      }),
    },
    {
      type: "testimonials", order: 3, visible: true,
      settings: JSON.stringify({
        heading: "What Our Clients Say",
        subheading: "TESTIMONIALS",
        paddingTop: "80", paddingBottom: "80",
        testimonials: [
          { name: "Sarah Mitchell", role: "CEO", company: "TechCorp", quote: "This platform transformed our entire digital strategy. ROI was 400% in the first quarter!", rating: 5 },
          { name: "James Thornton", role: "CTO", company: "DataFlow", quote: "Best enterprise solution I have worked with. Incredibly powerful yet easy to use.", rating: 5 },
          { name: "Emily Chen", role: "Product Manager", company: "Innovate Co", quote: "The page builder alone saved us months of development time. Highly recommended.", rating: 5 },
        ],
      }),
    },
    {
      type: "cta", order: 4, visible: true,
      settings: JSON.stringify({
        heading: "Ready to Transform Your Business?",
        subheading: "GET STARTED TODAY",
        description: "Join 5,000+ companies already growing with our platform. Start your free 14-day trial.",
        bgColor: "#2563eb", textColor: "#ffffff",
        paddingTop: "80", paddingBottom: "80",
        buttons: [{ label: "Start Free Trial", url: "#", style: "white", size: "lg" }, { label: "Book a Demo", url: "#", style: "outline", size: "lg" }],
      }),
    },
  ];

  for (const s of sections) {
    await prisma.pageSection.create({ data: { pageId: page.id, ...s } });
  }

  console.log("✅ Seed complete! Login: admin@demo.com / Admin@123");
}

main().catch(console.error).finally(() => prisma.$disconnect());
