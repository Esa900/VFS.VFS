import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import {
  COUNTRIES,
  HERO_IMAGE,
  SERVICE_TABS,
  type AudienceMode,
  type ServiceTabId,
} from '../data/catalog';
import { CountryCombobox } from './CountryCombobox';
import { SafeImage } from './SafeImage';
import type { SiteHeroContent } from '../types/site';

interface HeroSectionProps {
  audience: AudienceMode;
  onAudienceChange: (mode: AudienceMode) => void;
  activeTab: ServiceTabId;
  onTabChange: (tab: ServiceTabId) => void;
  fromCountry: string;
  toCountry: string;
  onFromChange: (code: string) => void;
  onToChange: (code: string) => void;
  onSubmitLookup: (tab: ServiceTabId, from: string, to: string) => void;
  onOpenInsurance: () => void;
  onOpenContact: () => void;
  onScrollToFootprint: () => void;
  heroContent?: SiteHeroContent;
}

export function HeroSection({
  audience,
  onAudienceChange,
  activeTab,
  onTabChange,
  fromCountry,
  toCountry,
  onFromChange,
  onToChange,
  onSubmitLookup,
  onOpenInsurance,
  onOpenContact,
  onScrollToFootprint,
  heroContent,
}: HeroSectionProps) {
  const [errorMessage, setErrorMessage] = useState('');
  const [fromError, setFromError] = useState(false);
  const [toError, setToError] = useState(false);

  const currentTab =
    SERVICE_TABS.find((tab) => tab.id === activeTab) ?? SERVICE_TABS[0];

  const handleSwap = () => {
    const prevFrom = fromCountry;
    onFromChange(toCountry);
    onToChange(prevFrom);
    setErrorMessage('');
    setFromError(false);
    setToError(false);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const missingFrom = !fromCountry;
    const missingTo = !toCountry;
    setFromError(missingFrom);
    setToError(missingTo);

    if (missingFrom && missingTo) {
      setErrorMessage(
        'Please select both your country of application and your destination country.'
      );
      return;
    }
    if (missingFrom) {
      setErrorMessage('Please select the country or region you are applying from.');
      return;
    }
    if (missingTo) {
      setErrorMessage('Please select your destination country.');
      return;
    }

    setErrorMessage('');
    onSubmitLookup(activeTab, fromCountry, toCountry);
  };

  return (
    <section
      id="home"
      className="relative bg-[#0A1628] bg-meridian-dark text-white overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
        {/* Audience switcher + anniversary marker */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#213654]">
          <div
            role="tablist"
            aria-label="Audience portal switcher"
            className="inline-flex items-center gap-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'individuals'}
              onClick={() => onAudienceChange('individuals')}
              className={`relative pb-1.5 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                audience === 'individuals'
                  ? 'text-white'
                  : 'text-[#9FB0C7] hover:text-white'
              }`}
            >
              For Individuals
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#D4451D] transition-opacity duration-150 ${
                  audience === 'individuals' ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'governments'}
              onClick={() => onAudienceChange('governments')}
              className={`relative pb-1.5 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                audience === 'governments'
                  ? 'text-white'
                  : 'text-[#9FB0C7] hover:text-white'
              }`}
            >
              For Governments
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#D4451D] transition-opacity duration-150 ${
                  audience === 'governments' ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          </div>

          <p className="text-[13px] tracking-[0.02em] text-[#B6C4D6]">
            {heroContent?.anniversaryText ?? '25 Years of Trusted Mobility'}
          </p>
        </div>

        {/* Asymmetric split hero stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pt-8 lg:pt-10">
          <div className="lg:col-span-7 flex flex-col justify-center py-2 lg:py-8">
            <p className="text-[14px] font-medium tracking-[0.02em] text-[#CBD5E1] mb-4">
              {audience === 'individuals'
                ? (heroContent?.eyebrowIndividuals ?? 'VFS Global for Individuals')
                : (heroContent?.eyebrowGovernments ?? 'VFS Global for Governments')}
            </p>

            <h1 className="font-display font-normal text-white text-[clamp(2.5rem,5vw,4.35rem)] leading-[1.06] tracking-[-0.02em] text-balance max-w-2xl">
              {audience === 'individuals'
                ? (heroContent?.headlineIndividuals ?? 'Welcome to VFS Global')
                : (heroContent?.headlineGovernments ?? 'Trusted partner for sovereign mobility')}
            </h1>

            <div className="mt-7 pt-6 border-t border-[#213654] max-w-xl">
              {audience === 'individuals' ? (
                <p className="text-[15.5px] leading-[1.65] text-[#CBD5E1] tracking-[0.01em]">
                  {heroContent?.subcopyIndividuals ??
                    'Select your service, country of application, and destination below to reach your dedicated application portal.'}
                </p>
              ) : (
                <div className="space-y-5">
                  <p className="text-[15.5px] leading-[1.65] text-[#CBD5E1] tracking-[0.01em]">
                    {heroContent?.subcopyGovernments ??
                      'We design and operate secure, scalable visa, passport, identity, and citizen service infrastructure for 71 client governments across 170 countries.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onOpenContact}
                      className="inline-flex items-center gap-2 h-11 px-6 bg-[#D4451D] hover:bg-[#B53714] text-white text-sm font-semibold rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Contact government desk</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={onScrollToFootprint}
                      className="inline-flex items-center gap-2 h-11 px-5 border border-[#3B5272] hover:border-white text-white text-sm font-medium rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>View global footprint</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAudienceChange('individuals')}
                      className="text-sm text-[#CBD5E1] underline underline-offset-4 hover:text-white ml-1 cursor-pointer"
                    >
                      Switch to Individuals
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-[260px] sm:h-[320px] lg:h-full lg:min-h-[340px] border border-[#2A4060] rounded-[4px] overflow-hidden bg-[#12233D]">
              <SafeImage
                src={HERO_IMAGE}
                alt="Specialist welcoming a traveller at a sunlit modern visa application centre counter"
                fallbackLabel="VFS Global Application Centre"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-[#0A1628]/45 via-transparent to-transparent pointer-events-none"
              />
              {/* Subtle architectural corner ticks */}
              <span
                aria-hidden="true"
                className="absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-white/60 pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-white/60 pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Full-width docked Application Finder (always visible for Individuals) */}
        {audience === 'individuals' && (
          <div className="mt-8 lg:mt-10 bg-white text-[#0A1628] border border-[#D8E0EB] rounded-[4px] shadow-[0_24px_60px_-24px_rgba(3,9,18,0.55)]">
            {/* 5 Service Tabs */}
            <div
              role="tablist"
              aria-label="Application service categories"
              className="flex items-stretch overflow-x-auto no-scrollbar border-b border-[#D8E0EB] bg-[#F4F6F9] px-2 sm:px-4"
            >
              {SERVICE_TABS.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      onTabChange(tab.id);
                      setErrorMessage('');
                      setFromError(false);
                      setToError(false);
                    }}
                    className={`relative px-4 sm:px-5 py-4 text-[13.5px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A1628] ${
                      isActive
                        ? 'text-[#0A1628] bg-white'
                        : 'text-[#52637A] hover:text-[#0A1628]'
                    }`}
                  >
                    {tab.label}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 right-0 top-0 h-[2.5px] bg-[#D4451D] transition-opacity duration-150 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Selector Form */}
            <form onSubmit={handleSubmit} className="p-5 sm:p-7 lg:p-8" noValidate>
              <div className="flex flex-col lg:flex-row lg:items-end gap-4">
                <CountryCombobox
                  label={currentTab.fromLabel}
                  placeholder="Select Country / Region"
                  options={COUNTRIES}
                  value={fromCountry}
                  excludeCode={toCountry || undefined}
                  hasError={fromError}
                  onChange={(code) => {
                    onFromChange(code);
                    setFromError(false);
                    setErrorMessage('');
                  }}
                />

                <div className="hidden lg:flex items-center justify-center pb-1">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Swap applying from and destination countries"
                    title="Swap countries"
                    className="w-10 h-10 inline-flex items-center justify-center border border-[#D8E0EB] rounded-[4px] text-[#52637A] hover:text-[#0A1628] hover:border-[#0A1628] transition-colors cursor-pointer"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                  </button>
                </div>

                <CountryCombobox
                  label={currentTab.toLabel}
                  placeholder={currentTab.toPlaceholder}
                  options={COUNTRIES}
                  value={toCountry}
                  excludeCode={fromCountry || undefined}
                  hasError={toError}
                  onChange={(code) => {
                    onToChange(code);
                    setToError(false);
                    setErrorMessage('');
                  }}
                />

                <button
                  type="submit"
                  className="h-12 px-6 lg:px-7 inline-flex items-center justify-center gap-2.5 bg-[#D4451D] hover:bg-[#B53714] text-white text-[14px] font-semibold rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1628]"
                >
                  <span>{currentTab.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="mt-3.5 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#B53714]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </p>
              )}

              {/* Integrated Travel Medical Insurance notice */}
              <div className="mt-6 px-4 sm:px-5 py-3.5 bg-[#EDF4FA] border border-[#C9DCF0] rounded-[4px] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p className="text-[14px] text-[#0A1628] leading-relaxed flex items-start sm:items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#1A5684] shrink-0 mt-0.5 sm:mt-0" />
                  <span>
                    <em className="italic">Every journey deserves protection!</em>{' '}
                    Find your{' '}
                    <strong className="font-semibold">
                      Travel Medical Insurance
                    </strong>{' '}
                    solution today.
                  </span>
                </p>
                <button
                  type="button"
                  onClick={onOpenInsurance}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#B53714] hover:text-[#0A1628] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                >
                  <span className="underline underline-offset-4">Get now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
