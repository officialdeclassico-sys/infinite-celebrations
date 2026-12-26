import {toJpeg, toPng} from 'html-to-image';
import {jsPDF} from 'jspdf';
import type {ExportFormat, ExportQuality} from './editorTypes';

export interface ExportDesignOptions {
  node: HTMLElement;
  fileNameBase: string;
  format: ExportFormat;
  quality: ExportQuality;
}

export interface ExportDesignResult {
  success: boolean;
  fileName?: string;
  error?: string;
}

const QUALITY_SCALE: Record<ExportQuality, number> = {
  standard: 2,
  high: 3,
  ultra: 4,
};

const JPEG_QUALITY: Record<ExportQuality, number> = {
  standard: 0.85,
  high: 0.93,
  ultra: 0.98,
};

async function waitForAssets(node: HTMLElement): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if a custom font timed out
    }
  }
  const images = Array.from(node.querySelectorAll('img'));
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          const timer = window.setTimeout(resolve, 2500);
          img.addEventListener(
            'load',
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            {once: true},
          );
          img.addEventListener(
            'error',
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            {once: true},
          );
        }),
    ),
  );
}

function triggerDownload(dataUrl: string, fileName: string): void {
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'infinite-celebrations-design';
}

export async function exportDesignFromElement(
  options: ExportDesignOptions,
): Promise<ExportDesignResult> {
  const {node, fileNameBase, format, quality} = options;
  const safeBase = sanitizeFileName(fileNameBase);
  const pixelRatio = QUALITY_SCALE[quality];

  try {
    await waitForAssets(node);

    const commonOpts = {
      cacheBust: true,
      pixelRatio,
      skipFonts: false,
      filter: (el: Element) => {
        if (!(el instanceof HTMLElement)) return true;
        return el.dataset.exportIgnore !== 'true';
      },
    };

    if (format === 'png') {
      const dataUrl = await toPng(node, commonOpts);
      const fileName = `${safeBase}.png`;
      triggerDownload(dataUrl, fileName);
      return {success: true, fileName};
    }

    if (format === 'jpeg') {
      const dataUrl = await toJpeg(node, {
        ...commonOpts,
        quality: JPEG_QUALITY[quality],
        backgroundColor: '#FFFFFF',
      });
      const fileName = `${safeBase}.jpg`;
      triggerDownload(dataUrl, fileName);
      return {success: true, fileName};
    }

    // PDF export (portrait matching 3:4 aspect card with subtle margin)
    const pngUrl = await toPng(node, commonOpts);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const rect = node.getBoundingClientRect();
    const ratio = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 0.75;

    let drawW = pageW - 24;
    let drawH = drawW / ratio;
    if (drawH > pageH - 24) {
      drawH = pageH - 24;
      drawW = drawH * ratio;
    }
    const offsetX = (pageW - drawW) / 2;
    const offsetY = (pageH - drawH) / 2;
    pdf.addImage(pngUrl, 'PNG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
    const fileName = `${safeBase}.pdf`;
    pdf.save(fileName);
    return {success: true, fileName};
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to export design right now.';
    return {
      success: false,
      error: message.includes('tainted')
        ? 'An external image blocked export. Replace it with an uploaded photo and try again.'
        : 'Could not generate the export file. Please try again.',
    };
  }
}
