import { useEffect, useRef, useState } from 'react';
import type { CvConfig, ProfileConfig } from '../../types/portfolio';

interface ProfileCvManagerProps {
  profile: ProfileConfig;
  cv: CvConfig;
  onProfileUpdated: (nextProfile: ProfileConfig, message: string) => void;
  onCvUpdated: (nextCv: CvConfig, message: string) => void;
  onAuthExpired: () => void;
}

const ALLOWED_CV_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const MAX_CV_BYTES = 4 * 1024 * 1024;

export function ProfileCvManager({
  profile,
  cv,
  onProfileUpdated,
  onCvUpdated,
  onAuthExpired,
}: ProfileCvManagerProps) {
  const cvInputRef = useRef<HTMLInputElement | null>(null);
  const [cvUploading, setCvUploading] = useState(false);
  const [cvRemoving, setCvRemoving] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [form, setForm] = useState<ProfileConfig>(profile);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const isPdf =
    cv.mimeType === 'application/pdf' ||
    Boolean(cv.url && cv.url.toLowerCase().endsWith('.pdf'));

  const handleCvFile = async (file: File) => {
    setCvError(null);

    if (!ALLOWED_CV_TYPES.has(file.type)) {
      setCvError('Format CV tidak didukung. Gunakan file PDF, JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setCvError('Ukuran file CV maksimal 4 MB.');
      return;
    }

    setCvUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'cv');

      const uploadRes = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
        credentials: 'same-origin',
      });

      if (uploadRes.status === 401) {
        onAuthExpired();
        return;
      }

      const uploadData = (await uploadRes.json()) as {
        url?: string;
        contentType?: string;
        fileName?: string;
        error?: string;
      };
      if (!uploadRes.ok || !uploadData.url) {
        throw new Error(uploadData.error || 'Gagal mengunggah file CV.');
      }

      const saveRes = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'updateCv',
          url: uploadData.url,
          fileName: file.name || uploadData.fileName || 'CV-Ayska-Eveline.pdf',
          mimeType: uploadData.contentType || file.type || 'application/pdf',
        }),
      });

      if (saveRes.status === 401) {
        onAuthExpired();
        return;
      }

      const saveData = (await saveRes.json()) as { cv?: CvConfig; error?: string };
      if (!saveRes.ok || !saveData.cv) {
        throw new Error(saveData.error || 'Gagal menyimpan data CV.');
      }

      onCvUpdated(saveData.cv, 'File CV berhasil diunggah dan langsung aktif di tombol Resume.');
    } catch (err) {
      setCvError(err instanceof Error ? err.message : 'Gagal mengunggah CV.');
    } finally {
      setCvUploading(false);
    }
  };

  const handleRemoveCv = async () => {
    setCvRemoving(true);
    setCvError(null);
    try {
      const res = await fetch('/api/admin/profile?target=cv', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { cv?: CvConfig; error?: string };
      if (!res.ok || !data.cv) {
        throw new Error(data.error || 'Gagal menghapus CV.');
      }
      onCvUpdated(data.cv, 'File CV berhasil dihapus.');
    } catch (err) {
      setCvError(err instanceof Error ? err.message : 'Gagal menghapus CV.');
    } finally {
      setCvRemoving(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError(null);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(form),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { profile?: ProfileConfig; error?: string };
      if (!res.ok || !data.profile) {
        throw new Error(data.error || 'Gagal menyimpan profil.');
      }
      onProfileUpdated(data.profile, 'Profil, bio, dan kontak berhasil diperbarui.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* CARD 1: CV UPLOADER & LIVE PREVIEW */}
      <section className="rounded-[24px] border border-[#e4e4e7] bg-white p-6 shadow-[0_8px_24px_-12px_rgba(24,24,27,0.08)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="mt-2 text-[20px] font-extrabold tracking-[-0.4px] text-[#18181b]">
              File CV / Resume
            </h2>
            <p className="mt-0.5 text-[13px] text-[#52525c]">
              Unggah file CV dalam format <strong>PDF</strong> atau <strong>Gambar (JPG/PNG/WebP)</strong>.
              Saat pengunjung menekan tombol <strong>Resume</strong> di website, popup langsung menampilkan CV ini.
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
              cv.url
                ? 'bg-[#dcfce7] text-[#166534]'
                : 'bg-[#fef3c7] text-[#92400e]'
            }`}
          >
            {cv.url ? 'CV Aktif' : 'Belum Diunggah'}
          </span>
        </div>

        <input
          ref={cvInputRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleCvFile(f);
            e.target.value = '';
          }}
          className="sr-only"
        />

        {cv.url ? (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#e4e4e7] bg-[#fafafa] px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-[14px] font-bold text-[#18181b]">
                  {cv.fileName || 'CV-Ayska-Eveline'}
                </p>
                <p className="text-[12px] font-medium text-[#52525c]">
                  Format: {isPdf ? 'PDF Dokumen' : 'Gambar CV'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={cv.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[12px] font-bold text-[#18181b] hover:border-[#c82882] hover:text-[#c82882]"
                >
                  Buka Tab Baru
                </a>
                <button
                  type="button"
                  disabled={cvUploading || cvRemoving}
                  onClick={() => cvInputRef.current?.click()}
                  className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full bg-[#18181b] px-4 text-[12px] font-bold text-white hover:bg-[#c82882] disabled:opacity-50"
                >
                  {cvUploading ? 'Mengunggah...' : 'Ganti File CV'}
                </button>
                <button
                  type="button"
                  disabled={cvUploading || cvRemoving}
                  onClick={() => void handleRemoveCv()}
                  className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-[#fecdd3] bg-[#fff1f2] px-4 text-[12px] font-bold text-[#be123c] hover:bg-[#ffe4e6] disabled:opacity-50"
                >
                  {cvRemoving ? 'Menghapus...' : 'Hapus CV'}
                </button>
              </div>
            </div>

            {/* Live CV Preview inside Admin */}
            <div className="overflow-hidden rounded-[18px] border border-[#e4e4e7] bg-[#f4f4f5]">
              {isPdf ? (
                <iframe
                  key={cv.url}
                  src={cv.url}
                  title="Pratinjau CV PDF"
                  className="h-[480px] w-full bg-white"
                />
              ) : (
                <div className="flex max-h-[520px] justify-center overflow-auto p-4">
                  <img
                    key={cv.url}
                    src={cv.url}
                    alt="Pratinjau CV Ayska"
                    className="max-w-full rounded-[10px] object-contain shadow-sm"
                  />
                </div>
              )}
            </div>
          </div>
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void handleCvFile(f);
            }}
            className={`mt-5 flex flex-col items-center justify-center rounded-[18px] border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragActive
                ? 'border-[#ec4899] bg-[#fdf2f8]'
                : 'border-[#d4d4d8] bg-[#fafafa] hover:border-[#f472b6]'
            }`}
          >
            <p className="text-[14px] font-bold text-[#18181b]">
              {cvUploading
                ? 'Sedang mengunggah file CV...'
                : 'Tarik file CV ke sini atau pilih dari perangkat'}
            </p>
            <p className="mt-1 text-[12px] text-[#52525c]">
              Mendukung PDF, JPG, PNG, atau WebP (maksimal 4 MB).
            </p>
            <button
              type="button"
              disabled={cvUploading}
              onClick={() => cvInputRef.current?.click()}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#c82882] px-5 text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(200,40,130,0.22)] transition-colors hover:bg-[#ec4899] disabled:opacity-50"
            >
              {cvUploading ? 'Mengunggah...' : 'Pilih File CV'}
            </button>
          </div>
        )}

        {cvError && (
          <p
            role="alert"
            className="mt-3 rounded-[12px] border border-[#fecdd3] bg-[#fff1f2] px-4 py-2.5 text-[13px] font-semibold text-[#be123c]"
          >
            {cvError}
          </p>
        )}
      </section>

      {/* CARD 2: BIODATA, BIO & CONTACTS */}
      <section className="rounded-[24px] border border-[#e4e4e7] bg-white p-6 shadow-[0_8px_24px_-12px_rgba(24,24,27,0.08)]">
        <h2 className="text-[20px] font-extrabold tracking-[-0.4px] text-[#18181b]">
          Biodata, Bio &amp; Tautan Kontak
        </h2>
        <p className="mt-0.5 text-[13px] text-[#52525c]">
          Mengubah teks Hero, About, Kontak, dan Footer tanpa perlu menyentuh kode.
        </p>

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="block text-[13px] font-bold text-[#18181b]">
                Nama Lengkap
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-role" className="block text-[13px] font-bold text-[#18181b]">
                Role / Profesi
              </label>
              <input
                id="prof-role"
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prof-school" className="block text-[13px] font-bold text-[#18181b]">
                Sekolah
              </label>
              <input
                id="prof-school"
                type="text"
                value={form.school}
                onChange={(e) => setForm({ ...form, school: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-city" className="block text-[13px] font-bold text-[#18181b]">
                Domisili
              </label>
              <input
                id="prof-city"
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-role26" className="block text-[13px] font-bold text-[#18181b]">
                Peran Aktif (Kartu About)
              </label>
              <input
                id="prof-role26"
                type="text"
                value={form.currentRole2026}
                onChange={(e) => setForm({ ...form, currentRole2026: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-hero" className="block text-[13px] font-bold text-[#18181b]">
              Deskripsi Singkat Hero (di bawah judul utama)
            </label>
            <textarea
              id="prof-hero"
              rows={2}
              value={form.heroSummary}
              onChange={(e) => setForm({ ...form, heroSummary: e.target.value })}
              className="mt-1.5 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-[#18181b] focus:border-[#c82882] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-[13px] font-bold text-[#18181b]">
              Paragraf Tentang Saya (Section About)
            </label>
            <textarea
              id="prof-bio"
              rows={4}
              value={form.aboutBio}
              onChange={(e) => setForm({ ...form, aboutBio: e.target.value })}
              className="mt-1.5 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-[#18181b] focus:border-[#c82882] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-email" className="block text-[13px] font-bold text-[#18181b]">
                Email
              </label>
              <input
                id="prof-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-[13px] font-bold text-[#18181b]">
                Nomor WhatsApp (Tampilan)
              </label>
              <input
                id="prof-phone"
                type="text"
                value={form.phoneDisplay}
                onChange={(e) =>
                  setForm({
                    ...form,
                    phoneDisplay: e.target.value,
                    phoneRaw: e.target.value.replace(/[^0-9]/g, ''),
                  })
                }
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prof-ig" className="block text-[13px] font-bold text-[#18181b]">
                URL Instagram
              </label>
              <input
                id="prof-ig"
                type="url"
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-li" className="block text-[13px] font-bold text-[#18181b]">
                URL LinkedIn
              </label>
              <input
                id="prof-li"
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-wa" className="block text-[13px] font-bold text-[#18181b]">
                URL WhatsApp (wa.me)
              </label>
              <input
                id="prof-wa"
                type="url"
                value={form.whatsappUrl}
                onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-footer" className="block text-[13px] font-bold text-[#18181b]">
              Tagline Footer
            </label>
            <input
              id="prof-footer"
              type="text"
              value={form.footerTagline}
              onChange={(e) => setForm({ ...form, footerTagline: e.target.value })}
              className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
            />
          </div>

          {profileError && (
            <p
              role="alert"
              className="rounded-[12px] border border-[#fecdd3] bg-[#fff1f2] px-4 py-2.5 text-[13px] font-semibold text-[#be123c]"
            >
              {profileError}
            </p>
          )}

          <div className="flex justify-end border-t border-[#f4f4f5] pt-4">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#c82882] px-6 text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(200,40,130,0.22)] transition-colors hover:bg-[#ec4899] disabled:opacity-50"
            >
              {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
