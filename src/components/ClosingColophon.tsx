import { type FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import { CLOSING_EXAMPLES, COVERAGE_FALLBACK } from '../data/realLandingData';
import { WaxSealMark } from './BroadsideMarks';

interface ClosingColophonProps {
  copy: UiCopy;
  lang: UiLang;
  onToggleLang: () => void;
  onSubmitQuery: (query: string) => void;
  onJumpToSection: (sectionId: string) => void;
  onDialogStateChange: (open: boolean) => void;
  isLite: boolean;
}

export function ClosingColophon({
  copy,
  lang,
  onToggleLang,
  onSubmitQuery,
  onJumpToSection,
  onDialogStateChange,
  isLite,
}: ClosingColophonProps) {
  const [input, setInput] = useState('');
  const [infoModal, setInfoModal] = useState<'methods' | 'privacy' | null>(null);
  const [marksVisible, setMarksVisible] = useState(isLite);
  const markRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (isLite) {
      setMarksVisible(true);
      return;
    }
    const el = markRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMarksVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMarksVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isLite]);

  useEffect(() => {
    onDialogStateChange(infoModal !== null);
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (infoModal) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [infoModal, onDialogStateChange]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSubmitQuery(trimmed);
    setInput('');
  };

  return (
    <footer className="w-full bg-[#0E1013] pt-16 pb-[calc(88px+env(safe-area-inset-bottom))] text-[#F4F0E8] md:pb-12">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Closing Live Claim Press */}
        <div className="border border-[#2C313A] bg-[#171A20] p-6 sm:p-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.08em] text-[#9AA8C7]">
            {copy.closingEyebrow}
          </p>
          <h2 className="font-display mt-2 text-[1.75rem] leading-[1.1] font-bold text-[#F4F0E8] sm:text-[2.25rem]">
            {copy.closingHeading}
          </h2>

          <form
            onSubmit={handleSubmit}
            className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-stretch"
          >
            <label htmlFor="closing-claim-input" className="sr-only">
              {copy.closingPlaceholder}
            </label>
            <input
              id="closing-claim-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.closingPlaceholder}
              className="font-body min-h-[48px] flex-1 border border-[#2C313A] bg-[#0E1013] px-4 text-[1rem] text-[#F4F0E8] placeholder:text-[#A6ACB8]/70 focus:border-[#8C2D19] focus:outline-none"
            />
            <button
              type="submit"
              className="font-mono-tech min-h-[48px] shrink-0 cursor-pointer bg-[#8C2D19] px-6 text-[12px] font-semibold text-[#FDFBF7] whitespace-nowrap transition-colors hover:bg-[#A6361E]"
            >
              {copy.composerCta}
            </button>
          </form>

          {/* 3 distinct example links (different from Section 1 starters) */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            {CLOSING_EXAMPLES[lang].map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => onSubmitQuery(ex.query)}
                className="font-mono-tech cursor-pointer text-[11.5px] text-[#A6ACB8] underline decoration-[#2C313A] underline-offset-4 transition-colors hover:text-[#F4F0E8] hover:decoration-[#8C2D19]"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        {/* Legal / Methods Row — zero dead clicks */}
        <div className="font-mono-tech mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-b border-[#2C313A] py-4 text-[11.5px] text-[#A6ACB8]">
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => onJumpToSection('registries')}
              className="min-h-[36px] cursor-pointer hover:text-[#F4F0E8]"
            >
              {copy.closingLinks.sources}
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('county-atlas')}
              className="min-h-[36px] cursor-pointer hover:text-[#F4F0E8]"
            >
              {copy.closingLinks.counties}
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('methods')}
              className="min-h-[36px] cursor-pointer hover:text-[#F4F0E8]"
            >
              {copy.closingLinks.methods}
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="min-h-[36px] cursor-pointer hover:text-[#F4F0E8]"
            >
              {copy.closingLinks.privacy}
            </button>
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[36px] cursor-pointer uppercase hover:text-[#F4F0E8]"
            >
              {lang === 'en' ? 'EN / SW → SW' : 'SW / EN → EN'}
            </button>
          </nav>

          <div className="flex items-center gap-2 text-[#F4F0E8]">
            <WaxSealMark size={20} />
            <span className="font-semibold">kenyareceipts.com</span>
          </div>
        </div>

        {/* Oversized Forensic Colophon with 260ms #8C2D19 corner crop marks */}
        <div ref={markRef} className="relative mt-8 overflow-hidden py-6 sm:py-10">
          {marksVisible && (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute top-0 left-0 h-5 w-5 text-[#8C2D19]"
              >
                <path
                  d="M22 1 H1 V22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  pathLength={1}
                  className={isLite ? '' : 'crop-mark-animated'}
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute top-0 right-0 h-5 w-5 text-[#8C2D19]"
              >
                <path
                  d="M2 1 H23 V22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  pathLength={1}
                  className={isLite ? '' : 'crop-mark-animated'}
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 text-[#8C2D19]"
              >
                <path
                  d="M1 2 V23 H22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  pathLength={1}
                  className={isLite ? '' : 'crop-mark-animated'}
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 text-[#8C2D19]"
              >
                <path
                  d="M23 2 V23 H2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  pathLength={1}
                  className={isLite ? '' : 'crop-mark-animated'}
                />
              </svg>
            </>
          )}

          <p className="font-display colophon-press-mark select-none text-center font-bold text-[#313742]">
            KENYA RECEIPTS
          </p>
        </div>

        <p className="font-mono-tech mt-2 text-center text-[10.5px] uppercase tracking-[0.08em] text-[#A6ACB8]">
          [#PAGE=1 · {COVERAGE_FALLBACK.total_pages.toLocaleString('en-KE')}+ PAGES · ZERO SOCIAL
          MEDIA AS A SOURCE]
        </p>
      </div>

      {/* Native archival <dialog> for Methods & Corrections / Privacy (DPA 2019) */}
      <dialog
        ref={dialogRef}
        onClose={() => setInfoModal(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setInfoModal(null);
        }}
        className="archival-dialog dialog-top-rule w-[min(540px,92vw)]"
      >
        {infoModal && (
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-[#0E1013] bg-[#FAF6EE] px-5 py-3.5">
              <h3 className="font-display text-[1.2rem] font-bold text-[#0E1013]">
                {infoModal === 'methods' ? copy.methodsTitle : copy.privacyTitle}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label={copy.closeLabel}
                className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center border border-[#DCD5C9] bg-[#FFFFFF] text-[#0E1013] hover:border-[#0E1013]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 text-[0.98rem] leading-[1.6] text-[#3E434C]">
              <p>{infoModal === 'methods' ? copy.methodsBody : copy.privacyBody}</p>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="font-mono-tech mt-5 min-h-[44px] cursor-pointer bg-[#8C2D19] px-5 text-[11.5px] font-semibold text-[#FDFBF7]"
              >
                {copy.closeLabel}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </footer>
  );
}
