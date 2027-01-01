import { useEffect, useState } from 'react';
import {
  PROMO_SLIDES,
  type AudienceMode,
  type ServiceTabId,
} from './data/catalog';
import {
  AccessibilityWidget,
  type AccessibilityPrefs,
} from './components/AccessibilityWidget';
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
  const [audience, setAudience] = useState<AudienceMode>('individuals');
  const [activeTab, setActiveTab] = useState<ServiceTabId>('visas');
  const [fromCountry, setFromCountry] = useState('');
  const [toCountry, setToCountry] = useState('');
  const [activeSection, setActiveSection] = useState('home');
  const [drawer, setDrawer] = useState<DrawerState>({ type: 'none' });
  const [a11y, setA11y] = useState<AccessibilityPrefs>(loadPrefs);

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
  }, []);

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

  const insuranceSlide =
    PROMO_SLIDES.find((slide) => slide.id === 'travel-insurance') ??
    PROMO_SLIDES[0];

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
          onSubmitLookup={(tab, from, to) =>
            setDrawer({ type: 'lookup', tab, from, to })
          }
          onOpenInsurance={() =>
            setDrawer({ type: 'promo', slide: insuranceSlide })
          }
          onOpenContact={() => setDrawer({ type: 'contact' })}
          onScrollToFootprint={() => scrollToSection('footprint')}
        />

        <PromoCarousel
          onSelectPromo={(slide) => setDrawer({ type: 'promo', slide })}
          reducedMotion={a11y.reducedMotion}
        />

        <OptionalServices
          onSelectService={(service) => setDrawer({ type: 'service', service })}
        />

        <FootprintSection
          onOpenFootprint={() => setDrawer({ type: 'footprint' })}
        />

        <TestimonialsSection />

        <FeaturedInsights
          onReadArticle={(article) => setDrawer({ type: 'article', article })}
          onOpenArchive={() => setDrawer({ type: 'archive' })}
        />

        <BottomLookupBand
          onSubmitLookup={(from, to) =>
            setDrawer({ type: 'lookup', tab: 'visas', from, to })
          }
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
