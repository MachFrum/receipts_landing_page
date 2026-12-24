import React, { useState } from 'react';
import { SlidersIcon, SoundIcon } from './Icons';

export type TakeId = 'A' | 'B' | 'C';
export type PaperWarmth = '#FBF9F5' | '#F7F3EA' | '#FFFFFF';
export type RuleWeight = '1px' | '1.5px';
export type MotionSpeed = 0 | 0.7 | 1;

export interface StudioTweaks {
  paperWarmth: PaperWarmth;
  ruleWeight: RuleWeight;
  h1Scale: number;
  motionSpeed: MotionSpeed;
  saveDataSim: boolean;
  soundEnabled: boolean;
}

interface StudioBarProps {
  activeTake: TakeId;
  onSelectTake: (take: TakeId) => void;
  tweaks: StudioTweaks;
  onChangeTweaks: (next: Partial<StudioTweaks>) => void;
}

const TAKES: Array<{ id: TakeId; short: string; name: string }> = [
  { id: 'A', short: 'Take A', name: 'Broadside' },
  { id: 'B', short: 'Take B', name: 'Docket' },
  { id: 'C', short: 'Take C', name: 'Specimen' },
];

const PAPER_SWATCHES: Array<{ hex: PaperWarmth; label: string }> = [
  { hex: '#FBF9F5', label: 'Archival' },
  { hex: '#F7F3EA', label: 'Warm' },
  { hex: '#FFFFFF', label: 'Crisp' },
];

export const StudioBar: React.FC<StudioBarProps> = ({
  activeTake,
  onSelectTake,
  tweaks,
  onChangeTweaks,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <aside
      aria-label="Design studio controls"
      className="fixed bottom-3 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-2 sm:bottom-4 sm:right-4"
    >
      {open && (
        <div className="w-[min(320px,calc(100vw-1.5rem))] border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3.5 shadow-[0_8px_24px_rgba(14,16,19,0.12)]">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border-main)] pb-2">
            <span className="font-mono-tech text-[11px] font-semibold text-[var(--text-primary)]">
              Dev Tweaks
            </span>
            <button
              type="button"
              onClick={() =>
                onChangeTweaks({
                  paperWarmth: '#FBF9F5',
                  ruleWeight: '1px',
                  h1Scale: 1,
                  motionSpeed: 1,
                  saveDataSim: false,
                  soundEnabled: false,
                })
              }
              className="min-h-[32px] cursor-pointer font-mono-tech text-[11px] text-[var(--text-muted)] underline underline-offset-2 hover:text-[var(--text-primary)]"
            >
              Reset
            </button>
          </div>

          <div className="space-y-3 font-mono-tech text-[11px]">
            {/* Paper warmth */}
            <div className="space-y-1.5">
              <span className="block text-[var(--text-secondary)]">Paper warmth</span>
              <div className="grid grid-cols-3 gap-1.5">
                {PAPER_SWATCHES.map((swatch) => {
                  const active = tweaks.paperWarmth === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => onChangeTweaks({ paperWarmth: swatch.hex })}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 border px-2 text-[11px] ${
                        active
                          ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                          : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: swatch.hex }}
                        className="h-2.5 w-2.5 shrink-0 border border-[var(--border-strong)]"
                      />
                      <span>{swatch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rule weight */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-secondary)]">Rule weight</span>
              <div className="flex gap-1">
                {(['1px', '1.5px'] as RuleWeight[]).map((weight) => {
                  const active = tweaks.ruleWeight === weight;
                  return (
                    <button
                      key={weight}
                      type="button"
                      onClick={() => onChangeTweaks({ ruleWeight: weight })}
                      className={`min-h-[44px] cursor-pointer border px-2.5 sm:min-h-[34px] ${
                        active
                          ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                          : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      }`}
                    >
                      {weight}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Display scale */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="tweak-h1-scale" className="text-[var(--text-secondary)]">
                  Display scale
                </label>
                <span className="text-[var(--text-primary)]">{tweaks.h1Scale.toFixed(2)}×</span>
              </div>
              <input
                id="tweak-h1-scale"
                type="range"
                min={0.85}
                max={1.15}
                step={0.05}
                value={tweaks.h1Scale}
                onChange={(e) => onChangeTweaks({ h1Scale: Number(e.target.value) })}
                className="civic-slider w-full"
              />
            </div>

            {/* Motion speed */}
            <div className="space-y-1.5">
              <span className="block text-[var(--text-secondary)]">Motion speed</span>
              <div className="grid grid-cols-3 gap-1.5">
                {([
                  { val: 0, label: '0ms' },
                  { val: 0.7, label: '0.7×' },
                  { val: 1, label: '1×' },
                ] as const).map((opt) => {
                  const active = tweaks.motionSpeed === opt.val;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => onChangeTweaks({ motionSpeed: opt.val })}
                      className={`min-h-[44px] cursor-pointer border px-2 sm:min-h-[34px] ${
                        active
                          ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                          : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Save-Data & Sound toggles */}
            <div className="grid grid-cols-2 gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
              <button
                type="button"
                aria-pressed={tweaks.saveDataSim}
                onClick={() => onChangeTweaks({ saveDataSim: !tweaks.saveDataSim })}
                className={`min-h-[44px] cursor-pointer border px-2 text-center sm:min-h-[36px] ${
                  tweaks.saveDataSim
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                Save-Data: {tweaks.saveDataSim ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                aria-pressed={tweaks.soundEnabled}
                onClick={() => onChangeTweaks({ soundEnabled: !tweaks.soundEnabled })}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1 border px-2 sm:min-h-[36px] ${
                  tweaks.soundEnabled
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                <SoundIcon muted={!tweaks.soundEnabled} className="h-3.5 w-3.5 shrink-0" />
                <span>Sound: {tweaks.soundEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center border border-[var(--border-strong)] bg-[var(--bg-canvas)] shadow-[0_4px_16px_rgba(14,16,19,0.1)]">
        {TAKES.map((take) => {
          const active = activeTake === take.id;
          return (
            <button
              key={take.id}
              type="button"
              onClick={() => onSelectTake(take.id)}
              aria-pressed={active}
              className={`min-h-[44px] cursor-pointer whitespace-nowrap border-r border-[var(--border-main)] px-2.5 font-mono-tech text-[11px] font-medium transition-colors sm:px-3 ${
                active
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="sm:hidden">{take.id}</span>
              <span className="hidden sm:inline">{take.short}: {take.name}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle design tweaks drawer"
          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap px-2.5 font-mono-tech text-[11px] font-medium transition-colors sm:px-3 ${
            open
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
              : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
          }`}
        >
          <SlidersIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Tweaks</span>
        </button>
      </div>
    </aside>
  );
};
