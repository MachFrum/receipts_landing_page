import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import type { UiLang } from '../data/i18nCopy';

interface HeroEvidenceDoodleProps {
  lang: UiLang;
  isLite: boolean;
  isDark: boolean;
}

type BeatIndex = 0 | 1 | 2;

const BEAT_DURATIONS_MS: Record<BeatIndex, number> = {
  0: 2900,
  1: 2900,
  2: 4100,
};

const PAGE_SEQUENCE_EN = ['p.12', 'p.29', 'p.47', 'p.63', 'p.81'];
const PAGE_SEQUENCE_SW = ['u.12', 'u.29', 'u.47', 'u.63', 'u.81'];

interface Palette {
  ink: string;
  inkMuted: string;
  paper: string;
  paperBack: string;
  paperSoft: string;
  seal: string;
  highlight: string;
  green: string;
  brass: string;
  thread: string;
}

function getPalette(isDark: boolean): Palette {
  return {
    ink: isDark ? '#E8D9BC' : '#332617',
    inkMuted: isDark ? '#9F9176' : '#735B3A',
    paper: isDark ? '#1D1B17' : '#FFFDF8',
    paperBack: isDark ? '#27231C' : '#F3E7CC',
    paperSoft: isDark ? '#211E18' : '#FAF3E3',
    seal: isDark ? '#E07A68' : '#8C2D19',
    highlight: isDark ? 'rgba(212, 148, 86, 0.48)' : '#F3E1B6',
    green: isDark ? '#6DB884' : '#1F6B45',
    brass: isDark ? '#C9A45A' : '#B88E49',
    thread: isDark ? 'rgba(224, 122, 104, 0.42)' : 'rgba(115, 91, 58, 0.36)',
  };
}

/** Beat 1: KOT-style post card + forwarded WhatsApp bubble with playful Nairobi flavor (no names/fake stats) */
function NoiseScene({
  active,
  crossedOut,
  isLite,
  isDark,
  p,
  lang,
}: {
  active: boolean;
  crossedOut: boolean;
  isLite: boolean;
  isDark: boolean;
  p: Palette;
  lang: UiLang;
}) {
  const kotHeader = lang === 'sw' ? 'KOT · sasa' : 'KOT · post';
  const postText = lang === 'sw' ? 'Wasee, kweli?' : 'Wasee, true?';
  const fwdLabel = lang === 'sw' ? '↪ Imetumwa' : '↪ Forwarded';
  const waText = 'Story ya jaba!';
  const emphasized = isLite || active;

  return (
    <g
      style={{
        opacity: isLite ? 1 : active ? 1 : crossedOut ? 0.62 : 0.72,
        transition: 'opacity 360ms ease',
      }}
    >
      {/* Subtle desk contact shadow */}
      <ellipse cx="120" cy="134" rx="76" ry="5.5" fill={p.ink} fillOpacity={isDark ? 0.28 : 0.06} />

      {/* Tilted X / KOT-style mini post card */}
      <m.g
        style={{ originX: '88px', originY: '62px' }}
        initial={isLite ? false : { scale: 0.9, y: 10, rotate: -6 }}
        animate={
          isLite
            ? { scale: 1, y: 0, rotate: -4 }
            : emphasized
              ? { scale: [0.92, 1.04, 1], y: [6, -3, 0], rotate: [-7, -2.5, -4] }
              : { scale: crossedOut ? 0.95 : 0.97, y: 0, rotate: -4 }
        }
        transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
      >
        <rect
          x="20"
          y="20"
          width="138"
          height="78"
          rx="10"
          fill={p.paper}
          stroke={p.ink}
          strokeWidth="1.45"
        />
        {/* Anonymous avatar dot + handle placeholder bar (never names anyone) */}
        <circle cx="38" cy="37" r="7.5" fill={p.paperBack} stroke={p.inkMuted} strokeWidth="1" />
        <text
          x="52"
          y="39.5"
          fill={p.inkMuted}
          fontSize="7.4"
          fontWeight="600"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
          letterSpacing="0.04em"
        >
          {kotHeader}
        </text>
        {/* Playful post quote */}
        <text
          x="32"
          y="60"
          fill={p.ink}
          fontSize="11.5"
          fontWeight="700"
          fontFamily="Fraunces, Georgia, serif"
        >
          “{postText}”
        </text>
        {/* Abstract squiggly claim lines */}
        <line x1="32" y1="71" x2="132" y2="71" stroke={p.inkMuted} strokeOpacity="0.38" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="32" y1="80" x2="98" y2="80" stroke={p.inkMuted} strokeOpacity="0.28" strokeWidth="2.2" strokeLinecap="round" />

        {/* Quiet redline slashes across the rumor once Beat 3 stamps the receipt */}
        <m.path
          d="M 29 57 C 64 53, 98 61, 134 54"
          stroke={p.seal}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          initial={isLite ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: isLite || crossedOut ? 1 : 0 }}
          transition={{ duration: isLite ? 0 : 0.44, ease: [0.22, 1, 0.36, 1] }}
        />
      </m.g>

      {/* Forwarded WhatsApp-style speech bubble peeking right & down */}
      <m.g
        style={{ originX: '162px', originY: '98px' }}
        initial={isLite ? false : { scale: 0.85, y: 12, rotate: 6 }}
        animate={
          isLite
            ? { scale: 1, y: 0, rotate: 3.5 }
            : emphasized
              ? { scale: [0.88, 1.06, 1], y: [8, -4, 0], rotate: [7, 1.5, 3.5] }
              : { scale: crossedOut ? 0.92 : 0.96, y: 2, rotate: 3.5 }
        }
        transition={{ duration: 0.62, delay: active ? 0.28 : 0, ease: [0.22, 1, 0.36, 1] }}
      >
        <path
          d="M 104 68 H 214 A 10 10 0 0 1 224 78 V 104 A 10 10 0 0 1 214 114 H 134 L 122 125 L 125 114 H 104 A 10 10 0 0 1 94 104 V 78 A 10 10 0 0 1 104 68 Z"
          fill={p.paperSoft}
          stroke={p.ink}
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <text
          x="105"
          y="83"
          fill={p.inkMuted}
          fontSize="7.2"
          fontWeight="600"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
          letterSpacing="0.02em"
        >
          {fwdLabel}
        </text>
        <text
          x="105"
          y="100.5"
          fill={p.ink}
          fontSize="10.4"
          fontWeight="700"
          letterSpacing="-0.01em"
          fontFamily="Fraunces, Georgia, serif"
        >
          {waText}
        </text>
        {/* Tiny double-tick cue */}
        <path
          d="M 199 100 L 202 103 L 208 97 M 204 100 L 207 103 L 213 97"
          stroke={p.inkMuted}
          strokeOpacity="0.65"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </m.g>

      {/* Cute notification ping dot on corner of X card */}
      <m.circle
        cx="157"
        cy="20"
        r="4.2"
        fill={crossedOut ? p.inkMuted : p.seal}
        fillOpacity={crossedOut ? 0.35 : 0.85}
        initial={{ scale: 1, opacity: 1 }}
        animate={
          active && !isLite
            ? { scale: [0.8, 1.35, 0.9, 1.15, 0.8], opacity: [0.7, 1, 0.75, 1, 0.7] }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 1.5, repeat: active && !isLite ? Infinity : 0 }}
      />

      {/* Bobbing question mark charm */}
      <m.g
        style={{ originX: '198px', originY: '36px' }}
        animate={
          isLite
            ? { y: 0, rotate: 6 }
            : active
              ? { y: [0, -6, 0], rotate: [10, -4, 10] }
              : { y: 0, rotate: 6 }
        }
        transition={{ duration: 1.7, repeat: active && !isLite ? Infinity : 0, ease: 'easeInOut' }}
      >
        <circle cx="198" cy="36" r="10.5" fill={p.paperBack} stroke={p.inkMuted} strokeWidth="1.25" />
        <text
          x="198"
          y="40.5"
          textAnchor="middle"
          fill={p.ink}
          fontSize="13"
          fontWeight="700"
          fontFamily="Fraunces, Georgia, serif"
        >
          ?
        </text>
      </m.g>
    </g>
  );
}

/** Beat 2: Tall crooked stack of official PDFs flipping open + ticking page counter + hunting magnifying glass */
function DigScene({
  active,
  isLite,
  isDark,
  p,
  lang,
  pageText,
}: {
  active: boolean;
  isLite: boolean;
  isDark: boolean;
  p: Palette;
  lang: UiLang;
  pageText: string;
}) {
  const oagLabel = lang === 'sw' ? 'OAG · 200u' : 'OAG · 200p';

  return (
    <g
      style={{
        opacity: isLite ? 1 : active ? 1 : 0.72,
        transition: 'opacity 360ms ease',
      }}
    >
      {/* Desk contact shadow */}
      <ellipse cx="120" cy="134" rx="74" ry="5.5" fill={p.ink} fillOpacity={isDark ? 0.28 : 0.06} />

      {/* Thick stacked official PDF sheets underneath */}
      <rect x="64" y="48" width="96" height="74" rx="6" fill={p.paperBack} stroke={p.inkMuted} strokeWidth="1.2" transform="rotate(-4 112 85)" />
      <rect x="68" y="44" width="96" height="74" rx="6" fill={p.paperBack} stroke={p.inkMuted} strokeWidth="1.2" transform="rotate(2.5 116 81)" />

      {/* Main exposed target page */}
      <rect x="70" y="38" width="96" height="74" rx="6" fill={p.paper} stroke={p.ink} strokeWidth="1.45" />
      <text
        x="81"
        y="53"
        fill={p.inkMuted}
        fontSize="7.4"
        fontWeight="600"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
        letterSpacing="0.04em"
      >
        {oagLabel}
      </text>
      <line x1="81" y1="64" x2="148" y2="64" stroke={p.inkMuted} strokeOpacity="0.38" strokeWidth="2.2" strokeLinecap="round" />

      {/* Faint warm clue line waiting underneath */}
      <m.rect
        x="78"
        y="71"
        width="76"
        height="11"
        rx="2"
        fill={p.highlight}
        initial={{ opacity: 0.78 }}
        animate={active && !isLite ? { opacity: [0.25, 0.95, 0.35, 1] } : { opacity: 0.78 }}
        transition={{ duration: 1.5, repeat: active && !isLite ? Infinity : 0 }}
      />
      <line x1="81" y1="76.5" x2="150" y2="76.5" stroke={p.ink} strokeOpacity="0.72" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="81" y1="90" x2="138" y2="90" stroke={p.inkMuted} strokeOpacity="0.34" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="81" y1="99" x2="122" y2="99" stroke={p.inkMuted} strokeOpacity="0.28" strokeWidth="2.1" strokeLinecap="round" />

      {/* Flipping page 1: GAZETTE */}
      <m.g
        style={{ originX: '70px', originY: '112px' }}
        initial={
          isLite
            ? { rotate: -22, x: -12, y: -4, opacity: 0.76 }
            : { rotate: -14, x: -6, y: -2, opacity: 0.9 }
        }
        animate={
          isLite
            ? { rotate: -22, x: -12, y: -4, opacity: 0.76 }
            : active
              ? {
                  rotate: [0, -30, -24, 0],
                  x: [0, -18, -14, 0],
                  y: [0, -10, -7, 0],
                  opacity: [1, 0.85, 0.7, 1],
                }
              : { rotate: -14, x: -6, y: -2, opacity: 0.9 }
        }
        transition={{ duration: active ? 2.1 : 0.45, repeat: active && !isLite ? Infinity : 0, ease: 'easeInOut' }}
      >
        <rect x="70" y="38" width="96" height="74" rx="6" fill={p.paperSoft} stroke={p.ink} strokeWidth="1.35" />
        <text
          x="81"
          y="54"
          fill={p.inkMuted}
          fontSize="7"
          fontWeight="600"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
          letterSpacing="0.06em"
        >
          GAZETTE
        </text>
        <line x1="81" y1="66" x2="148" y2="66" stroke={p.inkMuted} strokeOpacity="0.38" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="81" y1="77" x2="138" y2="77" stroke={p.inkMuted} strokeOpacity="0.3" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="81" y1="88" x2="152" y2="88" stroke={p.inkMuted} strokeOpacity="0.28" strokeWidth="2.1" strokeLinecap="round" />
      </m.g>

      {/* Flipping page 2: HANSARD */}
      <m.g
        style={{ originX: '166px', originY: '112px' }}
        initial={
          isLite
            ? { rotate: 18, x: 12, y: -6, opacity: 0.68 }
            : { rotate: 9, x: 3, y: -2, opacity: 0.85 }
        }
        animate={
          isLite
            ? { rotate: 18, x: 12, y: -6, opacity: 0.68 }
            : active
              ? {
                  rotate: [0, 26, 20, 0],
                  x: [0, 16, 12, 0],
                  y: [0, -14, -9, 0],
                  opacity: [0.95, 0.72, 0.56, 0.95],
                }
              : { rotate: 9, x: 3, y: -2, opacity: 0.85 }
        }
        transition={{
          duration: active ? 2.1 : 0.45,
          delay: active ? 0.3 : 0,
          repeat: active && !isLite ? Infinity : 0,
          ease: 'easeInOut',
        }}
      >
        <rect x="72" y="36" width="96" height="74" rx="6" fill={p.paper} stroke={p.inkMuted} strokeWidth="1.25" />
        <text
          x="83"
          y="52"
          fill={p.inkMuted}
          fontSize="7"
          fontWeight="600"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
          letterSpacing="0.06em"
        >
          HANSARD
        </text>
        <line x1="83" y1="64" x2="146" y2="64" stroke={p.inkMuted} strokeOpacity="0.38" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="83" y1="75" x2="154" y2="75" stroke={p.inkMuted} strokeOpacity="0.3" strokeWidth="2.1" strokeLinecap="round" />
      </m.g>

      {/* Little ticking page-number tag on top edge */}
      <m.g
        animate={active && !isLite ? { y: [0, -2, 0] } : undefined}
        transition={{ duration: 0.55, repeat: active && !isLite ? Infinity : 0 }}
      >
        <rect
          x="130"
          y="16"
          width="46"
          height="20"
          rx="10"
          fill={p.paper}
          stroke={p.ink}
          strokeWidth="1.25"
        />
        <text
          x="153"
          y="29.5"
          textAnchor="middle"
          fill={active ? p.seal : p.inkMuted}
          fontSize="8.8"
          fontWeight="700"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
        >
          {pageText}
        </text>
      </m.g>

      {/* Hunting brass-rimmed magnifying glass */}
      <m.g
        style={{ originX: '116px', originY: '72px' }}
        animate={
          isLite
            ? { x: 0, y: 0, rotate: -6 }
            : active
              ? { x: [-26, 20, -10, 14, -26], y: [-6, 6, -12, 2, -6], rotate: [-14, 10, -8, 6, -14] }
              : { x: 0, y: 0, rotate: -6 }
        }
        transition={{ duration: active ? 2.6 : 0.5, repeat: active && !isLite ? Infinity : 0, ease: 'easeInOut' }}
      >
        <line x1="129" y1="86" x2="150" y2="110" stroke={p.ink} strokeWidth="6" strokeLinecap="round" />
        <line x1="129" y1="86" x2="150" y2="110" stroke={p.brass} strokeWidth="2.8" strokeLinecap="round" />
        <circle
          cx="116"
          cy="72"
          r="19"
          fill={isDark ? 'rgba(243, 225, 182, 0.16)' : 'rgba(255, 255, 255, 0.72)'}
          stroke={p.ink}
          strokeWidth="2.4"
        />
        <circle cx="116" cy="72" r="14.8" stroke={p.brass} strokeWidth="1.05" fill="none" />
        <path
          d="M 107 65 A 12 12 0 0 1 117 60"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity={isDark ? 0.45 : 0.9}
          fill="none"
        />
      </m.g>

      {/* Cute floating paper-dust dots */}
      <m.circle
        cx="40"
        cy="44"
        r="2.4"
        fill={p.brass}
        initial={{ y: 0, opacity: 0.4 }}
        animate={active && !isLite ? { y: [0, -10, 0], opacity: [0.25, 0.9, 0.25] } : { y: 0, opacity: 0.4 }}
        transition={{ duration: 1.3, repeat: active && !isLite ? Infinity : 0 }}
      />
      <circle cx="196" cy="54" r="1.9" fill={p.inkMuted} fillOpacity="0.4" />
    </g>
  );
}

/** Beat 3: The payoff — bold terracotta KR wax seal stamps a crisp torn-edge receipt (#p.81) */
function ReceiptScene({
  active,
  isLite,
  isDark,
  p,
  lang,
}: {
  active: boolean;
  isLite: boolean;
  isDark: boolean;
  p: Palette;
  lang: UiLang;
}) {
  const brandMini = 'KENYA RECEIPTS';
  const pageTag = lang === 'sw' ? '#uk.81' : '#p.81';
  const stamped = isLite || active;

  return (
    <g
      style={{
        opacity: isLite ? 1 : active ? 1 : 0.76,
        transition: 'opacity 360ms ease',
      }}
    >
      {/* Desk contact shadow */}
      <ellipse cx="120" cy="134" rx="64" ry="5.5" fill={p.ink} fillOpacity={isDark ? 0.28 : 0.08} />

      {/* Torn-edge receipt with spring recoil bump on seal hit */}
      <m.g
        style={{ originX: '120px', originY: '74px' }}
        animate={
          isLite
            ? { y: 0, rotate: 2, scale: 1 }
            : active
              ? { y: [12, -5, 3, 0], rotate: [5, 0.5, 2.8, 2], scale: [0.93, 1.04, 0.985, 1] }
              : { y: 2, rotate: 2, scale: 0.97 }
        }
        transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Warm peeking backing slip */}
        <rect
          x="62"
          y="20"
          width="110"
          height="102"
          rx="6"
          fill={p.paperBack}
          stroke={p.inkMuted}
          strokeWidth="1.2"
          transform="rotate(-5 117 71)"
        />

        {/* Crisp white/cream torn-edge receipt */}
        <path
          d="M 62 22 Q 62 14 70 14 H 168 Q 176 14 176 22 V 122 L 166 115 L 156 122 L 146 115 L 136 122 L 126 115 L 116 122 L 106 115 L 96 122 L 86 115 L 76 122 L 66 115 L 62 118 Z"
          fill={p.paper}
          stroke={p.ink}
          strokeWidth="1.65"
          strokeLinejoin="round"
        />

        {/* Receipt masthead */}
        <text
          x="74"
          y="33"
          fill={p.inkMuted}
          fontSize="6.7"
          fontWeight="600"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
          letterSpacing="0.07em"
        >
          {brandMini}
        </text>
        <text
          x="164"
          y="33"
          textAnchor="end"
          fill={p.seal}
          fontSize="8.6"
          fontWeight="700"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
        >
          {pageTag}
        </text>
        <line x1="74" y1="40" x2="164" y2="40" stroke={p.ink} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 2" />

        {/* Quote mark + sweeping warm amber highlight bar */}
        <text
          x="72"
          y="56"
          fill={p.seal}
          fontSize="14"
          fontWeight="700"
          fontFamily="Fraunces, Georgia, serif"
        >
          “
        </text>
        <line x1="83" y1="52" x2="152" y2="52" stroke={p.inkMuted} strokeOpacity="0.45" strokeWidth="2.3" strokeLinecap="round" />

        <m.rect
          x="73"
          y="60"
          width="88"
          height="15"
          rx="2.5"
          fill={p.highlight}
          style={{ originX: '73px', originY: '67.5px' }}
          initial={isLite ? { scaleX: 1 } : { scaleX: 0 }}
          animate={{ scaleX: stamped ? 1 : 0.12 }}
          transition={{ duration: isLite ? 0 : 0.46, delay: active ? 0.18 : 0, ease: 'easeOut' }}
        />
        <line x1="76" y1="67.5" x2="155" y2="67.5" stroke={p.ink} strokeOpacity="0.88" strokeWidth="2.6" strokeLinecap="round" />

        {/* Abstract miniature scale-comparison bars (zero invented stats) */}
        <rect x="76" y="86" width="68" height="5" rx="2.5" fill={p.inkMuted} fillOpacity="0.18" />
        <m.rect
          x="76"
          y="86"
          width="22"
          height="5"
          rx="2.5"
          fill={p.seal}
          style={{ originX: '76px', originY: '88.5px' }}
          initial={isLite ? { scaleX: 1 } : { scaleX: 0 }}
          animate={{ scaleX: stamped ? 1 : 0.25 }}
          transition={{ duration: isLite ? 0 : 0.4, delay: active ? 0.34 : 0 }}
        />
        <line x1="76" y1="99" x2="122" y2="99" stroke={p.inkMuted} strokeOpacity="0.34" strokeWidth="2.2" strokeLinecap="round" />

        {/* Signature KR Terracotta Wax Seal dropping with spring thud */}
        <m.g
          style={{ originX: '164px', originY: '100px' }}
          initial={isLite ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          animate={
            isLite
              ? { scale: 1, opacity: 1 }
              : active
                ? { scale: [2.15, 0.86, 1.07, 1], opacity: [0, 1, 1, 1] }
                : { scale: 0.9, opacity: 0.82 }
          }
          transition={{
            duration: 0.5,
            delay: active ? 0.48 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <circle cx="164" cy="100" r="17" fill="#8C2D19" stroke={p.paper} strokeWidth="2.2" />
          <circle cx="164" cy="100" r="12.6" fill="none" stroke="#FDFBF7" strokeOpacity="0.88" strokeWidth="0.95" />
          <text
            x="164"
            y="104"
            textAnchor="middle"
            fill="#FDFBF7"
            fontSize="10.2"
            fontWeight="700"
            letterSpacing="0.04em"
            fontFamily="IBM Plex Mono, ui-monospace, monospace"
          >
            KR
          </text>
        </m.g>
      </m.g>

      {/* Joyful forest-green checkmark sparkle bursts when stamped */}
      <m.g
        style={{ originX: '196px', originY: '36px' }}
        initial={{ scale: isLite ? 1 : 0.7, opacity: isLite ? 0.9 : 0.35 }}
        animate={
          active && !isLite
            ? { scale: [0, 1.3, 0.9, 1.1], opacity: [0, 1, 0.72, 1] }
            : { scale: isLite ? 1 : 0.7, opacity: isLite ? 0.9 : 0.35 }
        }
        transition={{ duration: 0.55, delay: active ? 0.56 : 0 }}
      >
        <path d="M 196 27 V 45 M 187 36 H 205" stroke={p.green} strokeWidth="2" strokeLinecap="round" />
      </m.g>
      <m.circle
        cx="46"
        cy="34"
        r="3"
        fill={p.green}
        initial={{ scale: 1, opacity: 0.35 }}
        animate={active && !isLite ? { scale: [0, 1.3, 0.9], opacity: [0, 0.92, 0.58] } : { scale: 1, opacity: 0.35 }}
        transition={{ duration: 0.5, delay: active ? 0.6 : 0 }}
      />
      <m.circle
        cx="202"
        cy="64"
        r="2.2"
        fill={p.brass}
        initial={{ y: 0, opacity: 0.35 }}
        animate={active && !isLite ? { y: [5, -5, 0], opacity: [0, 0.9, 0.6] } : { y: 0, opacity: 0.35 }}
        transition={{ duration: 0.6, delay: active ? 0.62 : 0 }}
      />
    </g>
  );
}

/**
 * Unboxed, Option-A 3-beat editorial SVG story strip:
 * 1) Wasee/WhatsApp forward -> 2) Buried in 200-page PDFs -> 3) KR exact page & quote receipt.
 * Zero card boxes, zero stepper buttons, zero extra dependencies.
 */
export function HeroEvidenceDoodle({ lang, isLite, isDark }: HeroEvidenceDoodleProps) {
  const [beat, setBeat] = useState<BeatIndex>(isLite ? 2 : 0);
  const [pageIdx, setPageIdx] = useState<number>(isLite ? 4 : 0);
  const [resetTick, setResetTick] = useState(0);

  const p = getPalette(isDark);
  const pageSequence = lang === 'sw' ? PAGE_SEQUENCE_SW : PAGE_SEQUENCE_EN;

  const captions: [string, string, string] =
    lang === 'sw'
      ? [
          'Mtu anatuma dai la moto kwa grup.',
          'Unaenda kutafuta — PDF ya kurasa 200.',
          'Kenya Receipts inakupa ukurasa na nukuu.',
        ]
      : [
          'Someone drops a wild claim in the group.',
          'You go looking — buried in 200-page PDFs.',
          'Kenya Receipts pulls the exact page & quote.',
        ];

  // Calm story cadence (holds longest on Beat 3 payoff before gently looping)
  useEffect(() => {
    if (isLite) {
      setBeat(2);
      setPageIdx(4);
      return;
    }
    const timer = window.setTimeout(() => {
      setBeat((prev) => ((prev + 1) % 3) as BeatIndex);
    }, BEAT_DURATIONS_MS[beat]);
    return () => window.clearTimeout(timer);
  }, [beat, isLite, resetTick]);

  // Rapidly tick page counter during Beat 2 (lands cleanly on p.81!)
  useEffect(() => {
    if (isLite) {
      setPageIdx(4);
      return;
    }
    if (beat === 0) {
      setPageIdx(0);
      return;
    }
    if (beat === 2) {
      setPageIdx(4);
      return;
    }
    setPageIdx(0);
    const interval = window.setInterval(() => {
      setPageIdx((prev) => (prev < 4 ? prev + 1 : 4));
    }, 460);
    return () => window.clearInterval(interval);
  }, [beat, isLite]);

  const handleReplay = (target?: BeatIndex) => {
    setBeat(target ?? 0);
    setPageIdx(target === 2 ? 4 : 0);
    setResetTick((t) => t + 1);
  };

  return (
    <figure
      className="mx-auto mt-6 mb-5 w-full max-w-[920px] select-none sm:mt-7 sm:mb-6"
      aria-label={
        lang === 'sw'
          ? 'Hadithi ya hatua tatu jinsi Kenya Receipts inavyofanya kazi'
          : 'Three-beat story showing how Kenya Receipts works'
      }
    >
      {/* Desktop & Tablet: Unboxed panoramic 3-beat spot illustration sitting straight on rag paper */}
      <div className="hidden sm:block">
        <svg
          viewBox="0 0 880 150"
          fill="none"
          aria-hidden="true"
          onClick={() => handleReplay(0)}
          className="h-auto w-full cursor-pointer overflow-visible"
        >
          {/* Hand-drawn dashed thread 1 -> 2 */}
          <path
            d="M 248 76 Q 284 56 312 76"
            stroke={beat >= 1 || isLite ? p.seal : p.thread}
            strokeOpacity={beat >= 1 || isLite ? 0.55 : 1}
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeLinecap="round"
            style={{ transition: 'stroke 320ms ease' }}
          />
          <path
            d="M 304 70 L 313 76 L 303 81"
            stroke={beat >= 1 || isLite ? p.seal : p.thread}
            strokeOpacity={beat >= 1 || isLite ? 0.55 : 1}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transition: 'stroke 320ms ease' }}
          />
          {!isLite && beat === 1 && (
            <m.circle
              key={`dot1-${resetTick}`}
              r="3.8"
              fill={p.seal}
              initial={{ cx: 248, cy: 76, opacity: 1 }}
              animate={{ cx: 312, cy: 76, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          )}

          {/* Hand-drawn dashed thread 2 -> 3 */}
          <path
            d="M 564 76 Q 600 56 628 76"
            stroke={beat === 2 || isLite ? p.seal : p.thread}
            strokeOpacity={beat === 2 || isLite ? 0.72 : 1}
            strokeWidth="1.5"
            strokeDasharray="4 5"
            strokeLinecap="round"
            style={{ transition: 'stroke 320ms ease' }}
          />
          <path
            d="M 620 70 L 629 76 L 619 81"
            stroke={beat === 2 || isLite ? p.seal : p.thread}
            strokeOpacity={beat === 2 || isLite ? 0.72 : 1}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transition: 'stroke 320ms ease' }}
          />
          {!isLite && beat === 2 && (
            <m.circle
              key={`dot2-${resetTick}`}
              r="3.8"
              fill={p.seal}
              initial={{ cx: 564, cy: 76, opacity: 1 }}
              animate={{ cx: 628, cy: 76, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          )}

          {/* Beat 1 */}
          <g
            transform="translate(8, 2)"
            onClick={(e) => {
              e.stopPropagation();
              handleReplay(0);
            }}
            className="cursor-pointer"
          >
            <rect x="0" y="0" width="240" height="146" fill="transparent" />
            <NoiseScene
              active={beat === 0}
              crossedOut={beat === 2}
              isLite={isLite}
              isDark={isDark}
              p={p}
              lang={lang}
            />
          </g>

          {/* Beat 2 */}
          <g
            transform="translate(320, 2)"
            onClick={(e) => {
              e.stopPropagation();
              handleReplay(1);
            }}
            className="cursor-pointer"
          >
            <rect x="0" y="0" width="240" height="146" fill="transparent" />
            <DigScene
              active={beat === 1}
              isLite={isLite}
              isDark={isDark}
              p={p}
              lang={lang}
              pageText={pageSequence[pageIdx]}
            />
          </g>

          {/* Beat 3 */}
          <g
            transform="translate(632, 2)"
            onClick={(e) => {
              e.stopPropagation();
              handleReplay(2);
            }}
            className="cursor-pointer"
          >
            <rect x="0" y="0" width="240" height="146" fill="transparent" />
            <ReceiptScene
              active={beat === 2}
              isLite={isLite}
              isDark={isDark}
              p={p}
              lang={lang}
            />
          </g>
        </svg>

        {/* Quiet, unboxed editorial Newsreader captions directly beneath each scene */}
        <div className="mt-1 grid grid-cols-3 gap-6 px-2 text-center">
          {captions.map((line, idx) => {
            const i = idx as BeatIndex;
            const isCurrent = isLite || beat === i;
            const isPayoff = i === 2 && isCurrent;
            return (
              <p
                key={i}
                onClick={() => handleReplay(i)}
                className={`font-body cursor-pointer text-[0.9rem] leading-[1.36] transition-colors duration-300 ${
                  isPayoff
                    ? 'font-medium text-[var(--ink-primary)]'
                    : isCurrent
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)]/75 hover:text-[var(--ink-secondary)]'
                }`}
              >
                {line}
              </p>
            );
          })}
        </div>
      </div>

      {/* Mobile (< 640px): One big crisp focused scene at a time + unboxed caption + 3 quiet dots */}
      <div className="sm:hidden">
        <div
          onClick={() => handleReplay(((beat + 1) % 3) as BeatIndex)}
          className="relative mx-auto h-[142px] w-full max-w-[260px] cursor-pointer"
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.svg
              key={`mob-story-${beat}`}
              viewBox="0 0 240 146"
              fill="none"
              aria-hidden="true"
              initial={isLite ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={isLite ? undefined : { opacity: 0, x: -16 }}
              transition={{ duration: isLite ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full overflow-visible"
            >
              {beat === 0 && (
                <NoiseScene
                  active
                  crossedOut={false}
                  isLite={isLite}
                  isDark={isDark}
                  p={p}
                  lang={lang}
                />
              )}
              {beat === 1 && (
                <DigScene
                  active
                  isLite={isLite}
                  isDark={isDark}
                  p={p}
                  lang={lang}
                  pageText={pageSequence[pageIdx]}
                />
              )}
              {beat === 2 && (
                <ReceiptScene
                  active
                  isLite={isLite}
                  isDark={isDark}
                  p={p}
                  lang={lang}
                />
              )}
            </m.svg>
          </AnimatePresence>
        </div>

        <p className="font-body mx-auto mt-1 min-h-[2.6em] max-w-[30ch] text-[0.94rem] leading-[1.35] text-[var(--ink-primary)]">
          {captions[beat]}
        </p>

        {/* Quiet minimal 3-dot cue (zero boxed bar chrome) */}
        <div className="mt-2 flex items-center justify-center gap-2">
          {([0, 1, 2] as const).map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleReplay(i)}
              aria-label={captions[i]}
              className="cursor-pointer p-1"
            >
              <span
                className="block rounded-full transition-all duration-300"
                style={{
                  width: beat === i ? 16 : 6,
                  height: 6,
                  backgroundColor: beat === i ? p.seal : p.inkMuted,
                  opacity: beat === i ? 1 : 0.35,
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}
