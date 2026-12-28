import { useEffect, useRef, useState } from 'react';
import NumberFlow from '@number-flow/react';
import type { UiCopy } from '../data/i18nCopy';
import { COVERAGE_FALLBACK } from '../data/realLandingData';

interface ManifestoStripProps {
  copy: UiCopy;
  isLite: boolean;
  onJumpToRegistry: (registryId: string) => void;
}

const COUNTER_ITEMS = [
  { key: 'oag', registryId: 'oag', value: COVERAGE_FALLBACK.oag },
  { key: 'county_budgets', registryId: 'cob', value: COVERAGE_FALLBACK.county_budgets },
  { key: 'treasury', registryId: 'treasury', value: COVERAGE_FALLBACK.treasury },
  { key: 'gazette', registryId: 'gazette', value: COVERAGE_FALLBACK.gazette },
  { key: 'hansard', registryId: 'hansard', value: COVERAGE_FALLBACK.hansard },
  { key: 'knbs_moh', registryId: 'hansard', value: COVERAGE_FALLBACK.knbs_moh },
] as const;

export function ManifestoStrip({
  copy,
  isLite,
  onJumpToRegistry,
}: ManifestoStripProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(isLite);

  useEffect(() => {
    if (isLite) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isLite]);

  return (
    <section
      ref={ref}
      aria-label="Primary record coverage manifesto"
      className="w-full bg-[#8C2D19] py-12 text-[#FDFBF7] sm:py-14"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <h2 className="font-display max-w-4xl text-[1.75rem] leading-[1.12] font-bold tracking-[-0.02em] text-[#FDFBF7] sm:text-[2.35rem]">
          {copy.manifestoHeadline}
        </h2>

        {/* Interactive rolling ledger counters jumping to #registries */}
        <div className="mt-7 grid grid-cols-2 border-t border-l border-[#FDFBF7]/25 sm:grid-cols-3 lg:grid-cols-6">
          {COUNTER_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onJumpToRegistry(item.registryId)}
              className="group relative min-h-[74px] cursor-pointer border-r border-b border-[#FDFBF7]/20 px-3.5 py-4 text-left transition-colors hover:bg-[#641E10]"
            >
              <span
                aria-hidden="true"
                className="font-mono-tech absolute top-2 right-2.5 text-[10px] text-[#FDFBF7]/45 transition-transform duration-150 group-hover:translate-x-[1px] group-hover:-translate-y-[1px] group-hover:text-[#FDFBF7]"
              >
                ↗
              </span>
              <div className="font-mono-tech text-[1.5rem] leading-none font-semibold text-[#FDFBF7] sm:text-[1.72rem]">
                {isLite ? (
                  item.value.toLocaleString('en-KE')
                ) : (
                  <NumberFlow
                    value={visible ? item.value : 0}
                    transformTiming={{ duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
                    spinTiming={{ duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
                    opacityTiming={{ duration: 250, easing: 'ease-out' }}
                  />
                )}
              </div>
              <p className="font-mono-tech mt-1.5 text-[10px] font-medium uppercase tracking-[0.07em] text-[#FDFBF7]/80 underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-[#FDFBF7]">
                {copy.counterLabels[item.key]}
              </p>
            </button>
          ))}
        </div>

        <p className="font-mono-tech mt-4 text-[11px] font-medium uppercase tracking-[0.08em] text-[#FDFBF7]/85">
          {copy.manifestoSummaryTag}
        </p>
      </div>
    </section>
  );
}
