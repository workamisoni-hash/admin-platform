import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Starting Premium Database Seeding...");

  const tenant = await prisma.tenant.upsert({
    where: { slug: "demo" },
    update: {},
    create: { name: "Leons Group", slug: "demo", plan: "enterprise", status: "active" },
  });

  const pw = await bcrypt.hash("Admin@123", 10);
  const adminRole = await prisma.role.findFirst({
    where: { tenantId: tenant.id, slug: "admin" },
  });

  const roleId = adminRole?.id ?? (await prisma.role.create({
    data: {
      tenantId: tenant.id,
      name: "Administrator",
      slug: "admin",
      permissions: JSON.stringify({ pages: ["read","write","delete"], users: ["read","write"], websites: ["read","write"] }),
      isSystem: true,
    }
  })).id;

  await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      tenantId: tenant.id,
      roleId,
      name: "Admin User",
      email: "admin@demo.com",
      password: pw,
      status: "active",
    },
  });

  console.log("👤 Admin user verified.");

  // Clean existing websites & child records to prevent duplicates and enable clean seeding
  const slugsToClean = [
    "leons-group", "crudex-controls", "leons-integration", 
    "peg-it-healthcare", "naf-media", "illuminated-minds", "smartec"
  ];

  for (const slug of slugsToClean) {
    const existing = await prisma.website.findFirst({ where: { tenantId: tenant.id, slug } });
    if (existing) {
      console.log(`🧹 Cleaning old records for ${slug}...`);
      
      // Delete child sections first to avoid foreign key errors
      const pages = await prisma.page.findMany({ where: { websiteId: existing.id } });
      const pageIds = pages.map(p => p.id);
      await prisma.pageSection.deleteMany({ where: { pageId: { in: pageIds } } });
      
      await prisma.websiteBranding.deleteMany({ where: { websiteId: existing.id } });
      await prisma.domain.deleteMany({ where: { websiteId: existing.id } });
      await prisma.page.deleteMany({ where: { websiteId: existing.id } });
      await prisma.menuItem.deleteMany({ where: { menu: { websiteId: existing.id } } });
      await prisma.menu.deleteMany({ where: { websiteId: existing.id } });
      await prisma.formField.deleteMany({ where: { form: { websiteId: existing.id } } });
      await prisma.form.deleteMany({ where: { websiteId: existing.id } });
      await prisma.product.deleteMany({ where: { websiteId: existing.id } });
      await prisma.job.deleteMany({ where: { websiteId: existing.id } });
      await prisma.blog.deleteMany({ where: { websiteId: existing.id } });
      
      // Delete analytics and other related models to prevent foreign key errors
      await prisma.analyticsEvent.deleteMany({ where: { websiteId: existing.id } });
      await prisma.analyticsSession.deleteMany({ where: { websiteId: existing.id } });
      await prisma.analyticsVisitor.deleteMany({ where: { websiteId: existing.id } });
      await prisma.redirectRule.deleteMany({ where: { websiteId: existing.id } });
      await prisma.lead.deleteMany({ where: { websiteId: existing.id } });
      
      await prisma.website.delete({ where: { id: existing.id } });
    }
  }

  // ---------------------------------------------------------------------------
  // 1. LEONS GROUP WEBSITE
  // ---------------------------------------------------------------------------
  console.log("🏢 Seeding 1. Leons Group Website...");
  const leonsGroup = await prisma.website.create({
    data: {
      tenantId: tenant.id,
      name: "Leons Group",
      slug: "leons-group",
      businessType: "conglomerate",
      status: "active",
    },
  });

  await prisma.websiteBranding.create({
    data: {
      websiteId: leonsGroup.id,
      primaryColor: "#0f172a", // Deep Navy
      secondaryColor: "#1e293b", // Slate Slate
      accentColor: "#f59e0b", // Warm Amber
      fontHeading: "Outfit",
      fontBody: "Inter",
      headerBg: "rgba(15,23,42,0.95)",
      footerBg: "#020c1b",
      footerText: "#94a3b8",
      footerCopyright: "© 2026 Leons Group. All Rights Reserved. Shaping the future of commerce & technology.",
      socialLinks: JSON.stringify({ linkedin: "https://linkedin.com", twitter: "https://twitter.com", whatsapp: "+919999988888" }),
      customCss: "",
    },
  });

  // Pages
  const lgHome = await createPage(leonsGroup.id, tenant.id, "Home", "home");
  const lgAbout = await createPage(leonsGroup.id, tenant.id, "About Us", "about");
  const lgPromoter = await createPage(leonsGroup.id, tenant.id, "About the Promoter", "promoter");
  const lgVision = await createPage(leonsGroup.id, tenant.id, "Vision & Mission", "vision");
  const lgEnergy = await createPage(leonsGroup.id, tenant.id, "Energy Division", "energy");
  const lgContact = await createPage(leonsGroup.id, tenant.id, "Contact Us", "contact");

  // Forms
  const lgContactForm = await prisma.form.create({
    data: {
      websiteId: leonsGroup.id,
      tenantId: tenant.id,
      name: "Group Contact Form",
      slug: "contact",
      submitMessage: "Thank you for reaching out to Leons Group. Our relations team will get back to you shortly.",
      status: "active",
      fields: {
        create: [
          { name: "name", label: "Full Name", type: "text", required: true, order: 0 },
          { name: "email", label: "Email Address", type: "email", required: true, order: 1 },
          { name: "phone", label: "Phone Number", type: "text", required: false, order: 2 },
          { name: "company", label: "Company / Organization", type: "text", required: false, order: 3 },
          { name: "message", label: "Message / Inquiry Details", type: "textarea", required: true, order: 4 },
        ],
      },
    },
  });

  // Home Page Sections (Rich Conglomerate homepage)
  await createSections(lgHome.id, [
    {
      type: "slider",
      order: 0,
      settings: JSON.stringify({
        autoplay: true,
        interval: 6000,
        slides: [
          {
            heading: "Empowering Next-Generation Enterprises",
            subheading: "LEONS GLOBAL GROUP",
            description: "Leons Group is a global conglomerate leading innovations in Renewable Energy, Healthcare Technologies, Precision Electronics, and Digital Education.",
            buttonLabel: "Explore Subsidiaries",
            buttonUrl: "#services",
            imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&auto=format&fit=crop&q=80",
            bgColor: "#0f172a",
            textColor: "#ffffff",
          },
          {
            heading: "Pioneering Sustainable Energy Alternatives",
            subheading: "CRUDEX CONTROLS SUBSIDIARY",
            description: "Delivering massive solar architectures and sustainable industrial infrastructures through Crudex Controls Division.",
            buttonLabel: "Read Energy Profile",
            buttonUrl: "/site/leons-group/energy",
            imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1600&auto=format&fit=crop&q=80",
            bgColor: "#052e16",
            textColor: "#ffffff",
          },
        ],
      }),
    },
    {
      type: "about",
      order: 1,
      settings: JSON.stringify({
        heading: "Dr. Leon A. Sterling",
        subheading: "MESSAGE FROM OUR FOUNDER",
        description: "A visionary industrialist, Dr. Leon Sterling has spent three decades pioneering corporate integrations that address global development and ecological sustainability.",
        richText: `
          <p class="text-muted leading-relaxed">Through six specialized subsidiaries, Leons Group coordinates a diversified engineering portfolio, deploying precision systems, industrial grid automations, and advanced telemetry monitors in 15+ countries.</p>
          <blockquote class="border-start border-warning border-3 ps-3 fst-italic my-4 text-warning">
            "Industrial excellence is meaningless unless it addresses human sustainability and builds resilient foundations for our descendants."
          </blockquote>
        `,
        imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&auto=format&fit=crop&q=80",
        imageAlt: "Dr. Leon A. Sterling",
        layout: "left",
        buttons: [{ label: "Read Promoter Bio", url: "/site/leons-group/promoter", style: "primary" }],
      }),
    },
    {
      type: "services",
      order: 2,
      settings: JSON.stringify({
        heading: "Our Diversified Portfolio",
        subheading: "SUBSIDIARIES & OPERATIONS",
        description: "From sustainable solar engineering to highly advanced diagnostic healthcare equipment and precision circuit boards.",
        columns: 3,
        items: [
          { id: "1", icon: "☀️", title: "Crudex Controls", description: "EPC solar installations, clean wind systems, and green power solutions.", url: "/site/crudex-controls" },
          { id: "2", icon: "🩺", title: "Peg-IT Healthcare", description: "Advanced hospital intensive care hardware, patient monitors, and imaging gear.", url: "/site/peg-it-healthcare" },
          { id: "3", icon: "🌐", title: "Leons Integration", description: "High-end industrial automated controls, OEMs, and automated hardware setups.", url: "/site/leons-integration" },
          { id: "4", icon: "📢", title: "NAF Media", description: "Dynamic corporate brand strategies, modern digital campaigns, and target SEO growth.", url: "/site/naf-media" },
          { id: "5", icon: "🎓", title: "Illuminated Minds", description: "Transformational educational curricula, modern virtual instruction, and technology bootcamps.", url: "/site/illuminated-minds" },
          { id: "6", icon: "🔌", title: "SmarTec Electronics", description: "Precision printed circuit boards (PCB) and expert electronic manufacturing services (EMS).", url: "/site/smartec" },
        ],
      }),
    },
    {
      type: "stats",
      order: 3,
      settings: JSON.stringify({
        heading: "Global Group Footprint",
        subheading: "LEONS GROUP IN NUMBERS",
        bgColor: "#1e293b",
        textColor: "#ffffff",
        stats: [
          { value: "6", suffix: "", label: "Subsidiary Companies" },
          { value: "50", suffix: "MW+", label: "Clean Solar Powered" },
          { value: "1200", suffix: "+", label: "Elite Corporate Clients" },
          { value: "24", suffix: "/7", label: "Global Technical Support" },
        ],
      }),
    },
    {
      type: "testimonials",
      order: 4,
      settings: JSON.stringify({
        heading: "Executive Endorsements",
        subheading: "CORPORATE CONFIDENCE",
        testimonials: [
          { name: "Sir Richard Vance", role: "Director of Infrastructure", company: "Metro Corp", quote: "The strategic governance and clean product delivery from Leons Group subsidiaries enabled our massive transition to renewable energy flawlessly.", rating: 5 },
          { name: "Dr. Elena Rostova", role: "Chief of Radiology", company: "St. Jude Clinic", quote: "Peg-IT Healthcare's diagnostic machinery has revolutionized our precision medicine workflows. Truly world-class support and equipment.", rating: 5 },
        ],
      }),
    },
    {
      type: "blog-list",
      order: 5,
      settings: JSON.stringify({
        heading: "Corporate News & Insights",
        subheading: "GROUP BLOG",
        items: [
          { title: "The Strategic Pivoting of Conglomerates to Clean Energy", description: "As ecological regulations tighten, leading industrial groups are restructuring assets into decentralized grid architectures.", badge: "Strategy", url: "/site/leons-group/blog/conglomerate-energy-pivot", imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=60" },
          { title: "Managing Diversified Portfolios: Best Practices for Conglomerate Leadership", description: "How cross-subsidiary resources and leadership alignment drive growth in multi-sector groups.", badge: "Management", url: "/site/leons-group/blog/conglomerate-portfolio-management", imageUrl: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=800&auto=format&fit=crop&q=60" }
        ]
      })
    },
    {
      type: "cta",
      order: 6,
      settings: JSON.stringify({
        heading: "Shape the Future of Technology & Infrastructure",
        subheading: "PARTNER WITH LEONS GROUP",
        description: "Explore investment opportunities, coordinate custom subsidiary contracts, or schedule consultation with our executive office.",
        buttons: [{ label: "Contact HQ relations", url: "/site/leons-group/contact", style: "primary" }, { label: "Explore Subsidiary Sites", url: "#services", style: "outline" }],
      }),
    },
  ]);

  // Promoter Bio Page
  await createSections(lgPromoter.id, [
    {
      type: "about",
      order: 0,
      settings: JSON.stringify({
        heading: "Dr. Leon A. Sterling",
        subheading: "FOUNDER & MANAGING DIRECTOR",
        description: "A visionary industrialist, technologist, and philanthropist, Dr. Leon A. Sterling has spent three decades pioneering corporate integrations that address global developmental challenges.",
        richText: `
          <p class="text-muted">Dr. Sterling holds a Ph.D. in Semiconductor Physics and has authored over 40 patents in clean energy transmission and automated controls. Under his exceptional leadership, Leons Group has scaled to serve over 15 countries.</p>
          <blockquote class="border-start border-warning border-3 ps-3 fst-italic my-4 text-warning">
            "Industrial excellence is meaningless unless it addresses human sustainability and builds resilient foundations for our descendants."
          </blockquote>
          <p class="text-muted">Dr. Sterling also serves as a strategic advisor to international energy councils and sponsors seven educational research foundations globally.</p>
        `,
        imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&auto=format&fit=crop&q=80",
        imageAlt: "Dr. Leon A. Sterling",
        layout: "left",
      }),
    },
    {
      type: "timeline",
      order: 1,
      settings: JSON.stringify({
        heading: "A Legacy of Innovation",
        subheading: "MILESTONES",
        timeline: [
          { year: "1998", title: "Leons Consulting Established", description: "Began as a precision industrial engineering consultancy in automated system design." },
          { year: "2006", title: "Pivoting to Clean Energy", description: "Launched Crudex Controls Division, completing our first 10MW solar installation." },
          { year: "2014", title: "Healthcare Diversification", description: "Acquired Peg-IT Healthcare, integrating cutting-edge patient diagnostic equipment." },
          { year: "2022", title: "Conglomerate Integration", description: "Consolidated all operations under Leons Group, expanding global headquarters." },
        ],
      }),
    },
  ]);

  // Vision & Mission Page
  await createSections(lgVision.id, [
    {
      type: "hero",
      order: 0,
      settings: JSON.stringify({
        heading: "Pioneering Sustainable Industry Standards",
        subheading: "VISION & MISSION",
        description: "We align industrial progress with long-term ecological balance and ethical values.",
        layout: "centered",
        bgColor: "#0f172a",
        textColor: "#ffffff",
      }),
    },
    {
      type: "features",
      order: 1,
      settings: JSON.stringify({
        heading: "Our Strategic Pillars",
        subheading: "CORE CORPORATE VALUES",
        columns: 3,
        items: [
          { id: "1", icon: "🌱", title: "Ecological Balance", description: "Minimizing carbon footprint across all manufacturing, PCB fabrication, and engineering plants." },
          { id: "2", icon: "🤝", title: "Ethical Integration", description: "Honoring global compliance, strict vendor quality standards, and deep mutual trust." },
          { id: "3", icon: "💡", title: "Pioneering Tech", description: "Relentless R&D in healthcare diagnostics, solar materials, and precision circuit boards." },
        ],
      }),
    },
  ]);

  // Energy Division Page
  await createSections(lgEnergy.id, [
    {
      type: "about",
      order: 0,
      settings: JSON.stringify({
        heading: "Leons Group Energy Division",
        subheading: "RENEWABLE RESOURCE INFRASTRUCTURES",
        description: "Our energy sector focuses on clean power generation, industrial solar EPC grids, smart wind systems, and utility-scale battery integration.",
        imageUrl: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800&auto=format&fit=crop&q=80",
        layout: "right",
        buttons: [{ label: "Visit Crudex Controls Website", url: "/site/crudex-controls", style: "primary" }],
      }),
    },
    {
      type: "icon-grid",
      order: 1,
      settings: JSON.stringify({
        heading: "Our Energy Capabilities",
        subheading: "OPERATIONAL STRENGTHS",
        columns: 4,
        items: [
          { id: "1", icon: "☀️", title: "Solar Engineering" },
          { id: "2", icon: "🌬️", title: "Wind Power Systems" },
          { id: "3", icon: "🔋", title: "Lithium Energy Storage" },
          { id: "4", icon: "🔌", title: "Smart Grid Systems" },
        ],
      }),
    },
  ]);

  // Contact Page
  await createSections(lgContact.id, [
    {
      type: "contact-form",
      order: 0,
      settings: JSON.stringify({
        heading: "Get In Touch With Leons Group",
        subheading: "CORPORATE INQUIRIES",
        description: "Reach out to our investor relations, corporate strategy, or subsidiary coordination offices.",
        formId: lgContactForm.id,
        contactInfo: [
          { icon: "📍", label: "Global HQ", value: "Leon Tower, 45 Financial Boulevard, London" },
          { icon: "📞", label: "Phone", value: "+44 (0) 20 7946 0885" },
          { icon: "📧", label: "General Email", value: "relations@leonsgroup.com" },
        ],
      }),
    },
  ]);

  // Menu Seeding
  const lgMenu = await prisma.menu.create({
    data: {
      websiteId: leonsGroup.id,
      name: "Main Menu",
      type: "header",
      status: "active",
    },
  });

  await prisma.menuItem.create({ data: { menuId: lgMenu.id, label: "Home", url: "/site/leons-group", order: 0 } });
  await prisma.menuItem.create({ data: { menuId: lgMenu.id, label: "About Promoter", url: "/site/leons-group/promoter", order: 1 } });
  await prisma.menuItem.create({ data: { menuId: lgMenu.id, label: "Vision & Mission", url: "/site/leons-group/vision", order: 2 } });
  await prisma.menuItem.create({ data: { menuId: lgMenu.id, label: "Energy Division", url: "/site/leons-group/energy", order: 3 } });
  await addOurCompaniesDropdown(lgMenu.id, 4);
  await prisma.menuItem.create({ data: { menuId: lgMenu.id, label: "Blog", url: "/site/leons-group/blog", order: 5 } });
  await prisma.menuItem.create({ data: { menuId: lgMenu.id, label: "Contact Us", url: "/site/leons-group/contact", order: 6 } });

  await prisma.menu.create({
    data: {
      websiteId: leonsGroup.id,
      name: "Group Legal Footer",
      type: "footer",
      status: "active",
      items: {
        create: [
          { label: "About Us", url: "/site/leons-group/about", order: 0 },
          { label: "Vision", url: "/site/leons-group/vision", order: 1 },
          { label: "Contact HQ", url: "/site/leons-group/contact", order: 2 },
        ],
      },
    },
  });

  console.log("✅ 1. Leons Group Website seeded.");

  // ---------------------------------------------------------------------------
  // 2. CRUDEX CONTROLS WEBSITE
  // ---------------------------------------------------------------------------
  console.log("🔌 Seeding 2. Crudex Controls Website...");
  const crudexControls = await prisma.website.create({
    data: {
      tenantId: tenant.id,
      name: "Crudex Controls",
      slug: "crudex-controls",
      businessType: "energy",
      status: "active",
    },
  });

  await prisma.websiteBranding.create({
    data: {
      websiteId: crudexControls.id,
      logoUrl: "/images/crudex-logo.svg",
      logoAlt: "Crudex Controls Logo",
      faviconUrl: "/images/crudex-logo.svg",
      primaryColor: "#112347", // Deep Navy
      secondaryColor: "#ffffff", // White
      accentColor: "#f9580e", // Orange
      fontHeading: "Outfit",
      fontBody: "Inter",
      headerBg: "#ffffff",
      footerBg: "#112347",
      footerText: "#9ca3af",
    },
  });

  const ccHome = await createPage(crudexControls.id, tenant.id, "Home", "home");
  const ccAbout = await createPage(crudexControls.id, tenant.id, "About Us", "about");
  const ccSoftware = await createPage(crudexControls.id, tenant.id, "Software", "software");
  const ccServices = await createPage(crudexControls.id, tenant.id, "Services", "services");
  const ccResources = await createPage(crudexControls.id, tenant.id, "Resources", "resources");
  const ccContact = await createPage(crudexControls.id, tenant.id, "Contact Us", "contact");

  // Forms
  const ccContactForm = await prisma.form.create({
    data: {
      websiteId: crudexControls.id,
      tenantId: tenant.id,
      name: "Crudex Contact Form",
      slug: "contact",
      submitMessage: "Thank you for contacting Crudex Controls.",
      status: "active",
      fields: {
        create: [
          { name: "name", label: "Full Name", type: "text", required: true, order: 0 },
          { name: "email", label: "Email", type: "email", required: true, order: 1 },
          { name: "message", label: "Message", type: "textarea", required: true, order: 2 },
        ],
      },
    },
  });

  // Home Page sections
  await createSections(ccHome.id, [
    {
      type: "hero",
      order: 0,
      settings: JSON.stringify({
        subheading: "ENGINEERING • ENERGY • AUTOMATION",
        heading: "ENGINEERING STRENGTH FOR TOMORROW'S INDUSTRY",
        description: "Delivering dependable, high-performance dispensing systems, solar engineering, and industrial automation solutions built for the long haul.",
        layout: "split",
        imageUrl: "/images/crudex-about-hero.png",
        imageAlt: "Crudex CNC machine cutting metal",
        videoUrl: "https://videocdn.cdnpk.net/videos/e5f88f6e-651a-59dc-ac62-9b7af8a021a9/horizontal/previews/clear/large.mp4?token=exp=1780479703~hmac=747ca2548c317c196d5428f436bc163cdee369627114cd23536703de033e5393",
        buttons: [
          { label: "Explore Services", url: "/site/crudex-controls/services", style: "primary" },
          { label: "Contact Us", url: "/site/crudex-controls/contact", style: "outline" }
        ],
        stats: [
          { value: "15+", suffix: " Yrs", label: "Total Experience" },
          { value: "500+", suffix: "", label: "Installations" },
          { value: "100%", suffix: "", label: "Service Network" }
        ],
        videoOverlayLabel: "WATCH VIDEO"
      })
    },
    {
      type: "features",
      order: 1,
      settings: JSON.stringify({
        subheading: "WHY CRUDEX CONTROLS",
        heading: "BUILT ON STRENGTH. DRIVEN BY EXCELLENCE.",
        description: "We pride ourselves on our engineering pedigree, strict quality assurance, and unwavering commitment to client satisfaction.",
        columns: 3,
        imageUrl: "/images/work-ethics.png",
        items: [
          { title: "Pioneering Technologies", description: "Relentless R&D in solar controllers, embedded systems, and telemetry boards.", icon: "fa-microchip" },
          { title: "Advanced Telemetry", description: "Real-time remote diagnostics and alarm logs keeping you fully informed.", icon: "fa-satellite-dish" },
          { title: "Robust System Design", description: "Built for heavy industrial environments and extreme operational demands.", icon: "fa-cubes" },
          { title: "Certified Quality Standards", description: "ISO 9001, CE, and GAMP-5 compliance for maximum dependability.", icon: "fa-award" },
          { title: "Expert Engineering", description: "Dedicated team of designers and support technicians with decades of combined experience.", icon: "fa-user-gear" },
          { title: "Global Delivery & Commissioning", description: "Seamless shipping, onsite installation, and SAT validation protocols.", icon: "fa-earth-americas" }
        ]
      })
    },
    {
      type: "services",
      order: 2,
      settings: JSON.stringify({
        subheading: "OUR SERVICES",
        heading: "COMPREHENSIVE INDUSTRIAL SOLUTIONS",
        description: "A complete suite of engineering, procurement, and construction services tailored to modern industrial requirements.",
        columns: 3,
        items: [
          {
            title: "Fuel & Conventional Energy",
            description: "High-accuracy fuel dispensing systems, retail automation software, and tank monitoring equipment designed for maximum reliability.",
            imageUrl: "/images/crudex-hero.png",
            accent: "orange",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "Renewable Energy Systems",
            description: "Advanced bifacial solar panels, three-phase hybrid inverters, MPPT solar charge controllers, and customized battery energy storage systems.",
            imageUrl: "/images/crudex-factory.png",
            accent: "green",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "Industrial Automation & IoT",
            description: "State-of-the-art PLC panels, custom SCADA visualization, and cloud-based IoT dashboards for real-time remote system analytics.",
            imageUrl: "/images/work-ethics.png",
            accent: "dark",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "Power Transmission & Distribution",
            description: "High-performance power transformers, medium voltage switchgear, protection panels, and distribution accessories built to international standards.",
            imageUrl: "/images/crudex-about-hero.png",
            accent: "orange",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "EV Charging Solutions",
            description: "Sleek, high-efficiency AC and DC fast chargers for commercial, industrial, and public networks, with integrated billing and telemetry.",
            imageUrl: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=800",
            accent: "green",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "Custom Fabrication & OEM",
            description: "Precision sheet metal fabrication, custom enclosures, and electronics assembly tailored to specific operational requirements.",
            imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800",
            accent: "dark",
            url: "/site/crudex-controls/contact"
          }
        ],
        bannerText: "Need a custom solution for your facility? Talk to our experts",
        bannerBtnLabel: "CONTACT AN EXPERT",
        bannerBtnUrl: "/site/crudex-controls/contact"
      })
    },
    {
      type: "stats",
      order: 3,
      settings: JSON.stringify({
        stats: [
          { label: "ISO 9001:2015 CERTIFIED", value: "", suffix: "" },
          { label: "15+ YEARS OF EXPERTISE", value: "", suffix: "" },
          { label: "SUSTAINABLE ENGINEERING", value: "", suffix: "" }
        ]
      })
    },
    {
      type: "cards",
      order: 4,
      settings: JSON.stringify({
        subheading: "DELIVERED RESULTS THAT MATTER",
        heading: "FEATURED CASE STUDIES",
        columns: 2,
        items: [
          { title: "10MW Industrial Solar Farm", description: "Full EPC execution of a utility-scale solar grid featuring bifacial panels and hybrid inverter systems.", imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800", badge: "SOLAR", url: "#" },
          { title: "Fuel Retail Automation", description: "Deployment of smart dispensers and cloud telemetry across a 150-station retail network.", imageUrl: "/images/crudex-hero.png", badge: "RETAIL", url: "#" },
          { title: "Pharma Batch Control System", description: "GAMP-5 compliant PLC/SCADA integration for a high-precision chemical formulation plant.", imageUrl: "https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=800", badge: "AUTOMATION", url: "#" },
          { title: "Offshore Wind Telemetry", description: "Real-time vibration and temperature telemetry monitors deployed across deepwater wind turbines.", imageUrl: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800", badge: "TELEMETRY", url: "#" }
        ],
        logos: [
          { name: "Siemens", imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200" },
          { name: "Rockwell Automation", imageUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200" },
          { name: "Schneider Electric", imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200" },
          { name: "ABB", imageUrl: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=200" }
        ]
      })
    },
    {
      type: "blog-list",
      order: 5,
      settings: JSON.stringify({
        subheading: "LATEST INSIGHTS & KNOWLEDGE",
        heading: "LATEST INSIGHTS & KNOWLEDGE",
        items: [
          { title: "The Strategic Pivoting of Conglomerates to Clean Energy", description: "As ecological regulations tighten, leading industrial groups are restructuring assets into decentralized grid architectures.", badge: "STRATEGY", url: "/site/crudex-controls/blog", imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800" },
          { title: "IoT Integrations in Legacy Fuel Dispenser Networks", description: "Connecting legacy retail systems to cloud analytics platforms for real-time loss prevention and flow control.", badge: "TECHNOLOGY", url: "/site/crudex-controls/blog", imageUrl: "/images/crudex-hero.png" },
          { title: "Ensuring GAMP-5 Compliance in Automation Projects", description: "Best practices for software validation, audit logs, and alarm management in pharmaceutical automation.", badge: "MANAGEMENT", url: "/site/crudex-controls/blog", imageUrl: "https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=800" }
        ]
      })
    },
    {
      type: "testimonials",
      order: 6,
      settings: JSON.stringify({
        subheading: "WHAT OUR CLIENTS SAY",
        heading: "WHAT OUR CLIENTS SAY",
        centerImageUrl: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800",
        testimonials: [
          { name: "Sir Richard Vance", role: "Director of Infrastructure", company: "Metro Corp", quote: "The strategic governance and clean product delivery from Crudex Controls enabled our massive transition to renewable energy flawlessly.", rating: 5, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100" },
          { name: "Dr. Elena Rostova", role: "Chief of Radiology", company: "St. Jude Clinic", quote: "Their automation panels and real-time SCADA tracking transformed our operational efficiency. Highly recommend their engineering team.", rating: 5, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" }
        ]
      })
    },
    {
      type: "faq",
      order: 7,
      settings: JSON.stringify({
        subheading: "FREQUENTLY ASKED QUESTIONS",
        heading: "FREQUENTLY ASKED QUESTIONS",
        imageUrl: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800",
        faqs: [
          { question: "What industries do you serve?", answer: "We serve oil & gas, conventional fuel retail, renewable energy (solar & wind), pharmaceutical manufacturing, automotive, and power distribution sectors." },
          { question: "What is your typical project timeline?", answer: "Depending on scope, small automation panels take 2-4 weeks, while utility-scale solar EPC or network-wide fuel automation projects range from 3 to 6 months." },
          { question: "Do you provide customized OEM designs?", answer: "Yes, we have an in-house electronics R&D and metal fabrication facility to design and construct custom enclosures, controller boards, and panels to your exact specs." },
          { question: "What certification standards do you follow?", answer: "Our panels are CE, UL, and ISO 9001 certified. For pharmaceutical controls, we adhere strictly to GAMP-5 and FDA 21 CFR Part 11 standards." },
          { question: "Do you offer post-installation maintenance?", answer: "We provide comprehensive 24/7 support, SLA-backed maintenance, and cloud telemetry monitoring for immediate diagnostic troubleshooting." }
        ]
      })
    },
    {
      type: "cta",
      order: 8,
      settings: JSON.stringify({
        heading: "LET'S BUILD SOMETHING STRONG TOGETHER",
        description: "Whether you need turnkey solar engineering, advanced fuel retail systems, or custom automation panels, our team is ready to deliver.",
        imageUrl: "/images/crudex-factory.png",
        buttons: [
          { label: "GET IN TOUCH", url: "/site/crudex-controls/contact", style: "primary" }
        ]
      })
    }
  ]);

  // About Us Page sections
  await createSections(ccAbout.id, [
    {
      type: "about",
      order: 0,
      settings: JSON.stringify({
        subheading: "DRIVEN BY PRECISION. BUILT FOR PERFORMANCE.",
        heading: "Expertise in Every Service We Offer",
        description: "We combine precision electronics manufacturing, advanced software, and robust mechanical structures under one integrated ecosystem to deliver unparalleled industrial systems.",
        rating: 5,
        satisfactionRate: "99%",
        satisfactionLabel: "Satisfaction Rate",
        buttons: [
          { label: "Download Profile", url: "#", style: "primary" }
        ],
        imageUrl: "/images/crudex-hero.png",
        imageAlt: "Engineers blueprint",
        layout: "driven-by",
        visionTitle: "VISION",
        visionText: "To be a trusted technology partner in energy and automation, driving sustainable industrial growth.",
        missionTitle: "MISSION",
        missionText: "To design and manufacture efficient, high-accuracy systems that optimize operations for our clients."
      })
    },
    {
      type: "features",
      order: 1,
      settings: JSON.stringify({
        subheading: "WHY CRUDEX CONTROLS",
        heading: "BUILT ON STRENGTH. DRIVEN BY EXCELLENCE.",
        description: "We pride ourselves on our engineering pedigree, strict quality assurance, and unwavering commitment to client satisfaction.",
        columns: 3,
        imageUrl: "/images/work-ethics.png",
        items: [
          { title: "Pioneering Technologies", description: "Relentless R&D in solar controllers, embedded systems, and telemetry boards.", icon: "fa-microchip" },
          { title: "Advanced Telemetry", description: "Real-time remote diagnostics and alarm logs keeping you fully informed.", icon: "fa-satellite-dish" },
          { title: "Robust System Design", description: "Built for heavy industrial environments and extreme operational demands.", icon: "fa-cubes" },
          { title: "Certified Quality Standards", description: "ISO 9001, CE, and GAMP-5 compliance for maximum dependability.", icon: "fa-award" },
          { title: "Expert Engineering", description: "Dedicated team of designers and support technicians with decades of combined experience.", icon: "fa-user-gear" },
          { title: "Global Delivery & Commissioning", description: "Seamless shipping, onsite installation, and SAT validation protocols.", icon: "fa-earth-americas" }
        ]
      })
    }
  ]);

  // Software Page sections
  await createSections(ccSoftware.id, [
    {
      type: "about",
      order: 0,
      settings: JSON.stringify({
        subheading: "INTELLIGENT SOFTWARE PLATFORMS",
        heading: "REMOTELY MANAGE, ANALYZE & OPTIMIZE",
        description: "We develop enterprise-grade software to monitor and control your industrial assets in real time. Our cloud-based analytics, SCADA visualization, and mobile telemetry interfaces keep your operations running at peak efficiency.",
        imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
        imageAlt: "Crudex Telemetry Dashboard",
        layout: "software",
        features: [
          "Real-Time SCADA Control",
          "Cloud IoT Telemetry",
          "Automated Alarm Systems",
          "Loss Prevention Analytics"
        ],
        buttons: [
          { label: "Request Software Demo", url: "/site/crudex-controls/contact", style: "primary" }
        ]
      })
    }
  ]);

  // Services Page sections
  await createSections(ccServices.id, [
    {
      type: "services",
      order: 0,
      settings: JSON.stringify({
        subheading: "OUR SERVICES",
        heading: "COMPREHENSIVE INDUSTRIAL SOLUTIONS",
        description: "A complete suite of engineering, procurement, and construction services tailored to modern industrial requirements.",
        columns: 3,
        items: [
          {
            title: "Fuel & Conventional Energy",
            description: "High-accuracy fuel dispensing systems, retail automation software, and tank monitoring equipment designed for maximum reliability.",
            imageUrl: "/images/crudex-hero.png",
            accent: "orange",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "Renewable Energy Systems",
            description: "Advanced bifacial solar panels, three-phase hybrid inverters, MPPT solar charge controllers, and customized battery energy storage systems.",
            imageUrl: "/images/crudex-factory.png",
            accent: "green",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "Industrial Automation & IoT",
            description: "State-of-the-art PLC panels, custom SCADA visualization, and cloud-based IoT dashboards for real-time remote system analytics.",
            imageUrl: "/images/work-ethics.png",
            accent: "dark",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "Power Transmission & Distribution",
            description: "High-performance power transformers, medium voltage switchgear, protection panels, and distribution accessories built to international standards.",
            imageUrl: "/images/crudex-about-hero.png",
            accent: "orange",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "EV Charging Solutions",
            description: "Sleek, high-efficiency AC and DC fast chargers for commercial, industrial, and public networks, with integrated billing and telemetry.",
            imageUrl: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=800",
            accent: "green",
            url: "/site/crudex-controls/contact"
          },
          {
            title: "Custom Fabrication & OEM",
            description: "Precision sheet metal fabrication, custom enclosures, and electronics assembly tailored to specific operational requirements.",
            imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800",
            accent: "dark",
            url: "/site/crudex-controls/contact"
          }
        ],
        bannerText: "Need a custom solution for your facility? Talk to our experts",
        bannerBtnLabel: "CONTACT AN EXPERT",
        bannerBtnUrl: "/site/crudex-controls/contact"
      })
    },
    {
      type: "cards",
      order: 1,
      settings: JSON.stringify({
        subheading: "DELIVERED RESULTS THAT MATTER",
        heading: "DELIVERING RESULTS THAT MATTER",
        columns: 2,
        items: [
          { title: "10MW Industrial Solar Farm", description: "Full EPC execution of a utility-scale solar grid featuring bifacial panels and hybrid inverter systems.", imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800", badge: "SOLAR", url: "#" },
          { title: "Fuel Retail Automation", description: "Deployment of smart dispensers and cloud telemetry across a 150-station retail network.", imageUrl: "/images/crudex-hero.png", badge: "RETAIL", url: "#" },
          { title: "Pharma Batch Control System", description: "GAMP-5 compliant PLC/SCADA integration for a high-precision chemical formulation plant.", imageUrl: "https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=800", badge: "AUTOMATION", url: "#" },
          { title: "Offshore Wind Telemetry", description: "Real-time vibration and temperature telemetry monitors deployed across deepwater wind turbines.", imageUrl: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800", badge: "TELEMETRY", url: "#" }
        ],
        logos: [
          { name: "Siemens", imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200" },
          { name: "Rockwell Automation", imageUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200" },
          { name: "Schneider Electric", imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200" },
          { name: "ABB", imageUrl: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=200" }
        ]
      })
    }
  ]);

  // Resources Page sections
  await createSections(ccResources.id, [
    {
      type: "faq",
      order: 0,
      settings: JSON.stringify({
        subheading: "GOT QUESTIONS? WE'VE GOT ANSWERS.",
        heading: "GOT QUESTIONS? WE'VE GOT ANSWERS.",
        imageUrl: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800",
        faqs: [
          { question: "What industries do you serve?", answer: "We serve oil & gas, conventional fuel retail, renewable energy (solar & wind), pharmaceutical manufacturing, automotive, and power distribution sectors." },
          { question: "What is your typical project timeline?", answer: "Depending on scope, small automation panels take 2-4 weeks, while utility-scale solar EPC or network-wide fuel automation projects range from 3 to 6 months." },
          { question: "Do you provide customized OEM designs?", answer: "Yes, we have an in-house electronics R&D and metal fabrication facility to design and construct custom enclosures, controller boards, and panels to your exact specs." },
          { question: "What certification standards do you follow?", answer: "Our panels are CE, UL, and ISO 9001 certified. For pharmaceutical controls, we adhere strictly to GAMP-5 and FDA 21 CFR Part 11 standards." },
          { question: "Do you offer post-installation maintenance?", answer: "We provide comprehensive 24/7 support, SLA-backed maintenance, and cloud telemetry monitoring for immediate diagnostic troubleshooting." }
        ]
      })
    },
    {
      type: "blog-list",
      order: 1,
      settings: JSON.stringify({
        subheading: "INSIGHTS, TRENDS & INDUSTRY KNOWLEDGE",
        heading: "INSIGHTS, TRENDS & INDUSTRY KNOWLEDGE",
        items: [
          { title: "The Strategic Pivoting of Conglomerates to Clean Energy", description: "As ecological regulations tighten, leading industrial groups are restructuring assets into decentralized grid architectures.", badge: "STRATEGY", url: "#", imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800" },
          { title: "IoT Integrations in Legacy Fuel Dispenser Networks", description: "Connecting legacy retail systems to cloud analytics platforms for real-time loss prevention and flow control.", badge: "TECHNOLOGY", url: "#", imageUrl: "/images/crudex-hero.png" },
          { title: "Ensuring GAMP-5 Compliance in Automation Projects", description: "Best practices for software validation, audit logs, and alarm management in pharmaceutical automation.", badge: "MANAGEMENT", url: "#", imageUrl: "https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=800" }
        ]
      })
    }
  ]);

  // Contact Us Page sections
  await createSections(ccContact.id, [
    {
      type: "contact-form",
      order: 0,
      settings: JSON.stringify({
        heading: "Get In Touch With Us",
        subheading: "CONTACT US",
        description: "Have a question or need a quote? Reach out to our team of experts.",
        formId: ccContactForm.id,
      })
    }
  ]);

  // Products for Crudex
  await prisma.product.createMany({
    data: [
      {
        websiteId: crudexControls.id,
        tenantId: tenant.id,
        name: "Crudex Helios Bifacial Solar Panel",
        slug: "helios-bifacial-panel",
        description: "Next-generation 550W bifacial N-type monocrystalline solar modules with up to 22.8% conversion efficiency.",
        price: 185.00,
        images: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800",
        status: "active"
      },
      {
        websiteId: crudexControls.id,
        tenantId: tenant.id,
        name: "Crudex Synchro-3 Phase Hybrid Inverter",
        slug: "synchro-hybrid-inverter",
        description: "Utility-grade 100kW three-phase hybrid inverter with multi-MPPT tracking.",
        price: 4950.00,
        images: "https://images.unsplash.com/photo-1620038650424-8f47abb2a6c6?w=800",
        status: "active"
      }
    ]
  });

  // Jobs for Crudex
  await prisma.job.createMany({
    data: [
      {
        websiteId: crudexControls.id,
        tenantId: tenant.id,
        title: "Senior Solar Design Engineer",
        slug: "senior-solar-design-engineer",
        type: "full-time",
        department: "Engineering",
        location: "London Office (Hybrid)",
        description: "<p>We are seeking an experienced Design Engineer to oversee massive 5MW+ commercial solar and utility grid layouts.</p>",
        requirements: "<p>5+ years experience in AutoCAD/PVSyst, strong familiarity with UK grid regulations, and a B.Sc. in Electrical/Renewable Engineering.</p>",
        status: "active",
      }
    ]
  });

  // Menus
  const ccMenu = await prisma.menu.create({
    data: {
      websiteId: crudexControls.id,
      name: "Crudex Header",
      type: "header",
      status: "active",
    },
  });

  await prisma.menuItem.create({ data: { menuId: ccMenu.id, label: "Home", url: "/site/crudex-controls", order: 0 } });
  await prisma.menuItem.create({ data: { menuId: ccMenu.id, label: "About Us", url: "/site/crudex-controls/about", order: 1 } });
  await prisma.menuItem.create({ data: { menuId: ccMenu.id, label: "Products & Solutions", url: "/site/crudex-controls/products", order: 2 } });
  await prisma.menuItem.create({ data: { menuId: ccMenu.id, label: "Software", url: "/site/crudex-controls/software", order: 3 } });
  await prisma.menuItem.create({ data: { menuId: ccMenu.id, label: "Services", url: "/site/crudex-controls/services", order: 4 } });
  await prisma.menuItem.create({ data: { menuId: ccMenu.id, label: "Resources", url: "/site/crudex-controls/resources", order: 5 } });
  await prisma.menuItem.create({ data: { menuId: ccMenu.id, label: "Blogs", url: "/site/crudex-controls/blog", order: 6 } });
  await prisma.menuItem.create({ data: { menuId: ccMenu.id, label: "Contact Us", url: "/site/crudex-controls/contact", order: 7 } });

  console.log("✅ 2. Crudex Controls Website seeded.");

  // ---------------------------------------------------------------------------
  // 3. LEONS INTEGRATION WEBSITE
  // ---------------------------------------------------------------------------
  console.log("⚙️ Seeding 3. Leons Integration...");
  const leonsIntegration = await prisma.website.create({
    data: {
      tenantId: tenant.id,
      name: "Leons Integration",
      slug: "leons-integration",
      businessType: "automation",
      status: "active",
    },
  });

  await prisma.websiteBranding.create({
    data: {
      websiteId: leonsIntegration.id,
      primaryColor: "#1d4ed8", // Royal Blue
      secondaryColor: "#0f172a", // Dark Charcoal
      accentColor: "#374151", // Dark Grey
      fontHeading: "Inter",
      fontBody: "Inter",
      headerBg: "rgba(30,41,59,0.96)",
      footerBg: "#0f172a",
      footerText: "#94a3b8",
      footerCopyright: "© 2026 Leons Integration. Precision automated controls and OEM supply.",
      socialLinks: JSON.stringify({ linkedin: "https://linkedin.com", whatsapp: "+919999966666" }),
    },
  });

  const liHome = await createPage(leonsIntegration.id, tenant.id, "Home", "home");
  const liProjects = await createPage(leonsIntegration.id, tenant.id, "Projects", "projects");
  const liOems = await createPage(leonsIntegration.id, tenant.id, "OEMs & Partners", "oems");

  // Home Page sections (Rich Integration homepage)
  await createSections(liHome.id, [
    {
      type: "hero",
      order: 0,
      settings: JSON.stringify({
        heading: "Automated Control Systems & OEM Assemblies",
        subheading: "LEONS INTEGRATION",
        description: "Custom control panel designs, industrial PLC programming, SCADA infrastructures, and qualified hardware assemblies.",
        layout: "split",
        imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80",
        buttons: [{ label: "Project Portfolio", url: "/site/leons-integration/projects", style: "primary" }, { label: "Our OEM Partners", url: "/site/leons-integration/oems", style: "outline" }],
      }),
    },
    {
      type: "about",
      order: 1,
      settings: JSON.stringify({
        heading: "Industrial Automation Engineering at Scale",
        subheading: "CAPABILITIES OVERVIEW",
        description: "Leons Integration engineers industrial automated hardware systems, specializing in PLC software development and certified GAMP-5 pharmaceutical controls.",
        imageUrl: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80",
        layout: "left",
        richText: "<p class='text-muted'>We offer complete layout drafting, electrical panel assemblies, sensor wiring, system FAT/SAT validation, and integration with top-tier control manufacturers.</p>"
      })
    },
    {
      type: "services",
      order: 2,
      settings: JSON.stringify({
        heading: "Our Operational Areas",
        subheading: "ENGINEERING SERVICES",
        columns: 3,
        items: [
          { id: "1", icon: "🖥️", title: "PLC Programming", description: "Logic programming for Allen Bradley, Siemens S7, and Modicon controllers." },
          { id: "2", icon: "⚙️", title: "Panel Assembly", description: "Certified assembly of industrial control panels, motor control centers (MCC), and VFD panels." },
          { id: "3", icon: "📊", title: "SCADA & HMI Design", description: "Dynamic visualization grids, trace alarm logs, and real-time database integrations." }
        ]
      })
    },
    {
      type: "stats",
      order: 3,
      settings: JSON.stringify({
        heading: "Operations & Quality",
        subheading: "BY THE NUMBERS",
        bgColor: "#1e293b",
        textColor: "#ffffff",
        stats: [
          { value: "1500", suffix: "+", label: "Panels Commissioned" },
          { value: "99", suffix: ".9%", label: "Automation Uptime" },
          { value: "100", suffix: "%", label: "FAT Passed First Run" }
        ]
      })
    },
    {
      type: "logo-bar",
      order: 4,
      settings: JSON.stringify({
        heading: "Our Certified Integration Standards",
        logos: [
          { name: "Siemens Partner", imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80" },
          { name: "Rockwell Automation", imageUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&auto=format&fit=crop&q=80" },
          { name: "Schneider Partner", imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&auto=format&fit=crop&q=80" }
        ]
      })
    },
    {
      type: "blog-list",
      order: 5,
      settings: JSON.stringify({
        heading: "Automation & Controls Blog",
        subheading: "INTEGRATION NEWS",
        items: [
          { title: "Industry 4.0: Integrating IoT in Legacy SMT Lines", description: "How real-time sensor grids and edge gateways connect legacy manufacturing hardware to modern analytics.", badge: "IoT", url: "/site/leons-integration/blog/industry-4-iot-smt", imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60" },
          { title: "GAMP-5 Compliance: Validation Roadmaps for Pharma Automation", description: "A deep dive into GAMP-5 protocols, alarm audit tracking, and software validation logs for FDA approval.", badge: "Pharma Validation", url: "/site/leons-integration/blog/gamp-5-pharma-validation", imageUrl: "https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=800&auto=format&fit=crop&q=60" }
        ]
      })
    },
    {
      type: "cta",
      order: 6,
      settings: JSON.stringify({
        heading: "Consult our Controls Architect",
        subheading: "CUSTOM CONTROL SOLUTIONS",
        description: "Submit your industrial process parameters for a full feasibility layout study and panel assembly quote.",
        buttons: [{ label: "Request Systems Inquiry", url: "/site/leons-integration/contact", style: "primary" }]
      })
    }
  ]);

  // Projects
  await createSections(liProjects.id, [
    {
      type: "cards",
      order: 0,
      settings: JSON.stringify({
        heading: "Delivered Automations Portfolio",
        subheading: "CASE STUDIES",
        columns: 3,
        items: [
          { id: "1", title: "Automotive Paint SCADA", description: "Designed full paint-shop automated control panels and SCADA logs for a tier-1 auto manufacturer.", badge: "SCADA & PLC", imageUrl: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80" },
          { id: "2", title: "Pharmaceutical Batching Panel", description: "GAMP-5 compliant formulation panels with robust database trace audit controls.", badge: "FDA Compliant", imageUrl: "https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=600&auto=format&fit=crop&q=80" },
        ],
      }),
    },
  ]);

  // OEMs
  await createSections(liOems.id, [
    {
      type: "logo-bar",
      order: 0,
      settings: JSON.stringify({
        heading: "Our Certified OEM Integrations",
        logos: [
          { name: "Siemens Solution Partner", imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80" },
          { name: "Rockwell Automation Integration", imageUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&auto=format&fit=crop&q=80" },
          { name: "Schneider Electric Partner", imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&auto=format&fit=crop&q=80" },
        ],
      }),
    },
  ]);

  const liMenu = await prisma.menu.create({
    data: {
      websiteId: leonsIntegration.id,
      name: "LI Header",
      type: "header",
      status: "active",
    },
  });

  await prisma.menuItem.create({ data: { menuId: liMenu.id, label: "Home", url: "/site/leons-integration", order: 0 } });
  await prisma.menuItem.create({ data: { menuId: liMenu.id, label: "Projects", url: "/site/leons-integration/projects", order: 1 } });
  await prisma.menuItem.create({ data: { menuId: liMenu.id, label: "OEM Partners", url: "/site/leons-integration/oems", order: 2 } });
  await addOurCompaniesDropdown(liMenu.id, 3);
  await prisma.menuItem.create({ data: { menuId: liMenu.id, label: "Blog", url: "/site/leons-integration/blog", order: 4 } });

  console.log("✅ 3. Leons Integration seeded.");

  // ---------------------------------------------------------------------------
  // 4. PEG-IT HEALTHCARE WEBSITE
  // ---------------------------------------------------------------------------
  console.log("🩺 Seeding 4. Peg-IT Healthcare...");
  const pegItHealthcare = await prisma.website.create({
    data: {
      tenantId: tenant.id,
      name: "Peg-IT Healthcare",
      slug: "peg-it-healthcare",
      businessType: "healthcare",
      status: "active",
    },
  });

  await prisma.websiteBranding.create({
    data: {
      websiteId: pegItHealthcare.id,
      primaryColor: "#0284c7", // Medical Blue
      secondaryColor: "#0369a1", // Dark Blue
      accentColor: "#0d9488", // Teal
      fontHeading: "Sora",
      fontBody: "Inter",
      headerBg: "rgba(13,148,136,0.96)",
      footerBg: "#115e59",
      footerCopyright: "© 2026 Peg-IT Healthcare. High-precision clinical machinery and diagnostic diagnostics.",
      socialLinks: JSON.stringify({ linkedin: "https://linkedin.com", whatsapp: "+919999955555" }),
    },
  });

  const phHome = await createPage(pegItHealthcare.id, tenant.id, "Home", "home");
  const phContact = await createPage(pegItHealthcare.id, tenant.id, "Contact Us", "contact");

  // Home Page sections (Rich Healthcare homepage)
  await createSections(phHome.id, [
    {
      type: "hero",
      order: 0,
      settings: JSON.stringify({
        heading: "High-Precision Medical Machinery & Diagnostic Systems",
        subheading: "PEG-IT HEALTHCARE",
        description: "Turnkey equipment for clinical theaters, ICU monitoring networks, and medical imaging departments.",
        layout: "split",
        imageUrl: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&auto=format&fit=crop&q=80",
        buttons: [{ label: "Browse Products", url: "#products", style: "primary" }, { label: "Contact Clinical Sales", url: "/site/peg-it-healthcare/contact", style: "outline" }],
      }),
    },
    {
      type: "about",
      order: 1,
      settings: JSON.stringify({
        heading: "Clinical Engineering & Calibration Standards",
        subheading: "QUALITY COMPLIANCE",
        description: "Peg-IT Healthcare engineers hospital ICU hardware, diagnostic vital signs monitors, and digital ventilation units certified to CE / ISO 13485 standards.",
        imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&auto=format&fit=crop&q=80",
        layout: "left",
        richText: "<p class='text-muted'>Every diagnostic monitor and sensor rig undergoes double-point laboratory calibration, ensuring maximum read accuracy in hyper-critical clinical environments.</p>"
      })
    },
    {
      type: "products",
      order: 2,
      settings: JSON.stringify({
        heading: "Hospital Equipment Catalog",
        subheading: "CLINICAL HARDWARE",
        columns: 2,
        items: [
          { id: "1", title: "Peg-IT Care-Monitor 12 ICU Monitor", subtitle: "12-Inch Touch vital sign unit", description: "Displays real-time ECG, SpO2 waveforms, capnography, and temperature. Connected to centralized telemetry networks.", badge: "FDA Approved", imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=800&auto=format&fit=crop&q=60", url: "/site/peg-it-healthcare/products" }
        ]
      })
    },
    {
      type: "stats",
      order: 3,
      settings: JSON.stringify({
        heading: "Clinical Reach & Impact",
        subheading: "METRICS",
        bgColor: "#115e59",
        textColor: "#ffffff",
        stats: [
          { value: "200", suffix: "+", label: "Hospitals Equipped" },
          { value: "15000", suffix: "+", label: "Patient Beds Monitored" },
          { value: "99", suffix: ".98%", label: "Hardware Reliability Rate" }
        ]
      })
    },
    {
      type: "features",
      order: 4,
      settings: JSON.stringify({
        heading: "Why Clinics Choose Peg-IT",
        subheading: "OUR ADVANTAGES",
        columns: 3,
        items: [
          { id: "1", icon: "🌡️", title: "Precision Sensors", description: "Double-calibrated vital sensors with extreme stability and low drift." },
          { id: "2", icon: "📡", title: "Telemetry Support", description: "Standard Wi-Fi/LAN protocols for simple integration into hospital IT frameworks." },
          { id: "3", icon: "📞", title: "24/7 Support line", description: "Instant access to certified biomedical engineers for calibration help." }
        ]
      })
    },
    {
      type: "testimonials",
      order: 5,
      settings: JSON.stringify({
        heading: "Clinical Endorsements",
        subheading: "TESTIMONIALS",
        testimonials: [
          { name: "Dr. Alistair Finch", role: "Biomedical Director", company: "Imperial Trust", quote: "The reliability of Peg-IT's Care-Monitor vital sign sensors has dramatically simplified our intensive care workflow. Highly recommended.", rating: 5 }
        ]
      })
    },
    {
      type: "blog-list",
      order: 6,
      settings: JSON.stringify({
        heading: "Clinical Research & Healthcare Blog",
        subheading: "CLINICAL INSIGHTS",
        items: [
          { title: "High-Frequency Vital Waveform Monitoring in Critical ICU Care", description: "How low-drift telemetry vital monitors capture critical ECG and SpO2 trends.", badge: "ICU Monitoring", url: "/site/peg-it-healthcare/blog/icu-vital-waveform-monitoring", imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=800&auto=format&fit=crop&q=60" },
          { title: "CE & ISO 13485: Medical Device Calibration Standards", description: "Understanding calibration, validation protocols, and sensor accuracy requirements in clinical theaters.", badge: "Calibration", url: "/site/peg-it-healthcare/blog/medical-device-calibration-iso-13485", imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&auto=format&fit=crop&q=60" }
        ]
      })
    },
    {
      type: "cta",
      order: 7,
      settings: JSON.stringify({
        heading: "Equip Your Clinical Facilities With Certified Machinery",
        subheading: "PROCUREMENT INQUIRIES",
        description: "Submit your hospital equipment list for bulk quotation, custom calibration requirements, or telemetry integration specs.",
        buttons: [{ label: "Request Catalog & Quote", url: "/site/peg-it-healthcare/contact", style: "primary" }]
      })
    }
  ]);

  // Product for Peg-IT
  await prisma.product.create({
    data: {
      websiteId: pegItHealthcare.id,
      tenantId: tenant.id,
      name: "Peg-IT Care-Monitor 12 ICU Monitor",
      slug: "care-monitor-12",
      description: "High-resolution 12-inch multi-parameter ICU vital sign monitor. Displays real-time ECG waveforms, SpO2 saturation, capnography (EtCO2), temperature, and invasive blood pressure controls. Connects to standard hospital central telemetry networks.",
      price: 3200.00,
      images: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=800&auto=format&fit=crop&q=60",
      status: "active",
      metadata: JSON.stringify({ Screen_Size: "12 Inches Touch", Waveforms: "8 Waves", Storage: "120 Hours Trends Data", Telemetry: "Wi-Fi & LAN Enabled", badge: "Clinical Pick" }),
    },
  });

  const phMenu = await prisma.menu.create({
    data: {
      websiteId: pegItHealthcare.id,
      name: "PH Header",
      type: "header",
      status: "active",
    },
  });

  await prisma.menuItem.create({ data: { menuId: phMenu.id, label: "Home", url: "/site/peg-it-healthcare", order: 0 } });
  await prisma.menuItem.create({ data: { menuId: phMenu.id, label: "Equipment Catalog", url: "/site/peg-it-healthcare/products", order: 1 } });
  await addOurCompaniesDropdown(phMenu.id, 2);
  await prisma.menuItem.create({ data: { menuId: phMenu.id, label: "Blog", url: "/site/peg-it-healthcare/blog", order: 3 } });
  await prisma.menuItem.create({ data: { menuId: phMenu.id, label: "Contact Clinical Sales", url: "/site/peg-it-healthcare/contact", order: 4 } });

  console.log("✅ 4. Peg-IT Healthcare seeded.");

  // ---------------------------------------------------------------------------
  // 5. NAF MEDIA WEBSITE
  // ---------------------------------------------------------------------------
  console.log("📢 Seeding 5. NAF Media...");
  const nafMedia = await prisma.website.create({
    data: {
      tenantId: tenant.id,
      name: "NAF Media",
      slug: "naf-media",
      businessType: "marketing",
      status: "active",
    },
  });

  await prisma.websiteBranding.create({
    data: {
      websiteId: nafMedia.id,
      primaryColor: "#5b21b6", // Deep Purple
      secondaryColor: "#000000", // Black
      accentColor: "#00f5ff", // Neon Cyan
      fontHeading: "Sora",
      fontBody: "Inter",
      headerBg: "rgba(91,33,182,0.96)",
      footerBg: "#311053",
      footerCopyright: "© 2026 NAF Media. Digital marketing, dynamic content strategies, and brand design.",
      socialLinks: JSON.stringify({ linkedin: "https://linkedin.com", whatsapp: "+919999944444" }),
    },
  });

  const nmHome = await createPage(nafMedia.id, tenant.id, "Home", "home");

  // Home Page sections (Rich Marketing/Media homepage)
  await createSections(nmHome.id, [
    {
      type: "hero",
      order: 0,
      settings: JSON.stringify({
        heading: "Engineered Brand Growth & Corporate Campaigns",
        subheading: "NAF MEDIA STRATEGY",
        description: "Performance digital advertising, high-conversion SEO growth networks, and luxury visual branding.",
        layout: "centered",
        imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80",
        buttons: [{ label: "Consult Campaign Architect", url: "/site/naf-media/contact", style: "primary" }],
      }),
    },
    {
      type: "about",
      order: 1,
      settings: JSON.stringify({
        heading: "Creative Direction Supported by Science",
        subheading: "OUR BRAND METHOD",
        description: "NAF Media aligns high-concept corporate narrative design with targeted algorithmic advertising systems, delivering top client conversions.",
        imageUrl: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=600&auto=format&fit=crop&q=80",
        layout: "right",
        richText: "<p class='text-muted'>We create bespoke video campaigns, draft conversion-oriented landing interfaces, and deploy automated search engines rankings strategies.</p>"
      })
    },
    {
      type: "services",
      order: 2,
      settings: JSON.stringify({
        heading: "Our Growth Capabilities",
        subheading: "MARKETING CHANNELS",
        columns: 3,
        items: [
          { id: "1", icon: "🚀", title: "Search Engine Optimization", description: "Technical site architecture fixes, deep keyword mappings, and premium link building campaigns." },
          { id: "2", icon: "🎨", title: "Corporate Branding", description: "Bespoke design language guidelines, high-end logos, typography, and stationery assets." },
          { id: "3", icon: "📈", title: "Targeted Paid Campaigns", description: "Highly optimized media budgets across social, display search, and video channels." }
        ]
      })
    },
    {
      type: "stats",
      order: 3,
      settings: JSON.stringify({
        heading: "Client Growth Analytics",
        subheading: "PERFORMANCE METRICS",
        bgColor: "#311053",
        textColor: "#ffffff",
        stats: [
          { value: "250", suffix: "%", label: "Average Campaign ROI" },
          { value: "15", suffix: "M+", label: "Target Impressions Delivered" },
          { value: "50", suffix: "+", label: "Brand Transformations" }
        ]
      })
    },
    {
      type: "gallery",
      order: 4,
      settings: JSON.stringify({
        heading: "Creative Brand Portfolios",
        subheading: "VISUAL CASE STUDIES",
        columns: 3,
        gallery: [
          { url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80", caption: "B2B SaaS Growth Interface rebranding" },
          { url: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=800&auto=format&fit=crop&q=80", caption: "Premium tech group visual identity" }
        ]
      })
    },
    {
      type: "blog-list",
      order: 5,
      settings: JSON.stringify({
        heading: "NAF Media Insights",
        subheading: "CREATIVE & SEO BLOG",
        items: [
          { title: "The Psychology of Luxury Brand Campaigns", description: "How narrative-driven advertising campaigns command premium brand equity.", badge: "Branding", url: "/site/naf-media/blog/psychology-luxury-branding", imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60" },
          { title: "Leveraging Dynamic Video Ads for High-Conversion Funnels", description: "Using short-form visual branding to optimize paid campaign performance.", badge: "Video Ads", url: "/site/naf-media/blog/dynamic-video-ad-conversions", imageUrl: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=800&auto=format&fit=crop&q=60" }
        ]
      })
    },
    {
      type: "cta",
      order: 6,
      settings: JSON.stringify({
        heading: "Elevate Your Corporate Narrative Today",
        subheading: "KICKSTART BRAND CAMPAIGNS",
        description: "Consult our design and SEO teams for a customized brand diagnostic audit and keyword strategy outline.",
        buttons: [{ label: "Request Free Brand Audit", url: "/site/naf-media/contact", style: "primary" }]
      })
    }
  ]);

  const nmMenu = await prisma.menu.create({
    data: {
      websiteId: nafMedia.id,
      name: "NAF Header",
      type: "header",
      status: "active",
    },
  });

  await prisma.menuItem.create({ data: { menuId: nmMenu.id, label: "Home", url: "/site/naf-media", order: 0 } });
  await addOurCompaniesDropdown(nmMenu.id, 1);
  await prisma.menuItem.create({ data: { menuId: nmMenu.id, label: "Blog", url: "/site/naf-media/blog", order: 2 } });

  console.log("✅ 5. NAF Media seeded.");

  // ---------------------------------------------------------------------------
  // 6. ILLUMINATED MINDS WEBSITE
  // ---------------------------------------------------------------------------
  console.log("🎓 Seeding 6. Illuminated Minds...");
  const illuminatedMinds = await prisma.website.create({
    data: {
      tenantId: tenant.id,
      name: "Illuminated Minds",
      slug: "illuminated-minds",
      businessType: "education",
      status: "active",
    },
  });

  await prisma.websiteBranding.create({
    data: {
      websiteId: illuminatedMinds.id,
      primaryColor: "#ea580c", // Orange
      secondaryColor: "#9a3412", // Dark Orange
      accentColor: "#1e3a8a", // Deep Blue
      fontHeading: "Outfit",
      fontBody: "Inter",
      headerBg: "rgba(30,58,138,0.96)",
      footerBg: "#172554",
      footerCopyright: "© 2026 Illuminated Minds. Curating intellectual futures and advanced digital curricula.",
      socialLinks: JSON.stringify({ linkedin: "https://linkedin.com", whatsapp: "+919999933333" }),
    },
  });

  const imHome = await createPage(illuminatedMinds.id, tenant.id, "Home", "home");

  // Home Page sections (Rich Education homepage)
  await createSections(imHome.id, [
    {
      type: "hero",
      order: 0,
      settings: JSON.stringify({
        heading: "Advanced Engineering Curricula and Technical Bootcamps",
        subheading: "ILLUMINATED MINDS",
        description: "Transformative digital classrooms, modern pedagogy design, and corporate technical training paths.",
        layout: "split",
        imageUrl: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=80",
        buttons: [{ label: "Browse Programs", url: "#programs", style: "primary" }, { label: "Contact Admissions", url: "/site/illuminated-minds/contact", style: "outline" }],
      }),
    },
    {
      type: "about",
      order: 1,
      settings: JSON.stringify({
        heading: "The Intellectual Incubator Method",
        subheading: "PEDAGOGICAL VALUES",
        description: "We work directly with corporate engineers and academic institutions to draft practical, application-oriented technical curriculum systems.",
        imageUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80",
        layout: "left",
        richText: "<p class='text-muted'>Our specialized training spans multi-layered circuit board CAD design, industrial PLC control theory, and data analytics architectures.</p>"
      })
    },
    {
      type: "services",
      order: 2,
      settings: JSON.stringify({
        heading: "Our Learning Offerings",
        subheading: "TRAINING PATHWAYS",
        columns: 3,
        items: [
          { id: "1", icon: "🔌", title: "Electronics CAD", description: "Intense micro-circuit schematic design, layer routing rules, and EMS validation guidelines." },
          { id: "2", icon: "🖥️", title: "Industrial PLC Systems", description: "Structured text and ladder logic programming for manufacturing engineers." },
          { id: "3", icon: "📊", title: "Data Architectures", description: "Modern database management system design, telemetry log ingestion, and analytics pipelines." }
        ]
      })
    },
    {
      type: "stats",
      order: 3,
      settings: JSON.stringify({
        heading: "Academic Placement Metrics",
        subheading: "GRADUATE STATISTICS",
        bgColor: "#172554",
        textColor: "#ffffff",
        stats: [
          { value: "92", suffix: "%", label: "Alumni Career Placement" },
          { value: "10", suffix: "k+", label: "Engineers Fully Trained" },
          { value: "50", suffix: "+", label: "Enterprise Learning Clients" }
        ]
      })
    },
    {
      type: "team",
      order: 4,
      settings: JSON.stringify({
        heading: "Academic & Tech Faculty Directors",
        subheading: "OUR INSTRUCTORS",
        columns: 3,
        team: [
          { name: "Dr. Marcus Vance", role: "Director of Pedagogy", bio: "Former IEEE board advisor, specializing in adaptive curricula architectures and electronics design." },
          { name: "Sarah Lin", role: "Principal Systems Instructor", bio: "Ex-Rockwell controls coordinator, specializing in real-time PLC logic and automation." }
        ]
      })
    },
    {
      type: "faq",
      order: 5,
      settings: JSON.stringify({
        heading: "Academic Admissions FAQ",
        subheading: "HELP CENTER",
        faqs: [
          { question: "Are certificates accredited?", answer: "Yes, our technical curricula and electronics pathways are fully certified in collaboration with leading technical universities." },
          { question: "Do you offer corporate training?", answer: "Absolutely. We customize modular bootcamps specifically matching your engineering stack (e.g., SMT lines, SCADA controls, microcontrollers)." }
        ]
      })
    },
    {
      type: "blog-list",
      order: 6,
      settings: JSON.stringify({
        heading: "Pedagogy & Tech Education Blog",
        subheading: "ACADEMIC INSIGHTS",
        items: [
          { title: "Pedagogy in Tech Education: Practical Labs vs. Lectures", description: "Why project-based coding bootcamps yield 92% career placements compared to traditional lectures.", badge: "Pedagogy", url: "/site/illuminated-minds/blog/tech-education-labs-vs-lectures", imageUrl: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=60" },
          { title: "The Rise of Automated Grading in Engineering Curricula", description: "How automated test suites and compiler validations give instant feedback to students.", badge: "EdTech", url: "/site/illuminated-minds/blog/automated-grading-engineering", imageUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60" }
        ]
      })
    },
    {
      type: "cta",
      order: 7,
      settings: JSON.stringify({
        heading: "Upgrade Your Engineering Workforce Pedagogy",
        subheading: "ENTERPRISE SOLUTIONS",
        description: "Coordinate with our program directors for a complete workforce skills gap diagnostic audit and roadmap proposal.",
        buttons: [{ label: "Consult Academic Team", url: "/site/illuminated-minds/contact", style: "primary" }]
      })
    }
  ]);

  const imMenu = await prisma.menu.create({
    data: {
      websiteId: illuminatedMinds.id,
      name: "IM Header",
      type: "header",
      status: "active",
    },
  });

  await prisma.menuItem.create({ data: { menuId: imMenu.id, label: "Home", url: "/site/illuminated-minds", order: 0 } });
  await addOurCompaniesDropdown(imMenu.id, 1);
  await prisma.menuItem.create({ data: { menuId: imMenu.id, label: "Blog", url: "/site/illuminated-minds/blog", order: 2 } });

  console.log("✅ 6. Illuminated Minds seeded.");

  // ---------------------------------------------------------------------------
  // 7. SMARTEC WEBSITE
  // ---------------------------------------------------------------------------
  console.log("🔌 Seeding 7. SmarTec Electronics...");
  const smarTec = await prisma.website.create({
    data: {
      tenantId: tenant.id,
      name: "SmarTec",
      slug: "smartec",
      businessType: "manufacturing",
      status: "active",
    },
  });

  await prisma.websiteBranding.create({
    data: {
      websiteId: smarTec.id,
      primaryColor: "#2563eb", // Electric Blue
      secondaryColor: "#1e293b", // Slate
      accentColor: "#4b5563", // Graphite
      fontHeading: "Inter",
      fontBody: "Inter",
      headerBg: "rgba(31,41,55,0.96)",
      footerBg: "#111827",
      footerCopyright: "© 2026 SmarTec. Precision printed circuit board (PCB) assembly and professional EMS supply.",
      socialLinks: JSON.stringify({ linkedin: "https://linkedin.com", whatsapp: "+919999922222" }),
    },
  });

  const stHome = await createPage(smarTec.id, tenant.id, "Home", "home");

  // Home Page sections (Rich Manufacturing homepage)
  await createSections(stHome.id, [
    {
      type: "hero",
      order: 0,
      settings: JSON.stringify({
        heading: "Precision Printed Circuit Board Assembly & EMS Capabilities",
        subheading: "SMARTEC ELECTRONICS MANUFACTURING",
        description: "Multi-layered high-frequency PCB manufacturing, automated surface mount technology (SMT), and clean manufacturing environments.",
        layout: "split",
        imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80",
        buttons: [{ label: "Verify Cleanroom Standards", url: "#operations", style: "primary" }, { label: "Contact EMS Office", url: "/site/smartec/contact", style: "outline" }],
      }),
    },
    {
      type: "about",
      order: 1,
      settings: JSON.stringify({
        heading: "Advanced Micro-Electronics Fabrication",
        subheading: "CAPABILITIES",
        description: "SmarTec operates high-speed pick-and-place lines, lead-free wave solder, visual inspect X-rays, and custom wire harness integration units.",
        imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80",
        layout: "right",
        richText: "<p class='text-muted'>We process heavy copper FR4, flexible polyamide, high-speed Teflon boards, and perform double-sided component soldering with strict IPC-A-610 Class 3 specifications.</p>"
      })
    },
    {
      type: "services",
      order: 2,
      settings: JSON.stringify({
        heading: "EMS Operational Capabilities",
        subheading: "PRODUCTION SERVICES",
        columns: 3,
        items: [
          { id: "1", icon: "🤖", title: "Automated SMT Lines", description: "Laser-guided pick-and-place systems mounting up to 40,000 components per hour." },
          { id: "2", icon: "🔍", title: "X-Ray Inspection", description: "BGA (Ball Grid Array) solder joint audits using automated 3D X-ray telemetry." },
          { id: "3", icon: "🔌", title: "Harness Assembly", description: "Custom control cabinets wire harnesses, terminal crimp testing, and mechanical casing assembly." }
        ]
      })
    },
    {
      type: "stats",
      order: 3,
      settings: JSON.stringify({
        heading: "Production Quality Metrics",
        subheading: "METRICS",
        bgColor: "#111827",
        textColor: "#ffffff",
        stats: [
          { value: "0", prefix: ".", suffix: "01% Defect Rate", label: "Class 3 IPC Standard" },
          { value: "5", suffix: "M+", label: "Circuit Boards Fabricated" },
          { value: "10", suffix: "k", label: "Cleanroom Class Rating" }
        ]
      })
    },
    {
      type: "gallery",
      order: 4,
      settings: JSON.stringify({
        heading: "Manufacturing Facility Floor",
        subheading: "FACTORY GALLERY",
        columns: 3,
        gallery: [
          { url: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80", caption: "High-speed pick-and-place robots" },
          { url: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=800&auto=format&fit=crop&q=80", caption: "PCB X-ray inspection cabinet setup" }
        ]
      })
    },
    {
      type: "faq",
      order: 5,
      settings: JSON.stringify({
        heading: "Manufacturing Inquiries FAQ",
        subheading: "FAQ",
        faqs: [
          { question: "What is your minimum order quantity?", answer: "We support prototype runs starting at 10 units, up to utility commercial scale of 100,000+ units monthly." },
          { question: "Do you source components?", answer: "Yes, we coordinate full turn-key sourcing through global authorized distributors, keeping complete tracing logs." }
        ]
      })
    },
    {
      type: "blog-list",
      order: 6,
      settings: JSON.stringify({
        heading: "EMS & Fabrication Blog",
        subheading: "PCB PRODUCTION JOURNAL",
        items: [
          { title: "IPC-A-610 Class 3 Standards: Quality Audits for Heavy Copper PCBs", description: "Understanding solder joint requirements, cleanroom specs, and defect checking in class-3 PCB manufacturing.", badge: "PCB Assembly", url: "/site/smartec/blog/ipc-a-610-class-3-pcbs", imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60" },
          { title: "AOI and X-Ray Solder Joint Verification in High-Speed SMT Manufacturing", description: "Why automatic optical inspection (AOI) and 3D X-ray systems are critical for high-frequency circuit boards.", badge: "SMT Quality", url: "/site/smartec/blog/aoi-xray-solder-joint-verification", imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=800&auto=format&fit=crop&q=60" }
        ]
      })
    },
    {
      type: "cta",
      order: 7,
      settings: JSON.stringify({
        heading: "Request a SMT Prototype Assembly Quote",
        subheading: "RFQS & ENGINEERING INQUIRIES",
        description: "Submit your Gerber files, BOM lists, and assembly guidelines for an instant DFM check and pricing quote.",
        buttons: [{ label: "Submit Gerber / BOM Files", url: "/site/smartec/contact", style: "primary" }]
      })
    }
  ]);

  const stMenu = await prisma.menu.create({
    data: {
      websiteId: smarTec.id,
      name: "ST Header",
      type: "header",
      status: "active",
    },
  });

  await prisma.menuItem.create({ data: { menuId: stMenu.id, label: "Home", url: "/site/smartec", order: 0 } });
  await addOurCompaniesDropdown(stMenu.id, 1);
  await prisma.menuItem.create({ data: { menuId: stMenu.id, label: "Blog", url: "/site/smartec/blog", order: 2 } });

  console.log("✅ 7. SmarTec Electronics seeded.");

  // ---------------------------------------------------------------------------
  // 8. GLOBAL BLOG SEEDING (FOR ALL WEBSITES)
  // ---------------------------------------------------------------------------
  console.log("📝 Seeding Global Corporate Blogs...");
  await prisma.blog.createMany({
    data: [
      // Leons Group
      {
        websiteId: leonsGroup.id,
        tenantId: tenant.id,
        title: "The Strategic Pivoting of Conglomerates to Clean Energy",
        slug: "conglomerate-energy-pivot",
        excerpt: "As ecological regulations tighten, leading industrial groups are restructuring assets into decentralized grid architectures.",
        content: `
          <p>The industrial landscape is undergoing an unprecedented paradigm shift. Conglomerates that historically relied on traditional hydrocarbon-heavy operations are scaling down legacy holdings to pivot aggressively towards sustainable energy divisions.</p>
          <h4>1. Capital Re-allocation Networks</h4>
          <p>Rerouting corporate cash reserves into utility-scale solar farms and micro-grid controls yields long-term resilience. The ROI is no longer merely an ecological checkbox; it is a fundamental pillar of corporate liquidity.</p>
          <h4>2. The Technological Catalyst</h4>
          <p>Recent breakthroughs in high-frequency multi-MPPT inverters and solid-state battery cells have brought industrial grid synchronization costs down by over 34% since 2022. This enables subsidiaries like Crudex Controls to deploy full turnkey EPC arrays rapidly.</p>
          <p>Ultimately, forward-looking groups understand that ecological sustainability and enterprise survivability are structurally identical.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      {
        websiteId: leonsGroup.id,
        tenantId: tenant.id,
        title: "Managing Diversified Portfolios: Best Practices for Conglomerate Leadership",
        slug: "conglomerate-portfolio-management",
        excerpt: "How cross-subsidiary resources and leadership alignment drive growth in multi-sector groups.",
        content: `
          <p>Multi-sector groups derive their strength from diversified operational streams, but coordinating leadership across different subsidiaries is a complex administrative science.</p>
          <h4>Synergy Mapping Guidelines</h4>
          <p>Leadership must maintain a fine balance between administrative independence of subsidiaries and mutual technological sharing (such as SmarTec precision PCBs feeding Leons Integration PLC systems, which are monitored by Peg-IT diagnostics).</p>
          <p>Forward-thinking groups use centralized strategic dashboards to audit inter-company supply metrics and optimize conglomerate liquidity.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      // Crudex Controls
      {
        websiteId: crudexControls.id,
        tenantId: tenant.id,
        title: "Maximizing Solar Yields: The Advantages of Bifacial Module Architectures",
        slug: "maximizing-solar-yields-bifacial",
        excerpt: "Bifacial solar modules harness reflected light from the ground, dramatically enhancing performance ratios across sandy and concrete backings.",
        content: `
          <p>In large commercial solar architectures, every decimal percentage of efficiency counts. This is why bifacial N-type monocrystalline solar arrays are rapidly replacing traditional monofacial modules as the industrial gold standard.</p>
          <h4>Understanding Albedo Reflectance</h4>
          <p>Bifacial cells produce power from both the front face and rear face by capturing reflected ambient light (Albedo). When installed on light-colored gravel, concrete foundations, or sand, bifacial yields can expand net power generation by up to 25% compared to standard setups.</p>
          <h4>Bifacial SCADA Telemetry Analytics</h4>
          <p>Crudex SCADA monitoring networks demonstrate that combining bifacial tracking panels with high-MPPT smart hybrid inverters dramatically stabilizes clean yield generation curves, flattening out the midday drop and maintaining optimal transmission ratios.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      {
        websiteId: crudexControls.id,
        tenantId: tenant.id,
        title: "Integrating Battery Energy Storage Systems (BESS) with Commercial Grids",
        slug: "grid-bess-integration",
        excerpt: "BESS stabilizes utility-scale solar outputs and enables high yield load-shifting algorithms.",
        content: `
          <p>Battery Energy Storage Systems (BESS) are essential for micro-grid stability. They buffer intermittencies in wind and solar grids, and allow commercial enterprises to engage in load-shifting.</p>
          <h4>Modern Battery Controls</h4>
          <p>Using advanced Lithium Iron Phosphate (LiFePO4) chemistry managed by automated BMS systems, industrial BESS can synchronize outputs within milliseconds during grid transient drops.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1620038650424-8f47abb2a6c6?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      // Leons Integration
      {
        websiteId: leonsIntegration.id,
        tenantId: tenant.id,
        title: "Industry 4.0: Integrating IoT in Legacy SMT Lines",
        slug: "industry-4-iot-smt",
        excerpt: "How real-time sensor grids and edge gateways connect legacy manufacturing hardware to modern analytics.",
        content: `
          <p>Pivoting legacy assembly floors towards Industry 4.0 does not require replacing heavy machinery. Retrofitting edge gateways and modbus couplers allows legacy SMT and assembly lines to report telemetry metrics instantly.</p>
          <h4>OPC-UA and MQTT Protocols</h4>
          <p>By routing control panel signals through OPC-UA servers, we structure clean telemetry data, enabling factory supervisors to audit machine performance (OEE) in real-time.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      {
        websiteId: leonsIntegration.id,
        tenantId: tenant.id,
        title: "GAMP-5 Compliance: Validation Roadmaps for Pharma Automation",
        slug: "gamp-5-pharma-validation",
        excerpt: "A deep dive into GAMP-5 protocols, alarm audit tracking, and software validation logs for FDA approval.",
        content: `
          <p>Pharmaceutical automated batching control panels must adhere to GAMP-5 standards. This guarantees that audit trails are secure and software logic is validated.</p>
          <h4>Lifecycle Validation Protocols</h4>
          <p>From User Requirement Specifications (URS) to Functional Specifications, we trace validation logs back to code blocks, ensuring compliance with FDA 21 CFR Part 11 database rules.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      // Peg-IT Healthcare
      {
        websiteId: pegItHealthcare.id,
        tenantId: tenant.id,
        title: "High-Frequency Vital Waveform Monitoring in Critical ICU Care",
        slug: "icu-vital-waveform-monitoring",
        excerpt: "How low-drift telemetry vital monitors capture critical ECG and SpO2 trends.",
        content: `
          <p>ICU patient care relies on real-time waveform stability. ECG and blood pressure telemetry requires ultra-low drift analog frontends to prevent signal distortions.</p>
          <h4>Multi-Parameter Centralized Telemetry</h4>
          <p>Route vitals telemetry data from patient monitors over clinical Wi-Fi networks directly to centralized nursing terminals, enabling predictive alerts on cardiac anomalies.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      {
        websiteId: pegItHealthcare.id,
        tenantId: tenant.id,
        title: "CE & ISO 13485: Medical Device Calibration Standards",
        slug: "medical-device-calibration-iso-13485",
        excerpt: "Understanding calibration, validation protocols, and sensor accuracy requirements in clinical theaters.",
        content: `
          <p>Medical machinery must pass strict ISO 13485 certifications. Hardware calibration procedures dictate trace metrics back to national laboratory calibration standards.</p>
          <h4>Biomedical Quality Logs</h4>
          <p>We execute dual-point calibration tests on sensor frontends, keeping local calibration logs on integrated microchips for automatic biosensor validation.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      // NAF Media
      {
        websiteId: nafMedia.id,
        tenantId: tenant.id,
        title: "The Psychology of Luxury Brand Campaigns",
        slug: "psychology-luxury-branding",
        excerpt: "How narrative-driven advertising campaigns command premium brand equity.",
        content: `
          <p>Luxury marketing focuses on narrative storytelling rather than feature comparisons. Premium visual identity guidelines position brands as cultural artifacts.</p>
          <h4>Narrative Architecture and Aesthetics</h4>
          <p>Deploy high-end cinematic videos and clean typographic layouts to craft premium digital experiences that command elite market pricing.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      {
        websiteId: nafMedia.id,
        tenantId: tenant.id,
        title: "Leveraging Dynamic Video Ads for High-Conversion Funnels",
        slug: "dynamic-video-ad-conversions",
        excerpt: "Using short-form visual branding to optimize paid campaign performance.",
        content: `
          <p>Dynamic video advertising achieves the highest online click-through rates. Tailoring visual assets to search demographics increases sales conversions.</p>
          <h4>Campaign Optimization Systems</h4>
          <p>By mapping video duration, colors, and hooks to user queries, we automate brand reach and enhance return on advertising spend (ROAS).</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      // Illuminated Minds
      {
        websiteId: illuminatedMinds.id,
        tenantId: tenant.id,
        title: "Pedagogy in Tech Education: Practical Labs vs. Lectures",
        slug: "tech-education-labs-vs-lectures",
        excerpt: "Why project-based coding bootcamps yield 92% career placements compared to traditional lectures.",
        content: `
          <p>Technical competency is built through practical execution. Active coding and hardware engineering labs help students retain complex logical structures better than textbook reading.</p>
          <h4>Constructivist Pedagogical Theory</h4>
          <p>We configure coding and simulation sandboxes where engineers debug real-world assembly errors, preparing them for industrial challenges.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      {
        websiteId: illuminatedMinds.id,
        tenantId: tenant.id,
        title: "The Rise of Automated Grading in Engineering Curricula",
        slug: "automated-grading-engineering",
        excerpt: "How automated test suites and compiler validations give instant feedback to students.",
        content: `
          <p>Instant feedback accelerates student learning curves. Route student code solutions through automated test grids to verify compilations and logical structures immediately.</p>
          <h4>Automated Pedagogy Design</h4>
          <p>Our virtual instructions use containerized test beds to check circuit parameters and code logics, keeping logs of student progression patterns.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      // SmarTec
      {
        websiteId: smarTec.id,
        tenantId: tenant.id,
        title: "IPC-A-610 Class 3 Standards: Quality Audits for Heavy Copper PCBs",
        slug: "ipc-a-610-class-3-pcbs",
        excerpt: "Understanding solder joint requirements, cleanroom specs, and defect checking in class-3 PCB manufacturing.",
        content: `
          <p>Aviation and medical hardware mandate IPC Class 3 quality levels. Circuit boards must operate continuously under high thermal vibration stress environments.</p>
          <h4>IPC-A-610 Class-3 Inspection Rules</h4>
          <p>We audit barrel fill thresholds, micro-via plating copper weights, and run high magnification inspection systems to verify compliance logs.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      },
      {
        websiteId: smarTec.id,
        tenantId: tenant.id,
        title: "AOI and X-Ray Solder Joint Verification in High-Speed SMT Manufacturing",
        slug: "aoi-xray-solder-joint-verification",
        excerpt: "Why automatic optical inspection (AOI) and 3D X-ray systems are critical for high-frequency circuit boards.",
        content: `
          <p>High-frequency flexible circuit boards contain micro-components under BGA chips. Visual inspection cannot audit hidden solder joints, requiring automated optical inspection (AOI) and 3D X-ray systems.</p>
          <h4>Automated Optical and 3D X-Ray Inspection</h4>
          <p>We scan reflowed circuit assemblies using X-rays, identifying void percentages and bridging errors automatically to keep zero-defect records.</p>
        `,
        coverImage: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=800&auto=format&fit=crop&q=60",
        status: "published",
        publishedAt: new Date(),
      }
    ],
  });

  // 9. ENSURE ALL COMPREHENSIVE SUBPAGES FOR ALL WEBSITES
  console.log("🛠️ Seeding subpages, products and jobs for all websites...");
  const allWebsites = await prisma.website.findMany();
  for (const site of allWebsites) {
    if (site.slug !== "main-site" && site.slug !== "crudex-controls") {
      await ensureProductsAndJobs(site.id, tenant.id, site.slug, site.name, site.businessType || "corporate");
      await ensureAllSubpages(site, tenant.id);
      await rebuildHeaderMenu(site, tenant.id);
      await rebuildFooterMenu(site, tenant.id);
    }
  }

  console.log("🎉 Seeding complete! Database is fully optimized with premium data.");
}

async function ensureContactForm(websiteId: string, tenantId: string, websiteName: string) {
  const existing = await prisma.form.findFirst({
    where: { websiteId, slug: "contact" }
  });
  if (existing) return existing;

  return await prisma.form.create({
    data: {
      websiteId,
      tenantId,
      name: `${websiteName} Contact Form`,
      slug: "contact",
      submitMessage: `Thank you for contacting ${websiteName}. We will get back to you shortly.`,
      status: "active",
      fields: {
        create: [
          { name: "name", label: "Full Name", type: "text", required: true, order: 0 },
          { name: "email", label: "Email Address", type: "email", required: true, order: 1 },
          { name: "phone", label: "Phone Number", type: "text", required: false, order: 2 },
          { name: "message", label: "Message Details", type: "textarea", required: true, order: 3 },
        ],
      },
    },
  });
}

async function ensureProductsAndJobs(websiteId: string, tenantId: string, websiteSlug: string, websiteName: string, businessType: string) {
  const productCount = await prisma.product.count({ where: { websiteId } });
  if (productCount === 0) {
    console.log(`  - Seeding default products for "${websiteName}"`);
    await prisma.product.createMany({
      data: [
        {
          websiteId,
          tenantId,
          name: "Standard Enterprise Package",
          slug: "standard-enterprise",
          description: `Turnkey ${businessType} systems configuration, calibration setup, and annual SLA maintenance.`,
          price: 15000,
          images: JSON.stringify(["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600"]),
          status: "active"
        },
        {
          websiteId,
          tenantId,
          name: "Advanced Analytics Module",
          slug: "advanced-analytics",
          description: "Real-time telemetry diagnostics panel integration with automated alert triggers.",
          price: 8500,
          images: JSON.stringify(["https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600"]),
          status: "active"
        }
      ]
    });
  }

  const jobCount = await prisma.job.count({ where: { websiteId } });
  if (jobCount === 0) {
    console.log(`  - Seeding default jobs for "${websiteName}"`);
    await prisma.job.createMany({
      data: [
        {
          websiteId,
          tenantId,
          title: "Senior Systems Engineer",
          slug: "senior-systems-engineer",
          type: "full-time",
          location: "Global Remote / HQ",
          department: "Engineering",
          description: `Supervising design validations and telemetry integration for our global ${businessType} infrastructure deployments.`,
          requirements: JSON.stringify(["5+ years industrial deployment experience", "Degree in EE, CS or related fields", "Experience with PLC, SCADA or IoT telemetry"]),
          metadata: JSON.stringify({ benefits: ["Competitive salary + stock options", "Comprehensive health insurance", "Annual education budget"] }),
          status: "active"
        },
        {
          websiteId,
          tenantId,
          title: "Graduate Technical Intern",
          slug: "graduate-technical-intern",
          type: "internship",
          location: "Hybrid",
          department: "Operations",
          description: `Hands-on training in product calibration, regulatory documentation checks, and general subsidiaries alignment.`,
          requirements: JSON.stringify(["Currently pursuing engineering or sciences degree", "Basic understanding of systems validation", "Proactive problem solver"]),
          metadata: JSON.stringify({ benefits: ["Paid internship stipend", "Flexible university schedules", "Direct mentorship from directors"] }),
          status: "active"
        }
      ]
    });
  }
}

async function ensureAllSubpages(website: any, tenantId: string) {
  console.log(`  - Verifying pages for "${website.name}"`);
  const form = await ensureContactForm(website.id, tenantId, website.name);

  // List of required subpages
  const requiredPages = [
    { title: "About Us", slug: "about" },
    { title: "About the Promoter", slug: "promoter" },
    { title: "Vision & Mission", slug: "vision" },
    { title: "Services & Capabilities", slug: "services" },
    { title: "Projects Portfolio", slug: "projects" },
    { title: "OEMs & Partners", slug: "oems" },
    { title: "Terms of Service", slug: "terms" },
    { title: "Contact Us", slug: "contact" },
    { title: "Privacy Policy", slug: "privacy-policy" },
    { title: "Sitemap", slug: "sitemap" },
    { title: "Legal Pages", slug: "legal" },
  ];

  for (const rp of requiredPages) {
    // 1. Find or create the page
    let page = await prisma.page.findFirst({
      where: { websiteId: website.id, slug: rp.slug, deletedAt: null }
    });
    if (!page) {
      page = await prisma.page.create({
        data: {
          websiteId: website.id,
          tenantId,
          title: rp.title,
          slug: rp.slug,
          type: "page",
          status: "published"
        }
      });
    }

    // 2. Clear old sections for this subpage to prevent duplicates and keep layouts fresh
    await prisma.pageSection.deleteMany({
      where: { pageId: page.id }
    });

    // 3. Generate beautiful sections contextually based on page type
    const sections: any[] = [];

    // All pages get a Hero Section first
    sections.push({
      type: "hero",
      order: 0,
      settings: JSON.stringify({
        heading: rp.title,
        subheading: website.name.toUpperCase(),
        description: `Explore details and insights about our corporate operations and commitment.`,
        layout: "centered",
      })
    });

    if (rp.slug === "about") {
      sections.push({
        type: "about",
        order: 1,
        settings: JSON.stringify({
          heading: `Innovating in ${website.businessType || "corporate"} solutions`,
          subheading: "WHO WE ARE",
          description: `${website.name} operates at the intersection of quality, safety, and operational excellence, ensuring robust turnkey support for enterprise systems worldwide.`,
          imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80",
          layout: "left",
          richText: `<p class='text-muted'>Our corporate governance is built on transparency, sustainability, and technological leadership, ensuring that each of our subsidiaries leads in their respective domains.</p>`
        })
      });
      sections.push({
        type: "stats",
        order: 2,
        settings: JSON.stringify({
          heading: "Our Operational Reach",
          subheading: "METRICS IN ACTION",
          stats: [
            { id: "1", value: "15", suffix: "+", label: "Years Experience" },
            { id: "2", value: "100", suffix: "%", label: "Quality Compliance" },
            { id: "3", value: "24", suffix: "/7", label: "Technical Support" }
          ]
        })
      });
      sections.push({
        type: "team",
        order: 3,
        settings: JSON.stringify({
          heading: "Our Executive Panel",
          subheading: "LEADERSHIP TEAM",
          team: [
            { id: "1", name: "Alexander Leon", role: "Chief Executive Officer", bio: "Directing global growth strategy and operations.", imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400" },
            { id: "2", name: "Sarah Jenkins", role: "Operations Lead", bio: "Ensuring ISO quality validation across factories.", imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400" }
          ]
        })
      });
    } else if (rp.slug === "promoter") {
      sections.push({
        type: "about",
        order: 1,
        settings: JSON.stringify({
          heading: "Founder's Visionary Leadership",
          subheading: "OUR PROMOTER",
          description: `The promoter's journey is defined by a commitment to engineering progress, sustainable operations, and group-wide synergy.`,
          imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800",
          layout: "right",
          richText: `<p class='text-muted'>Under their guidance, the Leons Group has expanded from localized assembly plants to a global multi-subsidiary force delivering clinical diagnostics, clean energy grids, and intelligent telemetry controls.</p>`
        })
      });
      sections.push({
        type: "timeline",
        order: 2,
        settings: JSON.stringify({
          heading: "Milestones & Progress",
          subheading: "OUR JOURNEY",
          timeline: [
            { id: "1", year: "2010", title: "Corporate Inception", description: "Launched initial automation panels line." },
            { id: "2", year: "2018", title: "Division Pivot", description: "Invested in utility solar EPC and clinical sensor systems." },
            { id: "3", year: "2026", title: "Group Convergence", description: "Synchronized systems across 7 major subsidiaries." }
          ]
        })
      });
    } else if (rp.slug === "vision") {
      sections.push({
        type: "about",
        order: 1,
        settings: JSON.stringify({
          heading: "Guiding Principles",
          subheading: "VISION & MISSION",
          description: "Our mission is to engineer tomorrow's solutions today, ensuring safety, efficiency, and sustainability in every market we enter.",
          imageUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800",
          layout: "left",
        })
      });
      sections.push({
        type: "accordion",
        order: 2,
        settings: JSON.stringify({
          heading: "Core Strategic Values",
          subheading: "GUIDING PATH",
          accordion: [
            { id: "1", title: "Uncompromising Precision", content: "We implement CE and GAMP-5 validation checks across manufacturing and integration systems." },
            { id: "2", title: "Ecosystem Stewardship", content: "We design with high recyclability and low-carbon metrics to preserve resources for future generations." },
            { id: "3", title: "Continuous Learning", content: "Through EdTech collaborations, we keep our workforce trained in advanced assembly, IPC standards, and micro-grid designs." }
          ]
        })
      });
    } else if (rp.slug === "services") {
      sections.push({
        type: "services",
        order: 1,
        settings: JSON.stringify({
          heading: "Corporate Offerings",
          subheading: "SERVICES INDEX",
          items: [
            { id: "1", icon: "⚙️", title: "Engineering FEA & EPC", description: "turnkey design, scheduling, execution, and commission audits." },
            { id: "2", icon: "📊", title: "Telemetry Control & SCADA", description: "Real-time sensor arrays connected to secure monitoring networks." },
            { id: "3", icon: "🛡️", title: "Calibration & Maintenance", description: "ISO and CE certified calibrations ensuring continuous accuracy." }
          ]
        })
      });
    } else if (rp.slug === "projects") {
      sections.push({
        type: "gallery",
        order: 1,
        settings: JSON.stringify({
          heading: "Featured Global Deployments",
          subheading: "PROJECTS GALLERY",
          gallery: [
            { id: "1", url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800", alt: "Deployment 1", caption: "Substation and micro-grids control centers" },
            { id: "2", url: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800", alt: "Deployment 2", caption: "Grid-scale hybrid clean solar arrays installations" },
            { id: "3", url: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=800", alt: "Deployment 3", caption: "Automated critical patient diagnostics networks" }
          ]
        })
      });
    } else if (rp.slug === "oems") {
      sections.push({
        type: "logo-bar",
        order: 1,
        settings: JSON.stringify({
          heading: "Trusted Partners & Brands",
          subheading: "OEM NETWORKS"
        })
      });
      sections.push({
        type: "faq",
        order: 2,
        settings: JSON.stringify({
          heading: "Vendor Engagement FAQ",
          subheading: "PARTNER DETAILS",
          faqs: [
            { id: "1", question: "How are components sourced?", answer: "We import strictly from Tier-1 suppliers who carry ISO, CE, and RoHS certifications." },
            { id: "2", question: "What is your validation cadence?", answer: "Supplier components undergo dual audit checks before integration into assembly lines." }
          ]
        })
      });
    } else if (rp.slug === "terms") {
      sections.push({
        type: "accordion",
        order: 1,
        settings: JSON.stringify({
          heading: "Terms and Agreements",
          subheading: "LEGAL NOTICE",
          accordion: [
            { id: "1", title: "1. Term Acceptance", content: "By accessing this portal, you accept all terms of service and agree to operate in accordance with localized industry regulations." },
            { id: "2", title: "2. Ownership Rights", content: "All media, source codes, and documents displayed remain the proprietary rights of Leons Group and its subsidiaries." },
            { id: "3", title: "3. Disclaimers", content: "Service performance estimates represent baseline standard operating data and may fluctuate under environmental loads." }
          ]
        })
      });
    } else if (rp.slug === "contact") {
      sections.push({
        type: "contact-form",
        order: 1,
        settings: JSON.stringify({
          heading: "Send Us a Message",
          subheading: "COMMUNICATION PORTAL",
          description: "Select your corporate department and send us a message. Our sales team responds within 24 business hours.",
          formId: form.id
        })
      });
    } else if (rp.slug === "privacy-policy") {
      sections.push({
        type: "accordion",
        order: 1,
        settings: JSON.stringify({
          heading: "Privacy Policy & Data Protection",
          subheading: "PRIVACY ASSURANCE",
          accordion: [
            { id: "1", title: "1. Information Collection", content: "We collect metadata and form submissions solely to process corporate inquiries and optimize user experience." },
            { id: "2", title: "2. Data Usage", content: "Your details are processed internally across our corporate network and are never sold or rented to third-party brokers." },
            { id: "3", title: "3. Cookie Preferences", content: "We utilize minimal functional cookies for performance analytics and security audits." }
          ]
        })
      });
    } else if (rp.slug === "sitemap") {
      sections.push({
        type: "services",
        order: 1,
        settings: JSON.stringify({
          heading: "Portal Sitemap Directory",
          subheading: "PAGE INDEX",
          items: [
            { id: "1", icon: "🔗", title: "Home", description: "Main entry point and corporate summary.", url: `/site/${website.slug}` },
            { id: "2", icon: "🏢", title: "About Us", description: "Company history, promoters, vision.", url: `/site/${website.slug}/about` },
            { id: "3", icon: "⚙️", title: "Services & Capabilities", description: "Turnkey engineering solutions and capabilities.", url: `/site/${website.slug}/services` },
            { id: "4", icon: "📁", title: "Projects Portfolio", description: "Global deployments and projects.", url: `/site/${website.slug}/projects` },
            { id: "5", icon: "🤝", title: "OEMs & Partners", description: "Vendor partner details and certification QA.", url: `/site/${website.slug}/oems` },
            { id: "6", icon: "📝", title: "Corporate Blog", description: "News, research articles and strategic papers.", url: `/site/${website.slug}/blog` },
            { id: "7", icon: "💼", title: "Careers", description: "Join our team of elite engineers.", url: `/site/${website.slug}/careers` },
            { id: "8", icon: "📞", title: "Contact Us", description: "Corporate and subsidiary communications.", url: `/site/${website.slug}/contact` }
          ]
        })
      });
    } else if (rp.slug === "legal") {
      sections.push({
        type: "accordion",
        order: 1,
        settings: JSON.stringify({
          heading: "Legal Information & Disclaimers",
          subheading: "CORPORATE COMPLIANCE",
          accordion: [
            { id: "1", title: "1. Regulatory Disclosures", content: "Each Leons Group subsidiary is registered in its respective operational jurisdiction and meets local safety, environmental, and financial reporting standards." },
            { id: "2", title: "2. Intellectual Property", content: "All brand names, logos, registered trademarks, and patents listed are the properties of their respective corporate owners." },
            { id: "3", title: "3. Compliance Audits", content: "We maintain GAMP-5 and ISO validation cycles for precision engineering systems, healthcare products, and PCB manufacturing." }
          ]
        })
      });
    }

    // Write sections
    await createSections(page.id, sections);
  }
}

async function createPage(websiteId: string, tenantId: string, title: string, slug: string) {
  return await prisma.page.create({
    data: { websiteId, tenantId, title, slug, type: "page", status: "published" },
  });
}

async function createSections(pageId: string, sections: { type: string; order: number; settings: string }[]) {
  for (const s of sections) {
    await prisma.pageSection.create({
      data: { pageId, type: s.type, order: s.order, visible: true, settings: s.settings },
    });
  }
}

async function addOurCompaniesDropdown(menuId: string, order: number) {
  const parent = await prisma.menuItem.create({
    data: { menuId, label: "Our Companies", url: "#", order },
  });

  await prisma.menuItem.createMany({
    data: [
      { menuId, parentId: parent.id, label: "Leons Group", url: "/site/leons-group", order: 0 },
      { menuId, parentId: parent.id, label: "Crudex Controls", url: "/site/crudex-controls", order: 1 },
      { menuId, parentId: parent.id, label: "Leons Integration", url: "/site/leons-integration", order: 2 },
      { menuId, parentId: parent.id, label: "Peg-IT Healthcare", url: "/site/peg-it-healthcare", order: 3 },
      { menuId, parentId: parent.id, label: "NAF Media", url: "/site/naf-media", order: 4 },
      { menuId, parentId: parent.id, label: "Illuminated Minds", url: "/site/illuminated-minds", order: 5 },
      { menuId, parentId: parent.id, label: "SmarTec Electronics", url: "/site/smartec", order: 6 },
    ],
  });
}

async function rebuildHeaderMenu(website: any, tenantId: string) {
  console.log(`  - Rebuilding Header Menu for "${website.name}"`);
  const existingHeaderMenu = await prisma.menu.findFirst({
    where: { websiteId: website.id, type: "header" }
  });
  if (existingHeaderMenu) {
    await prisma.menuItem.deleteMany({
      where: { menuId: existingHeaderMenu.id }
    });
    await prisma.menu.delete({
      where: { id: existingHeaderMenu.id }
    });
  }

  const headerMenu = await prisma.menu.create({
    data: {
      websiteId: website.id,
      tenantId,
      name: "Main Menu",
      type: "header",
      status: "active"
    }
  });

  // 1. Home Link
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "Home",
      url: `/site/${website.slug}`,
      order: 0
    }
  });

  // 2. About Us Dropdown
  const aboutParent = await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "About Us",
      url: "#",
      order: 1
    }
  });
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      parentId: aboutParent.id,
      label: "About Company",
      url: `/site/${website.slug}/about`,
      order: 0
    }
  });
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      parentId: aboutParent.id,
      label: "About Promoter",
      url: `/site/${website.slug}/promoter`,
      order: 1
    }
  });
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      parentId: aboutParent.id,
      label: "Vision & Mission",
      url: `/site/${website.slug}/vision`,
      order: 2
    }
  });

  // 3. Our Companies Dropdown
  const companiesParent = await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "Our Companies",
      url: "#",
      order: 2
    }
  });
  await prisma.menuItem.createMany({
    data: [
      { menuId: headerMenu.id, parentId: companiesParent.id, label: "Crudex Controls", url: "/site/crudex-controls", order: 0 },
      { menuId: headerMenu.id, parentId: companiesParent.id, label: "Leons Integration", url: "/site/leons-integration", order: 1 },
      { menuId: headerMenu.id, parentId: companiesParent.id, label: "Peg-IT Healthcare", url: "/site/peg-it-healthcare", order: 2 },
      { menuId: headerMenu.id, parentId: companiesParent.id, label: "NAF Media", url: "/site/naf-media", order: 3 },
      { menuId: headerMenu.id, parentId: companiesParent.id, label: "Illuminated Minds", url: "/site/illuminated-minds", order: 4 },
      { menuId: headerMenu.id, parentId: companiesParent.id, label: "SmarTec", url: "/site/smartec", order: 5 },
    ]
  });

  // 4. Services Dropdown
  const servicesParent = await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "Services & Capabilities",
      url: "#",
      order: 3
    }
  });
  await prisma.menuItem.createMany({
    data: [
      { menuId: headerMenu.id, parentId: servicesParent.id, label: "Energy Solutions", url: `/site/${website.slug}/services#energy`, order: 0 },
      { menuId: headerMenu.id, parentId: servicesParent.id, label: "Industrial Automation", url: `/site/${website.slug}/services#industrial`, order: 1 },
      { menuId: headerMenu.id, parentId: servicesParent.id, label: "Healthcare Solutions", url: `/site/${website.slug}/services#healthcare`, order: 2 },
      { menuId: headerMenu.id, parentId: servicesParent.id, label: "PCB & EMS", url: `/site/${website.slug}/services#pcb`, order: 3 },
      { menuId: headerMenu.id, parentId: servicesParent.id, label: "Media Solutions", url: `/site/${website.slug}/services#media`, order: 4 },
      { menuId: headerMenu.id, parentId: servicesParent.id, label: "Education Solutions", url: `/site/${website.slug}/services#education`, order: 5 },
    ]
  });

  // 5. Energy Division
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "Energy Division",
      url: `/site/${website.slug}/energy`,
      order: 4
    }
  });

  // 6. Projects Portfolio
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "Projects Portfolio",
      url: `/site/${website.slug}/projects`,
      order: 5
    }
  });

  // 7. OEMs & Partners
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "OEMs & Partners",
      url: `/site/${website.slug}/oems`,
      order: 6
    }
  });

  // 8. Blog
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "Blog",
      url: `/site/${website.slug}/blog`,
      order: 7
    }
  });

  // 9. Career
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "Career",
      url: `/site/${website.slug}/careers`,
      order: 8
    }
  });

  // 10. Contact Us
  await prisma.menuItem.create({
    data: {
      menuId: headerMenu.id,
      label: "Contact Us",
      url: `/site/${website.slug}/contact`,
      order: 9
    }
  });
}

async function rebuildFooterMenu(website: any, tenantId: string) {
  console.log(`  - Rebuilding Footer Menu for "${website.name}"`);
  const existingFooterMenus = await prisma.menu.findMany({
    where: { websiteId: website.id, type: "footer" }
  });
  for (const fm of existingFooterMenus) {
    await prisma.menuItem.deleteMany({ where: { menuId: fm.id } });
    await prisma.menu.delete({ where: { id: fm.id } });
  }

  // 1. Quick Links Column
  const quickLinksMenu = await prisma.menu.create({
    data: {
      websiteId: website.id,
      tenantId,
      name: "Quick Links",
      type: "footer",
      status: "active"
    }
  });
  await prisma.menuItem.createMany({
    data: [
      { menuId: quickLinksMenu.id, label: "Home", url: `/site/${website.slug}`, order: 0 },
      { menuId: quickLinksMenu.id, label: "About Us", url: `/site/${website.slug}/about`, order: 1 },
      { menuId: quickLinksMenu.id, label: "Services & Capabilities", url: `/site/${website.slug}/services`, order: 2 },
      { menuId: quickLinksMenu.id, label: "Blog", url: `/site/${website.slug}/blog`, order: 3 },
      { menuId: quickLinksMenu.id, label: "Careers", url: `/site/${website.slug}/careers`, order: 4 },
      { menuId: quickLinksMenu.id, label: "Contact Us", url: `/site/${website.slug}/contact`, order: 5 },
    ]
  });

  // 2. Legal Pages Column
  const legalMenu = await prisma.menu.create({
    data: {
      websiteId: website.id,
      tenantId,
      name: "Legal Pages",
      type: "footer",
      status: "active"
    }
  });
  await prisma.menuItem.createMany({
    data: [
      { menuId: legalMenu.id, label: "Terms & Conditions", url: `/site/${website.slug}/terms`, order: 0 },
      { menuId: legalMenu.id, label: "Privacy Policy", url: `/site/${website.slug}/privacy-policy`, order: 1 },
      { menuId: legalMenu.id, label: "Sitemap", url: `/site/${website.slug}/sitemap`, order: 2 },
      { menuId: legalMenu.id, label: "Legal Pages", url: `/site/${website.slug}/legal`, order: 3 },
    ]
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
