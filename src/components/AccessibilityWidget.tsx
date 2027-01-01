import { useState } from 'react';
import { Accessibility, RotateCcw, X } from 'lucide-react';

export interface AccessibilityPrefs {
  largeText: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}

interface AccessibilityWidgetProps {
  prefs: AccessibilityPrefs;
  onChange: (next: AccessibilityPrefs) => void;
}

export function AccessibilityWidget({
  prefs,
  onChange,
}: AccessibilityWidgetProps) {
  const [open, setOpen] = useState(false);

  const toggle = (key: keyof AccessibilityPrefs) => {
    onChange({ ...prefs, [key]: !prefs[key] });
  };

  const reset = () => {
    onChange({ largeText: false, highContrast: false, reducedMotion: false });
  };

  const hasActive =
    prefs.largeText || prefs.highContrast || prefs.reducedMotion;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div
          role="dialog"
          aria-label="Accessibility options"
          className="mb-3 w-72 bg-white text-[#0A1628] border border-[#0A1628] rounded-[4px] shadow-[0_20px_50px_-20px_rgba(10,22,40,0.45)] p-4 animate-modal-enter"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#D8E0EB]">
            <span className="text-[14px] font-semibold">
              Accessibility options
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close accessibility options"
              className="p-1 text-[#52637A] hover:text-[#0A1628] rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            {(
              [
                {
                  key: 'largeText',
                  label: 'Larger text',
                  hint: 'Increase base reading size',
                },
                {
                  key: 'highContrast',
                  label: 'Higher contrast',
                  hint: 'Strengthen text and border contrast',
                },
                {
                  key: 'reducedMotion',
                  label: 'Reduce motion',
                  hint: 'Pause transitions and carousel auto-play',
                },
              ] as const
            ).map((option) => {
              const active = prefs[option.key];
              return (
                <button
                  key={option.key}
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => toggle(option.key)}
                  className={`w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left border rounded-[4px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0A1628] bg-[#EDF4FA]'
                      : 'border-[#D8E0EB] hover:border-[#0A1628]'
                  }`}
                >
                  <span>
                    <span className="block text-[13.5px] font-medium text-[#0A1628]">
                      {option.label}
                    </span>
                    <span className="block text-[11.5px] text-[#52637A]">
                      {option.hint}
                    </span>
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full relative transition-colors shrink-0 ${
                      active ? 'bg-[#D4451D]' : 'bg-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                        active ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {hasActive && (
            <button
              type="button"
              onClick={reset}
              className="mt-3 w-full h-9 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-[#52637A] hover:text-[#0A1628] border border-[#D8E0EB] rounded-[4px] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset preferences</span>
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open accessibility options"
        aria-expanded={open}
        className={`w-12 h-12 rounded-full inline-flex items-center justify-center border shadow-[0_8px_24px_-6px_rgba(10,22,40,0.45)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4451D] ${
          open || hasActive
            ? 'bg-[#D4451D] border-[#D4451D] text-white'
            : 'bg-[#0A1628] border-white/25 text-white hover:bg-[#D4451D] hover:border-[#D4451D]'
        }`}
      >
        <Accessibility className="w-5 h-5" />
      </button>
    </div>
  );
}
