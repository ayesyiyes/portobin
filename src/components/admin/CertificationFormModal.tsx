import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { CertificationCategory, CertificationItem } from '../../types/portfolio';
import { ImageUploadField } from './ImageUploadField';

interface CertificationFormModalProps {
  open: boolean;
  editingItem: CertificationItem | null;
  onClose: () => void;
  onSaved: (certifications: CertificationItem[], message: string) => void;
  onAuthExpired: () => void;
}

const CERT_CATEGORIES: CertificationCategory[] = ['Sertifikasi', 'Prestasi', 'Organisasi'];

export function CertificationFormModal({
  open,
  editingItem,
  onClose,
  onSaved,
  onAuthExpired,
}: CertificationFormModalProps) {
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<CertificationCategory>('Sertifikasi');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageAlt, setImageAlt] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tempUploadsRef = useRef<string[]>([]);

  useEffect(() => {
    if (!open) return;
    tempUploadsRef.current = [];
    setError(null);

    if (editingItem) {
      setTitle(editingItem.title);
      setIssuer(editingItem.issuer);
      setDate(editingItem.date);
      setCategory(editingItem.category);
      setDescription(editingItem.description);
      setImageUrl(editingItem.imageUrl);
      setImageAlt(editingItem.imageAlt);
      setCredentialUrl(editingItem.credentialUrl || '');
      setIsPublished(editingItem.isPublished);
    } else {
      setTitle('');
      setIssuer('');
      setDate('');
      setCategory('Sertifikasi');
      setDescription('');
      setImageUrl(null);
      setImageAlt('');
      setCredentialUrl('');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        id: editingItem?.id,
        title: title.trim(),
        issuer: issuer.trim(),
        date: date.trim(),
        category,
        description: description.trim(),
        imageUrl,
        imageAlt: imageAlt.trim() || `Sertifikat ${title.trim()}`,
        credentialUrl: credentialUrl.trim() || null,
        isPublished,
      };

      const res = await fetch('/api/admin/certifications', {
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

      const data = (await res.json()) as {
        certifications?: CertificationItem[];
        error?: string;
      };
      if (!res.ok || !data.certifications) {
        throw new Error(data.error || 'Gagal menyimpan sertifikasi.');
      }

      await cleanupTempUploads(imageUrl);
      onSaved(
        data.certifications,
        editingItem
          ? 'Perubahan sertifikasi berhasil disimpan.'
          : 'Sertifikasi baru berhasil ditambahkan.'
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
          aria-labelledby="cert-form-title"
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
            className="flex max-h-[90dvh] w-full max-w-[660px] flex-col overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.26)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#fafafa] px-5 py-4">
              <div>
                <h2
                  id="cert-form-title"
                  className="text-[17px] font-extrabold tracking-[-0.4px] text-[#18181b]"
                >
                  {editingItem ? 'Edit Sertifikasi & Peran' : 'Tambah Sertifikasi / Prestasi'}
                </h2>
                <p className="text-[12px] font-medium text-[#52525c]">
                  Foto sertifikat bisa diperbesar (Lightbox) oleh pengunjung di folder Certs &amp; Roles.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleCancel}
                aria-label="Tutup form sertifikasi"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white text-[15px] font-bold text-[#18181b] hover:bg-[#18181b] hover:text-white disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                <ImageUploadField
                  label="Foto / Scan Sertifikat (Opsional)"
                  helperText="Bisa utuh tanpa terpotong atau crop 4:3"
                  folder="certs"
                  value={imageUrl}
                  onChange={setImageUrl}
                  onUploadedTempUrl={(u) => tempUploadsRef.current.push(u)}
                  onAuthExpired={onAuthExpired}
                  aspectPreviewClass="aspect-[4/3]"
                />

                {imageUrl && (
                  <div>
                    <label
                      htmlFor="cert-alt"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Deskripsi Alt Gambar
                    </label>
                    <input
                      id="cert-alt"
                      type="text"
                      value={imageAlt}
                      onChange={(e) => setImageAlt(e.target.value)}
                      placeholder="Contoh: Sertifikat Juara 1 Nasional Insys Fest 5.0"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="cert-title"
                    className="block text-[13px] font-bold text-[#18181b]"
                  >
                    Judul Sertifikasi / Prestasi / Peran *
                  </label>
                  <input
                    id="cert-title"
                    type="text"
                    required
                    maxLength={160}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Python Data Science Certification"
                    className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cert-issuer"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Penyelenggara / Instansi *
                    </label>
                    <input
                      id="cert-issuer"
                      type="text"
                      required
                      maxLength={120}
                      value={issuer}
                      onChange={(e) => setIssuer(e.target.value)}
                      placeholder="Contoh: Telkom DigiUp"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cert-date"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Tanggal / Tahun *
                    </label>
                    <input
                      id="cert-date"
                      type="text"
                      required
                      maxLength={60}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      placeholder="Contoh: Desember 2025"
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cert-category"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Kategori *
                    </label>
                    <select
                      id="cert-category"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as CertificationCategory)
                      }
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] font-semibold text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    >
                      {CERT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="cert-credential"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Link Verifikasi Kredensial (Opsional)
                    </label>
                    <input
                      id="cert-credential"
                      type="url"
                      value={credentialUrl}
                      onChange={(e) => setCredentialUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="cert-description"
                      className="block text-[13px] font-bold text-[#18181b]"
                    >
                      Deskripsi Singkat *
                    </label>
                    <span className="font-mono text-[11px] text-[#52525c]">
                      {description.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="cert-description"
                    required
                    rows={3}
                    maxLength={1000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan materi yang dipelajari, prestasi yang diraih, atau tanggung jawab peran..."
                    className="mt-1.5 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#18181b] focus:border-[#c82882] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[14px] border border-[#e4e4e7] bg-white px-4 py-3.5">
                  <div>
                    <span className="block text-[13px] font-bold text-[#18181b]">
                      Tampilkan di Website Publik
                    </span>
                    <span className="text-[12px] text-[#52525c]">
                      Matikan jika ingin menyimpan sebagai Draft dulu.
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
                      : 'Simpan Sertifikasi'}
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
