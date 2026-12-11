import { motion } from 'framer-motion';
import { AYSKA_PROFILE, DEFAULT_PROFILE } from '../data/ayska';
import type { ProfileConfig } from '../types/portfolio';
import iconUserSvg from '../assets/figma/icon-user.svg';
import cursorBlueSmSvg from '../assets/figma/cursor-blue-sm.svg';

interface AboutSectionProps {
  profile?: ProfileConfig;
  aboutImageUrl?: string;
  aboutImageAlt?: string;
  aboutCaption?: string;
  mediaReady?: boolean;
}

export function AboutSection({
  profile = DEFAULT_PROFILE,
  aboutImageUrl = AYSKA_PROFILE.photoUrl,
  aboutImageAlt = 'Potret Ayska Eveline Ikbar',
  aboutCaption = 'Ayska Eveline · SIJA',
  mediaReady = true,
}: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative z-10 w-full px-5 py-16 sm:px-8 sm:py-24"
    >
      {/* Subtle canvas grid vignette matching node 1:375 */}
      <div
        aria-hidden="true"
        className="canvas-grid-vignette pointer-events-none absolute top-14 left-1/2 h-[650px] w-[950px] -translate-x-1/2 rounded-full opacity-60"
      />

      <div className="relative mx-auto flex w-full max-w-[1050px] flex-col">
        {/* Section Header matching node 1:377 */}
        <div className="flex items-start gap-3.5">
          <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[16px] border border-[#e4e4e7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <img src={iconUserSvg} alt="" aria-hidden="true" className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-[26px] font-bold leading-[34px] tracking-[-0.75px] text-[#18181b] sm:text-[30px] sm:leading-[36px]">
              About
            </h2>
            <p className="pt-1 text-[14px] font-medium leading-5 text-[#66666e]">
              a small note from behind the screen
            </p>
          </div>
        </div>

        {/* 2-Column About Content matching node 1:388 */}
        <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-[400px_1fr] lg:gap-16">
          {/* Left Column: Polaroid Portrait + Quick Facts Card filling exact Figma 340px slot (node 1:389) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="mx-auto flex w-full max-w-[340px] flex-col gap-5"
          >
            {/* Tilted Polaroid Portrait */}
            <motion.figure
              whileHover={{ rotate: 0, y: -4 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="-rotate-2 rounded-[22px] border border-[#e4e4e7] bg-white p-3.5 pb-5 shadow-[0_16px_38px_rgba(0,0,0,0.08)]"
            >
              <div className="aspect-[4/4.6] w-full overflow-hidden rounded-[14px] bg-[#fdf2f8]">
                {mediaReady ? (
                  <img
                    src={aboutImageUrl}
                    alt={aboutImageAlt}
                    onError={(e) => {
                      e.currentTarget.src = AYSKA_PROFILE.photoUrl;
                    }}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="h-full w-full animate-pulse bg-[#fce7f3]"
                  />
                )}
              </div>
              <figcaption className="mt-3.5 flex items-center justify-between px-1">
                <span className="font-hand text-[20px] font-bold text-[#18181b]">
                  {aboutCaption}
                </span>
              </figcaption>
            </motion.figure>

            {/* Quick Facts Card matching node 1:391 */}
            <div className="rotate-1 rounded-[18px] border border-[#deded9] bg-[#f7f7f5] p-4 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
              <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-[12px]">
                <div>
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.6px] text-[#66666e]">
                    Sekolah
                  </dt>
                  <dd className="mt-0.5 font-bold text-[#18181b]">{profile.school}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.6px] text-[#66666e]">
                    Bahasa
                  </dt>
                  <dd className="mt-0.5 font-bold text-[#18181b]">{profile.languages}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.6px] text-[#66666e]">
                    Domisili
                  </dt>
                  <dd className="mt-0.5 font-bold text-[#18181b]">{profile.city}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.6px] text-[#66666e]">
                    Peran 2026
                  </dt>
                  <dd className="mt-0.5 font-bold text-[#18181b]">{profile.currentRole2026}</dd>
                </div>
              </dl>
            </div>
          </motion.div>

          {/* Right Column: Narrative Statement + Bio matching node 1:392 */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="flex flex-col items-start"
          >
            <p className="font-hand text-[19px] font-bold leading-6 text-[#ec4899]">
              not the final-final version of me...
            </p>

            {/* Bold statement with clean inline Figma Selection Box (fixes Figma export text overlap!) */}
            <h3 className="mt-3 text-[clamp(2rem,4.6vw,3rem)] font-extrabold leading-[1.18] tracking-[-1.2px] text-[#18181b]">
              Just here to make things{' '}
              <span className="relative mx-1 inline-block rounded-[4px] border-[1.6px] border-[#ec4899] bg-[#fdf2f8]/70 px-2 py-0.5 text-[#ec4899]">
                happen
                {/* 4 corner handles */}
                <span
                  aria-hidden="true"
                  className="absolute -top-[4.5px] -left-[4.5px] h-[8px] w-[8px] border-[1.6px] border-[#ec4899] bg-white"
                />
                <span
                  aria-hidden="true"
                  className="absolute -top-[4.5px] -right-[4.5px] h-[8px] w-[8px] border-[1.6px] border-[#ec4899] bg-white"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[4.5px] -left-[4.5px] h-[8px] w-[8px] border-[1.6px] border-[#ec4899] bg-white"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-[4.5px] -bottom-[4.5px] h-[8px] w-[8px] border-[1.6px] border-[#ec4899] bg-white"
                />
                {/* Mini Figma Cursor Pill ("Ayska") */}
                <span
                  aria-hidden="true"
                  className="absolute -right-[48px] -bottom-[20px] z-20 inline-flex items-center"
                >
                  <img
                    src={cursorBlueSmSvg}
                    alt=""
                    className="-mr-1 -mt-2 h-4 w-4 -rotate-28"
                  />
                  <span className="rounded-full bg-[#f472b6] px-2 py-[3px] font-sans text-[10px] font-bold leading-none tracking-normal text-[#18181b] shadow-xs">
                    {profile.shortName}
                  </span>
                </span>
              </span>
              . With data, web development, and room to keep growing.
            </h3>

            <p className="mt-7 text-[16px] font-medium leading-[1.68] text-[#52525c] sm:text-[18px]">
              {profile.aboutBio}
            </p>

            {/* Bottom-right Caveat scroll cue matching node 1:412 */}
            <a
              href="#contact"
              className="mt-8 self-end font-hand text-[19px] font-bold text-[#66666e] transition-colors hover:text-[#ec4899]"
            >
              and if you made it this far... scroll once more →
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
