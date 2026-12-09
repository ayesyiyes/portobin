import { useState } from 'react';
import { AYSKA_PROFILE } from '../data/ayska';
import iconCopySvg from '../assets/figma/icon-copy.svg';
import iconLinkedinSvg from '../assets/figma/icon-linkedin.svg';
import iconPhoneSvg from '../assets/figma/icon-phone.svg';
import iconMailSvg from '../assets/figma/icon-mail.svg';

interface FooterProps {
  onCopyEmail: () => void;
}

export function Footer({ onCopyEmail }: FooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyEmail();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className="relative z-10 w-full border-t border-[#e4e4e7] bg-white px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto flex w-full max-w-[1050px] flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
        {/* Left: CTA + Copyable Email Pill matching node 1:477 */}
        <div className="flex flex-col items-start">
          <h3 className="text-[20px] font-bold leading-7 tracking-[-0.5px] text-[#18181b]">
            Let&apos;s build something together
          </h3>
          <p className="pt-1 text-[14px] font-medium leading-5 text-[#66666e]">
            Terbuka untuk kolaborasi Data Science, Machine Learning, &amp; UI/UX Design.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#e4e4e7] bg-[#fafafa] py-1 pr-1 pl-4">
            <span className="text-[13px] font-semibold text-[#3f3f46]">
              {AYSKA_PROFILE.email}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#e4e4e7] bg-white px-3.5 text-[12px] font-bold text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:border-[#ec4899] hover:text-[#c82882]"
            >
              <img src={iconCopySvg} alt="" aria-hidden="true" className="h-[13px] w-[13px]" />
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Right: Verified Social Circle Icons + Tilted Caveat Signature matching node 1:492 */}
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="flex items-center gap-3">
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
