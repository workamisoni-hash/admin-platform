import { PageSection } from "@/types/content";
import {
  HeroSection, AboutSection, ServicesSection, StatsSection,
  GallerySection, FAQSection, TestimonialsSection, CTASection,
  ContactFormSection, TeamSection, TimelineSection, BlogListSection,
  VideoSection, ProductsSection, CustomHtmlSection,
  SliderSection, PricingSection, TabsSection, AccordionSection,
  LogoBarSection, FeaturesSection, CardsSection, IconGridSection,
  AnnouncementBarSection, ColumnsSection, SpacerSection,
} from "@/components/sections/SectionRenderers";

interface SectionRendererProps {
  section: PageSection;
  websiteId: string;
}

export default function SectionRenderer({ section, websiteId }: SectionRendererProps) {
  const { type, settings, content } = section;
  
  const parseJson = (val: any) => {
    if (typeof val === 'string') {
      try { return JSON.parse(val); } catch (e) { return {}; }
    }
    return val || {};
  };

  const sectionContent = parseJson(settings || content);

  if (!sectionContent || Object.keys(sectionContent).length === 0) return null;

  switch (type) {
    case "hero":
      return <HeroSection content={sectionContent} websiteId={websiteId} />;
    case "about":
      return <AboutSection content={sectionContent} />;
    case "services":
      return <ServicesSection content={sectionContent} />;
    case "products":
      return <ProductsSection content={sectionContent} />;
    case "stats":
      return <StatsSection content={sectionContent} />;
    case "gallery":
      return <GallerySection content={sectionContent} />;
    case "faq":
      return <FAQSection content={sectionContent} />;
    case "testimonials":
      return <TestimonialsSection content={sectionContent} />;
    case "cta":
      return <CTASection content={sectionContent} />;
    case "contact-form":
      return <ContactFormSection content={sectionContent} websiteId={websiteId} />;
    case "team":
      return <TeamSection content={sectionContent} />;
    case "timeline":
      return <TimelineSection content={sectionContent} />;
    case "blog-list":
      return <BlogListSection content={sectionContent} />;
    case "video":
      return <VideoSection content={sectionContent} />;
    case "custom-html":
      return <CustomHtmlSection content={sectionContent} />;
    case "slider":
      return <SliderSection content={sectionContent} />;
    case "pricing":
      return <PricingSection content={sectionContent} />;
    case "tabs":
      return <TabsSection content={sectionContent} />;
    case "accordion":
      return <AccordionSection content={sectionContent} />;
    case "logo-bar":
      return <LogoBarSection content={sectionContent} />;
    case "features":
      return <FeaturesSection content={sectionContent} />;
    case "cards":
      return <CardsSection content={sectionContent} />;
    case "icon-grid":
      return <IconGridSection content={sectionContent} />;
    case "announcement-bar":
      return <AnnouncementBarSection content={sectionContent} />;
    case "columns":
      return <ColumnsSection content={sectionContent} />;
    case "spacer":
      return <SpacerSection content={sectionContent} />;
    default:
      return null;
  }
}
