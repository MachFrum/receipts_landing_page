import React, { useEffect, useRef } from 'react';
import { LANDING_COPY } from '../data/landingFixtures';

interface AskBarProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (query: string) => void;
  checksRemaining: number;
  onResetChecks: () => void;
  centered?: boolean;
  compact?: boolean;
}

export const AskBar: React.FC<AskBarProps> = ({
  value,
  onChange,
  onSubmit,
  checksRemaining,
  onResetChecks,
  centered = false,
  compact = false,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    // Keep strictly 1–2 rows tall on mobile so Submit stays visible above the keyboard
    const maxPx = compact ? 52 : 76;
    el.style.height = `${Math.min(el.scrollHeight, maxPx)}px`;
  }, [value, compact]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSubmit(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim()) onSubmit(value);
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className={`border border-[var(--border-strong)] bg-[var(--bg-surface)] ${
        compact ? 'p-2.5 sm:p-3' : 'p-3.5 sm:p-4'
      } ${centered ? 'mx-auto w-full max-w-3xl text-left' : 'w-full'}`}
    >
      <label htmlFor="claim-ask-input" className="sr-only">
        {LANDING_COPY.askLabel}
      </label>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <textarea
          ref={textareaRef}
          id="claim-ask-input"
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={LANDING_COPY.askPlaceholder}
          className="min-h-[44px] w-full flex-1 resize-none border border-[var(--border-main)] bg-[var(--bg-canvas)] px-3 py-2.5 font-body text-base leading-snug text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
        />

        <button
          type="submit"
          className="min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap bg-[#0E1013] px-5 py-2.5 font-mono-tech text-xs font-semibold text-[#FDFBF7] transition-opacity hover:opacity-90 active:translate-y-px"
        >
          {LANDING_COPY.askSubmit}
        </button>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono-tech text-[11px] text-[var(--text-muted)]">
        <span className="text-[var(--text-secondary)]">
          {LANDING_COPY.sandboxLabel}
        </span>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>
            {checksRemaining > 0
              ? `${checksRemaining} of 3 free demo checks remaining`
              : '0 of 3 free demo checks remaining'}
          </span>
          {checksRemaining === 0 && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onResetChecks}
                className="min-h-[44px] cursor-pointer whitespace-nowrap font-semibold text-[var(--text-primary)] underline underline-offset-2 sm:min-h-[28px]"
              >
                Reset demo checks
              </button>
            </>
          )}
        </div>
      </div>
    </form>
  );
};
