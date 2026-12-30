import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { m } from 'motion/react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import { OFFICIAL_INDEX_NAMES, REFUSAL_SPECIMENS } from '../data/realLandingData';

interface AbstentionBandProps {
  copy: UiCopy;
  lang: UiLang;
  activeRefusalId: string;
  onSelectRefusal: (id: string) => void;
  customQuery: string | null;
  isLite: boolean;
}

export function AbstentionBand({
  copy,
  lang,
  activeRefusalId,
  onSelectRefusal,
  customQuery,
  isLite,
}: AbstentionBandProps) {
  const activeIdx = Math.max(
    0,
    REFUSAL_SPECIMENS.findIndex((s) => s.id === activeRefusalId),
  );
  const active = REFUSAL_SPECIMENS[activeIdx];
  const nextOne = REFUSAL_SPECIMENS[(activeIdx + 1) % REFUSAL_SPECIMENS.length];
  const nextTwo = REFUSAL_SPECIMENS[(activeIdx + 2) % REFUSAL_SPECIMENS.length];

  const [stampKey, setStampKey] = useState(0);
  const swipeStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (isLite) return;
    setStampKey((k) => k + 1);
  }, [activeRefusalId, customQuery, isLite]);

  const handleSelect = (id: string) => {
    if (id === activeRefusalId && !customQuery) return;
    onSelectRefusal(id);
  };

  const handleStackKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelect(nextOne.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelect(nextTwo.id);
    }
  };

  const handleSwipeStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      swipeStartRef.current = e.clientX;
    }
  };

  const handleSwipeEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (swipeStartRef.current === null) return;
    const dx = e.clientX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 48) {
      handleSelect(dx < 0 ? nextOne.id : nextTwo.id);
    }
  };

  const handleCardMouseMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (isLite) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
    e.currentTarget.style.setProperty('--lamp-opacity', '1');
  };

  const handleCardMouseLeave = (e: ReactMouseEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--lamp-opacity', '0');
  };

  const displayQuery = customQuery
    ? customQuery
    : lang === 'sw'
      ? active.querySw
      : active.query;

  const displayWhy = customQuery
    ? lang === 'sw'
      ? 'Hakuna kumbukumbu rasmi iliyolingana na swali hili kwenye faharasa ya sampuli za ukurasa huu. Kenya Receipts haikisi wala kutumia mitandao ya kijamii kama ushahidi.'
      : 'Zero primary matches found for this query inside the curated index. Kenya Receipts refuses to guess, extrapolate, or cite social media as evidence.'
    : lang === 'sw'
      ? active.whyAbstainedSw
      : active.whyAbstained;

  const displayClosest = customQuery
    ? lang === 'sw'
      ? '0 mawiano rasmi. Jaribu Nyumba Nafuu, EPRA +342c/kWh, au kaunti yoyote (001–047).'
      : '0 primary warrants found. Available verified samples: Housing, EPRA Dec 2025, and 47 OAG counties.'
    : lang === 'sw'
      ? active.closestRecordNoteSw
      : active.closestRecordNote;

  const displayStamp = lang === 'sw' ? active.stampTextSw : active.stampText;

  return (
    <section
      id="not-in-the-record"
      aria-labelledby="refusal-heading"
      className="relative w-full scroll-mt-[72px] overflow-hidden bg-[#121417] py-16 text-[#F4F0E8] sm:py-20"
    >
      {/* Archival darkroom grain backdrop on capable tiers (zero neon glow) */}
      {!isLite && (
        <img
          src="/media/textures/obsidian-darkroom.webp"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.16] select-none"
        />
      )}

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left 5 cols: Editorial manifesto + 3-Step Covenant Cards */}
          <div className="lg:col-span-5">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[#9AA8C7]">
              {copy.refusalEyebrow}
            </p>
            <h2
              id="refusal-heading"
              className="font-display mt-2.5 text-[2rem] leading-[1.08] font-bold tracking-[-0.02em] text-[#F4F0E8] sm:text-[2.55rem]"
            >
              {copy.refusalHeading}
            </h2>
            <p className="font-body mt-3.5 text-[1.02rem] leading-[1.6] tracking-[0.008em] text-[#A6ACB8]">
              {copy.refusalSubhead}
            </p>

            <div className="mt-6 space-y-2.5">
              {copy.covenants.map((cov) => (
                <div
                  key={cov.num}
                  className="rounded-2xl border border-[#2C313A] bg-[#1B1E23]/95 p-4"
                >
                  <p className="font-mono-tech text-[11px] font-semibold text-[#D49456]">
                    {cov.num} · {cov.title}
                  </p>
                  <p className="mt-1 text-[0.93rem] leading-[1.5] text-[#F4F0E8]/85">
                    {cov.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 7 cols: 3-Card Physical Stacked Refusal Deck (keyboard + swipe parity) */}
          <div
            className="lg:col-span-7"
            onKeyDown={handleStackKeyDown}
            onPointerDown={handleSwipeStart}
            onPointerUp={handleSwipeEnd}
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Institutional refusal specimens"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
              >
                {REFUSAL_SPECIMENS.map((item) => {
                  const isActive = !customQuery && item.id === active.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelect(item.id)}
                      className={`font-mono-tech min-h-[44px] shrink-0 cursor-pointer rounded-full px-4 text-[11px] whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-200 ${
                        isActive
                          ? 'folio-tab-dark-active font-semibold'
                          : 'folio-tab-dark-inactive font-medium'
                      }`}
                    >
                      <span className="mr-1.5 text-[#E07A68]">{item.deckIndex}</span>
                      <span>{lang === 'sw' ? item.tabLabelSw : item.tabLabel}</span>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono-tech text-[11px] font-semibold text-[#A6ACB8]">
                {active.deckIndex} / 03
              </span>
            </div>

            <div className="relative pr-4 pb-3 sm:pr-7 sm:pb-5">
              {/* Peeking sheet +2 */}
              <button
                type="button"
                aria-label={`${lang === 'sw' ? 'Fungua kadi' : 'View refusal card'} ${
                  lang === 'sw' ? nextTwo.tabLabelSw : nextTwo.tabLabel
                }`}
                onClick={() => handleSelect(nextTwo.id)}
                className="group absolute inset-y-3 right-0 left-3 flex cursor-pointer items-start justify-end rounded-3xl border border-[#2C313A] bg-[#15181C] p-2.5 transition-transform duration-200 hover:translate-x-[3px] sm:inset-y-4 sm:left-5"
              >
                <span className="font-mono-tech text-[9.5px] font-semibold tracking-[0.06em] text-[#A6ACB8]/70 transition-colors [writing-mode:vertical-rl] group-hover:text-[#E07A68]">
                  {nextTwo.deckIndex}
                </span>
              </button>
              {/* Peeking sheet +1 */}
              <button
                type="button"
                aria-label={`${lang === 'sw' ? 'Fungua kadi' : 'View refusal card'} ${
                  lang === 'sw' ? nextOne.tabLabelSw : nextOne.tabLabel
                }`}
                onClick={() => handleSelect(nextOne.id)}
                className="group absolute inset-y-1.5 right-2 left-1.5 flex cursor-pointer items-start justify-end rounded-3xl border border-[#2C313A] bg-[#181B20] p-2.5 transition-transform duration-200 hover:translate-x-[3px] sm:inset-y-2 sm:right-3.5 sm:left-2.5"
              >
                <span className="font-mono-tech text-[9.5px] font-semibold tracking-[0.06em] text-[#A6ACB8]/70 transition-colors [writing-mode:vertical-rl] group-hover:text-[#E07A68]">
                  {nextOne.deckIndex}
                </span>
              </button>

              {/* Active Front Refusal Card */}
              <m.article
                key={`${active.id}-${customQuery ?? 'preset'}`}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                initial={isLite ? false : { opacity: 0.9, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: isLite ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="paper-lamp-surface paper-lamp-dark relative z-10 overflow-hidden rounded-3xl border border-[#9AA8C7]/65 bg-[#1B1E23] p-5 sm:p-7"
                style={{
                  boxShadow:
                    '1px 1px 0 #2C313A, 4px 4px 0 #121417, 5px 5px 0 #2C313A',
                }}
              >
                {/* Sequential 5-registry forensic audit sweep strip */}
                <div className="font-mono-tech flex flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-[#2C313A] pb-3.5 text-[10.5px] uppercase tracking-[0.06em] text-[#A6ACB8]">
                  <span className="text-[#9AA8C7]">{copy.refusalCheckedLabel}:</span>
                  {OFFICIAL_INDEX_NAMES.map((reg, idx) => (
                    <span
                      key={`${reg}-${stampKey}`}
                      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[#F4F0E8] ${
                        isLite ? '' : 'audit-cell-sweep'
                      }`}
                      style={isLite ? undefined : { animationDelay: `${idx * 45}ms` }}
                    >
                      {reg} · 0
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
                  <p className="font-mono-tech text-[1.1rem] font-semibold tracking-[0.06em] text-[#9AA8C7]">
                    {copy.refusalZeroMatches}
                  </p>
                  <m.div
                    key={stampKey}
                    initial={isLite ? false : { scale: 1.14, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={
                      isLite
                        ? { duration: 0 }
                        : {
                            delay: 0.22,
                            type: 'spring',
                            stiffness: 460,
                            damping: 26,
                          }
                    }
                  >
                    <span
                      className="font-mono-tech inline-flex rounded-full border-2 border-[#9AA8C7] bg-[#121417] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA8C7]"
                      style={{ boxShadow: 'inset 0 0 0 1px rgba(154,168,199,0.28)' }}
                    >
                      {displayStamp}
                    </span>
                  </m.div>
                </div>

                <h3 className="font-display mt-5 text-[1.45rem] leading-[1.24] font-semibold text-[#F4F0E8] sm:text-[1.7rem]">
                  “{displayQuery}”
                </h3>

                <p className="font-body mt-4 text-[1.02rem] leading-[1.6] tracking-[0.008em] text-[#A6ACB8]">
                  {displayWhy}
                </p>

                <div className="font-mono-tech mt-6 border-t border-[#2C313A] pt-4 text-[11.5px] leading-[1.5]">
                  <span className="text-[#D49456]">{copy.refusalClosestLabel}:</span>{' '}
                  <span className="text-[#F4F0E8]/90">{displayClosest}</span>
                </div>
              </m.article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
