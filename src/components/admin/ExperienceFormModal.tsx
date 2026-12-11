import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  EXPERIENCE_CARD_PRESETS,
  type ExperienceItem,
} from '../../types/portfolio';

interface ExperienceFormModalProps {
  open: boolean;
  editingItem: ExperienceItem | null;
  onClose: () => void;
  onSaved: (experiences: ExperienceItem[], message: string) => void;
  onAuthExpired: () => void;
}

export function ExperienceFormModal({
  open,
  editingItem,
  onClose,
  onSaved,
  onAuthExpired,
}: ExperienceFormModalProps) {
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [period, setPeriod] = useState('');
  const [shortPeriod, setShortPeriod] = useState('');
  const [location, setLocation] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [presetIndex, setPresetIndex] = useState(0);
  const [about, setAbout] = useState('');
  const [details, setDetails] = useState<string[]>(['']);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setTagInput('');
    if (editingItem) {
      setRole(editingItem.role);
      setOrganization(editingItem.organization);
      setPeriod(editingItem.period);
      setShortPeriod(editingItem.shortPeriod);
      setLocation(editingItem.location);
      setBadgeText(editingItem.badgeText);
      const idx = EXPERIENCE_CARD_PRESETS.findIndex((p) => p.cardBg === editingItem.cardBg);
      setPresetIndex(idx >= 0 ? idx : 0);
      setAbout(editingItem.about);
      setDetails(editingItem.details.length > 0 ? editingItem.details : ['']);
      setTags(editingItem.tags);
      setIsPublished(editingItem.isPublished);
    } else {
      setRole('');
      setOrganization('');
      setPeriod('');
      setShortPeriod('');
      setLocation('Sidoarjo, Jawa Timur');
      setBadgeText('');
      setPresetIndex(0);
      setAbout('');
      setDetails(['']);
      setTags([]);
      setIsPublished(true);
    }
  }, [open, editingItem]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, saving, onClose]);

  const addTagFromInput = () => {
    const parts = tagInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setTags((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (!next.includes(p) && next.length < 8) next.push(p);
      }
      return next;
    });
    setTagInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const preset = EXPERIENCE_CARD_PRESETS[presetIndex] || EXPERIENCE_CARD_PRESETS[0];
      const cleanedDetails = details.map((d) => d.trim()).filter(Boolean);
      const pendingTag = tagInput.trim();
      const finalTags =
        pendingTag && !tags.includes(pendingTag) ? [...tags, pendingTag] : tags;

      const res = await fetch('/api/admin/experiences', {
        method: editingItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          id: editingItem?.id,
          role: role.trim(),
          organization: organization.trim(),
          period: period.trim(),
          shortPeriod: shortPeriod.trim() || period.trim().slice(0, 16),
          location: location.trim() || 'Sidoarjo, Jawa Timur',
          badgeText:
            badgeText.trim().toUpperCase().slice(0, 4) ||
            organization.trim().slice(0, 2).toUpperCase(),
          cardBg: preset.cardBg,
          presetId: preset.id,
          about: about.trim(),
          details: cleanedDetails,
          tags: finalTags,
          isPublished,
        }),
      });

      if (res.status === 401) {
        onAuthExpired();
        setError('Sesi login berakhir. Silakan masuk kembali.');
        return;
      }

      const data = (await res.json()) as {
        experiences?: ExperienceItem[];
        error?: string;
      };
      if (!res.ok || !data.experiences) {
        throw new Error(data.error || 'Gagal menyimpan pengalaman.');
      }

      onSaved(
        data.experiences,
        editingItem
          ? 'Perubahan pengalaman berhasil disimpan.'
          : 'Pengalaman baru berhasil ditambahkan.'
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exp-form-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !saving && onClose()}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3 backdrop-blur-[3px] sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.26)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#fafafa] px-5 py-4">
              <div>
                <h2
                  id="exp-form-title"
                  className="text-[17px] font-extrabold tracking-[-0.4px] text-[#18181b]"
                >
                  {editingItem ? 'Edit Pengalaman & Timeline' : 'Tambah Pengalaman Baru'}
                </h2>
                <p className="text-[12px] font-medium text-[#52525c]">
                  Tampil di kartu sorotan Recent Experience &amp; slider Timeline.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={onClose}
                aria-label="Tutup form pengalaman"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white text-[15px] font-bold text-[#18181b] hover:bg-[#18181b] hover:text-white disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="exp-role"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Peran / Jabatan *
                    </label>
                    <input
                      id="exp-role"
                      type="text"
                      required
                      maxLength={120}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Contoh: Ketua OSIS / PKL Web Developer"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="exp-org"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Instansi / Organisasi *
                    </label>
                    <input
                      id="exp-org"
                      type="text"
                      required
                      maxLength={120}
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Contoh: SMK Telkom Sidoarjo"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="exp-period"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Periode *
                    </label>
                    <input
                      id="exp-period"
                      type="text"
                      required
                      maxLength={60}
                      value={period}
                      onChange={(e) => setPeriod(e.target.value)}
                      placeholder="2026 - SEKARANG"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="exp-short-period"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Label Singkat Timeline
                    </label>
                    <input
                      id="exp-short-period"
                      type="text"
                      maxLength={24}
                      value={shortPeriod}
                      onChange={(e) => setShortPeriod(e.target.value)}
                      placeholder="2026 - PRES"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="exp-badge"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Kode Badge (2-3 huruf)
                    </label>
                    <input
                      id="exp-badge"
                      type="text"
                      maxLength={4}
                      value={badgeText}
                      onChange={(e) => setBadgeText(e.target.value.toUpperCase())}
                      placeholder="OS / TS / PKL"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 font-mono text-[13px] font-bold uppercase text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="exp-location"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Lokasi / Keterangan
                  </label>
                  <input
                    id="exp-location"
                    type="text"
                    maxLength={100}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Sidoarjo, Jawa Timur"
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-[13px] font-bold text-[#18181b]">
                    Warna Kartu Sorotan (Pastel Pink)
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {EXPERIENCE_CARD_PRESETS.map((preset, idx) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setPresetIndex(idx)}
                        style={{ backgroundColor: preset.cardBg }}
                        className={`min-h-[40px] cursor-pointer rounded-full px-3.5 text-[12px] font-bold text-[#18181b] transition-all ${
                          presetIndex === idx
                            ? 'ring-2 ring-[#18181b] ring-offset-1'
                            : 'border border-[#e4e4e7]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="exp-about"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Ringkasan Pengalaman *
                  </label>
                  <textarea
                    id="exp-about"
                    required
                    rows={3}
                    maxLength={1000}
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    placeholder="Ceritakan tanggung jawab dan pengalaman utamamu di sini..."
                    className="mt-1.5 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                </div>

                {/* Details bullets */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#18181b]">
                      Poin Utama (tampil di modal View full details)
                    </span>
                    <button
                      type="button"
                      disabled={details.length >= 8}
                      onClick={() => setDetails((prev) => [...prev, ''])}
                      className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full border border-[#f9a8d4] bg-[#fdf2f8] px-3 text-[12px] font-bold text-[#c82882] hover:bg-[#fce7f3] disabled:opacity-40"
                    >
                      + Tambah Poin
                    </button>
                  </div>
                  <div className="mt-2 space-y-2">
                    {details.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) =>
                            setDetails((prev) =>
                              prev.map((v, i) => (i === idx ? e.target.value : v))
                            )
                          }
                          placeholder={`Poin ${idx + 1}...`}
                          className="h-11 flex-1 rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                        />
                        {details.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDetails((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label={`Hapus poin ${idx + 1}`}
                            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[13px] font-bold text-[#52525c] hover:border-[#fecdd3] hover:bg-[#fff1f2] hover:text-[#be123c]"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label
                    htmlFor="exp-tag-input"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Tags
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="exp-tag-input"
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          addTagFromInput();
                        }
                      }}
                      placeholder="Ketik tag lalu tekan Enter (misal: Leadership, Web Dev)"
                      className="h-11 flex-1 rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addTagFromInput}
                      className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[12px] border border-[#e4e4e7] bg-[#fafafa] px-4 text-[13px] font-bold text-[#18181b] hover:border-[#c82882] hover:text-[#c82882]"
                    >
                      Tambah
                    </button>
                  </div>
                  {tags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#f9a8d4] bg-[#fdf2f8] py-1 pr-2 pl-3 text-[12px] font-bold text-[#c82882]"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                            aria-label={`Hapus tag ${tag}`}
                            className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-[#c82882] hover:text-white"
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[14px] border border-[#e4e4e7] bg-white px-4 py-3.5">
                  <div>
                    <span className="block text-[13px] font-bold text-[#18181b]">
                      Tampilkan di Website Publik
                    </span>
                    <span className="text-[12px] text-[#52525c]">
                      Matikan untuk menyimpan sebagai Draft.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="h-5 w-5 cursor-pointer accent-[#c82882]"
                  />
                </label>

                {error && (
                  <div
                    role="alert"
                    className="rounded-[12px] border border-[#fecdd3] bg-[#fff1f2] px-4 py-3 text-[13px] font-semibold text-[#be123c]"
                  >
                    {error}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#e4e4e7] bg-[#fafafa] px-5 py-3.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={onClose}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white px-5 text-[13px] font-bold text-[#18181b] hover:bg-[#f4f4f5] disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#c82882] px-6 text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(200,40,130,0.24)] transition-colors hover:bg-[#ec4899] disabled:opacity-50"
                >
                  {saving
                    ? 'Menyimpan...'
                    : editingItem
                      ? 'Simpan Perubahan'
                      : 'Simpan Pengalaman'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
