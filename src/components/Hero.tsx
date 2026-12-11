import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AYSKA_PROFILE } from '../data/ayska';
import cursorBlueSvg from '../assets/figma/cursor-blue.svg';
import chipCodeSvg from '../assets/figma/chip-code.svg';
import chipProductSvg from '../assets/figma/chip-product.svg';
import chipMlSvg from '../assets/figma/chip-ml.svg';
import chipTechSvg from '../assets/figma/chip-tech.svg';

interface HeroProps {
  heroImageUrl?: string;
  heroImageAlt?: string;
  mediaReady?: boolean;
  onSelectCategory: (folderKey: 'projects' | 'skills' | 'certs') => void;
  onCopyEmail: () => void;
  onShowToast: (msg: string) => void;
}

interface BurstParticle {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  scale: number;
  kind: 'flame' | 'spark' | 'mini-copy';
  color: string;
}

const AVATAR_GREETINGS = [
  'Halo! Aku Ayska Eveline.',
  'SMK Telkom Sidoarjo · SIJA',
  'Data Science, AI & Web Dev',
  'Ketua OSIS 2026!',
];

const HERO_CHIPS: Array<{
  label: string;
  icon: string;
  folder: 'projects' | 'skills' | 'certs';
}> = [
  { label: 'Data', icon: chipCodeSvg, folder: 'skills' },
  { label: 'Web Dev', icon: chipProductSvg, folder: 'projects' },
  { label: 'ML & AI', icon: chipMlSvg, folder: 'projects' },
  { label: 'SIJA', icon: chipTechSvg, folder: 'certs' },
];

const FLAME_COLORS = ['#ff6b35', '#ff9f1c', '#ec4899', '#fb7185', '#facc15'];
const COPY_COLORS = ['#ec4899', '#f472b6', '#f9a8d4', '#c82882'];

export function Hero({
  heroImageUrl = AYSKA_PROFILE.photoUrl,
  heroImageAlt = 'Foto Ayska Eveline Ikbar, siswi SMK Telkom Sidoarjo',
  mediaReady = true,
  onSelectCategory,
  onCopyEmail,
  onShowToast,
}: HeroProps) {
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [showGreeting, setShowGreeting] = useState(false);
  const [pressedKey, setPressedKey] = useState<'copy' | 'paste' | null>(null);
  const [copyParticles, setCopyParticles] = useState<BurstParticle[]>([]);
  const [flameParticles, setFlameParticles] = useState<BurstParticle[]>([]);
  const [avatarParticles, setAvatarParticles] = useState<BurstParticle[]>([]);
  const [avatarHovered, setAvatarHovered] = useState(false);
  const [avatarTilt, setAvatarTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [avatarTapPulse, setAvatarTapPulse] = useState(0);
  const [copyBadgeId, setCopyBadgeId] = useState(0);
  const particleIdRef = useRef(0);

  const spawnAvatarBurst = () => {
    const batch: BurstParticle[] = Array.from({ length: 10 }, (_, i) => {
      const angle = (i / 10) * Math.PI * 2 + (Math.random() * 0.4 - 0.2);
      const radius = 115 + Math.random() * 55;
      return {
        id: ++particleIdRef.current,
        dx: Math.cos(angle) * radius,
        dy: Math.sin(angle) * radius - 18,
        rotate: Math.random() * 60 - 30,
        scale: 0.9 + Math.random() * 0.55,
        kind: i % 2 === 0 ? 'mini-copy' : 'spark',
        color: COPY_COLORS[i % COPY_COLORS.length],
      };
    });

    setAvatarParticles((prev) => [...prev, ...batch]);
    const ids = new Set(batch.map((p) => p.id));
    window.setTimeout(() => {
      setAvatarParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 950);
  };

  const spawnCopyBurst = () => {
    const batch: BurstParticle[] = Array.from({ length: 7 }, (_, i) => {
      const spread = (i - 3) * 18 + (Math.random() * 10 - 5);
      return {
        id: ++particleIdRef.current,
        dx: spread,
        dy: -(46 + Math.random() * 44),
        rotate: Math.random() * 50 - 25,
        scale: 0.75 + Math.random() * 0.45,
        kind: i % 2 === 0 ? 'spark' : 'mini-copy',
        color: COPY_COLORS[i % COPY_COLORS.length],
      };
    });

    setCopyParticles((prev) => [...prev, ...batch]);
    setCopyBadgeId((n) => n + 1);

    const ids = new Set(batch.map((p) => p.id));
    window.setTimeout(() => {
      setCopyParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 900);
  };

  const spawnFlameBurst = () => {
    const batch: BurstParticle[] = Array.from({ length: 10 }, (_, i) => {
      const spread = (i - 4.5) * 17 + (Math.random() * 14 - 7);
      return {
        id: ++particleIdRef.current,
        dx: spread,
        dy: -(56 + Math.random() * 64),
        rotate: Math.random() * 36 - 18,
        scale: 0.75 + Math.random() * 0.6,
        kind: i % 3 === 0 ? 'spark' : 'flame',
        color: FLAME_COLORS[i % FLAME_COLORS.length],
      };
    });

    setFlameParticles((prev) => [...prev, ...batch]);

    const ids = new Set(batch.map((p) => p.id));
    window.setTimeout(() => {
      setFlameParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 950);
  };

  const handleAvatarTap = () => {
    const next = (greetingIndex + 1) % AVATAR_GREETINGS.length;
    setGreetingIndex(next);
    setShowGreeting(true);
    setAvatarTapPulse((n) => n + 1);
    spawnAvatarBurst();
    onShowToast(AVATAR_GREETINGS[next]);
  };

  const handleAvatarPointerMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setAvatarTilt({
      rotateX: -relY * 14,
      rotateY: relX * 14,
    });
  };

  const handleAvatarPointerLeave = () => {
    setAvatarHovered(false);
    setAvatarTilt({ rotateX: 0, rotateY: 0 });
  };

  const triggerCopyKey = () => {
    setPressedKey('copy');
    onCopyEmail();
    spawnCopyBurst();
    window.setTimeout(() => setPressedKey(null), 220);
  };

  const triggerPasteKey = () => {
    setPressedKey('paste');
    spawnFlameBurst();
    window.setTimeout(() => setPressedKey(null), 220);
  };

  // Keyboard shortcut: Cmd/Ctrl + Shift + C triggers copy keycap + copies email
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setPressedKey('copy');
        onCopyEmail();
        spawnCopyBurst();
        window.setTimeout(() => setPressedKey(null), 220);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCopyEmail]);

  return (
    <section
      id="home"
      className="relative z-10 w-full px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-20"
    >
      {/* Subtle circular grid vignette behind hero matching node 1:40 */}
      <div
        aria-hidden="true"
        className="canvas-grid-vignette pointer-events-none absolute top-[-64px] left-1/2 h-[540px] w-[540px] -translate-x-1/2 rounded-full opacity-75 sm:h-[690px] sm:w-[690px]"
      />

      <div className="relative mx-auto flex w-full max-w-[1050px] flex-col gap-10 sm:gap-12">
        {/* Main 2-column Hero Row matching node 1:47 */}
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(260px,330px)_1fr] lg:grid-cols-[370px_1fr] lg:gap-14">
          {/* Left: Enlarged playful interactive sticker portrait of Ayska */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.08 }}
            className="flex flex-col items-center md:items-start"
          >
            <div className="relative" style={{ perspective: '900px' }}>
              {/* Soft blush-tinted ground shadow under sticker */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-1/2 h-16 w-56 -translate-x-1/2 rounded-full bg-[#ec4899]/20 blur-2xl"
              />

              {/* Cute radial heart & sparkle burst particles on click */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 z-30"
              >
                <AnimatePresence>
                  {avatarParticles.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ opacity: 1, x: 0, y: 0, scale: 0.35, rotate: 0 }}
                      animate={{
                        opacity: [1, 1, 0],
                        x: p.dx,
                        y: p.dy,
                        scale: [0.35, p.scale * 1.15, p.scale * 0.55],
                        rotate: p.rotate,
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute top-0 left-0"
                    >
                      {p.kind === 'mini-copy' ? (
                        <CuteHeartSvg color={p.color} />
                      ) : (
                        <CuteSparkSvg color={p.color} />
                      )}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>

              {/* Cute corner sticker top-left: pink heart pill */}
              <motion.span
                aria-hidden="true"
                animate={
                  avatarHovered
                    ? { scale: 1.18, rotate: -14, x: -4, y: -4 }
                    : { scale: 1, rotate: -8, x: 0, y: 0 }
                }
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="pointer-events-none absolute -top-3 -left-3 z-20 flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-white bg-[#fce7f3] shadow-[0_6px_14px_rgba(236,72,153,0.22)]"
              >
                <CuteHeartSvg color="#ec4899" />
              </motion.span>

              {/* Cute corner sticker bottom-right: pink sparkle badge */}
              <motion.span
                aria-hidden="true"
                animate={
                  avatarHovered
                    ? { scale: 1.18, rotate: 24, x: 4, y: 4 }
                    : { scale: 1, rotate: 10, x: 0, y: 0 }
                }
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="pointer-events-none absolute -right-2.5 -bottom-2.5 z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#fdf2f8] shadow-[0_6px_14px_rgba(236,72,153,0.22)]"
              >
                <CuteSparkSvg color="#ec4899" />
              </motion.span>

              {/* Interactive Enlarged Portrait Sticker Card */}
              <motion.button
                type="button"
                onClick={handleAvatarTap}
                onMouseEnter={() => setAvatarHovered(true)}
                onMouseMove={handleAvatarPointerMove}
                onMouseLeave={handleAvatarPointerLeave}
                animate={{
                  rotate: avatarHovered ? -1.5 : -5,
                  rotateX: avatarTilt.rotateX,
                  rotateY: avatarTilt.rotateY,
                  y: avatarHovered ? -6 : 0,
                  scale: avatarHovered ? 1.03 : 1,
                }}
                whileTap={{ scale: 0.93, rotate: -9 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                aria-label="Klik foto Ayska Eveline untuk animasi lucu dan menyapa"
                className="group relative block h-[250px] w-[250px] cursor-pointer overflow-hidden rounded-[34px] border-[7px] border-white bg-[#fdf2f8] shadow-[0_20px_42px_rgba(236,72,153,0.16),0_8px_20px_rgba(0,0,0,0.1)] sm:h-[285px] sm:w-[285px] lg:h-[310px] lg:w-[310px]"
              >
                {mediaReady ? (
                  <motion.img
                    key={heroImageUrl}
                    src={heroImageUrl}
                    alt={heroImageAlt}
                    onError={(e) => {
                      e.currentTarget.src = AYSKA_PROFILE.photoUrl;
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, scale: avatarHovered ? 1.06 : 1 }}
                    transition={{
                      opacity: { duration: 0.22 },
                      scale: { type: 'spring', stiffness: 260, damping: 20 },
                    }}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="h-full w-full animate-pulse bg-[#fce7f3]"
                  />
                )}

                {/* Soft glossy shine sweep on hover */}
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    x: avatarHovered ? '140%' : '-140%',
                    opacity: avatarHovered ? [0, 0.55, 0] : 0,
                  }}
                  transition={{ duration: 0.75, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                />
              </motion.button>

              {/* Floating Animated Greeting Bubble */}
              <AnimatePresence mode="wait">
                {showGreeting && (
                  <motion.div
                    key={`${greetingIndex}-${avatarTapPulse}`}
                    initial={{ opacity: 0, y: 10, scale: 0.85, rotate: -4 }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 2 }}
                    exit={{ opacity: 0, y: -6, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                    className="pointer-events-none absolute -top-5 right-0 z-30 rounded-full border border-[#f9a8d4] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#c82882] shadow-[0_6px_16px_rgba(236,72,153,0.18)] whitespace-nowrap"
                  >
                    {AVATAR_GREETINGS[greetingIndex]}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Right: Bold Display Headline with Figma Selection Box & Ayska Cursor Tag (node 1:54) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center md:items-start md:text-left"
          >
            <h1 className="font-sans text-[clamp(2.65rem,7.2vw,5rem)] font-semibold leading-[0.96] tracking-[-0.065em] text-[#111111]">
              <span className="block">Here for the</span>

              {/* Tilted Figma-selected highlight word + floating pink Ayska cursor pill */}
              <span className="relative my-2 inline-block -rotate-2 border-[1.6px] border-[#ec4899] bg-[#fdf2f8]/80 px-2.5 py-0.5 text-[#ec4899] sm:my-2.5 sm:px-3.5">
                human
                {/* 4 white corner handles */}
                <span
                  aria-hidden="true"
                  className="absolute -top-[5.5px] -left-[5.5px] h-[10px] w-[10px] border-[1.6px] border-[#ec4899] bg-white"
                />
                <span
                  aria-hidden="true"
                  className="absolute -top-[5.5px] -right-[5.5px] h-[10px] w-[10px] border-[1.6px] border-[#ec4899] bg-white"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[5.5px] -left-[5.5px] h-[10px] w-[10px] border-[1.6px] border-[#ec4899] bg-white"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-[5.5px] -bottom-[5.5px] h-[10px] w-[10px] border-[1.6px] border-[#ec4899] bg-white"
                />

                {/* Figma Multiplayer Cursor Tag ("Ayska") */}
                <motion.span
                  aria-hidden="true"
                  animate={{ y: [0, -3, 0] }}
                  transition={{
                    duration: 3.4,
                    repeat: 2,
                    ease: 'easeInOut',
                  }}
                  className="absolute -right-[78px] -bottom-[22px] z-20 inline-flex items-center sm:-right-[92px] sm:-bottom-[24px]"
                >
                  <img
                    src={cursorBlueSvg}
                    alt=""
                    className="-mr-1.5 -mt-3 h-[22px] w-[22px] -rotate-22"
                  />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f472b6] py-1 pr-3 pl-1 shadow-[0_4px_12px_rgba(236,72,153,0.34)]">
                    {mediaReady ? (
                      <img
                        src={heroImageUrl}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.src = AYSKA_PROFILE.photoUrl;
                        }}
                        className="h-6 w-6 rounded-full border border-white object-cover object-top"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-6 w-6 rounded-full border border-white bg-[#fce7f3]"
                      />
                    )}
                    <span className="font-sans text-[13px] font-extrabold leading-none tracking-normal text-[#18181b]">
                      {AYSKA_PROFILE.shortName}
                    </span>
                  </span>
                </motion.span>
              </span>

              <span className="block pt-1">side of AI &amp; Web.</span>
            </h1>

            <p className="mt-5 max-w-[520px] text-[15px] font-medium leading-relaxed text-[#52525c] sm:text-[16px]">
              {AYSKA_PROFILE.fullName}, siswi {AYSKA_PROFILE.school} ({AYSKA_PROFILE.track}).
              Fokus pada Data Science, Machine Learning, dan Web Development.
            </p>
          </motion.div>
        </div>

        {/* Bottom row: 4 asymmetric sticker chips (left) + 3D Mechanical Keycaps (right) matching node 1:76 */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="flex flex-col items-center justify-between gap-6 pt-2 sm:flex-row sm:items-end"
        >
          {/* 4 Category Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            {HERO_CHIPS.map((chip) => (
              <motion.button
                key={chip.label}
                type="button"
                onClick={() => onSelectCategory(chip.folder)}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-tl-[8px] rounded-tr-[16px] rounded-br-[9px] rounded-bl-[14px] border border-[#deded9] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#111111] shadow-[0_6px_12px_rgba(0,0,0,0.08)] transition-colors hover:border-[#ec4899]/60 hover:text-[#c82882]"
              >
                <img src={chip.icon} alt="" aria-hidden="true" className="h-[15px] w-[15px]" />
                <span>{chip.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Tactile 3D Mechanical Keycaps: ⌘ + C (Copy email + cute pop) & ⌘ + V (Cute flame burst!) */}
          <div className="flex items-end gap-5">
            {/* ⌘ + C tilted -6deg */}
            <div className="relative">
              {/* Floating Copy Burst Particles */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 z-30 -translate-x-1/2"
              >
                <AnimatePresence>
                  {copyBadgeId > 0 && (
                    <motion.span
                      key={`copied-${copyBadgeId}`}
                      initial={{ opacity: 0, y: 4, scale: 0.7 }}
                      animate={{ opacity: [0, 1, 1, 0], y: -38, scale: [0.7, 1.06, 1] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.85, ease: 'easeOut' }}
                      className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full border border-[#f9a8d4] bg-[#fdf2f8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#c82882] shadow-xs whitespace-nowrap"
                    >
                      Copied!
                    </motion.span>
                  )}
                  {copyParticles.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                      animate={{
                        opacity: [1, 1, 0],
                        x: p.dx,
                        y: p.dy,
                        scale: [0.4, p.scale, p.scale * 0.6],
                        rotate: p.rotate,
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute top-0 left-0"
                    >
                      {p.kind === 'mini-copy' ? (
                        <CuteHeartSvg color={p.color} />
                      ) : (
                        <CuteSparkSvg color={p.color} />
                      )}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={triggerCopyKey}
                aria-label="Salin alamat email Ayska"
                title="Klik untuk salin email Ayska"
                className="group flex -rotate-6 cursor-pointer items-center gap-1.5 rounded-xl p-1 transition-transform hover:-rotate-3"
              >
                <Keycap symbol="⌘" pressed={pressedKey === 'copy'} large />
                <span className="font-mono text-[12px] font-bold text-[#66666e]" aria-hidden="true">
                  +
                </span>
                <Keycap symbol="C" pressed={pressedKey === 'copy'} />
              </button>
            </div>

            {/* ⌘ + V tilted +6deg: Cute Flame Burst Effect (no section jump!) */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 z-30 -translate-x-1/2"
              >
                <AnimatePresence>
                  {flameParticles.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ opacity: 1, x: 0, y: 4, scale: 0.35, rotate: 0 }}
                      animate={{
                        opacity: [1, 1, 0],
                        x: p.dx,
                        y: p.dy,
                        scale: [0.35, p.scale * 1.15, p.scale * 0.55],
                        rotate: p.rotate,
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute top-0 left-0"
                    >
                      {p.kind === 'flame' ? (
                        <CuteFlameSvg color={p.color} />
                      ) : (
                        <CuteSparkSvg color={p.color} />
                      )}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={triggerPasteKey}
                aria-label="Klik tombol ⌘+V untuk memunculkan efek api lucu"
                title="Klik untuk efek api lucu"
                className="group flex rotate-6 cursor-pointer items-center gap-1.5 rounded-xl p-1 transition-transform hover:rotate-3"
              >
                <Keycap symbol="⌘" pressed={pressedKey === 'paste'} large />
                <span className="font-mono text-[12px] font-bold text-[#66666e]" aria-hidden="true">
                  +
                </span>
                <Keycap symbol="V" pressed={pressedKey === 'paste'} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function CuteFlameSvg({ color }: { color: string }) {
  return (
    <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
      <path
        d="M12.5 2C14.8 6.4 20 9.6 20 16.2C20 21.3 16.4 25.5 12 25.5C7.6 25.5 4 21.3 4 16.2C4 12.6 5.9 9.7 8 7.6C8.1 10.1 9.5 11.4 10.4 11.6C9.5 8.1 10.6 4.7 12.5 2Z"
        fill={color}
      />
      <path
        d="M12 11.5C13.6 13.8 15.8 15.6 15.8 18.8C15.8 21.4 14.1 23.3 12 23.3C9.9 23.3 8.2 21.4 8.2 18.8C8.2 16.6 9.8 14.3 12 11.5Z"
        fill="#FFF3B0"
      />
      <circle cx="10.2" cy="18.6" r="1.1" fill="#18181B" />
      <circle cx="13.8" cy="18.6" r="1.1" fill="#18181B" />
      <path
        d="M10.9 20.6C11.4 21.2 12.6 21.2 13.1 20.6"
        stroke="#18181B"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CuteSparkSvg({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 1L9.8 6.2L15 8L9.8 9.8L8 15L6.2 9.8L1 8L6.2 6.2L8 1Z"
        fill={color}
      />
    </svg>
  );
}

function CuteHeartSvg({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 13.8C7.6 13.5 2 9.8 2 5.6C2 3.5 3.6 2 5.5 2C6.7 2 7.5 2.6 8 3.4C8.5 2.6 9.3 2 10.5 2C12.4 2 14 3.5 14 5.6C14 9.8 8.4 13.5 8 13.8Z"
        fill={color}
      />
    </svg>
  );
}

function Keycap({
  symbol,
  pressed,
  large,
}: {
  symbol: string;
  pressed: boolean;
  large?: boolean;
}) {
  return (
    <span
      className={`inline-flex rounded-[13px] border border-[#bdbdb7] bg-[#d9d9d4] p-[4px] transition-all duration-150 ${
        pressed
          ? 'translate-y-[4px] shadow-[0_1px_0_0_#b5b5ae,0_2px_6px_rgba(0,0,0,0.12)]'
          : 'shadow-[0_5px_0_0_#b5b5ae,0_10px_20px_rgba(0,0,0,0.12)] group-hover:translate-y-[1px] group-active:translate-y-[4px] group-active:shadow-[0_1px_0_0_#b5b5ae]'
      }`}
    >
      <span className="relative flex h-[40px] w-[40px] items-center justify-center rounded-[9px] border border-white bg-gradient-to-b from-white to-[#f4f4f5] shadow-[inset_0_-2px_0_0_rgba(0,0,0,0.08)]">
        <span
          className={`font-mono font-bold text-[#18181b] ${
            large ? 'text-[20px] leading-none' : 'text-[16px] leading-none'
          }`}
        >
          {symbol}
        </span>
      </span>
    </span>
  );
}
