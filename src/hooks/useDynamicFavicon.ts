import { useEffect } from 'react';

function applyFaviconHref(href: string, type?: string) {
  let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!iconLink) {
    iconLink = document.createElement('link');
    iconLink.rel = 'icon';
    document.head.appendChild(iconLink);
  }
  if (type) {
    iconLink.type = type;
  } else {
    iconLink.removeAttribute('type');
  }
  iconLink.href = href;

  const appleLink = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
  if (appleLink) {
    appleLink.href = href;
  }
}

/**
 * Dynamically renders the active Hero photo as a crisp circular browser-tab
 * favicon so changing the Hero image in /admin automatically updates the tab icon.
 */
export function useDynamicFavicon(imageUrl: string | null | undefined) {
  useEffect(() => {
    if (!imageUrl || typeof document === 'undefined') return;
    let cancelled = false;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (cancelled) return;
      try {
        const size = 64;
        const border = 3;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          applyFaviconHref(imageUrl);
          return;
        }

        const radius = size / 2;
        const innerRadius = radius - border;

        // Clip circular mask for photo
        ctx.save();
        ctx.beginPath();
        ctx.arc(radius, radius, innerRadius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        // Cover-crop with slight top bias so faces stay centered in portraits
        const iw = img.naturalWidth || size;
        const ih = img.naturalHeight || size;
        const scale = Math.max((innerRadius * 2) / iw, (innerRadius * 2) / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = radius - dw / 2;
        const dy = Math.min(border, radius - dh * 0.42);
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();

        // Soft sakura pink outer ring so the circular icon pops on dark & light Chrome tabs
        ctx.beginPath();
        ctx.arc(radius, radius, radius - border / 2, 0, Math.PI * 2);
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = border;
        ctx.stroke();

        const dataUrl = canvas.toDataURL('image/png');
        applyFaviconHref(dataUrl, 'image/png');
      } catch {
        // Fallback directly to raw URL if cross-origin canvas export is blocked
        applyFaviconHref(imageUrl);
      }
    };

    img.onerror = () => {
      if (!cancelled) applyFaviconHref('/ayska.jpg', 'image/jpeg');
    };

    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);
}
