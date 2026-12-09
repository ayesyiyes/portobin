import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

interface ConfirmDeleteModalProps {
  open: boolean;
  title: string;
  itemName: string;
  description?: string;
  confirmLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  open,
  title,
  itemName,
  description,
  confirmLabel = 'Ya, Hapus',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, loading, onCancel]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !loading && onCancel()}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[22px] border border-[#e4e4e7] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.22)]"
          >
            <h3
              id="confirm-delete-title"
              className="text-[18px] font-extrabold tracking-[-0.4px] text-[#18181b]"
            >
              {title}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#52525c]">
              Kamu akan menghapus{' '}
              <strong className="font-bold text-[#18181b]">{itemName}</strong>.{' '}
              {description ||
                'Gambar yang terpasang pada item ini juga akan ikut dihapus dari storage dan tidak bisa dibatalkan.'}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white px-5 text-[13px] font-bold text-[#18181b] hover:bg-[#f4f4f5] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#be123c] px-5 text-[13px] font-bold text-white transition-colors hover:bg-[#9f1239] disabled:opacity-50"
              >
                {loading ? 'Menghapus...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
