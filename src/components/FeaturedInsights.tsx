import { ArrowRight } from 'lucide-react';
import { INSIGHT_ARTICLES, type InsightArticle } from '../data/editorial';
import { SafeImage } from './SafeImage';

interface FeaturedInsightsProps {
  onReadArticle: (article: InsightArticle) => void;
  onOpenArchive: () => void;
  articles?: InsightArticle[];
}

export function FeaturedInsights({
  onReadArticle,
  onOpenArchive,
  articles,
}: FeaturedInsightsProps) {
  const list = articles && articles.length > 0 ? articles : INSIGHT_ARTICLES;
  const featured = list.filter((item) => item.featured);

  return (
    <section id="insights" className="bg-white py-16 lg:py-24">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="pb-10 border-b border-[#D8E0EB]">
          <h2 className="font-display font-normal text-[#0A1628] text-[clamp(1.85rem,3vw,2.75rem)] leading-[1.15] tracking-[-0.015em]">
            Featured Insights
          </h2>
        </div>

        <div className="divide-y divide-[#D8E0EB]">
          {featured.map((article, idx) => (
            <article
              key={article.id}
              className="py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch group"
            >
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[12.5px] text-[#52637A] flex items-center gap-2 mb-4">
                    <span className="font-mono tabular-nums text-[#B53714] font-medium">
                      0{idx + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </p>
                  <h3 className="font-display font-normal text-[#0A1628] text-[clamp(1.4rem,2.1vw,1.9rem)] leading-[1.28] tracking-[-0.01em] text-balance">
                    <button
                      type="button"
                      onClick={() => onReadArticle(article)}
                      className="text-left hover:text-[#B53714] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A1628]"
                    >
                      {article.title}
                    </button>
                  </h3>
                  <p className="mt-4 text-[15px] leading-[1.65] text-[#334155]">
                    {article.excerpt}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onReadArticle(article)}
                    className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#B53714] hover:text-[#0A1628] transition-colors duration-150 cursor-pointer"
                  >
                    <span className="underline underline-offset-4">
                      Continue reading
                    </span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <button
                  type="button"
                  onClick={() => onReadArticle(article)}
                  aria-label={`Read article: ${article.title}`}
                  className="block w-full h-full aspect-[16/9] overflow-hidden rounded-[4px] border border-[#D8E0EB] bg-[#F4F6F9] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1628]"
                >
                  <SafeImage
                    src={article.image ?? ''}
                    alt={article.imageAlt ?? article.title}
                    fallbackLabel={article.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                  />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="pt-8 border-t border-[#D8E0EB]">
          <button
            type="button"
            onClick={onOpenArchive}
            className="w-full h-13 px-6 inline-flex items-center justify-center gap-2.5 border border-[#0A1628] bg-white hover:bg-[#0A1628] text-[#0A1628] hover:text-white text-[14px] font-semibold rounded-[4px] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4451D]"
          >
            <span>Visit our insights page for more</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
