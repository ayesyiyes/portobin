import { motion } from 'framer-motion';
import { AYSKA_PROFILE } from '../data/ayska';
import cursorBlackSvg from '../assets/figma/cursor-black.svg';

interface NavbarProps {
  onOpenResume: () => void;
}

export function Navbar({ onOpenResume }: NavbarProps) {
  return (
    <header className="relative z-20 w-full px-5 pt-6 pb-2 sm:px-8 sm:pt-8">
      <div className="mx-auto flex w-full max-w-[1050px] items-start justify-between gap-4">
        {/* Figma-boxed brand wordmark matching node 1:520 */}
        <a
          href="#home"
          aria-label="Ayska Eveline Ikbar, kembali ke atas"
          className="group relative inline-flex flex-col items-start focus-visible:outline-none"
        >
          {/* Tilted black cursor icon at top-left corner */}
          <motion.img
            src={cursorBlackSvg}
            alt=""
            aria-hidden="true"
            initial={{ x: -3, y: -3, rotate: -18 }}
            whileHover={{ x: 0, y: 0, rotate: -10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            className="pointer-events-none absolute -top-2.5 -left-2.5 z-10 h-[18px] w-[18px]"
          />

          {/* Selection-boxed first name */}
          <span className="relative inline-flex items-center border-[0.9px] border-[#ec4899] bg-white/80 px-1.5 py-[2px] transition-colors group-hover:bg-[#fdf2f8]/80">
            <span className="text-[22px] font-extrabold leading-[18px] tracking-[-1.5px] text-[#18181b]">
              {AYSKA_PROFILE.firstName}
            </span>
            {/* 4 Figma corner handles */}
            <span
              aria-hidden="true"
              className="absolute -top-[3.5px] -left-[3.5px] h-[6px] w-[6px] border-[0.9px] border-[#ec4899] bg-white"
            />
            <span
              aria-hidden="true"
              className="absolute -top-[3.5px] -right-[3.5px] h-[6px] w-[6px] border-[0.9px] border-[#ec4899] bg-white"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-[3.5px] -left-[3.5px] h-[6px] w-[6px] border-[0.9px] border-[#ec4899] bg-white"
            />
            <span
              aria-hidden="true"
              className="absolute -right-[3.5px] -bottom-[3.5px] h-[6px] w-[6px] border-[0.9px] border-[#ec4899] bg-white"
            />
          </span>

          {/* Last name underneath */}
          <span className="pt-1 pl-[2px] text-[22px] font-extrabold leading-[18px] tracking-[-1.5px] text-[#18181b]">
            {AYSKA_PROFILE.lastName}
          </span>
        </a>

        {/* Right cluster: overlapping school/track sticker badges + Resume pill */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Two tilted overlapping sticker badges matching node 1:534 */}
          <a
            href="#experience"
            aria-label="Lihat riwayat pendidikan SMK Telkom Sidoarjo dan AI Specialist"
            className="group relative flex h-11 w-[46px] items-center justify-center"
            title="SMK Telkom Sidoarjo · SIJA AI Specialist"
          >
            <span className="absolute right-0.5 flex h-9 w-9 rotate-8 items-center justify-center rounded-[10px] border border-[#e4e4e7] bg-white shadow-[0_5px_14px_rgba(0,0,0,0.12)] transition-transform duration-200 group-hover:translate-x-1 group-hover:rotate-12">
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[6px] bg-[#f472b6] font-mono text-[10px] font-bold text-[#18181b]">
                AI
              </span>
            </span>
            <span className="absolute left-0 flex h-9 w-9 -rotate-8 items-center justify-center rounded-[10px] border border-[#e4e4e7] bg-white shadow-[0_5px_14px_rgba(0,0,0,0.12)] transition-transform duration-200 group-hover:-translate-x-1 group-hover:-rotate-12">
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[6px] bg-[#c82882] font-mono text-[10px] font-bold text-white">
                TS
              </span>
            </span>
          </a>

          {/* Resume pill button matching node 1:539 (44px tap target height) */}
          <motion.button
            type="button"
            onClick={onOpenResume}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#e4e4e7] bg-white px-4 text-[14px] font-bold text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-colors hover:border-[#18181b]/30 hover:bg-[#fafafa]"
          >
            <span>Resume</span>
            <span aria-hidden="true" className="text-[14px] leading-none">
              ↗
            </span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
