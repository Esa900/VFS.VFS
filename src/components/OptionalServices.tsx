import { ArrowUpRight, CheckCircle2, MailCheck } from 'lucide-react';
import { OPTIONAL_SERVICES, type OptionalService } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface OptionalServicesProps {
  onSelectService: (service: OptionalService) => void;
}

function SmsAlertsVisual() {
  const milestones = [
    { time: '09:14', title: 'Application received', detail: 'File logged at centre' },
    { time: '14:40', title: 'Forwarded to embassy', detail: 'In assessment review' },
    { time: '11:05', title: 'Ready for collection', detail: 'Passport returned safely' },
  ];

  return (
    <div
      aria-label="Illustration of mobile SMS visa status alerts"
      className="w-full h-full bg-[#EDF2F7] bg-meridian-light flex items-center justify-center p-6 sm:p-8"
    >
      <div className="w-full max-w-[290px] bg-[#0A1628] text-white rounded-[8px] border border-[#1E3352] p-4 shadow-[0_18px_36px_-20px_rgba(10,22,40,0.45)]">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#213654]">
          <div className="flex items-center gap-2">
            <MailCheck className="w-4 h-4 text-[#D4451D]" />
            <span className="text-[12px] font-semibold tracking-[0.02em]">
              SMS Alerts
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#9FB0C7] tabular-nums">
            REF-8492
          </span>
        </div>

        <div className="space-y-2.5">
          {milestones.map((step, idx) => (
            <div
              key={step.title}
              className={`px-3 py-2.5 rounded-[4px] border ${
                idx === milestones.length - 1
                  ? 'bg-[#12233D] border-[#D4451D]/70'
                  : 'bg-[#0F1E34] border-[#213654]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      idx === milestones.length - 1
                        ? 'text-[#D4451D]'
                        : 'text-[#60A5FA]'
                    }`}
                  />
                  {step.title}
                </span>
                <span className="font-mono text-[10.5px] text-[#9FB0C7] tabular-nums">
                  {step.time}
                </span>
              </div>
              <p className="text-[11px] text-[#CBD5E1] mt-1 pl-5">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function OptionalServices({ onSelectService }: OptionalServicesProps) {
  return (
    <section id="solutions" className="bg-white py-16 lg:py-24">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 lg:pb-12 border-b border-[#D8E0EB]">
          <div className="lg:col-span-9">
            <h2 className="font-display font-normal text-[#0A1628] text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.18] tracking-[-0.015em] text-balance max-w-4xl">
              Enhance your application journey with our optional services designed for your convenience and comfort.
            </h2>
          </div>
          <div className="lg:col-span-3 lg:text-right">
            <p className="text-[13px] text-[#52637A] leading-relaxed">
              Optional services · Select any card for details
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {OPTIONAL_SERVICES.map((service) => (
            <button
              key={service.id}
              type="button"
              onClick={() => onSelectService(service)}
              className={`${service.spanClass} group text-left flex flex-col bg-white border border-[#D8E0EB] hover:border-[#0A1628] rounded-[4px] overflow-hidden transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1628]`}
            >
              <div className="relative h-[230px] sm:h-[260px] w-full overflow-hidden bg-[#F4F6F9] border-b border-[#D8E0EB]">
                {service.customVisual === 'sms' ? (
                  <SmsAlertsVisual />
                ) : (
                  <SafeImage
                    src={service.image ?? ''}
                    alt={service.imageAlt ?? service.title}
                    fallbackLabel={service.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                )}
              </div>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-[22px] sm:text-[24px] font-medium text-[#0A1628] leading-snug">
                      <span className="font-mono text-[14px] text-[#B53714] mr-2.5 tabular-nums font-medium">
                        {service.index}
                      </span>
                      {service.title}
                    </h3>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 inline-flex items-center justify-center border border-[#D8E0EB] group-hover:border-[#D4451D] group-hover:bg-[#D4451D] group-hover:text-white text-[#0A1628] rounded-[4px] transition-colors duration-150 shrink-0"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-[15px] leading-[1.6] text-[#334155] max-w-xl">
                    {service.description}
                  </p>
                </div>

                <p className="text-[12.5px] text-[#52637A] pt-3 border-t border-[#F1F5F9]">
                  {service.availability}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
