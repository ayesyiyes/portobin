import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AYSKA_PROFILE } from '../data/ayska';
import cursorBlackSvg from '../assets/figma/cursor-black.svg';

interface NavbarProps {
  onOpenResume: () => void;
}

type LogoKey = 'ts' | 'osis';

const EXPERIENCE_LOGOS: Array<{
  key: LogoKey;
  src: string;
  label: string;
  alt: string;
}> = [
  {
    key: 'ts',
    src: '/logo-ts.png',
    label: 'SMK Telkom Sidoarjo',
    alt: 'Logo SMK Telkom Sidoarjo',
  },
  {
    key: 'osis',
    src: '/logo-osis.png',
    label: 'OSIS SMK Telkom Sidoarjo',
    alt: 'Logo OSIS SMK Telkom Sidoarjo',
  },
];

export function Navbar({ onOpenResume }: NavbarProps) {
  const [clusterHovered, setClusterHovered] = useState(false);
  const [hoveredLogo, setHoveredLogo] = useState<LogoKey | null>(null);

  const isExpanded = clusterHovered || hoveredLogo !== null;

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

        {/* Right cluster: spreading school & OSIS logo stickers + Resume pill */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Interactive Spreading Logo Cluster */}
          <div
            onMouseEnter={() => setClusterHovered(true)}
            onMouseLeave={() => {
              setClusterHovered(false);
              setHoveredLogo(null);
            }}
            className="relative flex h-11 items-center justify-center px-1"
          >
            {EXPERIENCE_LOGOS.map((logo) => {
              const isLeft = logo.key === 'ts';
              const isSelfHovered = hoveredLogo === logo.key;
              const isOtherHovered = hoveredLogo !== null && hoveredLogo !== logo.key;

              // Snug overlapping stack when idle; subtle tight fan-out on hover (no wide gap)
              let x = isLeft ? 9 : -9;
              let y = isLeft ? 0 : 1;
              let rotate = isLeft ? -7 : 7;
              let scale = isLeft ? 1 : 0.96;
              let zIndex = isLeft ? 20 : 10;

              if (isSelfHovered) {
                x = isLeft ? 2 : -2;
                y = -2;
                rotate = isLeft ? -3 : 3;
                scale = 1.22;
                zIndex = 30;
              } else if (isOtherHovered) {
                x = isLeft ? -1 : 1;
                y = 1;
                rotate = isLeft ? -8 : 8;
                scale = 0.95;
                zIndex = 10;
              } else if (isExpanded) {
                x = isLeft ? 3 : -3;
                y = -1;
                rotate = isLeft ? -5 : 5;
                scale = 1.04;
                zIndex = isLeft ? 20 : 15;
              }

              return (
                <motion.a
                  key={logo.key}
                  href="#experience"
                  aria-label={`Lihat pengalaman di ${logo.label}`}
                  onMouseEnter={() => setHoveredLogo(logo.key)}
                  onMouseLeave={() =>
                    setHoveredLogo((curr) => (curr === logo.key ? null : curr))
                  }
                  onFocus={() => {
                    setClusterHovered(true);
                    setHoveredLogo(logo.key);
                  }}
                  onBlur={() => {
                    setHoveredLogo((curr) => (curr === logo.key ? null : curr));
                    setClusterHovered(false);
                  }}
                  animate={{ x, y, rotate, scale }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  style={{ zIndex }}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-[13px] border border-[#e4e4e7] bg-white p-1.5 transition-shadow ${
                    isSelfHovered
                      ? 'shadow-[0_12px_26px_rgba(24,24,27,0.16)]'
                      : 'shadow-[0_6px_16px_rgba(0,0,0,0.1)]'
                  }`}
                >
                  <img
                    src={logo.src}
                    alt={logo.alt}
                    className="h-full w-full object-contain select-none"
                    draggable={false}
                  />
                </motion.a>
              );
            })}

            {/* Crisp Floating Dark Label Tooltip for Active Logo */}
            <AnimatePresence>
              {hoveredLogo && (
                <motion.span
                  key={hoveredLogo}
                  initial={{ opacity: 0, y: 4, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 3, scale: 0.94 }}
                  transition={{ duration: 0.16 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[54px] left-1/2 z-40 -translate-x-1/2 rounded-[6px] bg-[#18181b] px-2.5 py-1 text-[11px] font-semibold text-white shadow-[0_6px_16px_rgba(0,0,0,0.2)] whitespace-nowrap"
                >
                  {EXPERIENCE_LOGOS.find((l) => l.key === hoveredLogo)?.label}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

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
