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
  const [activeRule, setActiveRule] = useState<'01' | '02' | '03' | null>(null);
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
          loading="lazy"
          decoding="async"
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

            <ol
              className="mt-6 border-t border-[#F4F0E8]/14"
              onMouseLeave={() => setActiveRule(null)}
            >
              {copy.covenants.map((cov) => {
                const ruleKey = cov.num as '01' | '02' | '03';
                const isLit = activeRule === ruleKey;
                return (
                  <li
                    key={cov.num}
                    className="relative border-b border-[#F4F0E8]/14 transition-colors duration-200"
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setActiveRule(ruleKey)}
                      onFocus={() => setActiveRule(ruleKey)}
                      onBlur={() => setActiveRule(null)}
                      onClick={() =>
                        setActiveRule((prev) => (prev === ruleKey ? null : ruleKey))
                      }
                      aria-pressed={isLit}
                      className="group relative grid w-full cursor-pointer grid-cols-[2.75rem_1fr] items-start gap-3.5 py-4 pl-2 text-left transition-colors focus-visible:outline-none sm:grid-cols-[3.25rem_1fr] sm:gap-4 sm:py-5"
                    >
                      {/* Crisp left hairline marker on hover/focus (zero blur/glow) */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-3.5 bottom-3.5 left-0 w-[2px] origin-center rounded-full bg-[#D49456] transition-[opacity,transform] duration-200 ${
                          isLit ? 'scale-y-100 opacity-100' : 'scale-y-50 opacity-0 group-hover:scale-y-75 group-hover:opacity-60'
                        }`}
                      />

                      <span
                        className={`font-display text-[1.8rem] leading-[0.95] font-light tracking-[-0.03em] tabular-nums transition-colors duration-200 sm:text-[2.1rem] ${
                          isLit
                            ? 'text-[#E6C87E]'
                            : 'text-[#D49456]/55 group-hover:text-[#D49456]/90'
                        }`}
                      >
                        {cov.num}
                      </span>

                      <span className="min-w-0">
                        <span className="flex items-baseline gap-2">
                          <span
                            className={`font-display text-[1.06rem] leading-[1.2] font-semibold tracking-[-0.01em] transition-colors duration-200 sm:text-[1.12rem] ${
                              isLit ? 'text-[#FDFBF7]' : 'text-[#F4F0E8]/92'
                            }`}
                          >
                            {cov.title}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`font-mono-tech text-[11px] text-[#D49456] transition-[opacity,transform] duration-200 ${
                              isLit ? 'translate-x-0.5 opacity-100' : '-translate-x-1 opacity-0'
                            }`}
                          >
                            →
                          </span>
                        </span>
                        <span
                          className={`font-body mt-1.5 block text-[0.96rem] leading-[1.52] tracking-[0.006em] transition-colors duration-200 ${
                            isLit ? 'text-[#D5D0C5]' : 'text-[#A6ACB8]'
                          }`}
                        >
                          {cov.body}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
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

            <div className="relative pt-7 pr-8 pb-2 sm:pt-12 sm:pr-12 sm:pb-3 lg:pt-14 lg:pr-14 lg:pb-3">
              {/* Peeking sheet +2 (tilted furthest out from bottom-left) */}
              <button
                type="button"
                aria-label={`${lang === 'sw' ? 'Fungua kadi' : 'View refusal card'} ${
                  lang === 'sw' ? nextTwo.tabLabelSw : nextTwo.tabLabel
                }`}
                onClick={() => handleSelect(nextTwo.id)}
                className="group absolute top-7 right-8 bottom-2 left-0 origin-bottom-left rotate-[3.4deg] cursor-pointer rounded-3xl border border-[#9AA8C7]/35 bg-[#15181D] text-left shadow-[0_2px_10px_-2px_rgba(0,0,0,0.45)] transition-[transform,background-color] duration-200 hover:rotate-[4.3deg] hover:bg-[#191D24] sm:top-12 sm:right-12 sm:bottom-3 sm:rotate-[3.2deg] sm:hover:rotate-[4deg] lg:top-14 lg:right-14 lg:bottom-3 lg:rotate-[3.9deg] lg:hover:rotate-[4.6deg]"
              >
                <span className="font-mono-tech pointer-events-none absolute top-2.5 right-4 text-[10.5px] font-semibold tracking-[0.05em] text-[#A6ACB8]/80 transition-colors group-hover:text-[#E07A68] sm:top-3 sm:right-5 sm:text-[11px]">
                  {nextTwo.deckIndex}
                </span>
              </button>
              {/* Peeking sheet +1 (tilted behind the straight front card) */}
              <button
                type="button"
                aria-label={`${lang === 'sw' ? 'Fungua kadi' : 'View refusal card'} ${
                  lang === 'sw' ? nextOne.tabLabelSw : nextOne.tabLabel
                }`}
                onClick={() => handleSelect(nextOne.id)}
                className="group absolute top-7 right-8 bottom-2 left-0 origin-bottom-left rotate-[1.7deg] cursor-pointer rounded-3xl border border-[#9AA8C7]/45 bg-[#181B22] text-left shadow-[0_2px_10px_-2px_rgba(0,0,0,0.4)] transition-[transform,background-color] duration-200 hover:rotate-[2.4deg] hover:bg-[#1C2028] sm:top-12 sm:right-12 sm:bottom-3 sm:rotate-[1.6deg] sm:hover:rotate-[2.2deg] lg:top-14 lg:right-14 lg:bottom-3 lg:rotate-[1.95deg] lg:hover:rotate-[2.55deg]"
              >
                <span className="font-mono-tech pointer-events-none absolute top-2.5 right-4 text-[10.5px] font-semibold tracking-[0.05em] text-[#A6ACB8]/80 transition-colors group-hover:text-[#E07A68] sm:top-3 sm:right-5 sm:text-[11px]">
                  {nextOne.deckIndex}
                </span>
              </button>

              {/* Active Front Refusal Card */}
              <m.article
                key={`${active.id}-${customQuery ?? 'preset'}`}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                initial={isLite ? false : { opacity: 0.9, y: 10, rotate: -0.4 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ duration: isLite ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="paper-lamp-surface paper-lamp-dark relative z-10 overflow-hidden rounded-3xl border border-[#9AA8C7]/65 bg-[#1B1E23] p-5 sm:p-7"
                style={{
                  boxShadow:
                    '1px 1px 0 #2C313A, 4px 4px 0 #121417, 5px 5px 0 #2C313A',
                }}
              >
                {/* Sequential 5-registry forensic audit sweep strip (linked to rule 01) */}
                <div
                  className={`font-mono-tech -mx-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 border px-2 pt-1.5 pb-3.5 text-[10.5px] uppercase tracking-[0.06em] text-[#A6ACB8] transition-[background-color,border-color,opacity,border-radius] duration-250 ${
                    activeRule === '01'
                      ? 'rounded-xl border-[#D49456]/65 bg-[#D49456]/10 opacity-100'
                      : activeRule
                        ? 'rounded-none border-transparent border-b-[#2C313A] opacity-50'
                        : 'rounded-none border-transparent border-b-[#2C313A] opacity-100'
                  }`}
                >
                  <span className={activeRule === '01' ? 'text-[#E6C87E]' : 'text-[#9AA8C7]'}>
                    {copy.refusalCheckedLabel}:
                  </span>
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

                {/* 0 PRIMARY MATCHES + Stamp row (linked to rule 03) */}
                <div
                  className={`-mx-2 mt-4 flex flex-wrap items-start justify-between gap-4 rounded-xl border px-2 py-2.5 transition-[background-color,border-color,opacity] duration-250 ${
                    activeRule === '03'
                      ? 'border-[#D49456]/65 bg-[#D49456]/10 opacity-100'
                      : activeRule
                        ? 'border-transparent opacity-50'
                        : 'border-transparent opacity-100'
                  }`}
                >
                  <p
                    className={`font-mono-tech text-[1.1rem] font-semibold tracking-[0.06em] transition-colors duration-200 ${
                      activeRule === '03' ? 'text-[#E6C87E]' : 'text-[#9AA8C7]'
                    }`}
                  >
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
                      className={`font-mono-tech inline-flex rounded-full border-2 bg-[#121417] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-200 ${
                        activeRule === '03'
                          ? 'border-[#E6C87E] text-[#E6C87E]'
                          : 'border-[#9AA8C7] text-[#9AA8C7]'
                      }`}
                      style={{
                        boxShadow:
                          activeRule === '03'
                            ? 'inset 0 0 0 1px rgba(230,200,126,0.3)'
                            : 'inset 0 0 0 1px rgba(154,168,199,0.28)',
                      }}
                    >
                      {displayStamp}
                    </span>
                  </m.div>
                </div>

                {/* Quoted claim (linked to rule 02) */}
                <div
                  className={`-mx-2 mt-3 rounded-xl border border-l-2 px-2.5 py-2 transition-[background-color,border-color,opacity] duration-250 ${
                    activeRule === '02'
                      ? 'border-[#D49456]/45 border-l-[#E07A68] bg-[#E07A68]/10 opacity-100'
                      : activeRule
                        ? 'border-transparent opacity-50'
                        : 'border-transparent opacity-100'
                  }`}
                >
                  <h3 className="font-display text-[1.45rem] leading-[1.24] font-semibold text-[#F4F0E8] sm:text-[1.7rem]">
                    “{displayQuery}”
                  </h3>
                </div>

                <p
                  className={`font-body mt-3 text-[1.02rem] leading-[1.6] tracking-[0.008em] text-[#A6ACB8] transition-opacity duration-250 ${
                    activeRule ? 'opacity-60' : 'opacity-100'
                  }`}
                >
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
