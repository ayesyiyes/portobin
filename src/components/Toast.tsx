import { AnimatePresence, motion } from 'framer-motion';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 px-4"
    >
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="flex items-center gap-2 rounded-full border border-[#18181b]/15 bg-[#18181b] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_12px_28px_rgba(0,0,0,0.18)]"
          >
            <span className="h-2 w-2 rounded-full bg-[#4ade80]" aria-hidden="true" />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
