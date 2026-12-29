type P = { className?: string; strokeWidth?: number };
const base = (sw = 1.4) => ({ fill: "none", stroke: "currentColor", strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

export const SearchIcon = ({ className = "w-[18px] h-[18px]", strokeWidth }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base(strokeWidth ?? 1.6)} aria-hidden>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M20 20l-4.6-4.6" />
  </svg>
);
export const PhoneIcon = ({ className = "w-[18px] h-[18px]", strokeWidth }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base(strokeWidth ?? 1.4)} aria-hidden>
    <path d="M5 4h3.2l1.6 4-2 1.3a10.5 10.5 0 0 0 6.9 6.9l1.3-2 4 1.6V19a1.8 1.8 0 0 1-1.9 1.8C10.6 20.4 3.6 13.4 3.2 5.9A1.8 1.8 0 0 1 5 4z" />
    <path d="M15 3.5a6 6 0 0 1 5.5 5.5M15 7a2.6 2.6 0 0 1 2 2" />
  </svg>
);
export const BagIcon = ({ className = "w-[18px] h-[18px]", strokeWidth }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base(strokeWidth ?? 1.4)} aria-hidden>
    <path d="M5 8h14l-1 12.5H6L5 8z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </svg>
);
export const UserIcon = ({ className = "w-[18px] h-[18px]", strokeWidth }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base(strokeWidth ?? 1.4)} aria-hidden>
    <circle cx="12" cy="8.5" r="3.8" />
    <path d="M4.5 20.5c1.1-3.6 4-5.6 7.5-5.6s6.4 2 7.5 5.6" />
  </svg>
);
export const ArrowNE = ({ className = "w-3 h-3", strokeWidth }: P) => (
  <svg viewBox="0 0 12 12" className={className} {...base(strokeWidth ?? 1)} aria-hidden>
    <path d="M2.5 9.5l7-7M4 2.5h5.5V8" />
  </svg>
);
export const ArrowRight = ({ className = "w-5 h-5", strokeWidth }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base(strokeWidth ?? 1)} aria-hidden>
    <path d="M3 12h18M15 6l6 6-6 6" />
  </svg>
);
export const ArrowLeft = ({ className = "w-5 h-5", strokeWidth }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base(strokeWidth ?? 1)} aria-hidden>
    <path d="M21 12H3M9 6l-6 6 6 6" />
  </svg>
);
export const ArrowUp = ({ className = "w-4 h-5", strokeWidth }: P) => (
  <svg viewBox="0 0 16 24" className={className} {...base(strokeWidth ?? 1)} aria-hidden>
    <path d="M8 23V1M1 8l7-7 7 7" />
  </svg>
);
export const CloseIcon = ({ className = "w-5 h-5", strokeWidth }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base(strokeWidth ?? 1.2)} aria-hidden>
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
);
export const MenuIcon = ({ className = "w-6 h-6", strokeWidth }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base(strokeWidth ?? 1.2)} aria-hidden>
    <path d="M3 8h18M3 16h18" />
  </svg>
);
export const GalleryIcon = ({ className = "w-3.5 h-3.5" }: P) => (
  <svg viewBox="0 0 14 14" className={className} fill="none" stroke="currentColor" strokeWidth={1} aria-hidden>
    <rect x="0.5" y="0.5" width="13" height="13" />
  </svg>
);
