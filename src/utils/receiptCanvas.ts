import type { RealHeroSpecimen } from '../data/realLandingData';
import { getReceiptDeepLink, VERDICT_HEX } from './civicMath';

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
 * Generates a flat-#FBF9F5 1080x1350 broadside PNG (<60 KB typical) with a
 * dynamically imported, real scannable verification QR code pointing to
 * `#receipt=<specimen.id>` on the live app URL.
 */
export async function renderReceiptBroadsidePng(
  specimen: RealHeroSpecimen,
  verdictDisplayLabel: string,
  lang: 'en' | 'sw' = 'en',
): Promise<{ blob: Blob; dataUrl: string; shareUrl: string }> {
  await waitForFontsWithTimeout(1500);

  const shareUrl = getReceiptDeepLink(specimen.id);

  // Dynamically import qrcode strictly inside the Share Lightbox export flow
  let qrDataUrl: string | null = null;
  try {
    const QRCode = (await import('qrcode')).default;
    qrDataUrl = await QRCode.toDataURL(shareUrl, {
      margin: 1,
      width: 148,
      color: { dark: '#0E1013', light: '#FBF9F5' },
      errorCorrectionLevel: 'M',
    });
  } catch {
    qrDataUrl = null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const pad = 74;
  const contentW = W - pad * 2;
  const verdictHex = VERDICT_HEX[specimen.verdict];

  // Flat archival rag paper (no noisy grain for ultra-lean PNG size)
  ctx.fillStyle = '#FBF9F5';
  ctx.fillRect(0, 0, W, H);

  // Hairline outer press frame
  ctx.strokeStyle = '#DCD5C9';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  // Double-ruled obsidian masthead top
  let y = 74;
  ctx.fillStyle = '#0E1013';
  ctx.fillRect(pad, y, contentW, 4);
  ctx.fillStyle = '#DCD5C9';
  ctx.fillRect(pad, y + 7, contentW, 1);
  y += 28;

  // Flat #8C2D19 KR wax seal mark
  const sealX = pad + 20;
  const sealY = y + 18;
  ctx.fillStyle = '#8C2D19';
  ctx.beginPath();
  ctx.arc(sealX, sealY, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FDFBF7';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 13.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#FDFBF7';
  ctx.font = '700 11px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KR', sealX, sealY + 0.5);

  // Wordmark + date metadata
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0E1013';
  ctx.font = '700 32px "Fraunces", Georgia, serif';
  ctx.fillText('Kenya Receipts', pad + 52, y + 29);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#5C626E';
  ctx.font = '500 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`${specimen.dateStr} · ${specimen.pageAnchor}`, W - pad, y + 26);

  y += 58;
  ctx.fillStyle = '#0E1013';
  ctx.fillRect(pad, y, contentW, 1.5);
  y += 42;

  // Rectangular forensic verdict stamp
  ctx.save();
  ctx.font = '600 24px "IBM Plex Mono", ui-monospace, monospace';
  const stampText = verdictDisplayLabel.toUpperCase();
  const stampW = Math.min(contentW, ctx.measureText(stampText).width + 48);
  const stampH = 52;
  ctx.translate(pad + stampW / 2, y + stampH / 2);
  ctx.rotate((specimen.stampAngleDeg * Math.PI) / 180);
  ctx.strokeStyle = verdictHex;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-stampW / 2, -stampH / 2, stampW, stampH);
  ctx.lineWidth = 1;
  ctx.strokeRect(-stampW / 2 + 5, -stampH / 2 + 5, stampW - 10, stampH - 10);
  ctx.fillStyle = verdictHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stampText, 0, 1);
  ctx.restore();

  y += 82;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Claim heading (max 4 lines for Swahili +25% safety)
  const displayClaim = lang === 'sw' ? specimen.claimSw : specimen.claim;
  ctx.fillStyle = '#0E1013';
  ctx.font = '700 42px "Fraunces", Georgia, serif';
  const claimLines = wrapText(ctx, `“${displayClaim}”`, contentW).slice(0, 4);
  for (const line of claimLines) {
    ctx.fillText(line, pad, y + 34);
    y += 52;
  }

  y += 12;
  ctx.fillStyle = '#5C626E';
  ctx.font = '400 17px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(specimen.speakerMeta, pad, y);
  y += 28;

  ctx.fillStyle = '#DCD5C9';
  ctx.fillRect(pad, y, contentW, 1);
  y += 22;

  // Embedded same-origin cropped official PDF scan
  const cropImg = await loadImageSameOrigin(specimen.proofCropUrl);
  if (cropImg) {
    const aspect = cropImg.naturalHeight / Math.max(1, cropImg.naturalWidth);
    const drawW = contentW;
    const drawH = Math.min(315, Math.round(drawW * aspect));
    const finalW = Math.round(drawH / aspect);
    const drawX = pad + Math.round((contentW - finalW) / 2);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(drawX, y, finalW, drawH);
    ctx.drawImage(cropImg, drawX, y, finalW, drawH);

    // #F3E1B6 amber highlight sweep mapped directly to crop bounds
    ctx.fillStyle = 'rgba(243, 225, 182, 0.45)';
    for (const r of specimen.highlightRects) {
      ctx.fillRect(
        drawX + (r.left / 100) * finalW,
        y + (r.top / 100) * drawH,
        (r.width / 100) * finalW,
        (r.height / 100) * drawH,
      );
    }

    ctx.strokeStyle = '#0E1013';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(drawX, y, finalW, drawH);
    y += drawH + 18;
  }

  // Printed page caption
  ctx.fillStyle = '#3E434C';
  ctx.font = '600 17px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(specimen.printedPageLabel, pad, y + 10);
  y += 38;

  // Verbatim quote surface block (always original English printed record)
  ctx.fillStyle = '#F4F0E8';
  ctx.font = '400 25px "Newsreader", Georgia, serif';
  const quoteLines = wrapText(ctx, `“${specimen.verbatimQuote}”`, contentW - 52).slice(0, 4);
  const quoteBoxH = Math.min(186, quoteLines.length * 34 + 40);
  ctx.fillRect(pad, y, contentW, quoteBoxH);
  ctx.strokeStyle = '#DCD5C9';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, y, contentW, quoteBoxH);

  ctx.fillStyle = '#0E1013';
  let qy = y + 38;
  for (const line of quoteLines) {
    ctx.fillText(line, pad + 26, qy);
    qy += 34;
  }
  y += quoteBoxH + 24;

  // Verdict / Swahili summary (max 3 lines)
  const summaryText = lang === 'sw' ? specimen.swSummary : specimen.verdictSummary;
  ctx.fillStyle = '#3E434C';
  ctx.font = '400 21px "Newsreader", Georgia, serif';
  const summaryLines = wrapText(ctx, summaryText, contentW - 180).slice(0, 3);
  for (const line of summaryLines) {
    if (y > H - 190) break;
    ctx.fillText(line, pad, y);
    y += 30;
  }

  // Footer with dashed tear line + real scannable verification QR
  const footY = H - 194;
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.strokeStyle = '#5C626E';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, footY);
  ctx.lineTo(W - pad, footY);
  ctx.stroke();
  ctx.restore();

  if (qrDataUrl) {
    const qrImg = await loadImageSameOrigin(qrDataUrl);
    if (qrImg) {
      const qrSize = 128;
      const qrX = W - pad - qrSize;
      const qrY = footY + 18;
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      ctx.strokeStyle = '#DCD5C9';
      ctx.lineWidth = 1;
      ctx.strokeRect(qrX, qrY, qrSize, qrSize);
    }
  }

  ctx.fillStyle = '#0E1013';
  ctx.font = '600 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SCAN TO OPEN EXACT RECEIPT', pad, footY + 48);

  ctx.fillStyle = '#5C626E';
  ctx.font = '400 15px "IBM Plex Mono", ui-monospace, monospace';
  const shortSource =
    specimen.sourceTitle.length > 62
      ? `${specimen.sourceTitle.slice(0, 61)}…`
      : specimen.sourceTitle;
  ctx.fillText(shortSource, pad, footY + 80);

  ctx.fillStyle = '#8C2D19';
  ctx.font = '600 15px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`#receipt=${specimen.id} · Zero social media`, pad, footY + 114);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))),
      'image/png',
    );
  });

  const dataUrl = canvas.toDataURL('image/png');
  return { blob, dataUrl, shareUrl };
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
