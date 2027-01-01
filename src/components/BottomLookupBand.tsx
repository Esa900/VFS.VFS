import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { COUNTRIES } from '../data/catalog';
import { CountryCombobox } from './CountryCombobox';

interface BottomLookupBandProps {
  onSubmitLookup: (from: string, to: string) => void;
}

export function BottomLookupBand({ onSubmitLookup }: BottomLookupBandProps) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!from || !to) {
      setError(
        'Please choose both your country of application and destination country.'
      );
      return;
    }
    setError('');
    onSubmitLookup(from, to);
  };

  return (
    <section className="bg-[#F4F6F9] border-t border-[#D8E0EB] py-16 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <h2 className="font-display font-normal text-[#0A1628] text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.18] tracking-[-0.015em] text-balance">
          Need information on visas, evisas or permits?
        </h2>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 bg-white border border-[#D8E0EB] border-b-2 border-b-[#D4451D] rounded-[4px] p-5 sm:p-7"
        >
          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            <CountryCombobox
              label="I'm applying from"
              placeholder="Select Country / Region"
              options={COUNTRIES}
              value={from}
              excludeCode={to || undefined}
              hasError={Boolean(error && !from)}
              onChange={(code) => {
                setFrom(code);
                setError('');
              }}
            />

            <CountryCombobox
              label="and I'm going to"
              placeholder="Select Country"
              options={COUNTRIES}
              value={to}
              excludeCode={from || undefined}
              hasError={Boolean(error && !to)}
              onChange={(code) => {
                setTo(code);
                setError('');
              }}
            />

            <button
              type="submit"
              className="h-12 px-10 bg-[#D4451D] hover:bg-[#B53714] text-white text-[14.5px] font-semibold rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1628]"
            >
              Go
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#B53714]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
