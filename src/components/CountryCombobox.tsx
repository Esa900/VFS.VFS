import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import type { CountryOption } from '../data/catalog';

interface CountryComboboxProps {
  label: string;
  placeholder: string;
  options: CountryOption[];
  value: string;
  onChange: (code: string) => void;
  hasError?: boolean;
  excludeCode?: string;
}

export function CountryCombobox({
  label,
  placeholder,
  options,
  value,
  onChange,
  hasError = false,
  excludeCode,
}: CountryComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const labelId = useId();

  const selected = useMemo(
    () => options.find((item) => item.code === value) ?? null,
    [options, value]
  );

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return options.filter((item) => {
      if (excludeCode && item.code === excludeCode) return false;
      if (!trimmed) return true;
      return (
        item.name.toLowerCase().includes(trimmed) ||
        item.region.toLowerCase().includes(trimmed) ||
        item.hubCity.toLowerCase().includes(trimmed)
      );
    });
  }, [options, query, excludeCode]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const handleSelect = (code: string) => {
    onChange(code);
    setOpen(false);
    setQuery('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev + 1) % filtered.length : 0
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0
          ? (prev - 1 + filtered.length) % filtered.length
          : 0
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = filtered[activeIndex];
      if (target) handleSelect(target.code);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      setQuery('');
    }
  };

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <span
        id={labelId}
        className="block text-[12px] font-medium text-[#52637A] mb-1.5 leading-snug"
      >
        {label}
      </span>

      <div className="relative">
        <button
          type="button"
          role="combobox"
          aria-labelledby={labelId}
          aria-expanded={open}
          aria-controls={listId}
          aria-haspopup="listbox"
          onClick={() => setOpen((prev) => !prev)}
          className={`w-full h-12 pl-3.5 ${
            selected ? 'pr-16' : 'pr-10'
          } flex items-center text-left bg-white border rounded-[4px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1628] cursor-pointer ${
            hasError
              ? 'border-[#B53714] bg-[#FDF2EE]'
              : open
                ? 'border-[#0A1628]'
                : 'border-[#CBD5E1] hover:border-[#0A1628]'
          }`}
        >
          <span
            className={`truncate text-[15px] ${
              selected ? 'text-[#0A1628] font-medium' : 'text-[#64748B]'
            }`}
          >
            {selected ? selected.name : placeholder}
          </span>
        </button>

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pointer-events-none">
          {selected && (
            <button
              type="button"
              aria-label={`Clear ${label}`}
              onClick={() => onChange('')}
              className="pointer-events-auto p-1 text-[#64748B] hover:text-[#0A1628] rounded cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1628]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            aria-hidden="true"
            className={`w-4 h-4 text-[#52637A] transition-transform duration-150 ${
              open ? 'rotate-180 text-[#0A1628]' : ''
            }`}
          />
        </div>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-white border border-[#0A1628] rounded-[4px] shadow-[0_18px_40px_-16px_rgba(10,22,40,0.28)] overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[#D8E0EB] bg-[#F4F6F9]">
            <Search className="w-4 h-4 text-[#52637A] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search country or city..."
              aria-label={`Search ${label}`}
              className="w-full bg-transparent text-sm text-[#0A1628] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>

          <ul
            id={listId}
            role="listbox"
            className="max-h-60 overflow-y-auto py-1 divide-y divide-[#F1F5F9]"
          >
            {filtered.length === 0 ? (
              <li className="px-4 py-6 text-sm text-center text-[#52637A]">
                No matching country found.
              </li>
            ) : (
              filtered.map((item, idx) => {
                const isSelected = item.code === value;
                const isActive = idx === activeIndex;
                return (
                  <li key={item.code} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item.code)}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left text-sm transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#EDF4FA] text-[#0A1628] font-semibold'
                          : isActive
                            ? 'bg-[#F4F6F9] text-[#0A1628]'
                            : 'text-[#334155]'
                      }`}
                    >
                      <span className="truncate">{item.name}</span>
                      <span className="flex items-center gap-2 shrink-0 text-[12px] text-[#52637A]">
                        <span>{item.hubCity}</span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#D4451D]" />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
