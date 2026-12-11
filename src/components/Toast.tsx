import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-6 left-1/2 z-[140] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2"
    >
      <AnimatePresence>
        {message && (
          <motion.div
            key="minimal-toast"
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2.5 rounded-[12px] border border-[#e4e4e7] bg-white/95 px-3.5 py-2 text-[#18181b] shadow-[0_10px_28px_-8px_rgba(24,24,27,0.16),0_2px_6px_rgba(24,24,27,0.05)] backdrop-blur-md"
          >
            <span
              aria-hidden="true"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#fdf2f8] text-[#c82882]"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3.5 8.5L6.5 11.5L12.5 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="truncate text-[13px] font-semibold tracking-[-0.1px] text-[#18181b]">
              {message}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
}
