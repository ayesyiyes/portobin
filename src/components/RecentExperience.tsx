import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { EXPERIENCES, type ExperienceItem } from '../data/ayska';
import iconHistorySvg from '../assets/figma/icon-history.svg';
import iconChevronLeftSvg from '../assets/figma/icon-chevron-left.svg';
import iconChevronRightSvg from '../assets/figma/icon-chevron-right.svg';

interface RecentExperienceProps {
  experiences?: ExperienceItem[];
}

export function RecentExperience({ experiences = EXPERIENCES }: RecentExperienceProps) {
  const items = experiences.length > 0 ? experiences : EXPERIENCES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailRole, setDetailRole] = useState<ExperienceItem | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const timelineScrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
  });

  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
  const activeRole = items[safeIndex];
  const counterLabel = `${String(safeIndex + 1).padStart(2, '0')} / ${String(
    items.length
  ).padStart(2, '0')}`;

  const updateScrollArrows = useCallback(() => {
    const el = timelineScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollArrows();
    window.addEventListener('resize', updateScrollArrows);
    return () => window.removeEventListener('resize', updateScrollArrows);
  }, [updateScrollArrows]);

  const scrollTimeline = (direction: 'left' | 'right') => {
    const el = timelineScrollRef.current;
    if (!el) return;
    const step = Math.max(286, Math.round(el.clientWidth * 0.45));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = timelineScrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const el = timelineScrollRef.current;
    if (!drag.active || !el) return;
    const deltaX = e.clientX - drag.startX;
    if (Math.abs(deltaX) > 6) {
      drag.moved = true;
    }
    if (drag.moved) {
      e.preventDefault();
      el.scrollLeft = drag.startScrollLeft - deltaX;
    }
  };

  const endMouseDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 0);
  };

  const handleSelectCard = (idx: number, btnEl: HTMLButtonElement) => {
    if (dragStateRef.current.moved) return;
    setActiveIndex(idx);
    btnEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  };

  useEffect(() => {
    if (!detailRole) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailRole(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [detailRole]);

  return (
    <section
      id="experience"
      className="relative z-10 w-full py-16 sm:py-24"
    >
      {/* Subtle canvas grid vignette */}
      <div
        aria-hidden="true"
        className="canvas-grid-vignette pointer-events-none absolute top-24 left-1/2 h-[650px] w-[950px] -translate-x-1/2 rounded-full opacity-60"
      />

      {/* Centered content container (Header + Featured Role + Timeline Header) */}
      <div className="relative mx-auto flex w-full max-w-[1050px] flex-col px-5 sm:px-8">
        {/* Header */}
        <div className="flex items-start gap-3.5">
          <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[16px] border border-[#e4e4e7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <img src={iconHistorySvg} alt="" aria-hidden="true" className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-[26px] font-bold leading-[34px] tracking-[-0.75px] text-[#18181b] sm:text-[30px] sm:leading-[36px]">
              Recent Experience
            </h2>
            <p className="pt-1 text-[14px] font-medium leading-5 text-[#66666e]">
              Roles, rooms, and what stuck.
            </p>
          </div>
        </div>

        {/* Main 2-column Minimalist Showcase (no image box, clean pink card) */}
        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-[480px_1fr] lg:gap-12">
          {/* Left: Minimalist Pastel Pink Role Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeRole.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ backgroundColor: activeRole.cardBg }}
              className="flex min-h-[290px] flex-col justify-between rounded-[28px] border border-[#f472b6]/30 p-7 text-[#18181b] shadow-[0_16px_30px_-10px_rgba(236,72,153,0.16)] sm:min-h-[320px] sm:p-9"
            >
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.8px] text-[#3f1d32]">
                  {activeRole.period}
                </span>

                <h3 className="mt-3 text-[26px] font-extrabold leading-[1.15] tracking-[-0.8px] text-[#18181b] sm:text-[32px]">
                  {activeRole.role}
                </h3>

                <p className="mt-2 text-[16px] font-semibold text-[#3f1d32] sm:text-[18px]">
                  @ {activeRole.organization}
                </p>
              </div>

              <div className="pt-8">
                <motion.button
                  type="button"
                  onClick={() => setDetailRole(activeRole)}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-full bg-white px-6 text-[14px] font-bold text-[#18181b] shadow-[0_4px_12px_rgba(24,24,27,0.1)] transition-colors hover:bg-[#18181b] hover:text-white"
                >
                  View full details
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Right: Clean Text-Only Role Summary (no image box) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeRole.id}-info`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col justify-center"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[12px] font-bold uppercase tracking-[1.2px] text-[#66666e]">
                  ABOUT THIS ROLE
                </p>
                <span className="font-mono text-[12px] font-bold text-[#66666e]">
                  {counterLabel}
                </span>
              </div>

              <p className="mt-4 text-[16px] font-medium leading-[1.7] text-[#27272a] sm:text-[18px]">
                {activeRole.about}
              </p>

              <p className="mt-4 text-[13px] font-semibold text-[#66666e]">
                {activeRole.location}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {activeRole.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#f9a8d4]/60 bg-[#fdf2f8] px-3 py-1 text-[12px] font-semibold text-[#c82882]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* TIMELINE Header Row */}
        <div className="mt-12 border-t border-[#e4e4e7] pt-6">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[12px] font-bold uppercase tracking-[1.2px] text-[#66666e]">
              TIMELINE
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTimeline('left')}
                disabled={!canScrollLeft}
                aria-label="Geser timeline ke kiri"
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e4e4e7] bg-white transition-all ${
                  canScrollLeft
                    ? 'cursor-pointer hover:border-[#ec4899] hover:bg-[#fdf2f8]'
                    : 'cursor-not-allowed opacity-40'
                }`}
              >
                <img src={iconChevronLeftSvg} alt="" aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTimeline('right')}
                disabled={!canScrollRight}
                aria-label="Geser timeline ke kanan"
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e4e4e7] bg-white transition-all ${
                  canScrollRight
                    ? 'cursor-pointer hover:border-[#ec4899] hover:bg-[#fdf2f8]'
                    : 'cursor-not-allowed opacity-40'
                }`}
              >
                <img src={iconChevronRightSvg} alt="" aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Bleed Edge-to-Edge Scrollable TIMELINE Track (extends beyond container to screen edges) */}
      <div
        ref={timelineScrollRef}
        onScroll={updateScrollArrows}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={endMouseDrag}
        onMouseLeave={endMouseDrag}
        style={{
          paddingLeft: 'max(1.25rem, calc((100% - 1050px) / 2 + 2rem))',
        }}
        className={`no-scrollbar relative mt-5 flex w-full gap-4 overflow-x-auto pt-2 pb-5 select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {items.map((item, idx) => {
          const isSelected = idx === safeIndex;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={(e) => handleSelectCard(idx, e.currentTarget)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              aria-pressed={isSelected}
              className={`flex min-h-[116px] w-[264px] shrink-0 cursor-pointer flex-col justify-center rounded-[16px] border p-4 text-left transition-all sm:w-[276px] ${
                isSelected
                  ? 'border-[#ec4899] bg-[#fdf2f8] shadow-[0_4px_12px_rgba(236,72,153,0.16)]'
                  : 'border-[#e4e4e7] bg-white hover:border-[#f472b6]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#e4e4e7] font-mono text-[11px] font-bold text-white shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
                  style={{ backgroundColor: item.badgeBg }}
                >
                  {item.badgeText}
                </span>
                <span className="font-mono text-[10px] font-bold tracking-[0.5px] text-[#66666e]">
                  {item.shortPeriod}
                </span>
              </div>
              <h4 className="mt-3 truncate text-[14px] font-bold leading-5 text-[#18181b]">
                {item.role}
              </h4>
              <p className="mt-0.5 truncate text-[12px] font-semibold leading-4 text-[#66666e]">
                @ {item.organization}
              </p>
            </motion.button>
          );
        })}

        {/* Trailing spacer so the very last card scrolls cleanly to the right alignment margin */}
        <div
          aria-hidden="true"
          className="shrink-0"
          style={{ width: 'max(0.25rem, calc((100% - 1050px) / 2 + 1rem))' }}
        />
      </div>

      {/* Role Details Modal rendered via Portal so it always sits above every section */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {detailRole && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="role-modal-title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDetailRole(null)}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]"
              >
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className="max-h-[86dvh] w-full max-w-[560px] overflow-y-auto rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.22)]"
                >
                  <div
                    style={{ backgroundColor: detailRole.cardBg }}
                    className="flex items-start justify-between gap-4 p-6 text-[#18181b]"
                  >
                    <div>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.8px] text-[#3f1d32]">
                        {detailRole.period}
                      </span>
                      <h3
                        id="role-modal-title"
                        className="mt-2 text-[24px] font-extrabold leading-tight text-[#18181b]"
                      >
                        {detailRole.role}
                      </h3>
                      <p className="mt-1 text-[15px] font-semibold text-[#3f1d32]">
                        @ {detailRole.organization} · {detailRole.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailRole(null)}
                      aria-label="Tutup detail pengalaman"
                      className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[15px] font-bold text-[#18181b] hover:bg-[#18181b] hover:text-white"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-6">
                    <p className="text-[15px] leading-relaxed text-[#27272a]">{detailRole.about}</p>
                    <p className="mt-5 font-mono text-[11px] font-bold uppercase tracking-[1px] text-[#66666e]">
                      Poin Utama
                    </p>
                    <ul className="mt-2.5 list-disc space-y-2 pl-5 text-[14px] leading-relaxed text-[#3f3f46]">
                      {detailRole.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {detailRole.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#e4e4e7] bg-[#fafafa] px-3 py-1 text-[12px] font-semibold text-[#3f3f46]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
