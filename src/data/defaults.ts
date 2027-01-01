import { FOOTPRINT_METRICS, PROMO_SLIDES } from './catalog.ts';
import { INSIGHT_ARTICLES, TESTIMONIALS } from './editorial.ts';
import type { SiteContentData } from '../types/site.ts';

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  hero: {
    eyebrowIndividuals: 'VFS Global for Individuals',
    headlineIndividuals: 'Welcome to VFS Global',
    subcopyIndividuals:
      'Select your service, country of application, and destination below to reach your dedicated application portal.',
    eyebrowGovernments: 'VFS Global for Governments',
    headlineGovernments: 'Trusted partner for sovereign mobility',
    subcopyGovernments:
      'We design and operate secure, scalable visa, passport, identity, and citizen service infrastructure for 71 client governments across 170 countries.',
    anniversaryText: '25 Years of Trusted Mobility',
    insuranceNoticePrefix: 'Every journey deserves protection! Find your',
    insuranceHighlight: 'Travel Medical Insurance',
    insuranceNoticeSuffix: 'solution today.',
  },
  footprint: {
    eyebrow: 'Footprint',
    headlinePrefix: 'Since 2001, we have processed over',
    transactionCount: '581.11',
    headlineSuffix: 'million transactions*',
    footnote:
      '* Comprising 355.01 million transactions by VFS Global and 226.10 million transactions by CIX Citizen Experience',
    linkLabel: 'We work globally, click on the link to find out more',
    metrics: FOOTPRINT_METRICS.map((m) => ({ value: m.value, label: m.label })),
  },
  promoSlides: PROMO_SLIDES.map((slide) => ({
    ...slide,
    highlights: [...slide.highlights],
  })),
  testimonials: TESTIMONIALS.map((item) => ({ ...item })),
  insights: INSIGHT_ARTICLES.map((article) => ({
    ...article,
    paragraphs: [...article.paragraphs],
    keyPoints: [...article.keyPoints],
  })),
  updatedAt: new Date().toISOString(),
};
