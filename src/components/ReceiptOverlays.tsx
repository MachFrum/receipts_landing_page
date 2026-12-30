import { type FormEvent, useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Share2,
  X,
} from 'lucide-react';
import type { UiCopy, UiLang } from '../data/i18nCopy';
import { COMPOSER_PLACEHOLDERS, type RealHeroSpecimen } from '../data/realLandingData';
import {
  buildCitationText,
  getReceiptDeepLink,
} from '../utils/civicMath';
import {
  canSharePngFile,
  renderReceiptBroadsidePng,
} from '../utils/receiptCanvas';

interface TearOffLightboxProps {
  specimen: RealHeroSpecimen | null;
  onClose: () => void;
  copy: UiCopy;
  lang: UiLang;
  isLite: boolean;
}

export function TearOffLightbox({
  specimen,
  onClose,
  copy,
  lang,
  isLite,
}: TearOffLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pushedHistoryRef = useRef(false);
  const [pngState, setPngState] = useState<{
    blob: Blob;
    dataUrl: string;
    shareUrl: string;
    kb: number;
  } | null>(null);
  const [rendering, setRendering] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Sync native <dialog> and Android Back history state
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;

    if (specimen) {
      setShareMenuOpen(false);
      setCopiedCitation(false);
      setCopiedLink(false);
      if (!dlg.open) {
        dlg.showModal();
      }
      if (!pushedHistoryRef.current && typeof window !== 'undefined') {
        window.history.pushState({ krDialog: 'lightbox' }, '');
        pushedHistoryRef.current = true;
      }
    } else if (dlg.open) {
      dlg.close();
      pushedHistoryRef.current = false;
    }
  }, [specimen]);

  useEffect(() => {
    if (!specimen) return;
    const handlePop = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        onClose();
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [specimen, onClose]);

  const handleDismiss = () => {
    if (pushedHistoryRef.current && typeof window !== 'undefined') {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    onClose();
  };

  // Render crisp 1080x1350 broadside PNG with scannable QR on open / language change
  useEffect(() => {
    if (!specimen) {
      setPngState(null);
      setErrorMsg(null);
      return;
    }
    let cancelled = false;
    setRendering(true);
    setErrorMsg(null);

    const verdictLabel = copy.verdictLabels[specimen.verdict] || specimen.verdict;
    renderReceiptBroadsidePng(specimen, verdictLabel, lang)
      .then(({ blob, dataUrl, shareUrl }) => {
        if (cancelled) return;
        setPngState({
          blob,
          dataUrl,
          shareUrl,
          kb: Math.max(1, Math.round(blob.size / 1024)),
        });
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg(
            lang === 'sw'
              ? 'Imeshindwa kuunda hakikisho la picha ya risiti.'
              : 'Unable to generate receipt PNG preview.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [specimen, lang, copy.verdictLabels]);

  const shareUrl = pngState?.shareUrl ?? (specimen ? getReceiptDeepLink(specimen.id) : '');
  const shareText = specimen
    ? `[${(copy.verdictLabels[specimen.verdict] || specimen.verdict).toUpperCase()}] “${
        lang === 'sw' ? specimen.claimSw : specimen.claim
      }” — ${specimen.sourceTitle} (${specimen.pageAnchor})\n${shareUrl}`
    : '';

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const xIntentHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  const deviceCanShare = pngState ? canSharePngFile(pngState.blob) : false;

  const handleCopyCitation = async () => {
    if (!specimen) return;
    const text = buildCitationText({
      verdict: specimen.verdict,
      claim: lang === 'sw' ? specimen.claimSw : specimen.claim,
      quote: specimen.verbatimQuote,
      sourceTitle: specimen.sourceTitle,
      pageAnchor: specimen.pageAnchor,
      shareUrl,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCitation(true);
      window.setTimeout(() => setCopiedCitation(false), 2000);
    } catch {
      // Ignore restricted clipboard contexts
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore restricted clipboard contexts
    }
  };

  const handleDeviceShare = async () => {
    if (!pngState || !specimen) return;
    try {
      const file = new File([pngState.blob], `kenya-receipt-${specimen.id}.png`, {
        type: 'image/png',
      });
      await navigator.share({
        title: `Kenya Receipts — ${specimen.printedPageLabel}`,
        text: shareText,
        files: [file],
      });
      setShareMenuOpen(false);
    } catch {
      // User cancelled or share unavailable
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        handleDismiss();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleDismiss();
      }}
      aria-label={copy.lightboxTitle}
      className="archival-dialog w-[min(95vw,600px)] max-h-[94dvh] overflow-y-auto"
    >
      {specimen && (
        <m.div
          initial={isLite ? false : { opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: isLite ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col"
        >
          {/* Serrated top broadside tear edge */}
          <div className="tear-serration w-full bg-[#121417]" aria-hidden="true" />

          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#DCD5C9] bg-[#FBF9F5] px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <p className="font-mono-tech truncate text-[11px] font-semibold tracking-[0.06em] uppercase text-[#0E1013]">
                {copy.lightboxTitle}
              </p>
              <p className="font-mono-tech mt-0.5 text-[11px] text-[#5C626E]">
                #{specimen.id} · {specimen.pageAnchor}
                {pngState ? ` · ${pngState.kb} KB PNG` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={copy.closeLabel}
              className="folio-tab-inactive flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[color,background-color,border-color,box-shadow] duration-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* PNG Preview Well */}
          <div className="border-b border-[#DCD5C9] bg-[#ECE6DA] p-4 sm:p-5">
            <div className="paper-sheet mx-auto flex aspect-[4/5] w-full max-w-[360px] items-center justify-center overflow-hidden rounded-2xl bg-[#FBF9F5]">
              {rendering && (
                <div className="font-mono-tech px-4 text-center text-[12px] text-[#5C626E]">
                  {lang === 'sw'
                    ? 'Inaandaa risiti na msimbo wa QR…'
                    : 'Typesetting broadside & QR…'}
                </div>
              )}
              {!rendering && errorMsg && (
                <div className="font-mono-tech px-4 text-center text-[12px] text-[#8C2D19]">
                  {errorMsg}
                </div>
              )}
              {!rendering && pngState && (
                <img
                  src={pngState.dataUrl}
                  alt={`Shareable Kenya Receipts broadside for ${specimen.claim}`}
                  className="h-full w-full object-contain"
                />
              )}
            </div>
          </div>

          {/* Controls: Share receipt popover, Download PNG, Copy citation, Dismiss */}
          <div className="relative bg-[#FBF9F5] p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShareMenuOpen((o) => !o)}
                  aria-expanded={shareMenuOpen}
                  aria-haspopup="menu"
                  className="font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#8C2D19] px-5 text-[12px] font-semibold text-[#FDFBF7] hover:bg-[#641E10]"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.shareReceiptBtn.replace(' ▾', '')}</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {shareMenuOpen && (
                  <div
                    role="menu"
                    className="paper-sheet absolute bottom-[calc(100%+6px)] left-0 z-20 min-w-[248px] overflow-hidden rounded-2xl border border-[#4A3823]/75 bg-[#FFFFFF] py-1"
                  >
                    {specimen.canShare ? (
                      <a
                        role="menuitem"
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setShareMenuOpen(false)}
                        className="font-mono-tech flex min-h-[44px] items-center justify-between gap-2 px-3.5 text-[12px] font-medium text-[#0E1013] hover:bg-[#F4F0E8]"
                      >
                        <span>{copy.shareWhatsApp}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#5C626E]" aria-hidden="true" />
                      </a>
                    ) : (
                      <div
                        role="menuitem"
                        aria-disabled="true"
                        className="font-mono-tech flex min-h-[44px] flex-col justify-center px-3.5 py-2 text-[11px] text-[#5C626E]"
                      >
                        <span className="line-through">{copy.shareWhatsApp}</span>
                        <span className="text-[10px] text-[#8C2D19]">{copy.shareBlockedNotice}</span>
                      </div>
                    )}

                    <a
                      role="menuitem"
                      href={xIntentHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShareMenuOpen(false)}
                      className="font-mono-tech flex min-h-[44px] items-center justify-between gap-2 border-t border-[#DCD5C9] px-3.5 text-[12px] font-medium text-[#0E1013] hover:bg-[#F4F0E8]"
                    >
                      <span>{copy.sharePostX}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#5C626E]" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleCopyLink}
                      className="font-mono-tech flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 border-t border-[#DCD5C9] px-3.5 text-left text-[12px] font-medium text-[#0E1013] hover:bg-[#F4F0E8]"
                    >
                      <span>{copiedLink ? copy.shareCopiedLink : copy.shareCopyLink}</span>
                      {copiedLink ? (
                        <Check className="h-3.5 w-3.5 text-[#1F6B45]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#5C626E]" aria-hidden="true" />
                      )}
                    </button>

                    {deviceCanShare && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleDeviceShare}
                        className="font-mono-tech flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 border-t border-[#DCD5C9] px-3.5 text-left text-[12px] font-medium text-[#0E1013] hover:bg-[#F4F0E8]"
                      >
                        <span>{copy.shareDevice}</span>
                        <Share2 className="h-3.5 w-3.5 text-[#5C626E]" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {pngState ? (
                <a
                  href={pngState.dataUrl}
                  download={`kenya-receipt-${specimen.id}.png`}
                  className="folio-tab-inactive font-mono-tech inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[12px] font-semibold transition-[color,background-color,border-color,box-shadow] duration-200"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.downloadPng}</span>
                </a>
              ) : (
                <span className="font-mono-tech inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DFD3BC] bg-[#F4F0E8] px-4 text-[12px] text-[#6B5A45]">
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.downloadPng}</span>
                </span>
              )}

              <button
                type="button"
                onClick={handleCopyCitation}
                className="folio-tab-inactive font-mono-tech inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-4 text-[12px] font-medium transition-[color,background-color,border-color,box-shadow] duration-200"
              >
                {copiedCitation ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1F6B45]" aria-hidden="true" />
                    <span>{copy.copiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.copyCitationBtn}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="font-mono-tech ml-auto inline-flex min-h-[44px] cursor-pointer items-center px-3 text-[12px] text-[#5C626E] underline underline-offset-4 hover:text-[#0E1013]"
              >
                {copy.dismissLabel}
              </button>
            </div>
          </div>
        </m.div>
      )}
    </dialog>
  );
}

interface ScanLoupeDialogProps {
  specimen: RealHeroSpecimen | null;
  onClose: () => void;
  copy: UiCopy;
}

export function ScanLoupeDialog({
  specimen,
  onClose,
  copy,
}: ScanLoupeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const pushedHistoryRef = useRef(false);
  const [hintDismissed, setHintDismissed] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;

    if (specimen) {
      setHintDismissed(false);
      if (!dlg.open) dlg.showModal();
      if (!pushedHistoryRef.current && typeof window !== 'undefined') {
        window.history.pushState({ krDialog: 'scan' }, '');
        pushedHistoryRef.current = true;
      }
      // Auto-scroll horizontally to center the first highlighted passage
      const timer = window.setTimeout(() => {
        const scroller = scrollerRef.current;
        const rect = specimen.highlightRects[0];
        if (scroller && rect) {
          const targetCenterFrac = (rect.left + rect.width / 2) / 100;
          const targetLeft =
            scroller.scrollWidth * targetCenterFrac - scroller.clientWidth / 2;
          scroller.scrollLeft = Math.max(0, targetLeft);
        }
      }, 60);
      return () => window.clearTimeout(timer);
    } else if (dlg.open) {
      dlg.close();
      pushedHistoryRef.current = false;
    }
  }, [specimen]);

  useEffect(() => {
    if (!specimen) return;
    const handlePop = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        onClose();
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [specimen, onClose]);

  const handleDismiss = () => {
    if (pushedHistoryRef.current && typeof window !== 'undefined') {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        handleDismiss();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleDismiss();
      }}
      aria-label={specimen ? specimen.printedPageLabel : copy.openScanBtn}
      className="archival-dialog-dark h-[92dvh] max-h-[92dvh] w-[100dvw] max-w-[100dvw] overflow-hidden"
    >
      {specimen && (
        <div className="flex h-full flex-col">
          {/* Unwrapped single-line header */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#2C313A] bg-[#0E1013] px-4 py-3">
            <div className="min-w-0">
              <p className="font-mono-tech truncate whitespace-nowrap text-[12px] font-semibold text-[#F4F0E8]">
                {specimen.printedPageLabel}
              </p>
              <p className="font-mono-tech truncate whitespace-nowrap text-[11px] text-[#A6ACB8]">
                {specimen.sourceTitle}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={copy.closeLabel}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#2C313A] bg-[#171A20] text-[#F4F0E8] hover:border-[#F4F0E8]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Hint line fading after first horizontal pan */}
          <div
            className={`font-mono-tech shrink-0 border-b border-[#2C313A] bg-[#121417] px-4 py-2 text-center text-[11px] text-[#A6ACB8] transition-opacity duration-300 ${
              hintDismissed ? 'opacity-30' : 'opacity-100'
            }`}
          >
            {copy.scanLoupeHint}
          </div>

          {/* Horizontal touch-panning full-width scan viewport */}
          <div
            ref={scrollerRef}
            onScroll={() => {
              if (!hintDismissed) setHintDismissed(true);
            }}
            className="flex-1 overflow-auto bg-[#171A20] p-4 sm:p-8"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <div className="relative mx-auto w-[max(920px,100%)] overflow-hidden rounded-2xl border border-[#2C313A] bg-[#FFFFFF]">
              <img
                src={specimen.proofCropUrl}
                alt={specimen.proofCropAlt}
                width={specimen.proofCropWidth}
                height={specimen.proofCropHeight}
                className="block h-auto w-full select-none"
              />
              {specimen.highlightRects.map((rect, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="pointer-events-none absolute border border-[#8C2D19]/70 bg-[#F3E1B6]/35"
                  style={{
                    top: `${rect.top}%`,
                    left: `${rect.left}%`,
                    width: `${rect.width}%`,
                    height: `${rect.height}%`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Bottom verbatim anchor strip */}
          <div className="shrink-0 border-t border-[#2C313A] bg-[#0E1013] px-4 py-3">
            <p className="font-body mx-auto max-w-4xl text-[13px] leading-snug text-[#F4F0E8]">
              “{specimen.verbatimQuote}”
            </p>
          </div>
        </div>
      )}
    </dialog>
  );
}

interface MobileClaimDeskDialogProps {
  open: boolean;
  onClose: () => void;
  copy: UiCopy;
  lang: UiLang;
  checksRemaining: number;
  onSubmitQuery: (query: string) => void;
}

export function MobileClaimDeskDialog({
  open,
  onClose,
  copy,
  lang,
  checksRemaining,
  onSubmitQuery,
}: MobileClaimDeskDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  const placeholders = COMPOSER_PLACEHOLDERS[lang];

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      if (!dlg.open) dlg.showModal();
      window.setTimeout(() => textareaRef.current?.focus(), 40);
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open || focused || query.trim().length > 0) return;
    const id = window.setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % placeholders.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [open, focused, query, placeholders.length]);

  const disabled = checksRemaining <= 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      textareaRef.current?.focus();
      return;
    }
    if (disabled) return;
    onSubmitQuery(trimmed);
    setQuery('');
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label={copy.mobileDeskTitle}
      className="archival-dialog w-[min(94vw,460px)] !border-0 !bg-transparent !shadow-none"
    >
      <form
        onSubmit={handleSubmit}
        className="paper-chamber relative overflow-hidden rounded-3xl p-5 transition-colors focus-within:border-[#8C2D19]"
      >
        <div className="relative z-10 flex items-center justify-between gap-2 pb-2">
          <span className="font-mono-tech block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C626E]">
            {lang === 'sw' ? 'Meza ya madai' : 'Claim desk'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="folio-tab-inactive flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[color,background-color,border-color,box-shadow] duration-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <label htmlFor="mobile-claim-input" className="sr-only">
          {copy.mobileDeskTitle}
        </label>
        <textarea
          ref={textareaRef}
          id="mobile-claim-input"
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          disabled={disabled}
          placeholder={placeholders[placeholderIdx]}
          className="font-body relative z-10 w-full resize-none border-t border-b border-[#DCD5C9] bg-transparent py-2.5 text-[16px] leading-[1.45] text-[#0E1013] placeholder:text-[#5C626E]/80 focus:outline-none disabled:opacity-60"
        />

        <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono-tech text-[10.5px] leading-[1.35] text-[#5C626E]">
            {copy.composerChecksLeft(checksRemaining)} · {copy.composerNoLogin}
          </p>
          <button
            type="submit"
            disabled={disabled}
            className="font-mono-tech inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-full bg-[#8C2D19] px-5 text-[12px] font-semibold text-[#FDFBF7] whitespace-nowrap transition-colors hover:bg-[#641E10] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copy.composerCta}
          </button>
        </div>

        {disabled && (
          <p className="font-mono-tech mt-2.5 text-[11px] text-[#5C626E]">
            {copy.composerLimitNote}
          </p>
        )}
      </form>
    </dialog>
  );
}
