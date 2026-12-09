import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AYSKA_PROFILE } from '../data/ayska';

interface FloatingAvatarMenuProps {
  onOpenResume: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'Featured Folders', href: '#folders' },
  { label: 'Recent Experience', href: '#experience' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function FloatingAvatarMenu({ onOpenResume }: FloatingAvatarMenuProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="print-hide fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3 sm:right-8 sm:bottom-8">
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Navigasi cepat portofolio"
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className="w-[216px] overflow-hidden rounded-[20px] border border-[#e4e4e7] bg-white p-2 shadow-[0_18px_40px_rgba(0,0,0,0.16)]"
          >
            <div className="border-b border-[#f4f4f5] px-3 py-2">
              <p className="text-[12px] font-bold text-[#18181b]">{AYSKA_PROFILE.fullName}</p>
              <p className="text-[11px] font-medium text-[#66666e]">Navigasi cepat</p>
            </div>
            <ul className="mt-1 flex flex-col gap-0.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-[42px] items-center rounded-[12px] px-3 text-[13px] font-semibold text-[#27272a] transition-colors hover:bg-[#fdf2f8] hover:text-[#c82882]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenResume();
                  }}
                  className="flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-[12px] px-3 text-left text-[13px] font-bold text-[#c82882] transition-colors hover:bg-[#fdf2f8]"
                >
                  <span>Buka Resume</span>
                  <span aria-hidden="true">↗</span>
                </button>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Bottom-right floating hand-drawn star menu button */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi cepat'}
        whileHover={{ scale: 1.07, rotate: open ? 0 : -8 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 360, damping: 20 }}
        className={`relative flex h-[56px] w-[56px] cursor-pointer items-center justify-center rounded-full border-[1.6px] shadow-[0_10px_24px_rgba(24,24,27,0.12)] transition-colors ${
          open
            ? 'border-[#18181b] bg-[#18181b] text-white'
            : 'border-[#e4e4e7] bg-white text-[#ec4899] hover:border-[#ec4899] hover:bg-[#fdf2f8]'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
              transition={{ duration: 0.18 }}
              aria-hidden="true"
              className="text-[18px] font-bold leading-none"
            >
              ✕
            </motion.span>
          ) : (
            <motion.span
              key="hand-star"
              initial={{ opacity: 0, rotate: 45, scale: 0.65 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -45, scale: 0.65 }}
              transition={{ duration: 0.2 }}
              aria-hidden="true"
              className="flex items-center justify-center"
            >
              <HandDrawnStarIcon />
            </motion.span>
          )}
        </AnimatePresence>
        <span className="sr-only">Menu</span>
      </motion.button>
    </div>
  );
}

/**
 * Custom hand-sketched 5-point star doodle matching the site's Caveat
 * handwritten canvas aesthetic (organic marker strokes, no emoji/face).
 */
function HandDrawnStarIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
      {/* Soft offset blush marker fill inside the hand-drawn star */}
      <path
        d="M20.2 8.9 Q21.9 13.8 24.1 16.4 Q27.8 16.4 32.1 16.9 Q28.6 19.6 25.8 23.3 Q27 27.6 28 31.4 Q23.8 29.2 20.6 27.1 Q16.8 29.5 13 31.8 Q14 27.4 15.3 23.5 Q12.3 20.3 8.9 17.6 Q13.1 17 16.7 16.7 Q18.4 13.2 20.2 8.9 Z"
        fill="#FCE7F3"
      />
      {/* Main organic single-pen handwritten star stroke with slight natural overshoot */}
      <path
        d="M19.1 7.3 Q21.2 12.6 23.2 15.4 Q27.3 15.1 31.8 15.6 Q28.1 18.6 24.8 22.3 Q26.1 26.8 27.3 30.8 Q23 28.4 19.5 26.1 Q15.7 28.7 11.7 31.2 Q12.9 26.7 14.3 22.7 Q11.1 19.4 7.5 16.5 Q12 16 15.7 15.7 Q17.6 11.9 19.5 7.1"
        stroke="#EC4899"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Delicate second hand-drawn sketch accent near top-right */}
      <path
        d="M32.4 8.2 L33.6 10.6 M31.2 9.6 L34.6 9.1"
        stroke="#F472B6"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
