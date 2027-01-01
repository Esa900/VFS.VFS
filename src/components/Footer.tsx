import { CERTIFICATIONS, type CertificationItem } from '../data/catalog';
import { VfsLogo } from './VfsLogo';

interface FooterProps {
  onOpenPage: (pageId: string) => void;
  onOpenContact: () => void;
  onOpenFaqs: () => void;
  onOpenCertifications: (selected?: CertificationItem) => void;
  onOpenSocial: (network: string) => void;
}

function CertSeal({
  cert,
  onClick,
}: {
  cert: CertificationItem;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={`${cert.code} — ${cert.title}`}
      aria-label={`${cert.code}: ${cert.title}`}
      className="group flex flex-col items-center justify-center p-2 border border-[#213654] bg-[#0F1E34] hover:border-[#F0643C] hover:bg-[#142847] rounded-[4px] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="mb-1"
      >
        <polygon
          points="11,2 25,2 34,11 34,25 25,34 11,34 2,25 2,11"
          fill="#1A5684"
          fillOpacity="0.28"
          stroke="#6CA6D4"
          strokeWidth="1.2"
          className="group-hover:stroke-[#F58565] transition-colors"
        />
        <polygon
          points="13,6 23,6 30,13 30,23 23,30 13,30 6,23 6,13"
          fill="none"
          stroke="#9FB0C7"
          strokeOpacity="0.35"
          strokeWidth="0.7"
        />
        <text
          x="18"
          y="16.5"
          textAnchor="middle"
          fill="#E2E8F0"
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '5.5px',
            fontWeight: 700,
            letterSpacing: '0.06em',
          }}
        >
          CERTIFIED
        </text>
        <text
          x="18"
          y="23"
          textAnchor="middle"
          fill="#FFFFFF"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '6px',
            fontWeight: 500,
          }}
        >
          {cert.code.replace('ISO ', '').replace('PCI ', 'PCI')}
        </text>
      </svg>
      <span className="font-mono text-[10px] text-[#CBD5E1] group-hover:text-white leading-tight tabular-nums whitespace-nowrap">
        {cert.code}
      </span>
      <span className="text-[9.5px] text-[#94A3B8] leading-tight mt-0.5 truncate max-w-full">
        {cert.standard}
      </span>
    </button>
  );
}

const SOCIALS = [
  {
    name: 'X (Twitter)',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    name: 'Facebook',
    path: 'M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.5v3h2.7V21h3.3z',
  },
  {
    name: 'LinkedIn',
    path: 'M6.5 8.5a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2zM5 10h3v10H5V10zm5 0h2.8v1.4h.1c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.7 2 3.7 4.6V20h-3v-4.9c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V20h-3V10z',
  },
  {
    name: 'Instagram',
    path: 'M12 7.2A4.8 4.8 0 1 0 16.8 12 4.8 4.8 0 0 0 12 7.2zm0 7.9A3.1 3.1 0 1 1 15.1 12 3.1 3.1 0 0 1 12 15.1zm6.1-8.1a1.12 1.12 0 1 1-1.12-1.12A1.12 1.12 0 0 1 18.1 7zM16.6 3H7.4A4.4 4.4 0 0 0 3 7.4v9.2A4.4 4.4 0 0 0 7.4 21h9.2a4.4 4.4 0 0 0 4.4-4.4V7.4A4.4 4.4 0 0 0 16.6 3zm2.7 13.6a2.7 2.7 0 0 1-2.7 2.7H7.4a2.7 2.7 0 0 1-2.7-2.7V7.4a2.7 2.7 0 0 1 2.7-2.7h9.2a2.7 2.7 0 0 1 2.7 2.7z',
  },
];

export function Footer({
  onOpenPage,
  onOpenContact,
  onOpenFaqs,
  onOpenCertifications,
  onOpenSocial,
}: FooterProps) {
  return (
    <footer className="bg-[#0A1628] text-white border-t border-[#213654]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left brand, links, socials */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <VfsLogo tone="light" />
              <p className="mt-3 text-[13px] text-[#A8B8CD]">
                25 Years of Trusted Mobility
              </p>

              <nav aria-label="Footer primary links" className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-[14px]">
                <button
                  type="button"
                  onClick={() => onOpenPage('about')}
                  className="text-white underline underline-offset-4 decoration-[#3B5272] hover:decoration-[#F0643C] transition-colors cursor-pointer"
                >
                  About
                </button>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="text-white underline underline-offset-4 decoration-[#3B5272] hover:decoration-[#F0643C] transition-colors cursor-pointer"
                >
                  Contact
                </button>
                <button
                  type="button"
                  onClick={onOpenFaqs}
                  className="text-white underline underline-offset-4 decoration-[#3B5272] hover:decoration-[#F0643C] transition-colors cursor-pointer"
                >
                  FAQs
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPage('privacy')}
                  className="text-white underline underline-offset-4 decoration-[#3B5272] hover:decoration-[#F0643C] transition-colors cursor-pointer"
                >
                  Privacy Corner
                </button>
              </nav>

              <nav aria-label="Footer legal links" className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-[#A8B8CD]">
                <button
                  type="button"
                  onClick={() => onOpenPage('disclaimer')}
                  className="underline underline-offset-4 decoration-[#2D4566] hover:text-white transition-colors cursor-pointer"
                >
                  Disclaimer
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPage('terms')}
                  className="underline underline-offset-4 decoration-[#2D4566] hover:text-white transition-colors cursor-pointer"
                >
                  Terms and Conditions
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPage('vulnerability')}
                  className="underline underline-offset-4 decoration-[#2D4566] hover:text-white transition-colors cursor-pointer"
                >
                  Report a Vulnerability
                </button>
              </nav>

              <div className="mt-6 flex items-center gap-2.5">
                {SOCIALS.map((social) => (
                  <button
                    key={social.name}
                    type="button"
                    aria-label={`VFS Global on ${social.name}`}
                    onClick={() => onOpenSocial(social.name)}
                    className="w-9 h-9 inline-flex items-center justify-center border border-[#213654] rounded-[4px] text-[#CBD5E1] hover:text-white hover:border-[#F0643C] hover:bg-[#12233D] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <path d={social.path} />
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[12px] text-[#94A3B8] pt-6 border-t border-[#213654]">
              © 2027 VFS Global Group. All Rights Reserved.
            </p>
          </div>

          {/* Right Certifications & Accreditation */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4 mb-5">
              <button
                type="button"
                onClick={() => onOpenCertifications()}
                className="text-[14px] font-medium text-white underline underline-offset-4 decoration-[#3B5272] hover:decoration-[#F0643C] transition-colors cursor-pointer"
              >
                Certification and Accreditation
              </button>
              <span className="text-[12px] text-[#94A3B8]">
                Select any seal to inspect
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {CERTIFICATIONS.map((cert) => (
                <CertSeal
                  key={cert.code}
                  cert={cert}
                  onClick={() => onOpenCertifications(cert)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
