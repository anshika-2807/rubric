// The rubrik. mark: one continuous orange stroke.
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.53} viewBox="-60 -32 120 64" aria-hidden="true">
      <path
        d="M -48 14 Q -36 -22 -20 -6 Q -8 14 -22 22 Q -32 22 -20 8 Q -4 -18 12 0 Q 28 18 14 24 Q 4 24 16 12 Q 28 -6 44 4 Q 56 16 50 24"
        fill="none" stroke="#fa6519" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark() {
  return <span className="rb-wordmark">rubrik<span>.</span></span>;
}
