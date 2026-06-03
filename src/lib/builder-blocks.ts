import { SectionType, SectionContent } from "@/types/builder";

export interface BlockDef {
  type: SectionType | string;
  label: string;
  icon: string;
  category: string;
  defaultContent: SectionContent;
  defaultStyles?: Record<string, any>;
}

export const BLOCK_CATEGORIES = [
  "Layout", "Content", "Media", "Commerce", "Interactive", "Advanced",
];

export const BLOCKS: BlockDef[] = [
  // ── Layout ──────────────────────────────────────────────────────────────────
  {
    type: "hero", label: "Hero Banner", icon: "🖼️", category: "Layout",
    defaultContent: {
      heading: "Build Something Amazing",
      subheading: "ENTERPRISE SOLUTIONS",
      description: "A compelling description that drives action and converts visitors into customers.",
      layout: "centered",
      bgColor: "#0f172a", textColor: "#ffffff",
      paddingTop: "120", paddingBottom: "120",
      buttons: [
        { label: "Get Started", url: "#", style: "primary", size: "lg" },
        { label: "Watch Demo", url: "#", style: "outline", size: "lg" },
      ],
    },
  },
  {
    type: "columns", label: "Columns", icon: "⬛", category: "Layout",
    defaultContent: {
      columns: 2,
      gap: "32px",
      columnDefs: [
        { width: "6", heading: "Column 1", description: "Content for column one.", alignment: "left" },
        { width: "6", heading: "Column 2", description: "Content for column two.", alignment: "left" },
      ],
    },
  },
  {
    type: "spacer", label: "Spacer", icon: "↕️", category: "Layout",
    defaultContent: { height: "60px" },
  },
  {
    type: "announcement-bar", label: "Announcement Bar", icon: "📢", category: "Layout",
    defaultContent: {
      text: "🎉 Special Offer! Get 30% off your first month. ",
      linkLabel: "Claim Now →",
      linkUrl: "#",
      bgColor: "#f59e0b",
      textColor: "#000000",
      dismissible: true,
    },
  },
  // ── Content ─────────────────────────────────────────────────────────────────
  {
    type: "about", label: "About", icon: "ℹ️", category: "Content",
    defaultContent: {
      heading: "About Our Company",
      subheading: "OUR STORY",
      description: "We are a passionate team of experts dedicated to delivering excellence and transforming businesses through innovative technology solutions.",
      layout: "left",
      imageUrl: "",
      paddingTop: "80", paddingBottom: "80",
      buttons: [{ label: "Learn More", url: "#", style: "primary" }],
    },
  },
  {
    type: "services", label: "Services", icon: "⚙️", category: "Content",
    defaultContent: {
      heading: "Our Services",
      subheading: "WHAT WE OFFER",
      description: "Explore our comprehensive range of professional services designed to help your business grow.",
      columns: 3, paddingTop: "80", paddingBottom: "80",
      items: [
        { id: "1", title: "Strategy & Planning", description: "We craft data-driven strategies to accelerate your business growth.", icon: "🚀" },
        { id: "2", title: "Design & Branding", description: "Stunning visual identities that make your brand unforgettable.", icon: "🎨" },
        { id: "3", title: "Technology Solutions", description: "Cutting-edge tech implementation tailored to your unique needs.", icon: "💡" },
        { id: "4", title: "Digital Marketing", description: "ROI-focused campaigns across all major digital platforms.", icon: "📈" },
        { id: "5", title: "Analytics & Insights", description: "Turn data into decisions with our advanced analytics suite.", icon: "📊" },
        { id: "6", title: "Ongoing Support", description: "24/7 expert support to keep your systems running smoothly.", icon: "🛡️" },
      ],
    },
  },
  {
    type: "features", label: "Features", icon: "✨", category: "Content",
    defaultContent: {
      heading: "Why Choose Us",
      subheading: "KEY FEATURES",
      columns: 3, paddingTop: "80", paddingBottom: "80",
      items: [
        { id: "1", title: "Lightning Fast", description: "Optimized for speed and performance at every scale.", icon: "⚡" },
        { id: "2", title: "Enterprise Security", description: "Bank-grade encryption and security standards.", icon: "🔒" },
        { id: "3", title: "99.9% Uptime", description: "Reliable infrastructure with SLA guarantees.", icon: "🏆" },
        { id: "4", title: "Real-time Analytics", description: "Live dashboards and reporting at your fingertips.", icon: "📊" },
        { id: "5", title: "Scalable Platform", description: "Grows with your business from startup to enterprise.", icon: "📐" },
        { id: "6", title: "24/7 Support", description: "Expert help whenever you need it, day or night.", icon: "💬" },
      ],
    },
  },
  {
    type: "team", label: "Team", icon: "👥", category: "Content",
    defaultContent: {
      heading: "Meet Our Team",
      subheading: "THE PEOPLE BEHIND US",
      description: "Our diverse team of world-class professionals is dedicated to your success.",
      columns: 4, paddingTop: "80", paddingBottom: "80",
      team: [
        { name: "Alexandra Chen", role: "CEO & Co-Founder", bio: "10+ years in enterprise SaaS", imageUrl: "" },
        { name: "Marcus Johnson", role: "CTO", bio: "Former Google engineer", imageUrl: "" },
        { name: "Priya Patel", role: "Head of Design", bio: "Award-winning UX designer", imageUrl: "" },
        { name: "David Rodriguez", role: "VP of Sales", bio: "Scaled to $50M ARR", imageUrl: "" },
      ],
    },
  },
  {
    type: "testimonials", label: "Testimonials", icon: "💬", category: "Content",
    defaultContent: {
      heading: "What Our Clients Say",
      subheading: "TESTIMONIALS",
      paddingTop: "80", paddingBottom: "80",
      layout: "grid",
      testimonials: [
        { name: "Sarah Mitchell", role: "CEO", company: "TechCorp Inc", quote: "This platform transformed our entire operations. ROI was 400% in the first quarter!", rating: 5 },
        { name: "James Thornton", role: "CTO", company: "DataFlow Systems", quote: "Best-in-class technology. The support team is incredibly responsive and knowledgeable.", rating: 5 },
        { name: "Emily Chen", role: "Product Manager", company: "Innovate Co", quote: "The most intuitive enterprise solution I have ever worked with. Highly recommended.", rating: 5 },
      ],
    },
  },
  {
    type: "faq", label: "FAQ", icon: "❓", category: "Content",
    defaultContent: {
      heading: "Frequently Asked Questions",
      subheading: "FAQ",
      description: "Find answers to the most common questions about our products and services.",
      paddingTop: "80", paddingBottom: "80",
      faqs: [
        { question: "What makes your platform different?", answer: "We offer an enterprise-grade solution built for scale, with best-in-class security, performance, and a 99.9% uptime SLA." },
        { question: "How long does implementation take?", answer: "Most implementations are completed within 2–4 weeks, with full onboarding and training included." },
        { question: "Do you offer custom integrations?", answer: "Yes, we offer API-first architecture and can integrate with any existing tools in your stack." },
        { question: "What is your pricing model?", answer: "We offer flexible pricing plans starting at $29/month. Enterprise plans include custom pricing and dedicated support." },
        { question: "Is there a free trial?", answer: "Yes! We offer a full-featured 14-day trial with no credit card required." },
      ],
    },
  },
  {
    type: "stats", label: "Stats Counter", icon: "📊", category: "Content",
    defaultContent: {
      heading: "Our Numbers Speak",
      subheading: "BY THE NUMBERS",
      paddingTop: "80", paddingBottom: "80",
      bgColor: "#0f172a", textColor: "#ffffff",
      stats: [
        { value: "5000", suffix: "+", label: "Clients Served" },
        { value: "12000", suffix: "+", label: "Projects Delivered" },
        { value: "15", suffix: "+", label: "Years of Excellence" },
        { value: "99", suffix: "%", label: "Satisfaction Rate" },
      ],
    },
  },
  {
    type: "pricing", label: "Pricing", icon: "💰", category: "Content",
    defaultContent: {
      heading: "Simple, Transparent Pricing",
      subheading: "PRICING PLANS",
      description: "Choose the plan that fits your needs. Upgrade or downgrade at any time.",
      paddingTop: "80", paddingBottom: "80",
      pricing: [
        {
          name: "Starter", price: "$29", period: "/month",
          description: "Perfect for small teams getting started.",
          features: ["5 Projects", "10GB Storage", "Basic Analytics", "Email Support", "API Access"],
          buttonLabel: "Start Free Trial", buttonUrl: "#", buttonStyle: "outline",
        },
        {
          name: "Professional", price: "$79", period: "/month",
          description: "Everything you need to scale your business.",
          features: ["Unlimited Projects", "100GB Storage", "Advanced Analytics", "Priority Support", "Custom Integrations", "Team Collaboration"],
          highlighted: true, badge: "Most Popular",
          buttonLabel: "Get Started", buttonUrl: "#", buttonStyle: "primary",
        },
        {
          name: "Enterprise", price: "Custom", period: "",
          description: "Tailored solutions for large organizations.",
          features: ["Everything in Pro", "Unlimited Storage", "Dedicated Account Manager", "Custom SLA", "On-premise Option", "SSO/SAML"],
          buttonLabel: "Contact Sales", buttonUrl: "#", buttonStyle: "outline",
        },
      ],
    },
  },
  {
    type: "timeline", label: "Timeline", icon: "📅", category: "Content",
    defaultContent: {
      heading: "Our Journey",
      subheading: "MILESTONES",
      paddingTop: "80", paddingBottom: "80",
      timeline: [
        { year: "2012", title: "Company Founded", description: "Started with a bold vision to transform the industry." },
        { year: "2015", title: "Series A Funding", description: "Raised $5M to accelerate product development." },
        { year: "2018", title: "Global Expansion", description: "Expanded operations to 25+ countries worldwide." },
        { year: "2021", title: "Platform Launch", description: "Launched our enterprise SaaS platform to massive adoption." },
        { year: "2024", title: "Industry Leader", description: "Recognized as the #1 platform in our category." },
      ],
    },
  },
  {
    type: "cta", label: "Call to Action", icon: "📣", category: "Content",
    defaultContent: {
      heading: "Ready to Transform Your Business?",
      subheading: "GET STARTED TODAY",
      description: "Join thousands of companies already growing with our platform. Start your free trial now.",
      bgColor: "#2563eb", textColor: "#ffffff", paddingTop: "80", paddingBottom: "80",
      buttons: [
        { label: "Start Free Trial", url: "#", style: "white", size: "lg" },
        { label: "Book a Demo", url: "#", style: "outline", size: "lg" },
      ],
    },
  },
  {
    type: "cards", label: "Cards", icon: "🃏", category: "Content",
    defaultContent: {
      heading: "Featured Cards",
      subheading: "HIGHLIGHTS",
      columns: 3, paddingTop: "80", paddingBottom: "80",
      items: [
        { id: "1", title: "Card One", description: "This is the first card description.", badge: "New", imageUrl: "" },
        { id: "2", title: "Card Two", description: "This is the second card description.", imageUrl: "" },
        { id: "3", title: "Card Three", description: "This is the third card description.", imageUrl: "" },
      ],
    },
  },
  {
    type: "logo-bar", label: "Logo Bar", icon: "🏷️", category: "Content",
    defaultContent: {
      heading: "Trusted By Industry Leaders",
      paddingTop: "60", paddingBottom: "60",
      logos: [
        { name: "Company A", imageUrl: "" },
        { name: "Company B", imageUrl: "" },
        { name: "Company C", imageUrl: "" },
        { name: "Company D", imageUrl: "" },
        { name: "Company E", imageUrl: "" },
      ],
    },
  },
  // ── Media ────────────────────────────────────────────────────────────────────
  {
    type: "gallery", label: "Gallery", icon: "🖼️", category: "Media",
    defaultContent: {
      heading: "Our Portfolio",
      subheading: "GALLERY",
      description: "Browse through our collection of work and projects.",
      columns: 3, paddingTop: "80", paddingBottom: "80",
      layout: "grid",
      gallery: [],
    },
  },
  {
    type: "video", label: "Video Section", icon: "🎬", category: "Media",
    defaultContent: {
      heading: "See It In Action",
      subheading: "PRODUCT DEMO",
      description: "Watch how our platform can transform your workflow.",
      paddingTop: "80", paddingBottom: "80",
      videoType: "youtube", videoId: "", videoUrl: "",
    },
  },
  {
    type: "slider", label: "Hero Slider", icon: "🎠", category: "Media",
    defaultContent: {
      paddingTop: "0", paddingBottom: "0",
      autoplay: true, interval: 5000, showDots: true, showArrows: true,
      slides: [
        { heading: "Slide One", description: "First slide description.", buttonLabel: "Learn More", buttonUrl: "#", imageUrl: "", bgColor: "#0f172a", textColor: "#ffffff" },
        { heading: "Slide Two", description: "Second slide description.", buttonLabel: "Get Started", buttonUrl: "#", imageUrl: "", bgColor: "#1e40af", textColor: "#ffffff" },
        { heading: "Slide Three", description: "Third slide description.", buttonLabel: "Contact Us", buttonUrl: "#", imageUrl: "", bgColor: "#065f46", textColor: "#ffffff" },
      ],
    },
  },
  // ── Commerce ─────────────────────────────────────────────────────────────────
  {
    type: "products", label: "Products", icon: "🛍️", category: "Commerce",
    defaultContent: {
      heading: "Our Products",
      subheading: "FEATURED PRODUCTS",
      description: "Discover our curated collection of products.",
      columns: 3, paddingTop: "80", paddingBottom: "80",
      items: [
        { id: "1", title: "Product Alpha", subtitle: "$99.00", description: "Professional-grade solution for your needs.", badge: "Best Seller" },
        { id: "2", title: "Product Beta", subtitle: "$149.00", description: "Advanced features for power users.", badge: "New" },
        { id: "3", title: "Product Gamma", subtitle: "$199.00", description: "Enterprise solution with full support." },
      ],
    },
  },
  // ── Interactive ──────────────────────────────────────────────────────────────
  {
    type: "accordion", label: "Accordion", icon: "📋", category: "Interactive",
    defaultContent: {
      heading: "Accordion Content",
      subheading: "EXPANDABLE SECTIONS",
      paddingTop: "80", paddingBottom: "80",
      accordion: [
        { title: "What is your core product?", content: "Our core product is an enterprise-grade platform that unifies your entire business operations into a single, intuitive interface." },
        { title: "How does billing work?", content: "We offer monthly and annual billing options. Annual plans come with a 20% discount. Cancel anytime, no questions asked." },
        { title: "Can I migrate existing data?", content: "Yes! We provide full data migration assistance with dedicated support throughout the entire process." },
      ],
    },
  },
  {
    type: "tabs", label: "Tabs", icon: "🗂️", category: "Interactive",
    defaultContent: {
      heading: "Tabbed Content",
      subheading: "CATEGORIES",
      paddingTop: "80", paddingBottom: "80",
      tabs: [
        { label: "Overview", icon: "📋", content: "This is the overview content. Add your main information here to give visitors a quick summary." },
        { label: "Features", icon: "✨", content: "Explore all the powerful features that make our platform stand out from the competition." },
        { label: "Pricing", icon: "💰", content: "Transparent pricing that scales with your business. No hidden fees, ever." },
        { label: "Support", icon: "🛡️", content: "World-class support with 99.9% uptime SLA and dedicated account managers." },
      ],
    },
  },
  // ── Advanced ─────────────────────────────────────────────────────────────────
  {
    type: "contact-form", label: "Contact Form", icon: "📧", category: "Advanced",
    defaultContent: {
      heading: "Get In Touch",
      subheading: "CONTACT US",
      description: "Have questions? Our team of experts is ready to help you succeed.",
      paddingTop: "80", paddingBottom: "80",
      formId: null,
      showMap: false,
      contactInfo: [
        { icon: "📍", label: "Address", value: "123 Business Ave, Suite 100" },
        { icon: "📞", label: "Phone", value: "+1 (800) 123-4567" },
        { icon: "📧", label: "Email", value: "hello@company.com" },
      ],
    },
  },
  {
    type: "blog-list", label: "Blog List", icon: "📝", category: "Advanced",
    defaultContent: {
      heading: "Latest Insights",
      subheading: "BLOG",
      description: "Stay updated with our latest articles, news, and industry insights.",
      columns: 3, paddingTop: "80", paddingBottom: "80",
      items: [
        { id: "1", title: "Top 10 Enterprise Strategies for 2025", description: "Discover the strategies that top companies are using to stay ahead.", badge: "Strategy", url: "#" },
        { id: "2", title: "How to Scale Your SaaS Business", description: "A comprehensive guide to scaling from 100 to 10,000 customers.", badge: "Growth", url: "#" },
        { id: "3", title: "The Future of Digital Transformation", description: "Explore trends shaping the next decade of business technology.", badge: "Technology", url: "#" },
      ],
    },
  },
  {
    type: "custom-html", label: "Custom HTML", icon: "💻", category: "Advanced",
    defaultContent: {
      html: '<div class="p-4 text-center"><h3 class="fw-bold">Custom HTML Block</h3><p class="text-muted">Add any custom HTML, CSS, or embedded code here.</p></div>',
      paddingTop: "40", paddingBottom: "40",
    },
  },
  {
    type: "icon-grid", label: "Icon Grid", icon: "🔲", category: "Advanced",
    defaultContent: {
      heading: "Our Capabilities",
      subheading: "WHAT WE DO",
      paddingTop: "80", paddingBottom: "80",
      columns: 4,
      items: [
        { id: "1", icon: "🚀", title: "Fast Delivery" },
        { id: "2", icon: "🔒", title: "Secure Systems" },
        { id: "3", icon: "📊", title: "Data Analytics" },
        { id: "4", icon: "💡", title: "Innovation" },
        { id: "5", icon: "🌐", title: "Global Reach" },
        { id: "6", icon: "⚙️", title: "Automation" },
        { id: "7", icon: "🤝", title: "Partnerships" },
        { id: "8", icon: "🏆", title: "Excellence" },
      ],
    },
  },
];
