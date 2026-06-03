export type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export type SectionType =
  | 'hero' | 'about' | 'services' | 'features' | 'products'
  | 'team' | 'testimonials' | 'faq' | 'pricing' | 'gallery'
  | 'video' | 'stats' | 'timeline' | 'cta' | 'contact-form'
  | 'blog-list' | 'accordion' | 'tabs' | 'cards' | 'slider'
  | 'columns' | 'spacer' | 'custom-html' | 'announcement-bar'
  | 'logo-bar' | 'pricing-table' | 'icon-grid';

export interface BuilderButton {
  label: string;
  url: string;
  style: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'white';
  target?: '_self' | '_blank';
  icon?: string;
  size?: 'sm' | 'md' | 'lg';
}

export interface BuilderBackground {
  type: 'color' | 'gradient' | 'image' | 'video' | 'none';
  color?: string;
  gradient?: string;
  imageUrl?: string;
  imageSize?: 'cover' | 'contain' | 'auto';
  imagePosition?: string;
  videoUrl?: string;
  videoType?: 'youtube' | 'vimeo' | 'upload';
  overlay?: string;
  overlayOpacity?: number;
}

export interface BuilderTypography {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textTransform?: string;
  textAlign?: string;
}

export interface BuilderSpacing {
  paddingTop?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  paddingRight?: string;
  marginTop?: string;
  marginBottom?: string;
}

export interface BuilderSectionStyles {
  background?: BuilderBackground;
  textColor?: string;
  spacing?: BuilderSpacing;
  borderRadius?: string;
  boxShadow?: string;
  minHeight?: string;
  containerWidth?: 'full' | 'container' | 'narrow' | 'wide';
  animation?: string;
  customCss?: string;
  // Responsive overrides
  tablet?: Partial<BuilderSectionStyles>;
  mobile?: Partial<BuilderSectionStyles>;
  // Visibility
  hideOnDesktop?: boolean;
  hideOnTablet?: boolean;
  hideOnMobile?: boolean;
}

export type SectionContent = Record<string, any>;

export interface BuilderSection {
  id: string;
  type: SectionType | string;
  title?: string;
  order: number;
  visible: boolean;
  content?: SectionContent;
  settings?: SectionContent;
  styles?: BuilderSectionStyles | any;
  components?: BuilderElement[];
  locked?: boolean;
  anchor?: string;
  customClass?: string;
}

export interface BuilderElement {
  id: string;
  type: string;
  parentId?: string;
  order: number;
  content: any;
  settings: any;
  styles: any;
  children?: BuilderElement[];
  visible?: boolean;
}

export interface BuilderState {
  pageId: string;
  sections: BuilderSection[];
  selectedElementId: string | null;
  history: BuilderSection[][];
  historyIndex: number;
  viewMode: DeviceMode;
  isDirty?: boolean;
}

export interface PageMeta {
  title: string;
  slug: string;
  status: 'draft' | 'published' | 'inactive';
  websiteId: string;
  parentId?: string;
  customCss?: string;
  customJs?: string;
}

export interface SeoMeta {
  metaTitle?: string;
  metaDesc?: string;
  ogImage?: string;
  canonical?: string;
  robots?: string;
  schema?: string;
}
