import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

export type CropSlotMode = 'hero' | 'about' | 'projects' | 'certs';

interface ImageCropModalProps {
  open: boolean;
  sourceUrl: string | null;
  slotMode: CropSlotMode;
  title?: string;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}

const SLOT_CONFIG: Record<
  CropSlotMode,
  { label: string; aspect: number; outW: number; outH: number; allowOriginalRatio?: boolean }
> = {
  hero: { label: 'Foto Hero (1:1 Stiker)', aspect: 1, outW: 960, outH: 960 },
  about: { label: 'Foto About (4:4.6 Polaroid)', aspect: 4 / 4.6, outW: 880, outH: 1012 },
  projects: { label: 'Cover Proyek (16:10)', aspect: 16 / 10, outW: 1280, outH: 800 },
  certs: {
    label: 'Sertifikat',
    aspect: 4 / 3,
    outW: 1440,
    outH: 1080,
    allowOriginalRatio: true,
  },
};

export function ImageCropModal({
  open,
  sourceUrl,
  slotMode,
  title,
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const cfg = SLOT_CONFIG[slotMode];
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [certRatioMode, setCertRatioMode] = useState<'original' | '4:3'>('original');
  const [exporting, setExporting] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  // Reset controls whenever a new image opens
  useEffect(() => {
    if (!open || !sourceUrl) return;
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setCertRatioMode('original');
    setLoadError(null);
    setImgEl(null);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setImgEl(img);
    img.onerror = () =>
      setLoadError('Gambar tidak dapat dimuat ke editor. Coba pilih file dari perangkat.');
    img.src = sourceUrl;
  }, [open, sourceUrl]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exporting) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, exporting, onCancel]);

  const effectiveNatural = useMemo(() => {
    if (!imgEl) return { w: 1, h: 1 };
    const swapped = rotation === 90 || rotation === 270;
    return {
      w: swapped ? imgEl.naturalHeight : imgEl.naturalWidth,
      h: swapped ? imgEl.naturalWidth : imgEl.naturalHeight,
    };
  }, [imgEl, rotation]);

  const targetAspect = useMemo(() => {
    if (slotMode === 'certs' && certRatioMode === 'original' && imgEl) {
      return Math.max(0.55, Math.min(2.2, effectiveNatural.w / effectiveNatural.h));
    }
    return cfg.aspect;
  }, [slotMode, certRatioMode, imgEl, effectiveNatural, cfg.aspect]);

  // Compute display stage dimensions (fits nicely inside modal on desktop & mobile)
  const stageSize = useMemo(() => {
    const maxW = 360;
    const maxH = 340;
    let w = maxW;
    let h = w / targetAspect;
    if (h > maxH) {
      h = maxH;
      w = h * targetAspect;
    }
    return { w: Math.round(w), h: Math.round(h) };
  }, [targetAspect]);

  // Base cover scale so image fills the crop frame cleanly at zoom = 1
  const baseScale = useMemo(() => {
    if (!imgEl) return 1;
    return Math.max(stageSize.w / effectiveNatural.w, stageSize.h / effectiveNatural.h);
  }, [imgEl, stageSize, effectiveNatural]);

  const clampOffset = useCallback(
    (nextX: number, nextY: number, nextZoom: number) => {
      const drawnW = effectiveNatural.w * baseScale * nextZoom;
      const drawnH = effectiveNatural.h * baseScale * nextZoom;
      const maxX = Math.max(0, (drawnW - stageSize.w) / 2);
      const maxY = Math.max(0, (drawnH - stageSize.h) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    },
    [effectiveNatural, baseScale, stageSize]
  );

  useEffect(() => {
    setOffset((prev) => clampOffset(prev.x, prev.y, zoom));
  }, [zoom, rotation, targetAspect, clampOffset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!imgEl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setOffset(clampOffset(drag.originX + dx, drag.originY + dy, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if already released
      }
    }
  };

  const handleRotate = () => {
    setRotation((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270));
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handleApply = async () => {
    if (!imgEl || exporting) return;
    setExporting(true);

    try {
      let outW = cfg.outW;
      let outH = cfg.outH;
      if (slotMode === 'certs' && certRatioMode === 'original') {
        const maxSide = 1600;
        const scaleDown = Math.min(1, maxSide / Math.max(effectiveNatural.w, effectiveNatural.h));
        outW = Math.max(400, Math.round(effectiveNatural.w * scaleDown));
        outH = Math.max(300, Math.round(effectiveNatural.h * scaleDown));
      }

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas tidak tersedia di browser.');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);

      const ratioX = outW / stageSize.w;
      const ratioY = outH / stageSize.h;
      const drawScale = baseScale * zoom * ratioX;

      ctx.save();
      ctx.translate(outW / 2 + offset.x * ratioX, outH / 2 + offset.y * ratioY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(drawScale, drawScale);
      ctx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2);
      ctx.restore();

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(
          (result) => {
            if (result) {
              resolve(result);
            } else {
              canvas.toBlob(resolve, 'image/jpeg', 0.88);
            }
          },
          'image/webp',
          0.86
        );
      });

      if (!blob) throw new Error('Gagal memproses gambar di browser.');

      const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
      const outputFile = new File([blob], `${slotMode}-${Date.now()}.${ext}`, {
        type: blob.type || 'image/jpeg',
      });
      onConfirm(outputFile);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan hasil crop gambar.';
      setLoadError(msg);
    } finally {
      setExporting(false);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !exporting && onCancel()}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.3)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#fafafa] px-5 py-4">
              <div>
                <h3
                  id="crop-modal-title"
                  className="text-[16px] font-bold tracking-[-0.3px] text-[#18181b]"
                >
                  {title || `Edit & Sesuaikan ${cfg.label}`}
                </h3>
                <p className="text-[12px] font-medium text-[#52525c]">
                  Geser foto dengan mouse/jari dan atur zoom sebelum dipasang.
                </p>
              </div>
              <button
                type="button"
                disabled={exporting}
                onClick={onCancel}
                aria-label="Tutup editor gambar"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white text-[15px] font-bold text-[#18181b] hover:bg-[#18181b] hover:text-white disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {/* Crop Stage */}
            <div className="flex flex-1 flex-col items-center overflow-y-auto px-5 py-5">
              {slotMode === 'certs' && (
                <div className="mb-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCertRatioMode('original')}
                    className={`min-h-[40px] cursor-pointer rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                      certRatioMode === 'original'
                        ? 'bg-[#c82882] text-white'
                        : 'border border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
                    }`}
                  >
                    Rasio Asli (Utuh)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCertRatioMode('4:3')}
                    className={`min-h-[40px] cursor-pointer rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                      certRatioMode === '4:3'
                        ? 'bg-[#c82882] text-white'
                        : 'border border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
                    }`}
                  >
                    Crop 4:3
                  </button>
                </div>
              )}

              {loadError ? (
                <div className="w-full rounded-[16px] border border-[#fecdd3] bg-[#fff1f2] p-5 text-center text-[13px] font-medium text-[#be123c]">
                  {loadError}
                </div>
              ) : !imgEl ? (
                <div
                  style={{ width: stageSize.w, height: stageSize.h }}
                  className="flex items-center justify-center rounded-[18px] border border-[#e4e4e7] bg-[#f4f4f5] text-[13px] font-semibold text-[#52525c]"
                >
                  Memuat gambar...
                </div>
              ) : (
                <div
                  ref={stageRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ width: stageSize.w, height: stageSize.h }}
                  className={`relative touch-none overflow-hidden border-2 border-[#ec4899] bg-[#18181b] shadow-[0_12px_28px_rgba(236,72,153,0.18)] select-none ${
                    slotMode === 'hero' ? 'rounded-[28px]' : 'rounded-[16px]'
                  } cursor-grab active:cursor-grabbing`}
                >
                  <img
                    src={imgEl.src}
                    alt="Area crop gambar"
                    draggable={false}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: imgEl.naturalWidth,
                      height: imgEl.naturalHeight,
                      maxWidth: 'none',
                      transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${baseScale * zoom})`,
                      transformOrigin: 'center center',
                    }}
                  />

                  {/* Subtle rule-of-thirds alignment grid */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
                  >
                    <span className="border-r border-b border-white/25" />
                    <span className="border-r border-b border-white/25" />
                    <span className="border-b border-white/25" />
                    <span className="border-r border-b border-white/25" />
                    <span className="border-r border-b border-white/25" />
                    <span className="border-b border-white/25" />
                    <span className="border-r border-white/25" />
                    <span className="border-r border-white/25" />
                    <span />
                  </div>
                </div>
              )}

              {/* Zoom & Rotate Controls */}
              <div className="mt-5 w-full space-y-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[12px] font-bold text-[#18181b]">
                    <label htmlFor="crop-zoom-range">Perbesar (Zoom)</label>
                    <span className="font-mono text-[#c82882]">{zoom.toFixed(2)}x</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={!imgEl || zoom <= 1}
                      onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                      aria-label="Perkecil gambar"
                      className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[16px] font-bold text-[#18181b] hover:border-[#ec4899] disabled:opacity-40"
                    >
                      −
                    </button>
                    <input
                      id="crop-zoom-range"
                      type="range"
                      min={1}
                      max={2.6}
                      step={0.02}
                      value={zoom}
                      disabled={!imgEl}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="h-2 flex-1 cursor-pointer accent-[#c82882]"
                    />
                    <button
                      type="button"
                      disabled={!imgEl || zoom >= 2.6}
                      onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.15).toFixed(2))))}
                      aria-label="Perbesar gambar"
                      className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[16px] font-bold text-[#18181b] hover:border-[#ec4899] disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={!imgEl}
                    onClick={handleRotate}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#e4e4e7] bg-white px-4 text-[13px] font-bold text-[#18181b] hover:border-[#ec4899] hover:text-[#c82882] disabled:opacity-40"
                  >
                    Putar 90° ({rotation}°)
                  </button>
                  <button
                    type="button"
                    disabled={!imgEl}
                    onClick={handleReset}
                    className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[13px] font-bold text-[#52525c] hover:text-[#18181b] disabled:opacity-40"
                  >
                    Reset Posisi
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-[#e4e4e7] bg-[#fafafa] px-5 py-3.5">
              <button
                type="button"
                disabled={exporting}
                onClick={onCancel}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white px-5 text-[13px] font-bold text-[#18181b] hover:bg-[#f4f4f5] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!imgEl || exporting}
                onClick={handleApply}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#c82882] px-5 text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(200,40,130,0.25)] transition-colors hover:bg-[#ec4899] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {exporting ? 'Memproses...' : 'Terapkan & Unggah'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
