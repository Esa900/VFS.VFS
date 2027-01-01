import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PROMO_SLIDES, type PromoSlide } from '../data/catalog';

interface PromoCarouselProps {
  onSelectPromo: (slide: PromoSlide) => void;
  reducedMotion?: boolean;
  slides?: PromoSlide[];
}

const TONE_STYLES: Record<
  PromoSlide['tone'],
  { bg: string; border: string; button: string; accent: string }
> = {
  coastal: {
    bg: 'bg-gradient-to-r from-[#0C4456] via-[#135D73] to-[#1A7388]',
    border: 'border-[#0C4456]',
    button: 'bg-white text-[#0A1628] hover:bg-[#EDF4FA]',
    accent: 'text-[#BFEBF5]',
  },
  navy: {
    bg: 'bg-gradient-to-r from-[#0A1628] via-[#122744] to-[#1A3A63]',
    border: 'border-[#0A1628]',
    button: 'bg-[#D4451D] text-white hover:bg-[#B53714]',
    accent: 'text-[#C6D8EC]',
  },
  slate: {
    bg: 'bg-gradient-to-r from-[#1E293B] via-[#283548] to-[#334155]',
    border: 'border-[#1E293B]',
    button: 'bg-white text-[#0A1628] hover:bg-[#F4F6F9]',
    accent: 'text-[#CBD5E1]',
  },
  steel: {
    bg: 'bg-gradient-to-r from-[#143D5C] via-[#1A5684] to-[#21699E]',
    border: 'border-[#143D5C]',
    button: 'bg-white text-[#0A1628] hover:bg-[#EDF4FA]',
    accent: 'text-[#C8E2F5]',
  },
  vermilion: {
    bg: 'bg-gradient-to-r from-[#7F240C] via-[#A63112] to-[#C23E1A]',
    border: 'border-[#7F240C]',
    button: 'bg-white text-[#0A1628] hover:bg-[#FDF2EE]',
    accent: 'text-[#FAD6CA]',
  },
};

export function PromoCarousel({
  onSelectPromo,
  reducedMotion = false,
  slides,
}: PromoCarouselProps) {
  const activeSlides = slides && slides.length > 0 ? slides : PROMO_SLIDES;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = index % activeSlides.length;
  const slide = activeSlides[safeIndex];
  const tone = TONE_STYLES[slide.tone];

  useEffect(() => {
    if (paused || reducedMotion || activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, activeSlides.length]);

  const goPrev = () =>
    setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  const goNext = () =>
    setIndex((prev) => (prev + 1) % activeSlides.length);

  return (
    <section
      aria-label="Partner offers and featured updates"
      className="bg-white pt-10 pb-4 lg:pt-12"
    >
      <div
        className="max-w-[1280px] mx-auto px-5 sm:px-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className={`relative overflow-hidden rounded-[4px] border ${tone.border} ${tone.bg} text-white transition-colors duration-300`}
        >
          {/* Subtle architectural SIM/globe hairline artwork */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 160"
            fill="none"
            className="absolute right-0 top-0 h-full w-auto opacity-15 pointer-events-none select-none"
          >
            <circle cx="290" cy="80" r="110" stroke="white" strokeWidth="1" />
            <circle cx="290" cy="80" r="72" stroke="white" strokeWidth="1" />
            <ellipse cx="290" cy="80" rx="38" ry="110" stroke="white" strokeWidth="1" />
            <line x1="150" y1="80" x2="360" y2="80" stroke="white" strokeWidth="1" />
            <rect x="42" y="34" width="64" height="92" rx="6" stroke="white" strokeWidth="1.2" />
            <path d="M56 62 H92 M56 80 H92 M56 98 H92 M74 62 V98" stroke="white" strokeWidth="1" />
          </svg>

          <div
            key={slide.id}
            className="relative z-10 px-6 py-6 sm:px-8 lg:px-10 lg:py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center animate-fade-in"
          >
            <div className="lg:col-span-4">
              {slide.id === 'world-esim' ? (
                <div>
                  <p className={`text-[12.5px] font-medium mb-1 ${tone.accent}`}>
                    Hello!
                  </p>
                  <h2 className="font-display text-[22px] sm:text-[26px] leading-[1.15] text-white font-medium text-balance">
                    Your World eSIM is here
                  </h2>
                </div>
              ) : (
                <h2 className="font-display text-[22px] sm:text-[26px] leading-[1.15] text-white font-medium text-balance">
                  {slide.headline}
                </h2>
              )}
            </div>

            <div className="lg:col-span-4 lg:border-l lg:border-white/20 lg:pl-7">
              <p className="text-[15px] font-semibold text-white leading-snug">
                {slide.subline}
              </p>
              <p className={`text-[14px] mt-0.5 leading-snug ${tone.accent}`}>
                {slide.offer}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap sm:flex-nowrap items-center lg:justify-end gap-5">
              <button
                type="button"
                onClick={() => onSelectPromo(slide)}
                className={`h-10 px-5 inline-flex items-center gap-2 text-[13.5px] font-semibold rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${tone.button}`}
              >
                <span>{slide.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="text-left sm:text-right shrink-0">
                <span className="block text-[19px] font-bold tracking-[-0.02em] leading-none text-white">
                  {slide.partner}
                </span>
                <span className="block text-[11px] text-white/80 mt-1">
                  {slide.disclaimer}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel controls */}
        <div className="mt-3.5 flex items-center justify-end gap-4">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Select promotional slide">
            {activeSlides.map((item, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show slide ${idx + 1}: ${item.headline}`}
                  onClick={() => setIndex(idx)}
                  className="p-1.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#0A1628] rounded"
                >
                  <span
                    className={`block h-1.5 rounded-[1px] transition-all duration-200 ${
                      active
                        ? 'w-7 bg-[#D4451D]'
                        : 'w-2 bg-[#CBD5E1] group-hover:bg-[#0A1628]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 border-l border-[#D8E0EB] pl-3">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous offer"
              className="w-8 h-8 inline-flex items-center justify-center text-[#52637A] hover:text-[#0A1628] border border-transparent hover:border-[#D8E0EB] rounded-[4px] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next offer"
              className="w-8 h-8 inline-flex items-center justify-center text-[#52637A] hover:text-[#0A1628] border border-transparent hover:border-[#D8E0EB] rounded-[4px] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
