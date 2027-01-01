import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  FOOTPRINT_METRICS,
  FOOTPRINT_REGIONS,
  type FootprintRegion,
} from '../data/catalog';
import type { SiteFootprintContent } from '../types/site';

interface FootprintSectionProps {
  onOpenFootprint: () => void;
  footprintContent?: SiteFootprintContent;
}

const ARCS = [
  'M 245 196 Q 380 86 515 122',
  'M 515 122 Q 528 180 535 238',
  'M 515 122 Q 598 128 682 205',
  'M 535 238 Q 610 198 682 205',
  'M 682 205 Q 748 182 808 232',
  'M 515 122 Q 568 102 618 128',
];

export function FootprintSection({
  onOpenFootprint,
  footprintContent,
}: FootprintSectionProps) {
  const [selected, setSelected] = useState<FootprintRegion | null>(null);
  const metrics = footprintContent?.metrics ?? FOOTPRINT_METRICS;

  return (
    <section
      id="footprint"
      className="relative bg-[#0A1628] bg-meridian-dark text-white py-20 lg:py-28 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <p className="text-[13.5px] font-medium text-[#CBD5E1] mb-4">
              {footprintContent?.eyebrow ?? 'Footprint'}
            </p>
            <h2 className="font-display font-normal text-white text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.12] tracking-[-0.02em] text-balance">
              {footprintContent?.headlinePrefix ?? 'Since 2001, we have processed over'}{' '}
              <span className="text-[#F0643C] tabular-nums font-medium">
                {footprintContent?.transactionCount ?? '581.11'}
              </span>{' '}
              {footprintContent?.headlineSuffix ?? 'million transactions*'}
            </h2>
            <p className="mt-5 text-[12.5px] leading-relaxed text-[#A8B8CD] max-w-lg">
              {footprintContent?.footnote ??
                '* Comprising 355.01 million transactions by VFS Global and 226.10 million transactions by CIX Citizen Experience'}
            </p>
            <button
              type="button"
              onClick={onOpenFootprint}
              className="mt-7 inline-flex items-center gap-2 text-[14.5px] font-medium text-[#F58565] hover:text-white transition-colors duration-150 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span className="underline underline-offset-4">
                {footprintContent?.linkLabel ??
                  'We work globally, click on the link to find out more'}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Stylized architectural interactive world map */}
          <div className="lg:col-span-6">
            <div className="relative bg-[#0E1D34] border border-[#213654] rounded-[4px] p-4 sm:p-5">
              <svg
                viewBox="0 0 1000 400"
                role="img"
                aria-label="Interactive global footprint map across six operating regions"
                className="w-full h-auto"
              >
                {/* Latitude & longitude guides */}
                <g stroke="#1E3352" strokeWidth="0.8">
                  <line x1="0" y1="100" x2="1000" y2="100" />
                  <line x1="0" y1="200" x2="1000" y2="200" />
                  <line x1="0" y1="300" x2="1000" y2="300" />
                  <line x1="200" y1="0" x2="200" y2="400" />
                  <line x1="400" y1="0" x2="400" y2="400" />
                  <line x1="600" y1="0" x2="600" y2="400" />
                  <line x1="800" y1="0" x2="800" y2="400" />
                </g>

                {/* Simplified continent silhouettes */}
                <g fill="#1D3352" stroke="#2D4A73" strokeWidth="0.9">
                  {/* North America */}
                  <path d="M98,92 L176,66 L262,74 L305,118 L280,164 L236,184 L218,214 L196,210 L176,178 L138,158 L112,126 Z" />
                  {/* Greenland */}
                  <path d="M312,42 L374,34 L390,68 L342,84 Z" />
                  {/* South America */}
                  <path d="M236,222 L286,232 L322,270 L300,326 L272,366 L252,356 L248,298 L224,256 Z" />
                  {/* Europe */}
                  <path d="M446,118 L484,82 L542,74 L584,96 L576,136 L538,148 L496,154 L462,146 Z" />
                  {/* UK/Ireland */}
                  <path d="M442,108 L456,104 L460,124 L444,126 Z" />
                  {/* Africa */}
                  <path d="M454,170 L516,162 L568,180 L592,222 L566,284 L538,334 L506,332 L488,274 L452,232 Z" />
                  {/* Middle East */}
                  <path d="M568,162 L624,166 L638,202 L598,216 L572,190 Z" />
                  {/* Asia / CIS */}
                  <path d="M582,82 L688,68 L802,84 L868,118 L848,176 L798,204 L748,220 L718,200 L688,238 L660,224 L642,172 L584,142 Z" />
                  {/* Southeast Asia / Islands */}
                  <path d="M748,236 L782,240 L798,258 L758,256 Z" />
                  <path d="M812,248 L846,254 L842,266 L806,260 Z" />
                  {/* Japan */}
                  <path d="M858,142 L872,134 L880,162 L862,170 Z" />
                  {/* Australia */}
                  <path d="M792,282 L866,274 L902,306 L888,348 L830,350 L788,322 Z" />
                  {/* New Zealand */}
                  <path d="M926,338 L940,332 L944,358 L928,362 Z" />
                </g>

                {/* Subtle connecting mobility arcs */}
                <g fill="none" stroke="#F0643C" strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="3 4">
                  {ARCS.map((d) => (
                    <path key={d} d={d} />
                  ))}
                </g>

                {/* Interactive regional pins */}
                {FOOTPRINT_REGIONS.map((region) => {
                  const isActive = selected?.id === region.id;
                  return (
                    <g
                      key={region.id}
                      transform={`translate(${region.x}, ${region.y})`}
                      onClick={() =>
                        setSelected((prev) =>
                          prev?.id === region.id ? null : region
                        )
                      }
                      onMouseEnter={() => setSelected(region)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`${region.name}: ${region.centres} application centres`}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setSelected(region);
                        }
                      }}
                    >
                      <circle
                        r={isActive ? 16 : 11}
                        fill="#D4451D"
                        fillOpacity={isActive ? 0.28 : 0.14}
                      />
                      <circle
                        r={isActive ? 6 : 4.5}
                        fill={isActive ? '#FFFFFF' : '#F0643C'}
                        stroke="#D4451D"
                        strokeWidth={isActive ? 2.5 : 1.5}
                      />
                      <text
                        y={region.id === 'cis' ? -15 : 22}
                        textAnchor="middle"
                        fill={isActive ? '#FFFFFF' : '#CBD5E1'}
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '12px',
                          fontWeight: isActive ? 600 : 500,
                        }}
                      >
                        {region.name}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Quiet interactive regional readout bar */}
              <div className="mt-3 pt-3 border-t border-[#213654] flex flex-wrap items-center justify-between gap-2 text-[12.5px] min-h-[34px]">
                {selected ? (
                  <>
                    <span className="font-semibold text-white">
                      {selected.name}
                    </span>
                    <span className="font-mono text-[#CBD5E1] tabular-nums">
                      {selected.centres} centres · {selected.countries} countries · {selected.governments} client governments
                    </span>
                  </>
                ) : (
                  <span className="text-[#A8B8CD]">
                    Hover or select a region on the map to inspect regional presence.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Monumental Metrics */}
        <div className="mt-14 lg:mt-16 pt-10 lg:pt-12 border-t border-[#213654] grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-0 sm:divide-x sm:divide-[#213654]">
          {metrics.map((metric, idx) => (
            <div
              key={metric.label}
              className={idx === 0 ? 'sm:pr-10' : idx === 1 ? 'sm:px-10' : 'sm:pl-10'}
            >
              <p className="font-display font-normal text-[clamp(2.75rem,4.5vw,4rem)] leading-none text-[#F0643C] tabular-nums tracking-[-0.02em]">
                {metric.value}
              </p>
              <p className="mt-3 text-[15px] font-medium text-[#E2E8F0]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
