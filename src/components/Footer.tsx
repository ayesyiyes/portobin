import { AYSKA_PROFILE } from '../data/ayska';
import iconInstagramSvg from '../assets/figma/icon-instagram.svg';
import iconLinkedinSvg from '../assets/figma/icon-linkedin.svg';
import iconPhoneSvg from '../assets/figma/icon-phone.svg';
import iconMailSvg from '../assets/figma/icon-mail.svg';

export function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-[#e4e4e7] bg-white px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto flex w-full max-w-[1050px] flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
        {/* Left: CTA + Copyable Email Pill matching node 1:477 */}
        <div className="flex flex-col items-start">
          <h3 className="text-[20px] font-bold leading-7 tracking-[-0.5px] text-[#18181b]">
            Let&apos;s build something together
          </h3>
          <p className="pt-1 text-[14px] font-medium leading-5 text-[#66666e]">
            Terbuka untuk kolaborasi Data Science, Machine Learning, &amp; Web Development.
          </p>
        </div>

        {/* Right: Verified Social Circle Icons + Tilted Caveat Signature matching node 1:492 */}
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="flex items-center gap-3">
            <a
              href={AYSKA_PROFILE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Ayska Eveline (@4ysell__111)"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e4e4e7] bg-white transition-colors hover:border-[#ec4899] hover:bg-[#fdf2f8]"
            >
              <img src={iconInstagramSvg} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
            </a>
            <a
              href={AYSKA_PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Ayska Eveline"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e4e4e7] bg-white transition-colors hover:border-[#ec4899] hover:bg-[#fdf2f8]"
            >
              <img src={iconLinkedinSvg} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
            </a>
            <a
              href={AYSKA_PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Ayska Eveline"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e4e4e7] bg-white transition-colors hover:border-[#ec4899] hover:bg-[#fdf2f8]"
            >
              <img src={iconPhoneSvg} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
            </a>
            <a
              href={`mailto:${AYSKA_PROFILE.email}`}
              aria-label="Kirim email ke Ayska Eveline"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e4e4e7] bg-white transition-colors hover:border-[#ec4899] hover:bg-[#fdf2f8]"
            >
              <img src={iconMailSvg} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
            </a>
          </div>

          <p className="-rotate-2 font-hand text-[18px] font-bold leading-6 text-[#ec4899]">
            Ayska Eveline
          </p>
        </div>
      </div>
    </footer>
  );
}
