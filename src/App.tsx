import { useCallback, useEffect, useState } from 'react';
import {
  COUNTRIES,
  type AudienceMode,
  type ServiceTabId,
} from './data/catalog';
import { DEFAULT_SITE_CONTENT } from './data/defaults';
import type { SiteContentData } from './types/site';
import {
  AccessibilityWidget,
  type AccessibilityPrefs,
} from './components/AccessibilityWidget';
import { AdminPanel } from './components/AdminPanel';
import { BottomLookupBand } from './components/BottomLookupBand';
import { FeaturedInsights } from './components/FeaturedInsights';
import { FootprintSection } from './components/FootprintSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import {
  InteractiveDrawers,
  type DrawerState,
} from './components/InteractiveDrawers';
import { OptionalServices } from './components/OptionalServices';
import { PromoCarousel } from './components/PromoCarousel';
import { TestimonialsSection } from './components/TestimonialsSection';

const STORAGE_KEY = 'vfs_a11y_prefs_v1';

function isAdminPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  return clean === '/admin' || clean.endsWith('/admin');
}

function loadPrefs(): AccessibilityPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { largeText: false, highContrast: false, reducedMotion: false };
    const parsed = JSON.parse(raw) as Partial<AccessibilityPrefs>;
    return {
      largeText: Boolean(parsed.largeText),
      highContrast: Boolean(parsed.highContrast),
      reducedMotion: Boolean(parsed.reducedMotion),
    };
  } catch {
    return { largeText: false, highContrast: false, reducedMotion: false };
  }
}

export function App() {
  const [showAdmin, setShowAdmin] = useState<boolean>(() =>
    isAdminPath(window.location.pathname)
  );
  const [siteContent, setSiteContent] = useState<SiteContentData>(
    DEFAULT_SITE_CONTENT
  );

  const [audience, setAudience] = useState<AudienceMode>('individuals');
  const [activeTab, setActiveTab] = useState<ServiceTabId>('visas');
  const [fromCountry, setFromCountry] = useState('');
  const [toCountry, setToCountry] = useState('');
  const [activeSection, setActiveSection] = useState('home');
  const [drawer, setDrawer] = useState<DrawerState>({ type: 'none' });
  const [a11y, setA11y] = useState<AccessibilityPrefs>(loadPrefs);

  // Sync SPA route with browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      setShowAdmin(isAdminPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Load live CMS content from backend API when available
  useEffect(() => {
    let cancelled = false;
    async function loadContent() {
      try {
        const res = await fetch('/api/site-data');
        if (!res.ok) return;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return;
        const data = (await res.json()) as SiteContentData & { isDefault?: boolean };
        if (!cancelled && data && !data.isDefault && data.hero && data.footprint) {
          setSiteContent(data);
        }
      } catch {
        // Keep bundled defaults gracefully if offline or static-only
      }
    }
    loadContent();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('a11y-large-text', a11y.largeText);
    root.classList.toggle('a11y-high-contrast', a11y.highContrast);
    root.classList.toggle('a11y-reduced-motion', a11y.reducedMotion);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(a11y));
    } catch {
      // Ignore storage quota errors
    }
  }, [a11y]);

  useEffect(() => {
    if (showAdmin) return;
    const sectionIds = ['home', 'solutions', 'footprint', 'insights'];
    const handleScroll = () => {
      const offset = window.scrollY + 140;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= offset) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [showAdmin]);

  const navigateToSite = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setShowAdmin(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const recordLookup = useCallback(
    (tab: ServiceTabId, from: string, to: string) => {
      const fromName = COUNTRIES.find((c) => c.code === from)?.name ?? from;
      const toName = COUNTRIES.find((c) => c.code === to)?.name ?? to;
      fetch('/api/route-lookups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceTab: tab,
          fromCode: from,
          fromName,
          toCode: to,
          toName,
        }),
      }).catch(() => {
        // Non-blocking anonymous log
      });
      setDrawer({ type: 'lookup', tab, from, to });
    },
    []
  );

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({
        behavior: a11y.reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const handleNavigate = (id: string, type: 'scroll' | 'page') => {
    if (type === 'scroll') {
      scrollToSection(id);
    } else {
      setDrawer({ type: 'page', pageId: id });
    }
  };

  if (showAdmin) {
    return (
      <AdminPanel
        onBackToSite={navigateToSite}
        onContentSaved={(updated) => setSiteContent(updated)}
        initialContent={siteContent}
      />
    );
  }

  const insuranceSlide =
    siteContent.promoSlides.find((slide) => slide.id === 'travel-insurance') ??
    siteContent.promoSlides[0];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0A1628] focus:text-white focus:rounded-[4px]"
      >
        Skip to main content
      </a>

      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenContact={() => setDrawer({ type: 'contact' })}
      />

      <main id="main-content" className="flex-1">
        <HeroSection
          audience={audience}
          onAudienceChange={setAudience}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          fromCountry={fromCountry}
          toCountry={toCountry}
          onFromChange={setFromCountry}
          onToChange={setToCountry}
          onSubmitLookup={recordLookup}
          onOpenInsurance={() =>
            setDrawer({ type: 'promo', slide: insuranceSlide })
          }
          onOpenContact={() => setDrawer({ type: 'contact' })}
          onScrollToFootprint={() => scrollToSection('footprint')}
          heroContent={siteContent.hero}
        />

        <PromoCarousel
          slides={siteContent.promoSlides}
          onSelectPromo={(slide) => setDrawer({ type: 'promo', slide })}
          reducedMotion={a11y.reducedMotion}
        />

        <OptionalServices
          onSelectService={(service) => setDrawer({ type: 'service', service })}
        />

        <FootprintSection
          footprintContent={siteContent.footprint}
          onOpenFootprint={() => setDrawer({ type: 'footprint' })}
        />

        <TestimonialsSection items={siteContent.testimonials} />

        <FeaturedInsights
          articles={siteContent.insights}
          onReadArticle={(article) => setDrawer({ type: 'article', article })}
          onOpenArchive={() => setDrawer({ type: 'archive' })}
        />

        <BottomLookupBand
          onSubmitLookup={(from, to) => recordLookup('visas', from, to)}
        />
      </main>

      <Footer
        onOpenPage={(pageId) => setDrawer({ type: 'page', pageId })}
        onOpenContact={() => setDrawer({ type: 'contact' })}
        onOpenFaqs={() => setDrawer({ type: 'faqs' })}
        onOpenCertifications={(selected) =>
          setDrawer({ type: 'certifications', selected })
        }
        onOpenSocial={(network) => setDrawer({ type: 'social', network })}
      />

      <AccessibilityWidget prefs={a11y} onChange={setA11y} />

      <InteractiveDrawers
        state={drawer}
        articles={siteContent.insights}
        onClose={() => setDrawer({ type: 'none' })}
        onOpenArticle={(article) => setDrawer({ type: 'article', article })}
        onOpenContact={() => setDrawer({ type: 'contact' })}
        onGoToFinder={() => {
          setAudience('individuals');
          setDrawer({ type: 'none' });
          scrollToSection('home');
        }}
      />
    </div>
  );
}

export default App;
