export type ServiceTabId =
  | 'visas'
  | 'passport'
  | 'attestation'
  | 'verification'
  | 'tourism';

export type AudienceMode = 'individuals' | 'governments';

export interface CountryOption {
  code: string;
  name: string;
  region: string;
  hubCity: string;
  processingDays: string;
}

export interface ServiceTab {
  id: ServiceTabId;
  label: string;
  fromLabel: string;
  toLabel: string;
  toPlaceholder: string;
  ctaLabel: string;
  summary: string;
  checklist: string[];
  steps: string[];
}

export interface PromoSlide {
  id: string;
  headline: string;
  subline: string;
  offer: string;
  ctaLabel: string;
  partner: string;
  disclaimer: string;
  tone: 'coastal' | 'navy' | 'slate' | 'vermilion' | 'steel';
  details: string;
  highlights: string[];
}

export interface OptionalService {
  id: string;
  index: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  customVisual?: 'sms';
  spanClass: string;
  availability: string;
  highlights: string[];
  howItWorks: string[];
}

export interface FootprintRegion {
  id: string;
  name: string;
  centres: number;
  countries: number;
  governments: number;
  x: number;
  y: number;
  note: string;
}

export interface CertificationItem {
  code: string;
  standard: string;
  title: string;
  scope: string;
}

export const HERO_IMAGE =
  '/src/assets/images/hero_concierge_lounge_1798779584246.jpg';

export const NAV_LINKS = [
  { id: 'home', label: 'Home', type: 'scroll' as const },
  { id: 'about', label: 'About', type: 'page' as const },
  { id: 'solutions', label: 'Solutions', type: 'scroll' as const },
  { id: 'footprint', label: 'Footprint', type: 'scroll' as const },
  { id: 'insights', label: 'Insights', type: 'scroll' as const },
  { id: 'media', label: 'Media', type: 'page' as const },
  { id: 'careers', label: 'Careers', type: 'page' as const },
  { id: 'sustainability', label: 'Sustainability', type: 'page' as const },
];

export const SERVICE_TABS: ServiceTab[] = [
  {
    id: 'visas',
    label: 'Visas, eVisas & Permits',
    fromLabel: "I'm applying from",
    toLabel: "and I'm going to",
    toPlaceholder: 'Select Country',
    ctaLabel: 'Take Me To The Website',
    summary:
      'Review visa categories, residence permits, biometric requirements, and appointment availability for your selected route.',
    checklist: [
      'Valid passport with at least six months remaining validity and two blank pages',
      'Completed and signed visa application form matching travel dates',
      'Recent biometric-compliant colour photograph',
      'Confirmed return itinerary and accommodation details',
      'Proof of sufficient funds and qualifying travel medical coverage',
    ],
    steps: [
      'Identify the correct visa, eVisa, or residence permit category for your trip',
      'Complete the application form online and assemble supporting records',
      'Reserve an appointment slot at your nearest Visa Application Centre',
      'Submit documents and biometrics, then monitor status updates until return',
    ],
  },
  {
    id: 'passport',
    label: 'Passport Services',
    fromLabel: "I'm applying from",
    toLabel: 'for passport of',
    toPlaceholder: 'Select Country',
    ctaLabel: 'Take Me To The Website',
    summary:
      'Access passport renewals, fresh issuance, lost-booklet replacement, and emergency travel document submissions.',
    checklist: [
      'Current or expired original passport booklet (where applicable)',
      'Completed government passport application and declaration form',
      'Proof of lawful residence or local address in country of application',
      'Government-issued identity records and compliant portrait photographs',
    ],
    steps: [
      'Choose renewal, reissue, or damage/loss replacement guidance',
      'Prepare identity proofs and complete the official intake form',
      'Book an in-person submission window or eligible postal dispatch',
      'Receive tracking alerts and collect your newly issued passport',
    ],
  },
  {
    id: 'attestation',
    label: 'Attestation & Legalisation',
    fromLabel: "I'm applying from",
    toLabel: 'for use in',
    toPlaceholder: 'Select Country',
    ctaLabel: 'Take Me To The Website',
    summary:
      'Arrange apostille, embassy legalisation, and document authentication for academic, personal, and commercial records.',
    checklist: [
      'Original certificate requiring attestation or apostille stamp',
      'Clear photocopy of applicant passport bio-data page',
      'Prior notary or state-level endorsement (if mandated by destination)',
      'Certified translation when original document is in another language',
    ],
    steps: [
      'Confirm whether your destination requires apostille or consular legalisation',
      'Gather original certificates and any required certified translations',
      'Drop off at the service counter or request scheduled courier pickup',
      'Track each ministry stamp stage through to sealed doorstep return',
    ],
  },
  {
    id: 'verification',
    label: 'Verification Services',
    fromLabel: "I'm applying from",
    toLabel: 'destination authority',
    toPlaceholder: 'Select Country',
    ctaLabel: 'Take Me To The Website',
    summary:
      'Primary-source verification for degrees, professional licences, employment history, and background credentials.',
    checklist: [
      'High-resolution scans of academic or licensing certificates',
      'Signed applicant consent and authorisation letter',
      'Issuing institution contact details and student/registration number',
      'Valid national ID or passport copy for identity matching',
    ],
    steps: [
      'Select the credential type and receiving regulatory authority',
      'Upload legible certificate scans with signed verification consent',
      'Our team confirms authenticity directly with the issuing body',
      'Receive a tamper-evident digital verification report',
    ],
  },
  {
    id: 'tourism',
    label: 'Tourism Services',
    fromLabel: "I'm travelling from",
    toLabel: "and I'm going to",
    toPlaceholder: 'Select Country',
    ctaLabel: 'Take Me To The Website',
    summary:
      'Explore destination entry advisories, official eVisa readiness, and curated visitor support programmes.',
    checklist: [
      'Valid passport meeting destination entry validity rules',
      'Planned arrival and departure dates with accommodation confirmation',
      'Optional travel insurance and connectivity preparations',
      'Digital copy of entry pass or eVisa approval before boarding',
    ],
    steps: [
      'Review current visitor entry rules for your destination',
      'Apply for eligible eVisas or pre-travel authorisations online',
      'Add optional connectivity, lounge, or insurance protections',
      'Save official confirmations for smooth airport arrival',
    ],
  },
];

export const COUNTRIES: CountryOption[] = [
  { code: 'AU', name: 'Australia', region: 'Asia-Pacific', hubCity: 'Sydney', processingDays: '10–15 working days' },
  { code: 'AT', name: 'Austria', region: 'Europe', hubCity: 'Vienna', processingDays: '15 calendar days' },
  { code: 'BD', name: 'Bangladesh', region: 'South Asia', hubCity: 'Dhaka', processingDays: '10–15 working days' },
  { code: 'BY', name: 'Belarus', region: 'Central Asia & CIS', hubCity: 'Minsk', processingDays: '10–15 calendar days' },
  { code: 'BE', name: 'Belgium', region: 'Europe', hubCity: 'Brussels', processingDays: '15 calendar days' },
  { code: 'BR', name: 'Brazil', region: 'Americas', hubCity: 'São Paulo', processingDays: '7–12 working days' },
  { code: 'CA', name: 'Canada', region: 'Americas', hubCity: 'Toronto', processingDays: '14–21 working days' },
  { code: 'CN', name: 'China', region: 'Asia-Pacific', hubCity: 'Beijing', processingDays: '5–10 working days' },
  { code: 'HR', name: 'Croatia', region: 'Europe', hubCity: 'Zagreb', processingDays: '15 calendar days' },
  { code: 'CZ', name: 'Czechia', region: 'Europe', hubCity: 'Prague', processingDays: '15 calendar days' },
  { code: 'DK', name: 'Denmark', region: 'Europe', hubCity: 'Copenhagen', processingDays: '15 calendar days' },
  { code: 'EG', name: 'Egypt', region: 'Middle East & Africa', hubCity: 'Cairo', processingDays: '5–10 working days' },
  { code: 'FI', name: 'Finland', region: 'Europe', hubCity: 'Helsinki', processingDays: '15 calendar days' },
  { code: 'FR', name: 'France', region: 'Europe', hubCity: 'Paris', processingDays: '10–15 calendar days' },
  { code: 'DE', name: 'Germany', region: 'Europe', hubCity: 'Berlin', processingDays: '15 calendar days' },
  { code: 'GH', name: 'Ghana', region: 'Middle East & Africa', hubCity: 'Accra', processingDays: '10–15 working days' },
  { code: 'GR', name: 'Greece', region: 'Europe', hubCity: 'Athens', processingDays: '15 calendar days' },
  { code: 'HU', name: 'Hungary', region: 'Europe', hubCity: 'Budapest', processingDays: '15 calendar days' },
  { code: 'IN', name: 'India', region: 'South Asia', hubCity: 'New Delhi', processingDays: '7–15 working days' },
  { code: 'ID', name: 'Indonesia', region: 'Asia-Pacific', hubCity: 'Jakarta', processingDays: '5–10 working days' },
  { code: 'IE', name: 'Ireland', region: 'Europe', hubCity: 'Dublin', processingDays: '15–20 working days' },
  { code: 'IT', name: 'Italy', region: 'Europe', hubCity: 'Rome', processingDays: '10–15 calendar days' },
  { code: 'JP', name: 'Japan', region: 'Asia-Pacific', hubCity: 'Tokyo', processingDays: '5–7 working days' },
  { code: 'KE', name: 'Kenya', region: 'Middle East & Africa', hubCity: 'Nairobi', processingDays: '5–8 working days' },
  { code: 'KR', name: 'South Korea', region: 'Asia-Pacific', hubCity: 'Seoul', processingDays: '7–10 working days' },
  { code: 'KW', name: 'Kuwait', region: 'Middle East & Africa', hubCity: 'Kuwait City', processingDays: '5–10 working days' },
  { code: 'MY', name: 'Malaysia', region: 'Asia-Pacific', hubCity: 'Kuala Lumpur', processingDays: '5–7 working days' },
  { code: 'MA', name: 'Morocco', region: 'Middle East & Africa', hubCity: 'Casablanca', processingDays: '10–15 working days' },
  { code: 'MZ', name: 'Mozambique', region: 'Middle East & Africa', hubCity: 'Maputo', processingDays: '3–5 working days' },
  { code: 'NP', name: 'Nepal', region: 'South Asia', hubCity: 'Kathmandu', processingDays: '10–15 working days' },
  { code: 'NL', name: 'Netherlands', region: 'Europe', hubCity: 'Amsterdam', processingDays: '15 calendar days' },
  { code: 'NZ', name: 'New Zealand', region: 'Asia-Pacific', hubCity: 'Auckland', processingDays: '12–18 working days' },
  { code: 'NG', name: 'Nigeria', region: 'Middle East & Africa', hubCity: 'Lagos', processingDays: '10–15 working days' },
  { code: 'NO', name: 'Norway', region: 'Europe', hubCity: 'Oslo', processingDays: '15 calendar days' },
  { code: 'OM', name: 'Oman', region: 'Middle East & Africa', hubCity: 'Muscat', processingDays: '5–10 working days' },
  { code: 'PK', name: 'Pakistan', region: 'South Asia', hubCity: 'Islamabad', processingDays: '12–18 working days' },
  { code: 'PH', name: 'Philippines', region: 'Asia-Pacific', hubCity: 'Manila', processingDays: '7–14 working days' },
  { code: 'PL', name: 'Poland', region: 'Europe', hubCity: 'Warsaw', processingDays: '15 calendar days' },
  { code: 'PT', name: 'Portugal', region: 'Europe', hubCity: 'Lisbon', processingDays: '15 calendar days' },
  { code: 'QA', name: 'Qatar', region: 'Middle East & Africa', hubCity: 'Doha', processingDays: '5–10 working days' },
  { code: 'SA', name: 'Saudi Arabia', region: 'Middle East & Africa', hubCity: 'Riyadh', processingDays: '5–10 working days' },
  { code: 'SG', name: 'Singapore', region: 'Asia-Pacific', hubCity: 'Singapore', processingDays: '3–5 working days' },
  { code: 'ZA', name: 'South Africa', region: 'Middle East & Africa', hubCity: 'Johannesburg', processingDays: '10–15 working days' },
  { code: 'ES', name: 'Spain', region: 'Europe', hubCity: 'Madrid', processingDays: '15 calendar days' },
  { code: 'LK', name: 'Sri Lanka', region: 'South Asia', hubCity: 'Colombo', processingDays: '7–12 working days' },
  { code: 'SE', name: 'Sweden', region: 'Europe', hubCity: 'Stockholm', processingDays: '15 calendar days' },
  { code: 'CH', name: 'Switzerland', region: 'Europe', hubCity: 'Zurich', processingDays: '10–15 calendar days' },
  { code: 'TH', name: 'Thailand', region: 'Asia-Pacific', hubCity: 'Bangkok', processingDays: '5–10 working days' },
  { code: 'TR', name: 'Türkiye', region: 'Europe', hubCity: 'Istanbul', processingDays: '7–14 working days' },
  { code: 'AE', name: 'United Arab Emirates', region: 'Middle East & Africa', hubCity: 'Dubai', processingDays: '5–10 working days' },
  { code: 'GB', name: 'United Kingdom', region: 'Europe', hubCity: 'London', processingDays: '15 working days' },
  { code: 'US', name: 'United States', region: 'Americas', hubCity: 'Washington, D.C.', processingDays: '10–20 working days' },
  { code: 'VN', name: 'Vietnam', region: 'Asia-Pacific', hubCity: 'Hanoi', processingDays: '5–10 working days' },
];

export const PROMO_SLIDES: PromoSlide[] = [
  {
    id: 'world-esim',
    headline: 'Hello! Your World eSIM is here',
    subline: 'Stay connected to your world',
    offer: 'Get 40% off eSIMs across 50+ countries.',
    ctaLabel: 'Buy now',
    partner: 'Tele.com',
    disclaimer: "T&C's apply",
    tone: 'coastal',
    details:
      'Activate a digital travel data plan in minutes before departure—no physical SIM swap required. Keep your primary number active for verification messages while roaming across more than 50 destinations.',
    highlights: [
      'Instant QR code delivery right after order confirmation',
      '40% promotional savings on eligible regional and single-country plans',
      'Compatible with unlocked eSIM-ready smartphones and tablets',
      'Optional add-on provided independently of visa processing decisions',
    ],
  },
  {
    id: 'travel-insurance',
    headline: 'Travel Medical Insurance',
    subline: 'Every journey deserves protection!',
    offer: 'Compare embassy-compliant coverage plans for short and long stays.',
    ctaLabel: 'Get now',
    partner: 'Partner Protection',
    disclaimer: "T&C's apply",
    tone: 'navy',
    details:
      'Choose travel medical protection designed to meet common embassy coverage thresholds, including emergency medical assistance, hospitalisation, and repatriation support.',
    highlights: [
      'Digital policy certificate generated immediately for your application file',
      'Flexible coverage windows matching single-entry or multi-entry trips',
      '24/7 multilingual international medical assistance hotline',
      'Available at participating application centres and online portals',
    ],
  },
  {
    id: 'premium-lounge-promo',
    headline: 'Premium Lounge Service',
    subline: 'A quieter way to submit your application',
    offer: 'Dedicated desk assistance, refreshments, and streamlined biometrics.',
    ctaLabel: 'Explore lounge',
    partner: 'VFS Optional Services',
    disclaimer: 'Availability varies by centre',
    tone: 'slate',
    details:
      'Upgrade your visit with access to a calm, private lounge suite inside participating centres, complete with dedicated staff support and complimentary copying and SMS tracking.',
    highlights: [
      'One-to-one submission assistance away from busy public counters',
      'Complimentary printing, photocopying, and status alerts',
      'Light refreshments in a comfortable, private seating area',
      'Optional service with no impact on embassy decision timelines',
    ],
  },
  {
    id: 'courier-promo',
    headline: 'Direct Courier Return',
    subline: 'Skip the second trip to the centre',
    offer: 'Tracked, tamper-evident passport delivery straight to your door.',
    ctaLabel: 'Learn more',
    partner: 'VFS Optional Services',
    disclaimer: 'Selected postcodes',
    tone: 'steel',
    details:
      'Once the mission completes processing and returns your documents to the centre, we dispatch your sealed passport directly to your nominated home or office address.',
    highlights: [
      'Tamper-evident packaging with signature-verified handover',
      'End-to-end waybill tracking notifications from dispatch to delivery',
      'Available for both individual applicants and family bookings',
      'Bookable during appointment scheduling or at the submission desk',
    ],
  },
  {
    id: 'prime-time-promo',
    headline: 'Prime Time Appointments',
    subline: 'Submit outside standard office hours',
    offer: 'Early-morning, evening, and weekend slots at select centres.',
    ctaLabel: 'Check options',
    partner: 'VFS Optional Services',
    disclaimer: 'Selected centres only',
    tone: 'vermilion',
    details:
      'Avoid taking time away from work or study by choosing extended-hours appointment windows offered at participating Visa Application Centres worldwide.',
    highlights: [
      'Convenient before-work, after-work, or weekend appointment times',
      'Full document intake and biometric enrolment during extended hours',
      'Fast entry with reduced peak-hour waiting room congestion',
      'Optional add-on selected during the online booking step',
    ],
  },
];

export const OPTIONAL_SERVICES: OptionalService[] = [
  {
    id: 'form-filling',
    index: '01.',
    title: 'Form Filling',
    description:
      'Get end-to-end assistance in completing your visa application form correctly with our Form Filling service.',
    image: '/src/assets/images/service_form_filling_1798779583927.jpg',
    imageAlt: 'Advisor assisting a traveler with completing a visa application form at a bright stone desk',
    spanClass: 'lg:col-span-7',
    availability: 'Available online, by phone, or at the centre',
    highlights: [
      'Guided completion of every required field based on details you provide',
      'Careful review for formatting, date consistency, and missing sections',
      'Printed, ready-to-sign application sheet prepared for your appointment',
      'Optional convenience service; applicants remain responsible for accuracy',
    ],
    howItWorks: [
      'Select Form Filling when scheduling your visit or request it on arrival',
      'Share your passport and itinerary details with a trained staff member',
      'Review the completed summary carefully and confirm all entries',
      'Sign your printed form and proceed directly to submission',
    ],
  },
  {
    id: 'premium-lounge',
    index: '02.',
    title: 'Premium Lounge Service',
    description:
      'Get personalised assistance and comfort while submitting your visa application with our Premium Lounge service.',
    image: '/src/assets/images/service_premium_lounge_1798779585344.jpg',
    imageAlt: 'Quiet executive lounge with slate armchairs, marble table, and warm natural daylight',
    spanClass: 'lg:col-span-5',
    availability: 'Available at participating centres worldwide',
    highlights: [
      'Private, quiet seating with dedicated submission specialist support',
      'Streamlined biometric enrolment and document verification',
      'Complimentary light refreshments, photocopying, and printing',
      'Includes real-time SMS and email status updates at most locations',
    ],
    howItWorks: [
      'Choose a Premium Lounge appointment slot on the destination portal',
      'Check in at the dedicated lounge reception desk upon arrival',
      'Relax while your specialist prepares and processes your file',
      'Complete biometrics smoothly and receive your tracking receipt',
    ],
  },
  {
    id: 'sms-alerts',
    index: '03.',
    title: 'SMS Alerts Service',
    description:
      'Stay updated on the progress of your visa application with our SMS Alerts service.',
    customVisual: 'sms',
    spanClass: 'lg:col-span-5',
    availability: 'Instant mobile notifications in supported languages',
    highlights: [
      'Automated text updates at every key handover milestone',
      'Instant alert when your processed passport is ready for collection',
      'Backup email notifications included for convenient record-keeping',
      'No need to check tracking pages repeatedly throughout the week',
    ],
    howItWorks: [
      'Add SMS Alerts during online booking or at the submission counter',
      'Confirm your mobile number and preferred message language',
      'Receive automated alerts as your application moves to and from the mission',
      'Get notified immediately upon collection readiness or courier dispatch',
    ],
  },
  {
    id: 'courier-service',
    index: '04.',
    title: 'Courier Service',
    description:
      'We deliver your passport and documents to your doorstep with our Courier service.',
    image: '/src/assets/images/service_courier_delivery_1798779585603.jpg',
    imageAlt: 'Courier handing a sealed matte white security document envelope to a recipient at a doorway',
    spanClass: 'lg:col-span-7',
    availability: 'Home or office delivery in covered regions',
    highlights: [
      'Fast, tracked, tamper-evident return of passports and original records',
      'Saves a return journey to the Visa Application Centre',
      'Identity-verified signature handover for added peace of mind',
      'Option for individual or consolidated family envelope dispatch',
    ],
    howItWorks: [
      'Opt into Courier Service online or while submitting your application',
      'Provide your verified delivery address and contact phone number',
      'Follow your shipment with a unique waybill number once dispatched',
      'Present valid ID on arrival to receive your sealed envelope',
    ],
  },
];

export const FOOTPRINT_METRICS = [
  { value: '4372', label: 'Application Centres' },
  { value: '170', label: 'Countries of Operation' },
  { value: '71', label: 'Client Governments' },
];

export const FOOTPRINT_REGIONS: FootprintRegion[] = [
  {
    id: 'europe',
    name: 'Europe',
    centres: 1120,
    countries: 46,
    governments: 28,
    x: 515,
    y: 122,
    note: 'Schengen and national mission centres across Western, Central, and Northern Europe.',
  },
  {
    id: 'mea',
    name: 'Middle East & Africa',
    centres: 1045,
    countries: 52,
    governments: 18,
    x: 535,
    y: 238,
    note: 'High-capacity regional hubs linking Gulf, North African, East, West, and Southern African corridors.',
  },
  {
    id: 'south-asia',
    name: 'South Asia',
    centres: 912,
    countries: 8,
    governments: 6,
    x: 682,
    y: 205,
    note: 'Extensive metropolitan and regional centre network serving international mobility across South Asia.',
  },
  {
    id: 'apac',
    name: 'Asia-Pacific',
    centres: 745,
    countries: 26,
    governments: 10,
    x: 808,
    y: 232,
    note: 'Modern centres and digital eVisa gateways across East Asia, Southeast Asia, and Oceania.',
  },
  {
    id: 'americas',
    name: 'Americas',
    centres: 385,
    countries: 26,
    governments: 6,
    x: 245,
    y: 196,
    note: 'Visa, consular, and passport application centres serving North, Central, and South America.',
  },
  {
    id: 'cis',
    name: 'Central Asia & CIS',
    centres: 165,
    countries: 12,
    governments: 3,
    x: 618,
    y: 128,
    note: 'Regional partnership hubs connecting travellers across Eastern Europe and Central Asia.',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { code: 'ISO 9001', standard: 'Quality', title: 'Quality Management System', scope: 'Consistent service delivery and continuous operational improvement across global centres.' },
  { code: 'ISO 27001', standard: 'Security', title: 'Information Security Management', scope: 'Strict technical and administrative safeguards protecting applicant data and records.' },
  { code: 'ISO 14001', standard: 'Environment', title: 'Environmental Management', scope: 'Responsible resource use, energy reduction, and waste management practices.' },
  { code: 'ISO 45001', standard: 'Safety', title: 'Occupational Health & Safety', scope: 'Safe, accessible environments for visitors and centre personnel worldwide.' },
  { code: 'ISO 22301', standard: 'Continuity', title: 'Business Continuity Management', scope: 'Resilient operational frameworks keeping essential applicant services available.' },
  { code: 'ISO 20000-1', standard: 'IT Service', title: 'IT Service Management', scope: 'Reliable digital portals, appointment systems, and biometric infrastructure.' },
  { code: 'ISO 37001', standard: 'Integrity', title: 'Anti-Bribery Management', scope: 'Independent controls upholding ethical conduct and transparent governance.' },
  { code: 'ISO 10002', standard: 'Feedback', title: 'Customer Satisfaction & Handling', scope: 'Structured, responsive processes for resolving applicant enquiries and feedback.' },
  { code: 'ISO 27701', standard: 'Privacy', title: 'Privacy Information Management', scope: 'Aligned personal data governance supporting international privacy frameworks.' },
  { code: 'PCI DSS', standard: 'Payments', title: 'Payment Card Data Security', scope: 'Verified security controls protecting electronic fee and service transactions.' },
];
