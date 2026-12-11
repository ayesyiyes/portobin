import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  PROJECT_ACCENT_PRESETS,
  type ProjectCategory,
  type ProjectItem,
  type ProjectPreviewType,
} from '../../types/portfolio';
import { ImageUploadField } from './ImageUploadField';

interface ProjectFormModalProps {
  open: boolean;
  editingItem: ProjectItem | null;
  onClose: () => void;
  onSaved: (projects: ProjectItem[], message: string) => void;
  onAuthExpired: () => void;
}

const CATEGORIES: ProjectCategory[] = ['Web', 'ML', 'Data', 'Product', 'UI/UX'];
const PREVIEW_TYPES: Array<{ value: ProjectPreviewType; label: string }> = [
  { value: 'ml', label: 'Grafik Data / ML' },
  { value: 'food', label: 'Wireframe Aplikasi' },
  { value: 'batik', label: 'Palet Visual / Produk' },
];

export function ProjectFormModal({
  open,
  editingItem,
  onClose,
  onSaved,
  onAuthExpired,
}: ProjectFormModalProps) {
  const [title, setTitle] = useState('');
  const [shortTitle, setShortTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('ML');
  const [date, setDate] = useState('');
  const [summary, setSummary] = useState('');
  const [highlights, setHighlights] = useState<string[]>(['']);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageAlt, setImageAlt] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [accentIndex, setAccentIndex] = useState(0);
  const [previewType, setPreviewType] = useState<ProjectPreviewType>('ml');
  const [isPublished, setIsPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tempUploadsRef = useRef<string[]>([]);

  useEffect(() => {
    if (!open) return;
    tempUploadsRef.current = [];
    setError(null);
    setTagInput('');

    if (editingItem) {
      setTitle(editingItem.title);
      setShortTitle(editingItem.shortTitle);
      setCategory(editingItem.category);
      setDate(editingItem.date);
      setSummary(editingItem.summary);
      setHighlights(editingItem.highlights.length > 0 ? editingItem.highlights : ['']);
      setTags(editingItem.tags);
      setImageUrl(editingItem.imageUrl);
      setImageAlt(editingItem.imageAlt);
      setDemoUrl(editingItem.demoUrl || '');
      setRepoUrl(editingItem.repoUrl || '');
      setStatusNote(editingItem.statusNote || '');
      const presetIdx = PROJECT_ACCENT_PRESETS.findIndex(
        (p) => p.accentBg === editingItem.accentBg
      );
      setAccentIndex(presetIdx >= 0 ? presetIdx : 0);
      setPreviewType(editingItem.previewType || 'ml');
      setIsPublished(editingItem.isPublished);
    } else {
      setTitle('');
      setShortTitle('');
      setCategory('Web');
      setDate('');
      setSummary('');
      setHighlights(['']);
      setTags([]);
      setImageUrl(null);
      setImageAlt('');
      setDemoUrl('');
      setRepoUrl('');
      setStatusNote('');
      setAccentIndex(0);
      setPreviewType('ml');
      setIsPublished(true);
    }
  }, [open, editingItem]);

  const cleanupTempUploads = async (keepUrl: string | null) => {
    const toDelete = tempUploadsRef.current.filter((u) => u !== keepUrl);
    tempUploadsRef.current = [];
    await Promise.allSettled(
      toDelete.map((u) =>
        fetch(`/api/admin/upload?url=${encodeURIComponent(u)}`, {
          method: 'DELETE',
          credentials: 'same-origin',
        })
      )
    );
  };

  const handleCancel = () => {
    if (saving) return;
    void cleanupTempUploads(null);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        void cleanupTempUploads(null);
        onClose();
      }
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
        if (!next.includes(p) && next.length < 10) next.push(p);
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
      const preset = PROJECT_ACCENT_PRESETS[accentIndex] || PROJECT_ACCENT_PRESETS[0];
      const cleanedHighlights = highlights.map((h) => h.trim()).filter(Boolean);
      const pendingTag = tagInput.trim();
      const finalTags =
        pendingTag && !tags.includes(pendingTag) ? [...tags, pendingTag] : tags;

      const payload = {
        id: editingItem?.id,
        title: title.trim(),
        shortTitle: (shortTitle.trim() || title.trim().slice(0, 28)).slice(0, 40),
        category,
        date: date.trim(),
        summary: summary.trim(),
        highlights: cleanedHighlights,
        tags: finalTags,
        accentBg: preset.accentBg,
        accentColor: preset.accentColor,
        previewType,
        statusNote: statusNote.trim(),
        imageUrl,
        imageAlt: imageAlt.trim() || `Pratinjau proyek ${title.trim()}`,
        demoUrl: demoUrl.trim() || null,
        repoUrl: repoUrl.trim() || null,
        isPublished,
      };

      const res = await fetch('/api/admin/projects', {
        method: editingItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        onAuthExpired();
        setError('Sesi login berakhir. Silakan masuk kembali lalu simpan ulang.');
        return;
      }

      const data = (await res.json()) as { projects?: ProjectItem[]; error?: string };
      if (!res.ok || !data.projects) {
        throw new Error(data.error || 'Gagal menyimpan proyek.');
      }

      await cleanupTempUploads(imageUrl);
      onSaved(
        data.projects,
        editingItem ? 'Perubahan proyek berhasil disimpan.' : 'Proyek baru berhasil ditambahkan.'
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
          aria-labelledby="project-form-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleCancel}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3 backdrop-blur-[3px] sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90dvh] w-full max-w-[700px] flex-col overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.26)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#fafafa] px-5 py-4">
              <div>
                <h2
                  id="project-form-title"
                  className="text-[17px] font-extrabold tracking-[-0.4px] text-[#18181b]"
                >
                  {editingItem ? 'Edit Proyek' : 'Tambah Proyek Baru'}
                </h2>
                <p className="text-[12px] font-medium text-[#52525c]">
                  Proyek berstatus Tayang otomatis muncul di Folder 3D &amp; halaman Resume.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleCancel}
                aria-label="Tutup form proyek"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white text-[15px] font-bold text-[#18181b] hover:bg-[#18181b] hover:text-white disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                {/* Image Upload with Cropper */}
                <ImageUploadField
                  label="Gambar Cover Proyek (Opsional)"
                  helperText="Rasio 16:10"
                  folder="projects"
                  value={imageUrl}
                  onChange={setImageUrl}
                  onUploadedTempUrl={(u) => tempUploadsRef.current.push(u)}
                  onAuthExpired={onAuthExpired}
                  aspectPreviewClass="aspect-[16/10]"
                />

                {imageUrl && (
                  <div>
                    <label
                      htmlFor="proj-alt"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Deskripsi Alt Gambar
                    </label>
                    <input
                      id="proj-alt"
                      type="text"
                      value={imageAlt}
                      onChange={(e) => setImageAlt(e.target.value)}
                      placeholder="Contoh: Tampilan antarmuka aplikasi Tjapkoe Batik"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                )}

                {/* Title & Short Title */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="proj-title"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Judul Lengkap Proyek *
                    </label>
                    <input
                      id="proj-title"
                      type="text"
                      required
                      maxLength={140}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Fish Quality & Price Prediction"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="proj-short"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Judul Singkat (Kartu Folder)
                    </label>
                    <input
                      id="proj-short"
                      type="text"
                      maxLength={40}
                      value={shortTitle}
                      onChange={(e) => setShortTitle(e.target.value)}
                      placeholder="Otomatis dari judul jika kosong"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Category & Date */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="proj-category"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Kategori *
                    </label>
                    <select
                      id="proj-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] font-semibold text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="proj-date"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Tanggal / Periode *
                    </label>
                    <input
                      id="proj-date"
                      type="text"
                      required
                      maxLength={60}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      placeholder="Contoh: Mei 2026"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="proj-summary"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Ringkasan Proyek *
                    </label>
                    <span className="font-mono text-[11px] text-[#52525c]">
                      {summary.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="proj-summary"
                    required
                    rows={3}
                    maxLength={1000}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Jelaskan masalah yang diselesaikan, peran kamu, dan hasil utamanya..."
                    className="mt-1.5 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                </div>

                {/* Highlights */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#18181b]">
                      Poin Pencapaian / Fitur
                    </span>
                    <button
                      type="button"
                      disabled={highlights.length >= 8}
                      onClick={() => setHighlights((prev) => [...prev, ''])}
                      className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full border border-[#f9a8d4] bg-[#fdf2f8] px-3 text-[12px] font-bold text-[#c82882] hover:bg-[#fce7f3] disabled:opacity-40"
                    >
                      + Tambah Poin
                    </button>
                  </div>
                  <div className="mt-2 space-y-2">
                    {highlights.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) =>
                            setHighlights((prev) =>
                              prev.map((v, i) => (i === idx ? e.target.value : v))
                            )
                          }
                          placeholder={`Poin ${idx + 1}...`}
                          className="h-11 flex-1 rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                        />
                        {highlights.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setHighlights((prev) => prev.filter((_, i) => i !== idx))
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
                    htmlFor="proj-tag-input"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Tags / Tech Stack
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="proj-tag-input"
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          addTagFromInput();
                        }
                      }}
                      placeholder="Ketik tag lalu tekan Enter (misal: Python, Figma)"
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

                {/* Links & Status Note */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="proj-demo"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Link Demo / Figma (Opsional)
                    </label>
                    <input
                      id="proj-demo"
                      type="url"
                      value={demoUrl}
                      onChange={(e) => setDemoUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="proj-repo"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Link Repository GitHub (Opsional)
                    </label>
                    <input
                      id="proj-repo"
                      type="url"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="proj-status-note"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Catatan Status (Opsional, tampil jika link belum ada)
                  </label>
                  <input
                    id="proj-status-note"
                    type="text"
                    maxLength={140}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Contoh: Dokumentasi studi kasus segera tersedia"
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                </div>

                {/* Badge Accent & Fallback Style */}
                <div className="grid grid-cols-1 gap-4 rounded-[16px] border border-[#e4e4e7] bg-[#fafafa] p-4 sm:grid-cols-2">
                  <div>
                    <span className="block text-[12px] font-bold text-[#18181b]">
                      Warna Badge Kategori
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {PROJECT_ACCENT_PRESETS.map((preset, idx) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setAccentIndex(idx)}
                          style={{
                            backgroundColor: preset.accentBg,
                            color: preset.accentColor,
                          }}
                          className={`min-h-[40px] cursor-pointer rounded-full px-3 text-[12px] font-bold transition-all ${
                            accentIndex === idx
                              ? 'ring-2 ring-[#c82882] ring-offset-1'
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
                      htmlFor="proj-preview-type"
                      className="block text-[12px] font-bold text-[#18181b]"
                    >
                      Gaya Fallback Folder (jika tanpa gambar)
                    </label>
                    <select
                      id="proj-preview-type"
                      value={previewType}
                      onChange={(e) =>
                        setPreviewType(e.target.value as ProjectPreviewType)
                      }
                      className="mt-2 h-10 w-full rounded-[10px] border border-[#d4d4d8] bg-white px-3 text-[13px] font-semibold text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    >
                      {PREVIEW_TYPES.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Publish Toggle */}
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[14px] border border-[#e4e4e7] bg-white px-4 py-3.5">
                  <div>
                    <span className="block text-[13px] font-bold text-[#18181b]">
                      Tampilkan di Website Publik
                    </span>
                    <span className="text-[12px] text-[#52525c]">
                      Matikan jika ingin menyimpan sebagai Draft tersembunyi dulu.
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

              {/* Footer */}
              <div className="flex items-center justify-end gap-2.5 border-t border-[#e4e4e7] bg-[#fafafa] px-5 py-3.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCancel}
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
                      : 'Simpan Proyek'}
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
