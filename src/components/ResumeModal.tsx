import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AYSKA_PROFILE,
  CERTIFICATIONS,
  PROJECTS,
  SKILLS,
  type CertificationItem,
  type ProjectItem,
} from '../data/ayska';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  heroImageUrl?: string;
  projects?: ProjectItem[];
  certifications?: CertificationItem[];
}

export function ResumeModal({
  open,
  onClose,
  heroImageUrl = AYSKA_PROFILE.photoUrl,
  projects = PROJECTS,
  certifications = CERTIFICATIONS,
}: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="print-resume-sheet flex max-h-[88dvh] w-full max-w-[740px] flex-col overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.22)]"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#f7f7f5] px-6 py-4">
              <div>
                <h2
                  id="resume-modal-title"
                  className="text-[18px] font-extrabold tracking-[-0.4px] text-[#18181b]"
                >
                  Resume: {AYSKA_PROFILE.fullName}
                </h2>
                <p className="text-[12px] font-medium text-[#66666e]">
                  {AYSKA_PROFILE.role} · {AYSKA_PROFILE.school}
                </p>
              </div>
              <div className="print-hide flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-[#c82882] px-4 text-[12px] font-bold text-white hover:bg-[#ec4899]"
                >
                  Cetak / Simpan PDF
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup ringkasan resume"
                  className="inline-flex min-h-[40px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white px-3 text-[13px] font-bold text-[#18181b] hover:bg-[#18181b] hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={heroImageUrl}
                  alt={AYSKA_PROFILE.fullName}
                  onError={(e) => {
                    e.currentTarget.src = AYSKA_PROFILE.photoUrl;
                  }}
                  className="h-20 w-20 rounded-2xl border border-[#e4e4e7] object-cover object-top"
                />
                <div className="text-[13px] leading-relaxed text-[#52525c]">
                  <p className="text-[16px] font-bold text-[#18181b]">{AYSKA_PROFILE.fullName}</p>
                  <p>{AYSKA_PROFILE.major} ({AYSKA_PROFILE.track})</p>
                  <p>
                    {AYSKA_PROFILE.email} · {AYSKA_PROFILE.phoneDisplay} · {AYSKA_PROFILE.city}
                  </p>
                  <p>Bahasa: {AYSKA_PROFILE.languages}</p>
                </div>
              </div>

              <section>
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[1px] text-[#66666e]">
                  Pendidikan
                </h3>
                <div className="mt-2 space-y-2 text-[14px]">
                  <div className="flex flex-wrap justify-between gap-2 rounded-xl border border-[#e4e4e7] p-3">
                    <div>
                      <p className="font-bold text-[#18181b]">SMK Telkom Sidoarjo</p>
                      <p className="text-[13px] text-[#52525c]">
                        Sistem Informasi Jaringan Aplikasi (SIJA), Peminatan AI Specialist
                      </p>
                    </div>
                    <span className="font-mono text-[12px] font-bold text-[#66666e]">
                      2024 - Sekarang
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 rounded-xl border border-[#e4e4e7] p-3">
                    <p className="font-bold text-[#18181b]">SMPN 3 Krian</p>
                    <span className="font-mono text-[12px] font-bold text-[#66666e]">
                      2021 - 2024
                    </span>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[1px] text-[#66666e]">
                  Proyek Utama
                </h3>
                <div className="mt-2 space-y-2.5">
                  {projects.map((p) => (
                    <div key={p.id} className="rounded-xl border border-[#e4e4e7] p-3.5">
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="text-[14px] font-bold text-[#18181b]">{p.title}</p>
                        <span className="font-mono text-[11px] font-bold text-[#66666e]">
                          {p.date}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#52525c]">{p.summary}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[1px] text-[#66666e]">
                  Keahlian
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SKILLS.map((s) => (
                    <span
                      key={s.name}
                      className="rounded-full border border-[#e4e4e7] bg-[#fafafa] px-3 py-1 text-[12px] font-semibold text-[#18181b]"
                    >
                      {s.name} ({s.level})
                    </span>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[1px] text-[#66666e]">
                  Sertifikasi, Prestasi &amp; Organisasi
                </h3>
                <ul className="mt-2 space-y-2 text-[13px] text-[#3f3f46]">
                  {certifications.map((c) => (
                    <li
                      key={c.id}
                      className="flex flex-wrap justify-between gap-2 border-b border-[#f4f4f5] pb-2 last:border-none"
                    >
                      <span>
                        <strong className="text-[#18181b]">{c.title}</strong> ({c.issuer})
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#66666e]">
                        {c.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
