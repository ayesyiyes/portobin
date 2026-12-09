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

      {/* Bottom-right floating 56x56 avatar toggle matching node 1:544 */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi cepat'}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
        className="relative flex h-[56px] w-[56px] cursor-pointer items-center justify-center overflow-hidden rounded-full border-[2.5px] border-white bg-white shadow-[0_10px_24px_rgba(0,0,0,0.18)] ring-1 ring-[#18181b]/15"
      >
        <img
          src={AYSKA_PROFILE.photoUrl}
          alt=""
          className="h-full w-full object-cover object-top"
        />
        <span className="sr-only">Menu</span>
      </motion.button>
    </div>
  );
}
