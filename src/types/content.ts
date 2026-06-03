export interface SectionButton {
  label: string;
  url: string;
  style?: "primary" | "secondary" | "outline" | "ghost";
  target?: string;
  icon?: string;
}

export interface SectionItem {
  id?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  icon?: string;
  url?: string;
  badge?: string;
  value?: string;
}

export interface GalleryItem {
  url: string;
  alt?: string;
  caption?: string;
}

export interface SectionContent {
  heading?: string;
  subheading?: string;
  description?: string;
  richText?: string;
  imageUrl?: string;
  imageAlt?: string;
  backgroundImage?: string;
  backgroundOverlay?: string;
  videoId?: string;
  videoUrl?: string;
  videoType?: "upload" | "youtube" | "vimeo";
  videoAutoplay?: boolean;
  videoMuted?: boolean;
  videoLoop?: boolean;
  videoThumbnail?: string;
  buttons?: SectionButton[];
  layout?: "centered" | "left" | "right" | "split" | "grid";
  columns?: number;
  paddingTop?: string;
  paddingBottom?: string;
  bgColor?: string;
  textColor?: string;
  items?: SectionItem[];
  gallery?: GalleryItem[];
  formId?: string;
  form?: any;
  html?: string;
  faqs?: { question: string; answer: string }[];
  testimonials?: { name: string; role?: string; company?: string; avatar?: string; quote: string; rating?: number }[];
  team?: { name: string; role?: string; bio?: string; imageUrl?: string; socialLinks?: any }[];
  timeline?: { year?: string; title: string; description?: string; icon?: string }[];
  stats?: { value: string; label: string; prefix?: string; suffix?: string; icon?: string }[];
}

export interface PageSection {
  id: string;
  pageId: string;
  type: string;
  title?: string | null;
  content?: SectionContent; // Legacy
  settings?: SectionContent; // New
  styles?: any;
  order: number;
  visible: boolean;
  components?: any[];
}

export interface WebsiteBranding {
  logoUrl?: string | null;
  logoAlt?: string | null;
  faviconUrl?: string | null;
  darkLogoUrl?: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  fontHeading?: string;
  fontBody?: string;
  headerBg?: string | null;
  footerBg?: string | null;
  footerText?: string | null;
  footerCopyright?: string | null;
  socialLinks?: any;
  customCss?: string | null;
  customJs?: string | null;
}

export interface MenuItem {
  id: string;
  label: string;
  url?: string | null;
  pageId?: string | null;
  target?: string;
  children?: MenuItem[];
}

export interface SiteData {
  website: {
    id: string;
    name: string;
    slug: string;
    businessType?: string;
    theme?: string;
  };
  branding: WebsiteBranding | null;
  menus: { id: string; type: string; items: MenuItem[] }[];
  modules: Record<string, boolean>;
  seo: any;
}
