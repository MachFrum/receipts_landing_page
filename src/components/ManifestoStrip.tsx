import { useEffect, useRef, useState } from 'react';
import NumberFlow from '@number-flow/react';
import type { UiCopy } from '../data/i18nCopy';
import { COVERAGE_FALLBACK } from '../data/realLandingData';

interface ManifestoStripProps {
  copy: UiCopy;
  isLite: boolean;
}

const COUNTER_ITEMS = [
  { key: 'oag', value: COVERAGE_FALLBACK.oag },
  { key: 'county_budgets', value: COVERAGE_FALLBACK.county_budgets },
  { key: 'treasury', value: COVERAGE_FALLBACK.treasury },
  { key: 'gazette', value: COVERAGE_FALLBACK.gazette },
  { key: 'hansard', value: COVERAGE_FALLBACK.hansard },
  { key: 'knbs_moh', value: COVERAGE_FALLBACK.knbs_moh },
] as const;

const DESKTOP_STAGGER_MS = 500;
const MOBILE_COL_STAGGER_MS = 500;

function getRollDurationMs(value: number): number {
  const safe = Math.max(1, value);
  // Logarithmic curve capped between 1,100ms (small counts) and 2,400ms (large counts)
  const scaled = 550 + Math.log10(safe + 1) * 480;
  return Math.round(Math.min(2400, Math.max(1100, scaled)));
}

export function ManifestoStrip({ copy, isLite }: ManifestoStripProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>(() =>
    COUNTER_ITEMS.map(() => isLite),
  );

  useEffect(() => {
    if (isLite) {
      setRevealed(COUNTER_ITEMS.map(() => true));
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(COUNTER_ITEMS.map(() => true));
      return;
    }

    const timers: number[] = [];
    const observers: IntersectionObserver[] = [];

    const markRevealed = (idx: number) => {
      setRevealed((prev) => {
        if (prev[idx]) return prev;
        const next = [...prev];
        next[idx] = true;
        return next;
      });
    };

    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

    if (isDesktop) {
      // Desktop: trigger staggered left-to-right wave once the band is actually in view
      const el = sectionRef.current;
      if (el) {
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              observer.disconnect();
              COUNTER_ITEMS.forEach((_, idx) => {
                const t = window.setTimeout(
                  () => markRevealed(idx),
                  idx * DESKTOP_STAGGER_MS,
                );
                timers.push(t);
              });
            }
          },
          { threshold: 0.35 },
        );
        observer.observe(el);
        observers.push(observer);
      }
    } else {
      // Mobile / tablet: trigger each card as it scrolls into view, with a 500ms row stagger
      COUNTER_ITEMS.forEach((_, idx) => {
        const card = cardRefs.current[idx];
        if (!card) return;
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              observer.disconnect();
              const delay = idx % 2 === 1 ? MOBILE_COL_STAGGER_MS : 0;
              if (delay === 0) {
                markRevealed(idx);
              } else {
                const t = window.setTimeout(() => markRevealed(idx), delay);
                timers.push(t);
              }
            }
          },
          { threshold: 0.6, rootMargin: '0px 0px -8% 0px' },
        );
        observer.observe(card);
        observers.push(observer);
      });
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      observers.forEach((obs) => obs.disconnect());
    };
  }, [isLite]);

  return (
    <section
      ref={sectionRef}
      aria-label="Primary record coverage manifesto"
      className="w-full bg-[#8C2D19] py-12 text-[#FDFBF7] sm:py-14"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <h2 className="font-display max-w-4xl text-[1.75rem] leading-[1.12] font-bold tracking-[-0.02em] text-[#FDFBF7] sm:text-[2.35rem]">
          {copy.manifestoHeadline}
        </h2>

        {/* Non-clickable display stats with staggered scroll-triggered count-up */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {COUNTER_ITEMS.map((item, idx) => {
            const isRevealed = revealed[idx];
            const rollDuration = getRollDurationMs(item.value);
            return (
              <div
                key={item.key}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`min-h-[78px] rounded-2xl border border-[#FDFBF7]/25 px-4 py-4 text-left transition-opacity duration-500 ${
                  isRevealed ? 'opacity-100' : 'opacity-65'
                }`}
              >
                <div className="font-mono-tech tabular-nums text-[1.5rem] leading-none font-semibold text-[#FDFBF7] sm:text-[1.72rem]">
                  {isLite ? (
                    item.value.toLocaleString('en-KE')
                  ) : (
                    <NumberFlow
                      value={isRevealed ? item.value : 0}
                      transformTiming={{
                        duration: rollDuration,
                        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                      spinTiming={{
                        duration: rollDuration,
                        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                      opacityTiming={{ duration: 300, easing: 'ease-out' }}
                    />
                  )}
                </div>
                <p className="font-mono-tech mt-1.5 text-[10px] font-medium uppercase tracking-[0.07em] text-[#FDFBF7]/80">
                  {copy.counterLabels[item.key]}
                </p>
              </div>
            );
          })}
        </div>

        <p className="font-mono-tech mt-4 text-[11px] font-medium uppercase tracking-[0.08em] text-[#FDFBF7]/85">
          {copy.manifestoSummaryTag}
        </p>
      </div>
    </section>
  );
}
