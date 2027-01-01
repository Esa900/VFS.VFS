interface VfsLogoProps {
  tone?: 'dark' | 'light';
  className?: string;
}

export function VfsLogo({ tone = 'dark', className = '' }: VfsLogoProps) {
  const isLight = tone === 'light';
  const strokePrimary = isLight ? '#FFFFFF' : '#0A1628';
  const textPrimary = isLight ? 'text-white' : 'text-[#0A1628]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="18" cy="18" r="16" stroke={strokePrimary} strokeWidth="1.5" />
        <path
          d="M18 2 A16 16 0 0 1 32.5 11.2"
          stroke="#D4451D"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <ellipse
          cx="18"
          cy="18"
          rx="8"
          ry="16"
          stroke={strokePrimary}
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <text
          x="18"
          y="21.5"
          textAnchor="middle"
          fill={strokePrimary}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '12px',
            fontWeight: 600,
            letterSpacing: '-0.03em',
          }}
        >
          vfs
        </text>
        <circle cx="27.2" cy="20.4" r="1.4" fill="#D4451D" />
      </svg>
      <span
        className={`text-[17px] font-bold tracking-[0.06em] leading-none ${textPrimary}`}
        style={{ fontFamily: 'var(--font-sans)' }}
      >
        VFS<span className="text-[#D4451D]">.</span>GLOBAL
      </span>
    </span>
  );
}
