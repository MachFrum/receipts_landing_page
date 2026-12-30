import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { UiCopy } from '../data/i18nCopy';
import { WaxSealMark } from './BroadsideMarks';

interface ClosingColophonProps {
  copy: UiCopy;
  onJumpToSection: (sectionId: string) => void;
  onDialogStateChange: (open: boolean) => void;
  isLite: boolean;
}

export function ClosingColophon({
  copy,
  onJumpToSection,
  onDialogStateChange,
  isLite,
}: ClosingColophonProps) {
  const [infoModal, setInfoModal] = useState<'counties' | 'methods' | 'privacy' | null>(null);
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

  const modalTitle =
    infoModal === 'counties'
      ? copy.countiesTitle
      : infoModal === 'methods'
        ? copy.methodsTitle
        : copy.privacyTitle;

  const modalBody =
    infoModal === 'counties'
      ? copy.countiesBody
      : infoModal === 'methods'
        ? copy.methodsBody
        : copy.privacyBody;

  const handleSeeComparisons = () => {
    setInfoModal(null);
    onJumpToSection('county-atlas');
  };

  return (
    <footer className="w-full bg-[#0E1013] pt-10 pb-[calc(88px+env(safe-area-inset-bottom))] text-[#F4F0E8] md:pb-12">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Legal / Methods Row — zero dead clicks */}
        <div className="font-mono-tech flex flex-wrap items-center justify-between gap-4 border-t border-b border-[#2C313A] py-4 text-[11.5px] text-[#A6ACB8]">
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => setInfoModal('counties')}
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
          </nav>

          <div className="flex items-center gap-2 text-[#F4F0E8]">
            <WaxSealMark size={20} />
            <span className="font-semibold">kenyareceipts.com</span>
          </div>
        </div>

        {/* Oversized Forensic Colophon with 260ms #8C2D19 corner crop marks */}
        <div ref={markRef} className="relative mt-8 overflow-hidden pt-6 pb-3 sm:pt-8 sm:pb-4">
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
      </div>

      {/* Native archival <dialog> for 47 Counties / Methods & Corrections / Privacy (DPA 2019) */}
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
            <div className="flex items-center justify-between gap-3 border-b border-[#4A3823]/75 dark:border-[#C4AA7A]/38 bg-[var(--bg-chamber)] px-5 py-3.5">
              <h3 className="font-display text-[1.2rem] font-bold text-[var(--ink-primary)]">
                {modalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label={copy.closeLabel}
                className="folio-tab-inactive inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full transition-[color,background-color,border-color,box-shadow] duration-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 text-[0.98rem] leading-[1.6] text-[var(--ink-secondary)]">
              <p>{modalBody}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {infoModal === 'counties' && (
                  <button
                    type="button"
                    onClick={handleSeeComparisons}
                    className="font-mono-tech min-h-[44px] cursor-pointer rounded-full bg-[#8C2D19] px-6 text-[11.5px] font-semibold text-[#FDFBF7]"
                  >
                    {copy.countiesSeeComparisons}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  className={
                    infoModal === 'counties'
                      ? 'folio-tab-inactive font-mono-tech min-h-[44px] cursor-pointer rounded-full px-5 text-[11.5px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200'
                      : 'font-mono-tech min-h-[44px] cursor-pointer rounded-full bg-[#8C2D19] px-6 text-[11.5px] font-semibold text-[#FDFBF7]'
                  }
                >
                  {copy.closeLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </footer>
  );
}
