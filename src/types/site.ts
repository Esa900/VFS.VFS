export interface SiteHeroContent {
  eyebrowIndividuals: string;
  headlineIndividuals: string;
  subcopyIndividuals: string;
  eyebrowGovernments: string;
  headlineGovernments: string;
  subcopyGovernments: string;
  anniversaryText: string;
  insuranceNoticePrefix: string;
  insuranceHighlight: string;
  insuranceNoticeSuffix: string;
}

export interface SiteFootprintMetric {
  value: string;
  label: string;
}

export interface SiteFootprintContent {
  eyebrow: string;
  headlinePrefix: string;
  transactionCount: string;
  headlineSuffix: string;
  footnote: string;
  linkLabel: string;
  metrics: SiteFootprintMetric[];
}

export interface EditablePromoSlide {
  id: string;
  headline: string;
  subline: string;
  offer: string;
  ctaLabel: string;
  partner: string;
  disclaimer: string;
  tone: 'coastal' | 'navy' | 'slate' | 'vermilion' | 'steel';
  details: string;
  highlights: string[];
}

export interface EditableTestimonial {
  id: string;
  quote: string;
  author: string;
  country: string;
}

export interface EditableInsight {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  image?: string;
  imageAlt?: string;
  featured: boolean;
  excerpt: string;
  paragraphs: string[];
  keyPoints: string[];
}

export interface SiteContentData {
  hero: SiteHeroContent;
  footprint: SiteFootprintContent;
  promoSlides: EditablePromoSlide[];
  testimonials: EditableTestimonial[];
  insights: EditableInsight[];
  updatedAt: string;
}

export type EnquiryStatus = 'new' | 'in_review' | 'resolved';

export interface EnquiryRecord {
  id: string;
  reference: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface RouteLookupRecord {
  id: string;
  serviceTab: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  createdAt: string;
}

export interface AdminStatusResponse {
  configured: boolean;
  setupRequired: boolean;
  authenticated: boolean;
  source: 'env' | 'claimed' | 'none';
}

export interface AdminOverviewResponse {
  totalEnquiries: number;
  newEnquiries: number;
  resolvedEnquiries: number;
  totalRouteLookups: number;
  promoSlidesCount: number;
  testimonialsCount: number;
  insightsCount: number;
  updatedAt: string;
  recentLookups: RouteLookupRecord[];
  recentEnquiries: EnquiryRecord[];
}
