import React, { useEffect, useState } from 'react';

interface ChromaKeyImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  tolerance?: number;
  className?: string;
}

const processedCache = new Map<string, string>();

/**
 * Loads a vehicle studio image, samples the backdrop corner color (pure white or soft studio grey),
 * removes background pixels smoothly with anti-aliased feathering via Canvas, and caches the result.
 */
function processImageChroma(img: HTMLImageElement, tolerance: number): string {
  const maxDim = 560;
  const nw = img.naturalWidth || img.width || 512;
  const nh = img.naturalHeight || img.height || 512;
  const scale = Math.min(1, maxDim / Math.max(nw, nh));
  const w = Math.max(1, Math.round(nw * scale));
  const h = Math.max(1, Math.round(nh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  // Sample average studio backdrop color from the 4 corners
  const corners = [
    [2, 2],
    [w - 3, 2],
    [2, h - 3],
    [w - 3, h - 3],
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const [cx, cy] of corners) {
    const i = (cy * w + cx) * 4;
    bgR += d[i];
    bgG += d[i + 1];
    bgB += d[i + 2];
  }
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;

  // Only remove background if corners are genuinely light neutral studio backdrop
  const bgMin = Math.min(bgR, bgG, bgB);
  const bgSat = Math.max(bgR, bgG, bgB) - bgMin;
  if (bgMin > 195 && bgSat < 26) {
    const hardDist = tolerance;
    const softBand = 24;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const a = d[i + 3];
      if (a === 0) continue;

      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      // Keep saturated car paint & glossy reflections intact even if bright
      if (sat > 24) continue;

      const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
      if (dist <= hardDist && Math.min(r, g, b) > 192) {
        d[i + 3] = 0;
      } else if (dist < hardDist + softBand && Math.min(r, g, b) > 186) {
        const factor = (dist - hardDist) / softBand;
        d[i + 3] = Math.round(a * Math.max(0, Math.min(1, factor)));
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }

  return canvas.toDataURL('image/png');
}

export const ChromaKeyImage: React.FC<ChromaKeyImageProps> = ({
  src,
  fallbackSrc,
  alt,
  tolerance = 38,
  className = '',
}) => {
  const cacheKey = `${src}:${tolerance}`;
  const [resolvedUrl, setResolvedUrl] = useState<string>(() => processedCache.get(cacheKey) ?? src);

  useEffect(() => {
    const cached = processedCache.get(cacheKey);
    if (cached) {
      setResolvedUrl(cached);
      return;
    }

    let cancelled = false;

    const tryLoad = (url: string, allowFallback: boolean) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        if (cancelled) return;
        try {
          const out = processImageChroma(img, tolerance);
          processedCache.set(cacheKey, out);
          setResolvedUrl(out);
        } catch {
          setResolvedUrl(url);
        }
      };
      img.onerror = () => {
        if (cancelled) return;
        if (allowFallback && fallbackSrc && fallbackSrc !== url) {
          tryLoad(fallbackSrc, false);
        }
      };
      img.src = url;
    };

    tryLoad(src, true);

    return () => {
      cancelled = true;
    };
  }, [src, fallbackSrc, tolerance, cacheKey]);

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      draggable={false}
    />
  );
};
