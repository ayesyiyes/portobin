import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { DEFAULT_CV } from '../data/ayska';
import type { CvConfig } from '../types/portfolio';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  cv?: CvConfig;
}

export function ResumeModal({
  open,
  onClose,
  cv = DEFAULT_CV,
}: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const isPdf =
    cv.mimeType === 'application/pdf' ||
    Boolean(cv.url && cv.url.toLowerCase().endsWith('.pdf'));

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-3 backdrop-blur-[3px] sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90dvh] w-full max-w-[860px] flex-col overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.28)]"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#fafafa] px-5 py-3.5 sm:px-6">
              <div className="min-w-0">
                <h2
                  id="resume-modal-title"
                  className="truncate text-[17px] font-extrabold tracking-[-0.3px] text-[#18181b]"
                >
                  CV / Resume
                </h2>
                <p className="truncate text-[12px] font-medium text-[#52525c]">
                  Ayska Eveline Ikbar
                </p>
              </div>
              <div className="flex items-center gap-2">
                {cv.url && (
                  <a
                    href={cv.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[42px] items-center rounded-full bg-[#c82882] px-4 text-[12px] font-bold text-white transition-colors hover:bg-[#ec4899]"
                  >
                    Unduh
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup jendela CV"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white text-[15px] font-bold text-[#18181b] transition-colors hover:bg-[#18181b] hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Body: Pure CV viewer or honest empty state */}
            {cv.url ? (
              <div className="flex-1 overflow-auto bg-[#f4f4f5]">
                {isPdf ? (
                  <div className="flex h-full flex-col">
                    <iframe
                      key={cv.url}
                      src={cv.url}
                      title="CV Ayska Eveline Ikbar"
                      className="h-[74dvh] w-full bg-white"
                    />
                    <div className="border-t border-[#e4e4e7] bg-white px-5 py-2.5 text-center text-[12px] text-[#52525c] sm:hidden">
                      Jika pratinjau PDF di HP tidak tampil penuh, tekan tombol{' '}
                      <a
                        href={cv.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-[#c82882] underline"
                      >
                        Buka / Unduh
                      </a>
                      .
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-center p-4 sm:p-6">
                    <img
                      key={cv.url}
                      src={cv.url}
                      alt="CV Ayska Eveline Ikbar"
                      className="max-h-[76dvh] max-w-full rounded-[12px] object-contain shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f9a8d4] bg-[#fdf2f8] font-mono text-[16px] font-bold text-[#c82882]">
                  CV
                </div>
                <h3 className="mt-4 text-[18px] font-extrabold text-[#18181b]">
                  File CV belum diunggah
                </h3>
                <p className="mt-1.5 max-w-[400px] text-[14px] leading-relaxed text-[#52525c]">
                  CV terbaru Ayska sedang disiapkan.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
