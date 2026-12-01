import { GRIND_OPTIONS, GRIND_DETAILS, type GrindOption } from '../data/origins';

interface GrindSelectorProps {
  selected: GrindOption;
  onChange: (grind: GrindOption) => void;
  accent?: string;
}

function GrindTextureVisual({ grind, accent }: { grind: GrindOption; accent: string }) {
  if (grind === 'Whole Bean') {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <rect width="48" height="48" rx="4" fill="#181311" stroke="rgba(245,239,230,0.12)" />
        <ellipse cx="18" cy="24" rx="7" ry="10" transform="rotate(-18 18 24)" fill="#2D201A" stroke={accent} strokeWidth="1.2" />
        <path d="M16 15 C18 22, 18 26, 20 33" stroke={accent} strokeWidth="1" fill="none" />
        <ellipse cx="31" cy="24" rx="7" ry="10" transform="rotate(15 31 24)" fill="#2D201A" stroke={accent} strokeWidth="1.2" />
        <path d="M32 15 C30 22, 30 26, 29 33" stroke={accent} strokeWidth="1" fill="none" />
      </svg>
    );
  }
  if (grind === 'Espresso') {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <rect width="48" height="48" rx="4" fill="#181311" stroke="rgba(245,239,230,0.12)" />
        {Array.from({ length: 28 }).map((_, i) => {
          const x = 10 + ((i * 11) % 29);
          const y = 10 + ((i * 7) % 29);
          return <circle key={i} cx={x} cy={y} r="1.2" fill={i % 3 === 0 ? accent : '#8F7B6A'} />;
        })}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
      <rect width="48" height="48" rx="4" fill="#181311" stroke="rgba(245,239,230,0.12)" />
      {Array.from({ length: 14 }).map((_, i) => {
        const x = 10 + ((i * 13) % 26);
        const y = 10 + ((i * 9) % 26);
        return <rect key={i} x={x} y={y} width="3.5" height="3.5" rx="0.8" transform={`rotate(${i * 25} ${x} ${y})`} fill={i % 2 === 0 ? accent : '#8F7B6A'} />;
      })}
    </svg>
  );
}

export function GrindSelector({ selected, onChange, accent = '#D99B26' }: GrindSelectorProps) {
  const detail = GRIND_DETAILS[selected];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-mono-spec text-[10.5px] tracking-[0.2em] text-[#A69C91] uppercase">
          Select Grind Variant
        </span>
        <span className="font-mono-spec text-[10.5px] tracking-[0.16em] uppercase" style={{ color: accent }}>
          {detail.particleSize}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {GRIND_OPTIONS.map((grind) => {
          const active = selected === grind;
          return (
            <button
              key={grind}
              type="button"
              onClick={() => onChange(grind)}
              aria-pressed={active}
              className={`border px-3 py-2.5 font-mono-spec text-[10.5px] tracking-[0.14em] uppercase transition-all duration-300 ${
                active
                  ? 'text-[#0E0B0A] font-medium shadow-md'
                  : 'border-[#F5EFE6]/15 bg-[#14110F] text-[#A69C91] hover:border-[#F5EFE6]/45 hover:text-[#F5EFE6]'
              }`}
              style={active ? { backgroundColor: accent, borderColor: accent } : undefined}
            >
              {grind}
            </button>
          );
        })}
      </div>

      {/* Live Grind Texture & Brewing Recommendation Card */}
      <div
        key={selected}
        className="flex items-start gap-3.5 border border-[#F5EFE6]/12 bg-[#14110F]/90 p-3.5 transition-all duration-300"
      >
        <GrindTextureVisual grind={selected} accent={accent} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-spec text-[11px] font-medium tracking-[0.12em] text-[#F5EFE6] uppercase">
              {detail.textureLabel}
            </span>
            <span className="font-mono-spec text-[10px] tracking-[0.12em] text-[#D99B26]">
              {detail.brewMethod}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#A69C91]">{detail.description}</p>
          <p className="mt-1.5 font-mono-spec text-[10px] tracking-[0.12em] text-[#F5EFE6]/80">
            BREW GUIDE: {detail.recipe}
          </p>
        </div>
      </div>
    </div>
  );
}
