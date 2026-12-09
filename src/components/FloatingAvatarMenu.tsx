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

      {/* Bottom-right floating cute sakura menu button */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi cepat'}
        whileHover={{ scale: 1.08, rotate: open ? 0 : 18 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 360, damping: 20 }}
        className={`relative flex h-[56px] w-[56px] cursor-pointer items-center justify-center rounded-full border-2 shadow-[0_10px_26px_rgba(236,72,153,0.24)] transition-colors ${
          open
            ? 'border-[#18181b] bg-[#18181b] text-white'
            : 'border-[#f9a8d4] bg-[#fdf2f8] text-[#ec4899] hover:border-[#ec4899] hover:bg-white'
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
              key="sakura"
              initial={{ opacity: 0, rotate: 90, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -90, scale: 0.6 }}
              transition={{ duration: 0.2 }}
              aria-hidden="true"
              className="flex items-center justify-center"
            >
              <CuteSakuraIcon />
            </motion.span>
          )}
        </AnimatePresence>
        <span className="sr-only">Menu</span>
      </motion.button>
    </div>
  );
}

function CuteSakuraIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 64 64" fill="none">
      <g transform="translate(32 32)">
        <g transform="rotate(0)">
          <path d="M0 -4 C-8 -11 -9 -22 -2.5 -23.5 L0 -19.5 L2.5 -23.5 C9 -22 8 -11 0 -4 Z" fill="#F472B6" />
        </g>
        <g transform="rotate(72)">
          <path d="M0 -4 C-8 -11 -9 -22 -2.5 -23.5 L0 -19.5 L2.5 -23.5 C9 -22 8 -11 0 -4 Z" fill="#EC4899" />
        </g>
        <g transform="rotate(144)">
          <path d="M0 -4 C-8 -11 -9 -22 -2.5 -23.5 L0 -19.5 L2.5 -23.5 C9 -22 8 -11 0 -4 Z" fill="#F472B6" />
        </g>
        <g transform="rotate(216)">
          <path d="M0 -4 C-8 -11 -9 -22 -2.5 -23.5 L0 -19.5 L2.5 -23.5 C9 -22 8 -11 0 -4 Z" fill="#EC4899" />
        </g>
        <g transform="rotate(288)">
          <path d="M0 -4 C-8 -11 -9 -22 -2.5 -23.5 L0 -19.5 L2.5 -23.5 C9 -22 8 -11 0 -4 Z" fill="#F472B6" />
        </g>
        <circle cx="0" cy="0" r="6" fill="#FEF08A" stroke="#EC4899" strokeWidth="1.8" />
        <circle cx="-1.8" cy="-0.4" r="1.1" fill="#18181B" />
        <circle cx="1.8" cy="-0.4" r="1.1" fill="#18181B" />
        <path
          d="M-1.5 1.8 C-0.7 2.8 0.7 2.8 1.5 1.8"
          stroke="#18181B"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
