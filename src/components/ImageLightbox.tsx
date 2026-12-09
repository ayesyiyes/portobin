import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

export interface LightboxImage {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
}

interface ImageLightboxProps {
  image: LightboxImage | null;
  onClose: () => void;
}

export function ImageLightbox({ image, onClose }: ImageLightboxProps) {
  useEffect(() => {
    if (!image) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [image, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {image && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={image.title || image.alt || 'Pratinjau gambar'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/75 p-4 backdrop-blur-[4px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90dvh] w-full max-w-[920px] flex-col overflow-hidden rounded-[22px] border border-[#e4e4e7]/20 bg-white shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#fafafa] px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold text-[#18181b]">
                  {image.title || 'Pratinjau Gambar'}
                </p>
                {image.subtitle && (
                  <p className="truncate text-[12px] font-medium text-[#52525c]">
                    {image.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pratinjau gambar"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white text-[15px] font-bold text-[#18181b] transition-colors hover:bg-[#18181b] hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#18181b] p-4 sm:p-6">
              <img
                src={image.src}
                alt={image.alt}
                className="max-h-[72dvh] max-w-full rounded-[12px] object-contain shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
