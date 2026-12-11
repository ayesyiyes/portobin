import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AYSKA_PROFILE, DEFAULT_PROFILE } from '../data/ayska';
import type { ProfileConfig } from '../types/portfolio';
import iconLinkedinSvg from '../assets/figma/icon-linkedin.svg';
import iconInstagramSvg from '../assets/figma/icon-instagram.svg';
import iconMailSvg from '../assets/figma/icon-mail.svg';
import iconCopySvg from '../assets/figma/icon-copy.svg';
import iconPhoneSvg from '../assets/figma/icon-phone.svg';

interface ContactSectionProps {
  profile?: ProfileConfig;
  heroImageUrl?: string;
  mediaReady?: boolean;
  onCopy: (value: string, label: string) => void;
}

const DODGE_BUBBLES = [
  "hover over me. what's the worst",
  'ups, hampir kena!',
  'terlalu lambat haha',
  'langsung kontak di sebelah aja →',
  'hehe gak kena lagi!',
  'oke, cek email atau WA ya!',
];

export function ContactSection({
  profile = DEFAULT_PROFILE,
  heroImageUrl = AYSKA_PROFILE.photoUrl,
  mediaReady = true,
  onCopy,
}: ContactSectionProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dodgeCount, setDodgeCount] = useState(0);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const dodgeAvatar = () => {
    const arena = arenaRef.current;
    const maxX = arena ? Math.min(130, arena.clientWidth * 0.27) : 110;
    const maxY = arena ? Math.min(115, arena.clientHeight * 0.25) : 95;

    // Pick a new quadrant noticeably away from the current offset
    let nextX = (Math.random() * 2 - 1) * maxX;
    let nextY = (Math.random() * 2 - 1) * maxY;
    if (Math.hypot(nextX - offset.x, nextY - offset.y) < 90) {
      nextX = offset.x > 0 ? -maxX * 0.85 : maxX * 0.85;
      nextY = offset.y > 0 ? -maxY * 0.75 : maxY * 0.75;
    }

    setOffset({ x: Math.round(nextX), y: Math.round(nextY) });
    setDodgeCount((c) => c + 1);
  };

  const resetArena = () => {
    setOffset({ x: 0, y: 0 });
    setDodgeCount(0);
  };

  const handleCopyField = (field: 'email' | 'phone', value: string, label: string) => {
    onCopy(value, label);
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((curr) => (curr === field ? null : curr));
    }, 1800);
  };

  const currentBubble = DODGE_BUBBLES[dodgeCount % DODGE_BUBBLES.length];

  return (
    <section
      id="contact"
      className="relative z-10 w-full px-5 py-16 sm:px-8 sm:py-24"
    >
      {/* Subtle canvas grid vignette matching node 1:414 */}
      <div
        aria-hidden="true"
        className="canvas-grid-vignette pointer-events-none absolute -top-10 left-1/2 h-[650px] w-[950px] -translate-x-1/2 rounded-full opacity-60"
      />

      <div className="relative mx-auto grid w-full max-w-[1050px] grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Left: Playful Interactive Catch-Me Avatar Playground matching node 1:416 */}
        <div
          ref={arenaRef}
          className="relative flex h-[340px] w-full items-center justify-center overflow-hidden rounded-[36px] border border-[#deded9] bg-[#f7f7f5] shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)] sm:h-[450px] sm:rounded-[40px]"
        >
          {/* Subtle grid texture inside playground matching node 1:417 */}
          <div
            aria-hidden="true"
            className="canvas-grid-vignette pointer-events-none absolute inset-0 opacity-45"
          />

          {/* Dodging Avatar + Speech Bubble */}
          <motion.div
            animate={{ x: offset.x, y: offset.y }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            onMouseEnter={dodgeAvatar}
            className="relative z-10 flex flex-col items-center"
          >
            {/* Speech Bubble matching node 1:419 */}
            <div className="relative mb-3 rounded-full border border-[#deded9] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#111111] shadow-[0_4px_8px_rgba(0,0,0,0.08)] whitespace-nowrap">
              <span>{currentBubble}</span>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r border-b border-[#deded9] bg-white"
              />
            </div>

            {/* Interactive Circular Avatar (also works via tap/click on mobile!) */}
            <button
              type="button"
              onClick={dodgeAvatar}
              aria-label="Avatar interaktif Ayska, ketuk untuk membuatnya berpindah"
              className="flex h-[96px] w-[96px] cursor-pointer items-center justify-center overflow-hidden rounded-full border-[1.8px] border-[#111111] bg-white p-[5px] shadow-[0_18px_28px_-6px_rgba(0,0,0,0.16)] transition-transform active:scale-95"
            >
              {mediaReady ? (
                <img
                  src={heroImageUrl}
                  alt="Avatar Ayska Eveline"
                  onError={(e) => {
                    e.currentTarget.src = AYSKA_PROFILE.photoUrl;
                  }}
                  className="h-full w-full rounded-full object-cover object-top"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="h-full w-full animate-pulse rounded-full bg-[#fce7f3]"
                />
              )}
            </button>
          </motion.div>

          {/* Subtle status bar at bottom of arena */}
          {dodgeCount > 0 && (
            <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between text-[12px] font-semibold text-[#5c5c56]">
              <span>Dodged: {dodgeCount}x</span>
              <button
                type="button"
                onClick={resetArena}
                className="min-h-[36px] cursor-pointer rounded-full border border-[#deded9] bg-white px-3 text-[12px] font-bold text-[#18181b] hover:border-[#18181b]"
              >
                Reset posisi
              </button>
            </div>
          )}
        </div>

        {/* Right: Contact Heading + Verified Contact Card matching node 1:424 */}
        <div className="flex flex-col items-start">
          <p className="font-hand text-[19px] font-bold leading-6 text-[#ec4899]">
            go on, move cursor over the avatar ←
          </p>

          {/* Large muted display heading with WCAG AA Large Text ratio (3.38:1) */}
          <h2 className="mt-1 text-[clamp(2.5rem,6vw,3.75rem)] font-black uppercase leading-[1] tracking-[-1.5px] text-[#8c8c85]">
            COULDN&apos;T CATCH ME?
          </h2>

          {/* Rose-pink CTA subheading (no em dash per R-02) */}
          <h3 className="mt-2 text-[26px] font-extrabold leading-9 text-[#ec4899] sm:text-[30px]">
            Find me here ✦
          </h3>

          {/* Rounded Warm Contact Card matching node 1:431 */}
          <div className="mt-5 w-full rounded-[24px] border border-[#deded9] bg-[#f7f7f5] p-5 sm:p-6">
            {/* Real verified social pills (Instagram, LinkedIn, WhatsApp, Email) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={profile.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#deded9] bg-white px-4 py-2 text-[13px] font-bold text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:border-[#ec4899] hover:text-[#c82882]"
              >
                <img src={iconInstagramSvg} alt="" aria-hidden="true" className="h-[15px] w-[15px]" />
                <span>Instagram</span>
              </a>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#deded9] bg-white px-4 py-2 text-[13px] font-bold text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:border-[#ec4899] hover:text-[#c82882]"
              >
                <img src={iconLinkedinSvg} alt="" aria-hidden="true" className="h-[15px] w-[15px]" />
                <span>LinkedIn</span>
              </a>

              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#deded9] bg-white px-4 py-2 text-[13px] font-bold text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:border-[#ec4899] hover:text-[#c82882]"
              >
                <img src={iconPhoneSvg} alt="" aria-hidden="true" className="h-[15px] w-[15px]" />
                <span>WhatsApp</span>
              </a>

              <a
                href={`mailto:${profile.email}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#deded9] bg-white px-4 py-2 text-[13px] font-bold text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:border-[#ec4899] hover:text-[#c82882]"
              >
                <img src={iconMailSvg} alt="" aria-hidden="true" className="h-[15px] w-[15px]" />
                <span>Email</span>
              </a>
            </div>

            {/* Dashed divider matching node 1:450 */}
            <hr className="my-4 border-t border-dashed border-[#deded9]" />

            {/* Copyable Email Row matching node 1:452 */}
            <div className="flex items-center justify-between gap-3 rounded-[16px] border border-[#deded9] bg-white px-4 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={iconMailSvg}
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                />
                <span className="truncate text-[14px] font-bold text-[#111111]">
                  {profile.email}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyField('email', profile.email, 'Email disalin ke clipboard')
                }
                aria-label="Salin alamat email Ayska"
                className="inline-flex h-11 min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 text-[12px] font-bold text-[#18181b] transition-colors hover:bg-[#f4f4f5]"
              >
                {copiedField === 'email' ? (
                  <span className="text-[#c82882]">Copied!</span>
                ) : (
                  <img src={iconCopySvg} alt="" aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Copyable Phone / WhatsApp Row matching node 1:464 */}
            <div className="mt-3 flex items-center justify-between gap-3 rounded-[16px] border border-[#deded9] bg-white px-4 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={iconPhoneSvg}
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                />
                <span className="truncate text-[14px] font-bold text-[#111111]">
                  {profile.phoneDisplay}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyField(
                    'phone',
                    profile.phoneRaw,
                    'Nomor telepon disalin ke clipboard'
                  )
                }
                aria-label="Salin nomor telepon Ayska"
                className="inline-flex h-11 min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 text-[12px] font-bold text-[#18181b] transition-colors hover:bg-[#f4f4f5]"
              >
                {copiedField === 'phone' ? (
                  <span className="text-[#c82882]">Copied!</span>
                ) : (
                  <img src={iconCopySvg} alt="" aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
