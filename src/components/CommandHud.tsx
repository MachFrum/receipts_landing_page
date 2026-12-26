import { type FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ChevronUp, Download, Search, X } from 'lucide-react';
import type { UiCopy } from '../data/i18nCopy';
import { REAL_HERO_SPECIMENS } from '../data/realLandingData';

interface CommandHudProps {
  copy: UiCopy;
  activeSpecimenId: string;
  onSelectSpecimen: (id: string) => void;
  drawerOpen: boolean;
  onSetDrawerOpen: (open: boolean) => void;
  onSubmitQuery: (query: string) => void;
  onTriggerExport: () => void;
  exportBusy: boolean;
  checksUsed: number;
  routeNotice: string | null;
  staticMode: boolean;
  askInputRef: React.RefObject<HTMLInputElement | null>;
}

const QUICK_CHECKS = [
  'Affordable housing',
  'Mombasa revenue',
  'Salary 120000',
  'EPRA Jan 2026',
] as const;

export function CommandHud({
  copy,
  activeSpecimenId,
  onSelectSpecimen,
  drawerOpen,
  onSetDrawerOpen,
  onSubmitQuery,
  onTriggerExport,
  exportBusy,
  checksUsed,
  routeNotice,
  staticMode,
  askInputRef,
}: CommandHudProps) {
  const [queryInput, setQueryInput] = useState('');

  useEffect(() => {
    if (!drawerOpen) return;
    const t = window.setTimeout(() => {
      askInputRef.current?.focus();
    }, staticMode ? 0 : 90);
    return () => window.clearTimeout(t);
  }, [drawerOpen, staticMode, askInputRef]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) return;
    onSubmitQuery(trimmed);
    setQueryInput('');
    onSetDrawerOpen(false);
  };

  const handleQuickRun = (q: string) => {
    onSubmitQuery(q);
    onSetDrawerOpen(false);
  };

  const activeShort =
    copy.hudShortLabels[activeSpecimenId] ??
    REAL_HERO_SPECIMENS[0].tabLabel;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-center px-3">
      {/* Upward-docked frosted-glass Ask Command Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            key="ask-command-drawer"
            role="dialog"
            aria-label={copy.drawerHeading}
            initial={staticMode ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={staticMode ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="hud-glass pointer-events-auto mb-3 w-full max-w-[580px] rounded-[24px] p-4 text-[#FBF9F5] sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono-tech text-[11px] font-medium tracking-[0.06em] text-[#C7CDD6]">
                {copy.drawerHeading}
              </p>
              <button
                type="button"
                onClick={() => onSetDrawerOpen(false)}
                aria-label={copy.closeReader}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#C7CDD6] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mobile specimen switcher inside drawer */}
            <div className="mt-3 sm:hidden">
              <p className="font-mono-tech mb-2 text-[10.5px] text-[#9EA6B3]">
                {copy.hudSpecimens}
              </p>
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white/8 p-1">
                {REAL_HERO_SPECIMENS.map((item) => {
                  const isActive = item.id === activeSpecimenId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectSpecimen(item.id);
                        onSetDrawerOpen(false);
                      }}
                      className={`font-mono-tech min-h-[40px] cursor-pointer rounded-xl px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#FBF9F5] text-[#0E1013]'
                          : 'text-[#D7D2C8] hover:text-white'
                      }`}
                    >
                      {copy.hudShortLabels[item.id] ?? item.tabLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ask command input */}
            <form onSubmit={handleFormSubmit} role="search" className="mt-3">
              <label htmlFor="hud-ask-input" className="sr-only">
                {copy.askLabel}
              </label>
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/8 p-1.5 pl-4 focus-within:border-white/40">
                <Search className="h-4 w-4 shrink-0 text-[#9EA6B3]" />
                <input
                  ref={askInputRef}
                  id="hud-ask-input"
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder={copy.askPlaceholder}
                  autoComplete="off"
                  className="font-body min-h-[40px] min-w-0 flex-1 bg-transparent text-[0.98rem] text-[#FBF9F5] placeholder:text-[#9EA6B3] focus:outline-none"
                />
                <button
                  type="submit"
                  className="font-mono-tech inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#FBF9F5] px-4 text-[11.5px] font-semibold text-[#0E1013] whitespace-nowrap transition-colors hover:bg-[#E8D8BE]"
                >
                  <span>{copy.askSubmit}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            {/* Quick-try interactive triggers */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="font-mono-tech mr-1 text-[10.5px] text-[#9EA6B3]">
                {copy.drawerQuickLabel}:
              </span>
              {QUICK_CHECKS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleQuickRun(sample)}
                  className="font-mono-tech inline-flex min-h-[34px] cursor-pointer items-center rounded-full border border-white/12 bg-white/6 px-3 text-[11px] text-[#E5E2DB] whitespace-nowrap transition-colors hover:border-white/30 hover:bg-white/14"
                >
                  {sample}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
              <p className="font-mono-tech text-[10.5px] text-[#9EA6B3]">
                {copy.askBadge}
                {checksUsed > 0 ? ` · ${checksUsed}` : ''}
              </p>
              <p className="font-mono-tech text-[10.5px] text-[#C7CDD6]">
                {routeNotice ?? '⌘K / Esc'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Command Capsule (Zero HUD) */}
      <nav
        aria-label="Receipt controls"
        className="hud-glass pointer-events-auto flex max-w-[94vw] items-center gap-1.5 rounded-full p-1.5 text-[#FBF9F5]"
      >
        {/* Desktop layoutId specimen switcher */}
        <div
          role="tablist"
          aria-label={copy.proofSectionLabel}
          className="hidden items-center gap-0.5 rounded-full bg-white/6 p-0.5 sm:flex"
        >
          {REAL_HERO_SPECIMENS.map((item) => {
            const isActive = item.id === activeSpecimenId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectSpecimen(item.id)}
                className={`font-mono-tech relative min-h-[40px] cursor-pointer rounded-full px-3.5 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                  isActive ? 'text-[#0E1013]' : 'text-[#D7D2C8] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeSpecimenPill"
                    transition={
                      staticMode
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 360, damping: 30 }
                    }
                    className="absolute inset-0 rounded-full bg-[#FBF9F5]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  {copy.hudShortLabels[item.id] ?? item.tabLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile compact specimen picker button */}
        <button
          type="button"
          onClick={() => onSetDrawerOpen(!drawerOpen)}
          aria-expanded={drawerOpen}
          className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white/10 px-3.5 text-[11.5px] font-medium text-[#FBF9F5] whitespace-nowrap sm:hidden"
        >
          <span>{activeShort}</span>
          <ChevronUp
            className={`h-3.5 w-3.5 transition-transform ${drawerOpen ? 'rotate-180' : ''}`}
          />
        </button>

        <span className="hidden h-5 w-px bg-white/15 sm:block" aria-hidden="true" />

        {/* Ask a Claim command trigger */}
        <button
          type="button"
          onClick={() => onSetDrawerOpen(!drawerOpen)}
          aria-expanded={drawerOpen}
          className={`font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[11.5px] font-medium whitespace-nowrap transition-colors sm:min-h-[40px] sm:px-4 ${
            drawerOpen
              ? 'bg-white/20 text-white'
              : 'text-[#FBF9F5] hover:bg-white/12'
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          <span>{copy.hudAsk}</span>
          <kbd className="hidden rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-[#C7CDD6] md:inline-block">
            ⌘K
          </kbd>
        </button>

        {/* Tear Receipt (PNG) primary capsule action */}
        <button
          type="button"
          onClick={onTriggerExport}
          disabled={exportBusy}
          aria-label={copy.tearOffButton}
          className="font-mono-tech inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#8C2D19] px-3.5 text-[11.5px] font-semibold text-[#FDFBF7] whitespace-nowrap transition-colors hover:bg-[#A6361E] disabled:opacity-60 sm:min-h-[40px] sm:px-4"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">
            {exportBusy ? copy.tearOffBusy : copy.hudTear}
          </span>
          <span className="sm:hidden">PNG</span>
        </button>
      </nav>
    </div>
  );
}
