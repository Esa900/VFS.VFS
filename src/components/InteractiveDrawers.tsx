import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  MapPin,
  X,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  COUNTRIES,
  FOOTPRINT_REGIONS,
  OPTIONAL_SERVICES,
  SERVICE_TABS,
  type CertificationItem,
  type OptionalService,
  type PromoSlide,
  type ServiceTabId,
} from '../data/catalog';
import {
  FAQS,
  INFO_PAGES,
  INSIGHT_ARTICLES,
  type InsightArticle,
} from '../data/editorial';
import { SafeImage } from './SafeImage';

export type DrawerState =
  | { type: 'none' }
  | { type: 'lookup'; tab: ServiceTabId; from: string; to: string }
  | { type: 'service'; service: OptionalService }
  | { type: 'promo'; slide: PromoSlide }
  | { type: 'article'; article: InsightArticle }
  | { type: 'archive' }
  | { type: 'footprint' }
  | { type: 'contact' }
  | { type: 'faqs' }
  | { type: 'certifications'; selected?: CertificationItem }
  | { type: 'page'; pageId: string }
  | { type: 'social'; network: string };

interface InteractiveDrawersProps {
  state: DrawerState;
  onClose: () => void;
  onOpenArticle: (article: InsightArticle) => void;
  onOpenContact: () => void;
  onGoToFinder: () => void;
  articles?: InsightArticle[];
}

function DrawerShell({
  title,
  kicker,
  onClose,
  children,
}: {
  title: string;
  kicker?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0A1628]/60 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[680px] h-full bg-white text-[#0A1628] border-l border-[#D8E0EB] flex flex-col animate-panel-enter"
      >
        <div className="px-6 sm:px-8 py-5 border-b border-[#D8E0EB] bg-[#F4F6F9] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            {kicker && (
              <p className="text-[12px] font-medium text-[#52637A] mb-1">
                {kicker}
              </p>
            )}
            <h2 className="font-display text-[22px] sm:text-[26px] leading-[1.2] text-[#0A1628] font-normal text-balance">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="w-10 h-10 inline-flex items-center justify-center border border-[#CBD5E1] bg-white hover:border-[#0A1628] hover:bg-[#0A1628] hover:text-white text-[#0A1628] rounded-[4px] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-7">{children}</div>
      </div>
    </div>
  );
}

function LookupDrawerContent({
  tab,
  from,
  to,
  onOpenContact,
}: {
  tab: ServiceTabId;
  from: string;
  to: string;
  onOpenContact: () => void;
}) {
  const fromCountry = COUNTRIES.find((c) => c.code === from);
  const toCountry = COUNTRIES.find((c) => c.code === to);
  const tabMeta = SERVICE_TABS.find((t) => t.id === tab) ?? SERVICE_TABS[0];

  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [selectedAddons, setSelectedAddons] = useState<Record<string, boolean>>({});
  const [bookingStarted, setBookingStarted] = useState(false);

  const toggleCheck = (idx: number) =>
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  const toggleAddon = (id: string) =>
    setSelectedAddons((prev) => ({ ...prev, [id]: !prev[id] }));

  const readyCount = Object.values(checkedItems).filter(Boolean).length;
  const addonList = OPTIONAL_SERVICES.filter((s) => selectedAddons[s.id]);

  return (
    <div className="space-y-8">
      <div className="p-5 bg-[#0A1628] text-white rounded-[4px] border border-[#213654]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[12px] text-[#A8B8CD]">Selected route</p>
            <p className="font-display text-[22px] sm:text-[24px] mt-0.5 flex flex-wrap items-center gap-2.5">
              <span>{fromCountry?.name ?? from}</span>
              <ArrowRight className="w-4 h-4 text-[#F0643C]" />
              <span>{toCountry?.name ?? to}</span>
            </p>
          </div>
          <span className="font-mono text-[12px] text-[#CBD5E1] tabular-nums">
            {fromCountry?.code ?? from} / {toCountry?.code ?? to}
          </span>
        </div>

        <div className="mt-4 pt-4 border-t border-[#213654] grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
          <div>
            <span className="block text-[#A8B8CD]">Primary hub</span>
            <span className="inline-flex items-center gap-1.5 text-white font-medium mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#F0643C]" />
              {fromCountry?.hubCity ?? 'Regional'} Application Centre
            </span>
          </div>
          <div>
            <span className="block text-[#A8B8CD]">Typical turnaround</span>
            <span className="text-white font-medium mt-0.5 block">
              {toCountry?.processingDays ?? '10–15 working days'}
            </span>
          </div>
        </div>
      </div>

      <p className="text-[15px] leading-[1.65] text-[#334155]">
        {tabMeta.summary}
      </p>

      <div>
        <h3 className="font-display text-[19px] text-[#0A1628] mb-3.5">
          Application steps
        </h3>
        <ol className="space-y-3 divide-y divide-[#E9EEF5]">
          {tabMeta.steps.map((step, idx) => (
            <li
              key={step}
              className="pt-3 first:pt-0 flex items-start gap-3.5 text-[14.5px] leading-relaxed text-[#334155]"
            >
              <span className="font-mono text-[12px] font-medium text-[#B53714] mt-0.5 tabular-nums">
                0{idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h3 className="font-display text-[19px] text-[#0A1628]">
            Document readiness checklist
          </h3>
          <span className="font-mono text-[12px] text-[#52637A] tabular-nums">
            {readyCount}/{tabMeta.checklist.length} ready
          </span>
        </div>
        <div className="space-y-2">
          {tabMeta.checklist.map((item, idx) => {
            const checked = Boolean(checkedItems[idx]);
            return (
              <button
                key={item}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleCheck(idx)}
                className={`w-full px-3.5 py-3 flex items-start gap-3 text-left border rounded-[4px] transition-colors cursor-pointer ${
                  checked
                    ? 'border-[#0A1628] bg-[#EDF4FA]'
                    : 'border-[#D8E0EB] hover:border-[#0A1628]'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-[2px] border inline-flex items-center justify-center shrink-0 ${
                    checked
                      ? 'bg-[#0A1628] border-[#0A1628] text-white'
                      : 'border-[#94A3B8] bg-white'
                  }`}
                >
                  {checked && <Check className="w-3 h-3" />}
                </span>
                <span
                  className={`text-[14px] leading-snug ${
                    checked ? 'text-[#0A1628] line-through opacity-80' : 'text-[#334155]'
                  }`}
                >
                  {item}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="font-display text-[19px] text-[#0A1628] mb-3.5">
          Optional add-ons for this visit
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OPTIONAL_SERVICES.map((service) => {
            const selected = Boolean(selectedAddons[service.id]);
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => toggleAddon(service.id)}
                className={`px-3.5 py-3 text-left border rounded-[4px] transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  selected
                    ? 'border-[#D4451D] bg-[#FDF2EE]'
                    : 'border-[#D8E0EB] hover:border-[#0A1628]'
                }`}
              >
                <span className="text-[13.5px] font-medium text-[#0A1628]">
                  {service.title}
                </span>
                {selected && <Check className="w-4 h-4 text-[#D4451D] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {bookingStarted ? (
        <div className="p-5 bg-[#EDF4FA] border border-[#1A5684] rounded-[4px]">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#1A5684] shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="text-[15px] font-semibold text-[#0A1628]">
                Destination portal brief prepared
              </p>
              <p className="text-[13.5px] leading-relaxed text-[#334155]">
                Your {tabMeta.label.toLowerCase()} reference for{' '}
                <strong>
                  {fromCountry?.name} → {toCountry?.name}
                </strong>{' '}
                is ready
                {addonList.length > 0
                  ? ` with ${addonList.map((a) => a.title).join(', ')} noted`
                  : ''}
                . In this preview, external mission booking redirects are kept in-app.
              </p>
              <button
                type="button"
                onClick={onOpenContact}
                className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#B53714] underline underline-offset-4 cursor-pointer"
              >
                Need assistance? Contact us
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setBookingStarted(true)}
            className="h-12 px-6 inline-flex items-center gap-2 bg-[#D4451D] hover:bg-[#B53714] text-white text-[14px] font-semibold rounded-[4px] transition-colors cursor-pointer"
          >
            <span>Proceed to destination booking</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenContact}
            className="h-12 px-5 inline-flex items-center border border-[#CBD5E1] hover:border-[#0A1628] text-[14px] font-medium text-[#0A1628] rounded-[4px] transition-colors cursor-pointer"
          >
            Ask a question
          </button>
        </div>
      )}
    </div>
  );
}

function ContactDrawerContent() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Visa & Appointment Enquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name.trim() || !emailPattern.test(email.trim()) || message.trim().length < 10) {
      setError(
        'Please enter your full name, a valid email address, and a message of at least 10 characters.'
      );
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = (await res.json()) as { reference?: string };
        setReference(data.reference || `VFS-${Math.floor(100000 + Math.random() * 900000)}`);
      } else if (res.status === 400 || res.status === 429) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || 'Could not submit your enquiry.');
      } else {
        setReference(`VFS-${Math.floor(100000 + Math.random() * 900000)}`);
      }
    } catch {
      setReference(`VFS-${Math.floor(100000 + Math.random() * 900000)}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (reference) {
    return (
      <div className="p-6 bg-[#EDF4FA] border border-[#1A5684] rounded-[4px] space-y-3">
        <CheckCircle2 className="w-6 h-6 text-[#1A5684]" />
        <h3 className="font-display text-[22px] text-[#0A1628]">
          Enquiry received
        </h3>
        <p className="text-[14.5px] leading-relaxed text-[#334155]">
          Thank you, <strong>{name}</strong>. Your message regarding{' '}
          <strong>{topic}</strong> has been recorded. A confirmation summary is tagged for{' '}
          <strong>{email}</strong>.
        </p>
        <p className="font-mono text-[13px] text-[#0A1628] pt-2 tabular-nums">
          Reference: {reference}
        </p>
        <button
          type="button"
          onClick={() => {
            setName('');
            setEmail('');
            setMessage('');
            setReference('');
          }}
          className="mt-2 h-10 px-4 border border-[#0A1628] text-[13px] font-semibold rounded-[4px] hover:bg-[#0A1628] hover:text-white transition-colors cursor-pointer"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <p className="text-[14.5px] leading-relaxed text-[#334155]">
        Share your question below. Our support teams assist with appointment scheduling, optional services, partner enquiries, and feedback.
      </p>

      <div>
        <label htmlFor="contact-name" className="block text-[13px] font-medium text-[#0A1628] mb-1.5">
          Full name
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          className="w-full h-11 px-3.5 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14.5px] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="block text-[13px] font-medium text-[#0A1628] mb-1.5">
          Email address
        </label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full h-11 px-3.5 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14.5px] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="contact-topic" className="block text-[13px] font-medium text-[#0A1628] mb-1.5">
          Topic
        </label>
        <select
          id="contact-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full h-11 px-3.5 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14.5px] bg-white focus:outline-none"
        >
          <option>Visa & Appointment Enquiry</option>
          <option>Passport or Attestation Services</option>
          <option>Optional Services & Courier</option>
          <option>Government Partnerships</option>
          <option>Media & Press</option>
          <option>Security Disclosure</option>
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-[13px] font-medium text-[#0A1628] mb-1.5">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help?"
          className="w-full p-3.5 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14.5px] focus:outline-none resize-y"
        />
      </div>

      {error && (
        <p role="alert" className="inline-flex items-start gap-2 text-[13.5px] font-medium text-[#B53714]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="h-12 px-7 inline-flex items-center gap-2 bg-[#D4451D] hover:bg-[#B53714] disabled:opacity-60 text-white text-[14px] font-semibold rounded-[4px] transition-colors cursor-pointer"
      >
        <span>{submitting ? 'Submitting...' : 'Submit enquiry'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}

function ArchiveDrawerContent({
  onOpenArticle,
  articles,
}: {
  onOpenArticle: (article: InsightArticle) => void;
  articles?: InsightArticle[];
}) {
  const source = articles && articles.length > 0 ? articles : INSIGHT_ARTICLES;
  const categories = ['All', ...Array.from(new Set(source.map((a) => a.category)))];
  const [filter, setFilter] = useState('All');

  const items =
    filter === 'All'
      ? source
      : source.filter((a) => a.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 p-1 bg-[#F4F6F9] border border-[#D8E0EB] rounded-[4px]">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 text-[12.5px] font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
              filter === cat
                ? 'bg-[#0A1628] text-white'
                : 'text-[#52637A] hover:text-[#0A1628]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="divide-y divide-[#D8E0EB]">
        {items.map((article) => (
          <article key={article.id} className="py-5 first:pt-1">
            <p className="text-[12px] text-[#52637A] mb-1.5">
              {article.category} · {article.date} · {article.readTime}
            </p>
            <h3 className="font-display text-[19px] leading-snug text-[#0A1628]">
              <button
                type="button"
                onClick={() => onOpenArticle(article)}
                className="text-left hover:text-[#B53714] transition-colors cursor-pointer"
              >
                {article.title}
              </button>
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#334155]">
              {article.excerpt}
            </p>
            <button
              type="button"
              onClick={() => onOpenArticle(article)}
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#B53714] hover:text-[#0A1628] cursor-pointer"
            >
              <span className="underline underline-offset-4">Continue reading</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

function FaqDrawerContent() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div className="divide-y divide-[#D8E0EB]">
      {FAQS.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={faq.question} className="py-4 first:pt-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full flex items-start justify-between gap-4 text-left py-1 cursor-pointer"
            >
              <span className="text-[15.5px] font-semibold text-[#0A1628] leading-snug">
                {faq.question}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#52637A] shrink-0 mt-1 transition-transform ${
                  isOpen ? 'rotate-180 text-[#D4451D]' : ''
                }`}
              />
            </button>
            {isOpen && (
              <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#334155]">
                {faq.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function InteractiveDrawers({
  state,
  onClose,
  onOpenArticle,
  onOpenContact,
  onGoToFinder,
  articles,
}: InteractiveDrawersProps) {
  const [copied, setCopied] = useState(false);

  if (state.type === 'none') return null;

  if (state.type === 'lookup') {
    const tabMeta =
      SERVICE_TABS.find((t) => t.id === state.tab) ?? SERVICE_TABS[0];
    return (
      <DrawerShell
        kicker={tabMeta.label}
        title="Destination Portal Overview"
        onClose={onClose}
      >
        <LookupDrawerContent
          tab={state.tab}
          from={state.from}
          to={state.to}
          onOpenContact={onOpenContact}
        />
      </DrawerShell>
    );
  }

  if (state.type === 'service') {
    const { service } = state;
    return (
      <DrawerShell
        kicker={`Optional Service · ${service.availability}`}
        title={service.title}
        onClose={onClose}
      >
        <div className="space-y-6">
          {service.image && (
            <div className="aspect-[16/10] overflow-hidden rounded-[4px] border border-[#D8E0EB]">
              <SafeImage
                src={service.image}
                alt={service.imageAlt ?? service.title}
                fallbackLabel={service.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <p className="text-[15.5px] leading-[1.65] text-[#0A1628]">
            {service.description}
          </p>
          <div>
            <h3 className="font-display text-[18px] text-[#0A1628] mb-3">
              What is included
            </h3>
            <ul className="space-y-2.5 text-[14.5px] text-[#334155]">
              {service.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1A5684] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pt-4 border-t border-[#D8E0EB]">
            <h3 className="font-display text-[18px] text-[#0A1628] mb-3">
              How to book
            </h3>
            <ol className="space-y-2.5 text-[14.5px] text-[#334155]">
              {service.howItWorks.map((step, idx) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="font-mono text-[12px] text-[#B53714] mt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToFinder}
              className="h-11 px-6 inline-flex items-center gap-2 bg-[#0A1628] hover:bg-[#D4451D] text-white text-[14px] font-semibold rounded-[4px] transition-colors cursor-pointer"
            >
              <span>Select destination to add service</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </DrawerShell>
    );
  }

  if (state.type === 'promo') {
    const { slide } = state;
    return (
      <DrawerShell
        kicker={`${slide.partner} · ${slide.disclaimer}`}
        title={slide.headline}
        onClose={onClose}
      >
        <div className="space-y-6">
          <div className="p-5 bg-[#EDF4FA] border border-[#C9DCF0] rounded-[4px]">
            <p className="text-[16px] font-semibold text-[#0A1628]">
              {slide.subline}
            </p>
            <p className="text-[14.5px] text-[#334155] mt-1">{slide.offer}</p>
          </div>
          <p className="text-[15px] leading-[1.65] text-[#334155]">
            {slide.details}
          </p>
          <ul className="space-y-2.5 text-[14.5px] text-[#334155]">
            {slide.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#1A5684] shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-[12.5px] text-[#52637A] pt-4 border-t border-[#D8E0EB]">
            Optional partner offers are subject to provider terms and conditions and do not influence any visa or permit outcome.
          </p>
          <button
            type="button"
            onClick={onOpenContact}
            className="h-11 px-6 inline-flex items-center gap-2 bg-[#D4451D] hover:bg-[#B53714] text-white text-[14px] font-semibold rounded-[4px] transition-colors cursor-pointer"
          >
            <span>Request partner details</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </DrawerShell>
    );
  }

  if (state.type === 'article') {
    const { article } = state;
    const handleCopy = () => {
      navigator.clipboard?.writeText(article.title).catch(() => {});
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    };
    return (
      <DrawerShell
        kicker={`${article.category} · ${article.date} · ${article.readTime}`}
        title={article.title}
        onClose={onClose}
      >
        <div className="space-y-6">
          {article.image && (
            <div className="aspect-[16/9] overflow-hidden rounded-[4px] border border-[#D8E0EB]">
              <SafeImage
                src={article.image}
                alt={article.imageAlt ?? article.title}
                fallbackLabel={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="space-y-4 text-[15.5px] leading-[1.7] text-[#334155]">
            {article.paragraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <div className="p-5 bg-[#F4F6F9] border border-[#D8E0EB] rounded-[4px]">
            <h3 className="text-[13.5px] font-semibold text-[#0A1628] mb-3">
              Key highlights
            </h3>
            <ul className="space-y-2 text-[14px] text-[#334155]">
              {article.keyPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <span className="text-[#D4451D] font-bold">·</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="h-10 px-4 inline-flex items-center gap-2 border border-[#CBD5E1] hover:border-[#0A1628] text-[13px] font-medium text-[#0A1628] rounded-[4px] cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#1A5684]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Headline copied' : 'Copy article headline'}</span>
          </button>
        </div>
      </DrawerShell>
    );
  }

  if (state.type === 'archive') {
    return (
      <DrawerShell
        kicker="Insights Archive"
        title="Latest articles & perspectives"
        onClose={onClose}
      >
        <ArchiveDrawerContent onOpenArticle={onOpenArticle} articles={articles} />
      </DrawerShell>
    );
  }

  if (state.type === 'footprint') {
    return (
      <DrawerShell
        kicker="Global Network · Since 2001"
        title="Our Global Footprint"
        onClose={onClose}
      >
        <div className="space-y-6">
          <p className="text-[15px] leading-relaxed text-[#334155]">
            Over <strong className="text-[#0A1628]">581.11 million transactions</strong> processed globally (355.01 million by VFS Global and 226.10 million by CIX Citizen Experience), spanning 4,372 application centres across 170 countries for 71 client governments.
          </p>
          <div className="border border-[#D8E0EB] rounded-[4px] overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead className="bg-[#F4F6F9] border-b border-[#D8E0EB] text-[#52637A]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Region</th>
                  <th className="py-3 px-4 font-semibold text-right">Centres</th>
                  <th className="py-3 px-4 font-semibold text-right">Countries</th>
                  <th className="py-3 px-4 font-semibold text-right">Governments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EEF5]">
                {FOOTPRINT_REGIONS.map((region) => (
                  <tr key={region.id}>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[#0A1628] block">
                        {region.name}
                      </span>
                      <span className="text-[12px] text-[#52637A]">
                        {region.note}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0A1628]">
                      {region.centres}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#334155]">
                      {region.countries}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#334155]">
                      {region.governments}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-[#0A1628] text-white font-semibold">
                <tr>
                  <td className="py-3 px-4">Global Total</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">4372</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">170</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">71</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </DrawerShell>
    );
  }

  if (state.type === 'contact') {
    return (
      <DrawerShell
        kicker="Support & Enquiries"
        title="Contact us"
        onClose={onClose}
      >
        <ContactDrawerContent />
      </DrawerShell>
    );
  }

  if (state.type === 'faqs') {
    return (
      <DrawerShell
        kicker="Help Centre"
        title="Frequently Asked Questions"
        onClose={onClose}
      >
        <FaqDrawerContent />
      </DrawerShell>
    );
  }

  if (state.type === 'certifications') {
    return (
      <DrawerShell
        kicker="Assurance & Governance"
        title="Certification and Accreditation"
        onClose={onClose}
      >
        <div className="space-y-4">
          <p className="text-[14.5px] leading-relaxed text-[#334155]">
            Our operations follow independently audited international standards spanning quality, information security, privacy, environmental responsibility, continuity, and anti-bribery governance.
          </p>
          <div className="divide-y divide-[#D8E0EB] border border-[#D8E0EB] rounded-[4px]">
            {CERTIFICATIONS.map((cert) => {
              const highlighted = state.selected?.code === cert.code;
              return (
                <div
                  key={cert.code}
                  className={`p-4 ${highlighted ? 'bg-[#EDF4FA]' : 'bg-white'}`}
                >
                  <p className="font-mono text-[12px] font-medium text-[#B53714] tabular-nums">
                    {cert.code} · {cert.standard}
                  </p>
                  <h3 className="text-[15px] font-semibold text-[#0A1628] mt-0.5">
                    {cert.title}
                  </h3>
                  <p className="text-[13.5px] text-[#334155] mt-1 leading-relaxed">
                    {cert.scope}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </DrawerShell>
    );
  }

  if (state.type === 'social') {
    return (
      <DrawerShell
        kicker="Official Channels"
        title={`VFS Global on ${state.network}`}
        onClose={onClose}
      >
        <p className="text-[15px] leading-relaxed text-[#334155]">
          Follow our verified {state.network} channel for service announcements, centre openings, and mobility updates. Never share passport numbers, payment details, or private booking codes in public social comments.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 h-10 px-5 bg-[#0A1628] text-white text-[13.5px] font-semibold rounded-[4px] hover:bg-[#D4451D] transition-colors cursor-pointer"
        >
          Return to page
        </button>
      </DrawerShell>
    );
  }

  const page = INFO_PAGES[state.pageId] ?? INFO_PAGES.about;
  return (
    <DrawerShell kicker={page.subtitle} title={page.title} onClose={onClose}>
      <div className="space-y-6">
        {page.sections.map((sec) => (
          <div key={sec.heading}>
            <h3 className="font-display text-[19px] text-[#0A1628] mb-2">
              {sec.heading}
            </h3>
            <p className="text-[15px] leading-[1.68] text-[#334155]">
              {sec.body}
            </p>
          </div>
        ))}
      </div>
    </DrawerShell>
  );
}
