import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DEFAULT_SKILL_GROUPS,
  type SkillItem,
  type SkillLevel,
} from '../../types/portfolio';

interface SkillFormModalProps {
  open: boolean;
  editingItem: SkillItem | null;
  existingGroups: string[];
  onClose: () => void;
  onSaved: (skills: SkillItem[], message: string) => void;
  onAuthExpired: () => void;
}

const LEVELS: SkillLevel[] = ['Basic', 'Intermediate', 'Advanced'];

export function SkillFormModal({
  open,
  editingItem,
  existingGroups,
  onClose,
  onSaved,
  onAuthExpired,
}: SkillFormModalProps) {
  const [name, setName] = useState('');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [group, setGroup] = useState('Web Development');
  const [description, setDescription] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestedGroups = Array.from(
    new Set([...DEFAULT_SKILL_GROUPS, ...existingGroups])
  );

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingItem) {
      setName(editingItem.name);
      setLevel(editingItem.level);
      setGroup(editingItem.group);
      setDescription(editingItem.description || '');
      setIsPublished(editingItem.isPublished);
    } else {
      setName('');
      setLevel('Intermediate');
      setGroup('Web Development');
      setDescription('');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch('/api/admin/skills', {
        method: editingItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          id: editingItem?.id,
          name: name.trim(),
          level,
          group: group.trim(),
          description: description.trim(),
          isPublished,
        }),
      });

      if (res.status === 401) {
        onAuthExpired();
        setError('Sesi login berakhir. Silakan masuk kembali.');
        return;
      }

      const data = (await res.json()) as { skills?: SkillItem[]; error?: string };
      if (!res.ok || !data.skills) {
        throw new Error(data.error || 'Gagal menyimpan keahlian.');
      }

      onSaved(
        data.skills,
        editingItem
          ? 'Perubahan keahlian berhasil disimpan.'
          : 'Keahlian baru berhasil ditambahkan.'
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
          aria-labelledby="skill-form-title"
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
            className="flex max-h-[90dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.26)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#fafafa] px-5 py-4">
              <div>
                <h2
                  id="skill-form-title"
                  className="text-[17px] font-extrabold tracking-[-0.4px] text-[#18181b]"
                >
                  {editingItem ? 'Edit Keahlian (Skill)' : 'Tambah Keahlian Baru'}
                </h2>
                <p className="text-[12px] font-medium text-[#52525c]">
                  Skill yang tayang akan muncul di halaman Skills &amp; Stack.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={onClose}
                aria-label="Tutup form keahlian"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white text-[15px] font-bold text-[#18181b] hover:bg-[#18181b] hover:text-white disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                <div>
                  <label
                    htmlFor="skill-name"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Nama Keahlian / Tech Stack *
                  </label>
                  <input
                    id="skill-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: React & TypeScript, Laravel, Python"
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="skill-level"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Tingkat Kemahiran *
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        className={`min-h-[44px] cursor-pointer rounded-[12px] border text-[13px] font-bold transition-colors ${
                          level === lvl
                            ? 'border-[#c82882] bg-[#fdf2f8] text-[#c82882]'
                            : 'border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="skill-group"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Kategori Keahlian *
                  </label>
                  <input
                    id="skill-group"
                    type="text"
                    required
                    maxLength={60}
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                    placeholder="Pilih di bawah atau ketik kategori baru"
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {suggestedGroups.map((grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setGroup(grp)}
                        className={`min-h-[34px] cursor-pointer rounded-full px-3 text-[12px] font-bold transition-colors ${
                          group === grp
                            ? 'bg-[#18181b] text-white'
                            : 'border border-[#e4e4e7] bg-[#fafafa] text-[#52525c] hover:border-[#c82882] hover:text-[#c82882]'
                        }`}
                      >
                        {grp}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="skill-desc"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Catatan / Deskripsi Singkat (Opsional)
                    </label>
                    <span className="font-mono text-[11px] text-[#52525c]">
                      {description.length}/320
                    </span>
                  </div>
                  <textarea
                    id="skill-desc"
                    rows={3}
                    maxLength={320}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan cara atau proyek tempat kamu memakai keahlian ini..."
                    className="mt-1.5 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[14px] border border-[#e4e4e7] bg-white px-4 py-3.5">
                  <div>
                    <span className="block text-[13px] font-bold text-[#18181b]">
                      Tampilkan di Website Publik
                    </span>
                    <span className="text-[12px] text-[#52525c]">
                      Matikan jika ingin menyembunyikan sebagai Draft.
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
                      : 'Simpan Keahlian'}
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
