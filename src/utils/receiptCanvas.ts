import type { RealHeroSpecimen } from '../data/realLandingData';
import { VERDICT_HEX } from './civicMath';

const W = 1080;
const H = 1350;

function waitForFontsWithTimeout(timeoutMs = 1500): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts?.ready) {
    return Promise.resolve();
  }
  return Promise.race([
    document.fonts.ready.then(() => undefined).catch(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

function loadImageSameOrigin(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a crisp, flat-#FBF9F5 (no procedural noise) 1080×1350 portrait
 * broadside PNG suitable for lightweight WhatsApp & X sharing.
 */
export async function renderReceiptBroadsidePng(
  specimen: RealHeroSpecimen,
  verdictDisplayLabel: string,
): Promise<{ blob: Blob; dataUrl: string }> {
  await waitForFontsWithTimeout(1500);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const pad = 76;
  const contentW = W - pad * 2;
  const verdictHex = VERDICT_HEX[specimen.verdict];

  // Flat archival paper background (zero noise for crisp lightweight PNG)
  ctx.fillStyle = '#FBF9F5';
  ctx.fillRect(0, 0, W, H);

  // Subtle outer press frame
  ctx.strokeStyle = '#DDD6C8';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Double-ruled obsidian masthead top
  let y = 78;
  ctx.fillStyle = '#1E2128';
  ctx.fillRect(pad, y, contentW, 5);
  y += 26;

  // Flat #8C2D19 wax seal mark
  const sealX = pad + 20;
  const sealY = y + 18;
  ctx.fillStyle = '#8C2D19';
  ctx.beginPath();
  ctx.arc(sealX, sealY, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#641E10';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#FDFBF7';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 12.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#FDFBF7';
  ctx.font = '700 13px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('R', sealX, sealY + 1);

  // Wordmark + date metadata
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0E1013';
  ctx.font = '700 32px "Fraunces", Georgia, serif';
  ctx.fillText('Kenya Receipts', pad + 54, y + 29);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#6B707B';
  ctx.font = '400 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`${specimen.dateStr} · ${specimen.pageAnchor}`, W - pad, y + 26);

  y += 58;
  ctx.fillStyle = '#1E2128';
  ctx.fillRect(pad, y, contentW, 2);
  ctx.fillStyle = '#DDD6C8';
  ctx.fillRect(pad, y + 7, contentW, 1);
  y += 48;

  // Verdict stamp (organic subtle angle)
  ctx.save();
  ctx.font = '600 24px "IBM Plex Mono", ui-monospace, monospace';
  const stampText = verdictDisplayLabel.toUpperCase();
  const stampW = Math.min(contentW, ctx.measureText(stampText).width + 52);
  const stampH = 54;
  ctx.translate(pad + stampW / 2, y + stampH / 2);
  ctx.rotate((specimen.stampAngleDeg * Math.PI) / 180);
  ctx.strokeStyle = verdictHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(-stampW / 2, -stampH / 2, stampW, stampH);
  ctx.strokeStyle = verdictHex;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(-stampW / 2 + 5, -stampH / 2 + 5, stampW - 10, stampH - 10);
  ctx.fillStyle = verdictHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stampText, 0, 1);
  ctx.restore();

  y += 88;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Claim heading
  ctx.fillStyle = '#0E1013';
  ctx.font = '700 44px "Fraunces", Georgia, serif';
  const claimLines = wrapText(ctx, `“${specimen.claim}”`, contentW);
  const claimLineH = 56;
  const redlineTarget = specimen.redlineSpan?.toLowerCase();

  for (const line of claimLines.slice(0, 4)) {
    ctx.fillText(line, pad, y + 36);
    if (redlineTarget && specimen.verdict !== 'Supported') {
      const lower = line.toLowerCase();
      // Draw wet-ink redline across matching words present in this line
      const words = redlineTarget.split(/\s+/).filter((w) => w.length > 2);
      const hitStart = lower.indexOf(words[0] ?? '');
      if (hitStart !== -1 && lower.includes(words[Math.min(1, words.length - 1)] ?? words[0])) {
        const prefixW = ctx.measureText(line.slice(0, hitStart)).width;
        const matchEndIdx = (() => {
          const lastWord = words[words.length - 1];
          const idx = lower.lastIndexOf(lastWord);
          return idx !== -1 && idx >= hitStart ? idx + lastWord.length : line.length;
        })();
        const spanW = ctx.measureText(line.slice(hitStart, matchEndIdx)).width;
        ctx.strokeStyle = '#8C2D19';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(pad + prefixW, y + 22);
        ctx.lineTo(pad + prefixW + spanW, y + 19);
        ctx.stroke();
      }
    }
    y += claimLineH;
  }

  y += 14;
  ctx.fillStyle = '#6B707B';
  ctx.font = '400 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(specimen.speakerMeta, pad, y);
  y += 30;

  // Rule above official page scan
  ctx.fillStyle = '#DDD6C8';
  ctx.fillRect(pad, y, contentW, 1);
  y += 24;

  // Optional same-origin official PDF crop scan embed
  const cropImg = await loadImageSameOrigin(specimen.proofCropUrl);
  if (cropImg) {
    const aspect = cropImg.naturalHeight / Math.max(1, cropImg.naturalWidth);
    const drawW = contentW;
    const drawH = Math.min(340, Math.round(drawW * aspect));
    const finalW = Math.round(drawH / aspect);
    const drawX = pad + Math.round((contentW - finalW) / 2);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(drawX, y, finalW, drawH);
    ctx.drawImage(cropImg, drawX, y, finalW, drawH);

    // Highlight rectangles mapped strictly to drawn crop bounds
    ctx.fillStyle = 'rgba(217, 164, 65, 0.28)';
    for (const r of specimen.highlightRects) {
      ctx.fillRect(
        drawX + (r.left / 100) * finalW,
        y + (r.top / 100) * drawH,
        (r.width / 100) * finalW,
        (r.height / 100) * drawH,
      );
    }

    ctx.strokeStyle = '#1E2128';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(drawX, y, finalW, drawH);
    y += drawH + 18;
  }

  // Printed page caption
  ctx.fillStyle = '#3E424B';
  ctx.font = '600 17px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(specimen.printedPageLabel, pad, y + 12);
  y += 42;

  // Verbatim quote surface block (clean hairline borders, no thick left bar)
  ctx.fillStyle = '#F4EFE6';
  ctx.font = '400 26px "Newsreader", Georgia, serif';
  const quoteLines = wrapText(ctx, `“${specimen.verbatimQuote}”`, contentW - 56);
  const quoteBoxH = Math.min(200, quoteLines.length * 36 + 44);
  ctx.fillRect(pad, y, contentW, quoteBoxH);
  ctx.strokeStyle = '#DDD6C8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, y, contentW, quoteBoxH);

  ctx.fillStyle = '#0E1013';
  let qy = y + 40;
  for (const line of quoteLines.slice(0, 4)) {
    ctx.fillText(line, pad + 28, qy);
    qy += 36;
  }
  y += quoteBoxH + 28;

  // Verdict summary
  ctx.fillStyle = '#3E424B';
  ctx.font = '400 22px "Newsreader", Georgia, serif';
  const summaryLines = wrapText(ctx, specimen.verdictSummary, contentW);
  for (const line of summaryLines.slice(0, 3)) {
    if (y > H - 150) break;
    ctx.fillText(line, pad, y);
    y += 32;
  }

  // Perforated tear-off footer rule + folio line
  const footY = H - 108;
  ctx.save();
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = '#6B707B';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, footY);
  ctx.lineTo(W - pad, footY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#0E1013';
  ctx.font = '600 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('kenyareceipts.com', pad, footY + 38);

  ctx.fillStyle = '#6B707B';
  ctx.font = '400 16px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'right';
  const shortSource =
    specimen.sourceTitle.length > 52
      ? `${specimen.sourceTitle.slice(0, 51)}…`
      : specimen.sourceTitle;
  ctx.fillText(shortSource, W - pad, footY + 38);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))),
      'image/png',
    );
  });

  const dataUrl = canvas.toDataURL('image/png');
  return { blob, dataUrl };
}

export function canSharePngFile(blob: Blob): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    const file = new File([blob], 'kenya-receipt.png', { type: 'image/png' });
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}
