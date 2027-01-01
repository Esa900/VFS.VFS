import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/catalog';
import { VfsLogo } from './VfsLogo';

interface HeaderProps {
  activeSection: string;
  onNavigate: (id: string, type: 'scroll' | 'page') => void;
  onOpenContact: () => void;
}

export function Header({
  activeSection,
  onNavigate,
  onOpenContact,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleLinkClick = (id: string, type: 'scroll' | 'page') => {
    setMobileOpen(false);
    onNavigate(id, type);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D8E0EB]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-8">
        <a
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            handleLinkClick('home', 'scroll');
          }}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A1628] rounded-[2px] whitespace-nowrap shrink-0"
          aria-label="VFS Global Home"
        >
          <VfsLogo tone="dark" />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.type === 'scroll' && activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id, link.type)}
                className={`relative py-2 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A1628] ${
                  isActive
                    ? 'text-[#0A1628]'
                    : 'text-[#475569] hover:text-[#0A1628]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity duration-150 ${
                    isActive
                      ? 'bg-[#D4451D] opacity-100'
                      : 'bg-[#0A1628] opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenContact();
            }}
            className="hidden sm:inline-flex items-center justify-center h-10 px-5 text-[13.5px] font-semibold text-[#0A1628] border border-[#0A1628] rounded-[4px] hover:bg-[#0A1628] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4451D]"
          >
            Contact us
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#0A1628] border border-[#D8E0EB] rounded-[4px] hover:border-[#0A1628] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#D8E0EB] px-5 py-4 animate-fade-in">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#F1F5F9]">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id, link.type)}
                className={`py-3 text-left text-[15px] font-medium cursor-pointer ${
                  activeSection === link.id
                    ? 'text-[#B53714]'
                    : 'text-[#0A1628]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenContact();
            }}
            className="mt-4 w-full h-11 text-sm font-semibold text-white bg-[#0A1628] rounded-[4px] cursor-pointer"
          >
            Contact us
          </button>
        </div>
      )}
    </header>
  );
}
