export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  country: string;
}

export interface InsightArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  image?: string;
  imageAlt?: string;
  featured: boolean;
  excerpt: string;
  paragraphs: string[];
  keyPoints: string[];
}

export interface InfoPageSection {
  heading: string;
  body: string;
}

export interface InfoPageContent {
  id: string;
  title: string;
  subtitle: string;
  sections: InfoPageSection[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'michael',
    quote:
      "I chose this service while pressed for time to renew my US passport on my own. Once my paperwork was handed in, the team managed everything smoothly—and my passport arrived ahead of schedule. I'd gladly recommend them to anyone needing a fast renewal.",
    author: 'Michael M.',
    country: 'USA',
  },
  {
    id: 'leonida',
    quote:
      'After living in the UAE for more than 30 years, this was the smoothest passport experience I have had. The centre is easy to reach by metro, offers after-hours appointment slots, and the staff were warm and attentive throughout. It is wonderful for Filipino workers overseas that our government partners with such a dependable team.',
    author: 'Leonida',
    country: 'UAE',
  },
  {
    id: 'george',
    quote:
      'Such a great centre for renewing my Ghanaian passport. From stepping through the door to submitting my documents and leaving the centre, I felt welcomed and well looked after. I warmly recommend this place to anyone completing passport applications.',
    author: 'George Obeng-Akrofi',
    country: 'USA',
  },
  {
    id: 'kalakara',
    quote:
      'Outstanding effort from start to finish. The staff provided attentive, steady support throughout a very busy season despite heavy demand.',
    author: 'Kalakara Dehury',
    country: 'India',
  },
  {
    id: 'nadia',
    quote:
      'Booking the early slot and adding SMS alerts saved me several phone calls. Every step of my Schengen visa submission was explained clearly at the desk, and the courier brought my sealed passport right to my office.',
    author: 'Nadia R.',
    country: 'Bangladesh',
  },
  {
    id: 'tomas',
    quote:
      'The attestation desk handled my university and employment certificates without a hitch. Tracking each endorsement stage online made relocating for my new role far less stressful.',
    author: 'Tomas K.',
    country: 'Poland',
  },
];

export const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    id: 'italy-belarus',
    title:
      'Enhancing Access, Innovation and Partnership: Italy’s New Visa Application Centres in Belarus',
    category: 'Partnerships',
    date: 'December 2026',
    readTime: '4 min read',
    image: '/src/assets/images/insight_italy_belarus_1798779586305.jpg',
    imageAlt:
      'Diplomatic representative speaking with an interviewer inside a bright modern consular reception hall',
    featured: true,
    excerpt:
      'How newly opened application centres broaden geographic reach, simplify scheduling, and support travellers preparing for business, study, and cultural journeys to Italy.',
    paragraphs: [
      'Expanded visa application centres in Belarus give residents a more convenient local starting point when preparing travel to Italy. By pairing modern reception layouts with structured appointment windows, the centres help cut waiting times during peak academic and holiday periods.',
      'Dedicated counters streamline document intake, biometric enrolment, and identity checks under strict data-protection procedures. Optional services such as guided form preparation, SMS milestone notifications, and tracked courier return give travellers flexibility to tailor their visit.',
      'Close coordination between diplomatic officials and operational staff ensures clear eligibility guidance while keeping all visa assessment and decision-making strictly with the Italian mission.',
    ],
    keyPoints: [
      'Modernised intake facilities with barrier-free visitor access',
      'Structured scheduling aimed at reducing peak-season queues',
      'Integrated biometric enrolment aligned with international security standards',
      'Optional form support, tracking alerts, and doorstep courier delivery',
    ],
  },
  {
    id: 'mozambique-evisa',
    title:
      'Modernising Mobility: How Mozambique’s New eVisa System Accelerates Tourism Growth, Powering the Visit Mozambique Vision',
    category: 'Digital Mobility',
    date: 'November 2026',
    readTime: '5 min read',
    image: '/src/assets/images/insight_mozambique_maputo_1798779587339.jpg',
    imageAlt:
      'Golden hour elevated view of Maputo civic plaza and white modernist municipal buildings in Mozambique',
    featured: true,
    excerpt:
      'A streamlined digital entry portal helps international visitors apply online in minutes while supporting Mozambique’s long-term hospitality and economic goals.',
    paragraphs: [
      'Mozambique’s updated electronic visa platform replaces repetitive paper steps with a guided online application designed for leisure, business, and transit visitors. Eligible travellers can submit details, upload supporting records, and track approval from anywhere.',
      'Faster, clearer pre-arrival checks help airlines and border teams welcome guests smoothly at Maputo and regional gateways, encouraging longer stays across coastal destinations, heritage districts, and national parks.',
      'Built with layered encryption and multilingual prompts, the platform supports national tourism ambitions while preserving full sovereign oversight over entry authorisations.',
    ],
    keyPoints: [
      'End-to-end digital submission with clear document checklists',
      'Shorter pre-travel turnaround for eligible international visitors',
      'Multilingual interface supporting global tourism markets',
      'Encrypted handling designed around international privacy frameworks',
    ],
  },
  {
    id: 'biometric-readiness',
    title: 'Designing Calmer Application Centres for High-Volume Travel Seasons',
    category: 'Customer Experience',
    date: 'October 2026',
    readTime: '3 min read',
    featured: false,
    excerpt:
      'Thoughtful signage, staggered booking slots, and acoustic zoning transform busy consular reception rooms into welcoming spaces.',
    paragraphs: [
      'Across major metropolitan hubs, seasonal spikes around university intakes and summer holidays can double daily footfall. Redesigning floor plans around clear visual wayfinding and predictable queue flow helps visitors move through check-in with confidence.',
      'Quiet seating zones, accessible desks, and optional lounge suites further support families, senior travellers, and business applicants working on tight schedules.',
    ],
    keyPoints: [
      'Clear step-by-step wayfinding from entrance to biometric booth',
      'Staggered arrival windows balancing daily desk capacity',
      'Dedicated accessibility support counters across refurbished hubs',
    ],
  },
  {
    id: 'data-stewardship',
    title: 'Safeguarding Applicant Privacy Across Borders',
    category: 'Security & Trust',
    date: 'September 2026',
    readTime: '4 min read',
    featured: false,
    excerpt:
      'Why audited information-security controls and minimal data retention sit at the core of modern citizen and mobility services.',
    paragraphs: [
      'Travellers entrust application centres with sensitive identity records every day. Maintaining independently audited management systems ensures those records are encrypted in transit, handled strictly by authorised personnel, and deleted on approved schedules once handed over to the relevant mission.',
      'Regular readiness drills, staff training, and transparent privacy notices help reinforce confidence for both applicants and partner governments.',
    ],
    keyPoints: [
      'Strict role-based access and encrypted record transfer',
      'Independent audits aligned with ISO 27001 and ISO 27701',
      'Clear retention schedules defined by client government mandates',
    ],
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'Does using an optional service speed up my visa decision?',
    answer:
      'No. Optional services such as Form Filling, Premium Lounge, SMS Alerts, or Courier delivery improve convenience during submission and return. Visa assessment and processing times remain solely the responsibility of the relevant embassy or consulate.',
  },
  {
    question: 'How far in advance should I book an appointment?',
    answer:
      'Most missions encourage applying several weeks ahead of your planned travel date, especially ahead of summer holidays, year-end breaks, and academic terms. Check your selected destination page for the exact earliest filing window.',
  },
  {
    question: 'Can I modify or reschedule my appointment after booking?',
    answer:
      'Yes, appointments can usually be rescheduled within the limits set by the destination mission. Have your booking reference number and passport details ready when updating your slot.',
  },
  {
    question: 'How will I know when my passport is ready?',
    answer:
      'You can monitor progress using your application reference number on the destination portal. If you add SMS Alerts, updates are sent automatically to your mobile phone and email at each key stage.',
  },
];

export const INFO_PAGES: Record<string, InfoPageContent> = {
  about: {
    id: 'about',
    title: 'About VFS Global',
    subtitle: '25 Years of Trusted Mobility · Administrative & technology services worldwide',
    sections: [
      {
        heading: 'Our Purpose',
        body: 'Founded in 2001, we support governments and diplomatic missions worldwide by managing administrative and non-judgemental tasks related to visa, passport, identity, and citizen services—allowing missions to focus entirely on assessment.',
      },
      {
        heading: 'Global Scale & Responsibility',
        body: 'With 4,372 application centres across 170 countries and over 581.11 million transactions processed (comprising 355.01 million by VFS Global and 226.10 million by CIX Citizen Experience), our teams combine modern digital systems with attentive in-person care.',
      },
      {
        heading: 'Independent & Transparent',
        body: 'Every visa or permit decision rests exclusively with the respective sovereign government. Our role is strictly to deliver secure, accessible, and courteous front-office submission and support experiences.',
      },
    ],
  },
  media: {
    id: 'media',
    title: 'Media Centre',
    subtitle: 'Press announcements, leadership commentary, and brand resources',
    sections: [
      {
        heading: 'Latest Announcements',
        body: 'Explore updates covering new application centre openings, digital eVisa launches, biometric service milestones, and global partnership renewals.',
      },
      {
        heading: 'Media Enquiries',
        body: 'Journalists and researchers seeking official statements, spokesperson interviews, or verified global figures can submit a request via the Contact us form and select Media & Press as the enquiry topic.',
      },
    ],
  },
  careers: {
    id: 'careers',
    title: 'Careers',
    subtitle: 'Build an international career connecting people across borders',
    sections: [
      {
        heading: 'Life Across Our Centres',
        body: 'From frontline customer experience officers to cybersecurity architects, product designers, and regional operations leads, our multicultural workforce reflects the 170 countries we serve.',
      },
      {
        heading: 'Growth & Inclusion',
        body: 'We invest in structured onboarding, multilingual communication training, inclusive workplace standards, and cross-regional mobility for colleagues looking to grow their careers.',
      },
    ],
  },
  sustainability: {
    id: 'sustainability',
    title: 'Sustainability',
    subtitle: 'Responsible operations for communities and the environment',
    sections: [
      {
        heading: 'Lower-Impact Centres',
        body: 'Guided by ISO 14001 principles, our centres reduce paper usage through digital pre-upload tools, adopt energy-efficient lighting and climate controls, and prioritise responsible recycling.',
      },
      {
        heading: 'Community & Governance',
        body: 'We pair ethical governance and anti-bribery controls with local community initiatives supporting digital literacy, education access, and inclusive employment.',
      },
    ],
  },
  privacy: {
    id: 'privacy',
    title: 'Privacy Corner',
    subtitle: 'How we protect applicant personal information',
    sections: [
      {
        heading: 'Data Minimisation & Security',
        body: 'We collect only the information authorised by the relevant client government to process your submission. Records are encrypted during transfer and stored under strict access controls.',
      },
      {
        heading: 'Your Rights',
        body: 'Applicants may request details on how personal data is handled, seek corrections to contact records, or review retention periods specified on each destination portal.',
      },
    ],
  },
  disclaimer: {
    id: 'disclaimer',
    title: 'Disclaimer',
    subtitle: 'Important scope and advisory notice',
    sections: [
      {
        heading: 'Advisory Role',
        body: 'Information presented on this portal is provided to help applicants locate the correct destination website and understand available services. It does not constitute legal or immigration advice.',
      },
      {
        heading: 'Decision Authority',
        body: 'All assessments, approvals, refusals, and processing durations are determined exclusively by the relevant embassy, high commission, or government authority.',
      },
    ],
  },
  terms: {
    id: 'terms',
    title: 'Terms and Conditions',
    subtitle: 'General terms governing portal and optional service use',
    sections: [
      {
        heading: 'Using This Website',
        body: 'By accessing this portal, users agree to provide accurate details, refrain from automated scraping or unauthorised appointment resale, and follow published guidelines for each destination.',
      },
      {
        heading: 'Optional Services & Fees',
        body: 'Applicable government fees, service charges, and optional add-on terms are clearly displayed on the corresponding destination website prior to booking confirmation.',
      },
    ],
  },
  vulnerability: {
    id: 'vulnerability',
    title: 'Report a Vulnerability',
    subtitle: 'Coordinated security disclosure',
    sections: [
      {
        heading: 'Responsible Reporting',
        body: 'We welcome reports from security researchers identifying potential technical vulnerabilities in our public-facing systems. Please include reproducible steps and avoid accessing or altering live user records.',
      },
      {
        heading: 'Response Process',
        body: 'Submit reports through our Contact us form under the Security Disclosure topic. Our information security team acknowledges verified submissions promptly and coordinates remediation.',
      },
    ],
  },
};
