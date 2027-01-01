import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TESTIMONIALS, type TestimonialItem } from '../data/editorial';

interface TestimonialsSectionProps {
  items?: TestimonialItem[];
}

export function TestimonialsSection({ items }: TestimonialsSectionProps) {
  const list = items && items.length > 0 ? items : TESTIMONIALS;
  const [startIndex, setStartIndex] = useState(0);
  const visibleCount = Math.min(4, list.length);
  const maxStart = Math.max(0, list.length - visibleCount);
  const safeStart = Math.min(startIndex, maxStart);

  const visibleItems = Array.from({ length: visibleCount }, (_, offset) => {
    const idx = (safeStart + offset) % list.length;
    return list[idx];
  });

  const handlePrev = () => {
    setStartIndex((prev) => (prev === 0 ? maxStart : prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev >= maxStart ? 0 : prev + 1));
  };

  const rangeStart = String(safeStart + 1).padStart(2, '0');
  const rangeEnd = String(Math.min(safeStart + visibleCount, list.length)).padStart(2, '0');
  const totalStr = String(list.length).padStart(2, '0');

  return (
    <section
      id="testimonials"
      className="bg-[#F4F6F9] border-y border-[#D8E0EB] py-16 lg:py-24"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-[#D8E0EB]">
          <div>
            <p className="text-[13.5px] font-medium text-[#52637A] mb-3">
              Testimonials
            </p>
            <h2 className="font-display font-normal text-[#0A1628] text-[clamp(1.85rem,3vw,2.75rem)] leading-[1.15] tracking-[-0.015em] text-balance">
              What our customers say about us
            </h2>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="font-mono text-[12.5px] text-[#52637A] tabular-nums">
              {rangeStart}–{rangeEnd} / {totalStr}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous testimonials"
                className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#0A1628] hover:border-[#0A1628] hover:bg-[#0A1628] hover:text-white transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1628]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next testimonials"
                className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#0A1628] bg-[#0A1628] text-white hover:bg-[#D4451D] hover:border-[#D4451D] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4451D]"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          key={startIndex}
          className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in"
        >
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#D8E0EB] rounded-[4px] p-6 flex flex-col justify-between gap-8"
            >
              <div>
                <span
                  aria-hidden="true"
                  className="block font-display text-[44px] leading-none text-[#D4451D] -mb-2 select-none"
                >
                  “
                </span>
                <p className="text-[14.5px] leading-[1.68] text-[#334155]">
                  {item.quote}
                </p>
              </div>

              <footer className="pt-4 border-t border-[#E9EEF5]">
                <p className="text-[14.5px] font-semibold text-[#0A1628]">
                  {item.author}
                </p>
                <p className="text-[12.5px] text-[#52637A] mt-0.5">
                  {item.country}
                </p>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
