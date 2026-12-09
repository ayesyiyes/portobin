import { useEffect, useRef, useState } from 'react';
import { DEFAULT_SITE_MEDIA } from '../../data/ayska';
import type { SiteMediaConfig } from '../../types/portfolio';
import { ImageCropModal } from './ImageCropModal';

interface SiteMediaManagerProps {
  siteMedia: SiteMediaConfig;
  onUpdated: (nextMedia: SiteMediaConfig, message: string) => void;
  onAuthExpired: () => void;
}

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_BYTES = 10 * 1024 * 1024;

export function SiteMediaManager({
  siteMedia,
  onUpdated,
  onAuthExpired,
}: SiteMediaManagerProps) {
  // Independent Hero slot state
  const [heroUrl, setHeroUrl] = useState(siteMedia.heroImageUrl);
  const [heroAlt, setHeroAlt] = useState(siteMedia.heroImageAlt);
  const [heroSaving, setHeroSaving] = useState(false);
  const [heroUploading, setHeroUploading] = useState(false);
  const [heroError, setHeroError] = useState<string | null>(null);
  const heroInputRef = useRef<HTMLInputElement | null>(null);
  const heroTempUploadsRef = useRef<string[]>([]);

  // Independent About slot state
  const [aboutUrl, setAboutUrl] = useState(siteMedia.aboutImageUrl);
  const [aboutAlt, setAboutAlt] = useState(siteMedia.aboutImageAlt);
  const [aboutCaption, setAboutCaption] = useState(siteMedia.aboutCaption);
  const [aboutSaving, setAboutSaving] = useState(false);
  const [aboutUploading, setAboutUploading] = useState(false);
  const [aboutError, setAboutError] = useState<string | null>(null);
  const aboutInputRef = useRef<HTMLInputElement | null>(null);
  const aboutTempUploadsRef = useRef<string[]>([]);

  // Shared crop modal targeting strictly one slot at a time
  const [cropTarget, setCropTarget] = useState<{
    slot: 'hero' | 'about';
    sourceUrl: string;
    isObjectUrl: boolean;
  } | null>(null);

  useEffect(() => {
    setHeroUrl(siteMedia.heroImageUrl);
    setHeroAlt(siteMedia.heroImageAlt);
    setAboutUrl(siteMedia.aboutImageUrl);
    setAboutAlt(siteMedia.aboutImageAlt);
    setAboutCaption(siteMedia.aboutCaption);
  }, [siteMedia]);

  const heroDirty =
    heroUrl !== siteMedia.heroImageUrl || heroAlt.trim() !== siteMedia.heroImageAlt;
  const aboutDirty =
    aboutUrl !== siteMedia.aboutImageUrl ||
    aboutAlt.trim() !== siteMedia.aboutImageAlt ||
    aboutCaption.trim() !== siteMedia.aboutCaption;

  const openCropWithFile = (slot: 'hero' | 'about', file: File) => {
    const setErr = slot === 'hero' ? setHeroError : setAboutError;
    setErr(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setErr('Format tidak didukung. Pilih file JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > MAX_RAW_BYTES) {
      setErr('Ukuran file terlalu besar (maksimal 10 MB).');
      return;
    }

    const objUrl = URL.createObjectURL(file);
    setCropTarget({ slot, sourceUrl: objUrl, isObjectUrl: true });
  };

  const closeCrop = () => {
    if (cropTarget?.isObjectUrl) {
      URL.revokeObjectURL(cropTarget.sourceUrl);
    }
    setCropTarget(null);
  };

  const cleanupSlotTemps = async (slot: 'hero' | 'about', keepUrl: string | null) => {
    const ref = slot === 'hero' ? heroTempUploadsRef : aboutTempUploadsRef;
    const toDelete = ref.current.filter((u) => u !== keepUrl);
    ref.current = [];
    await Promise.allSettled(
      toDelete.map((u) =>
        fetch(`/api/admin/upload?url=${encodeURIComponent(u)}`, {
          method: 'DELETE',
          credentials: 'same-origin',
        })
      )
    );
  };

  const handleCroppedConfirm = async (croppedFile: File) => {
    if (!cropTarget) return;
    const slot = cropTarget.slot;
    closeCrop();

    const setUploading = slot === 'hero' ? setHeroUploading : setAboutUploading;
    const setErr = slot === 'hero' ? setHeroError : setAboutError;

    setUploading(true);
    setErr(null);

    try {
      const formData = new FormData();
      formData.append('file', croppedFile);
      formData.append('folder', slot);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
      });

      if (res.status === 401) {
        onAuthExpired();
        setErr('Sesi login berakhir. Silakan masuk kembali.');
        return;
      }

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Gagal mengunggah gambar.');
      }

      if (slot === 'hero') {
        heroTempUploadsRef.current.push(data.url);
        setHeroUrl(data.url);
      } else {
        aboutTempUploadsRef.current.push(data.url);
        setAboutUrl(data.url);
      }
    } catch (err) {
      setErr(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  const saveHero = async () => {
    setHeroSaving(true);
    setHeroError(null);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          slot: 'hero',
          imageUrl: heroUrl,
          imageAlt: heroAlt.trim() || DEFAULT_SITE_MEDIA.heroImageAlt,
        }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { siteMedia?: SiteMediaConfig; error?: string };
      if (!res.ok || !data.siteMedia) {
        throw new Error(data.error || 'Gagal menyimpan Foto Hero.');
      }
      await cleanupSlotTemps('hero', heroUrl);
      onUpdated(data.siteMedia, 'Foto Hero berhasil diperbarui.');
    } catch (err) {
      setHeroError(err instanceof Error ? err.message : 'Gagal menyimpan Foto Hero.');
    } finally {
      setHeroSaving(false);
    }
  };

  const resetHero = async () => {
    setHeroSaving(true);
    setHeroError(null);
    try {
      await cleanupSlotTemps('hero', null);
      const res = await fetch('/api/admin/media?slot=hero', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { siteMedia?: SiteMediaConfig; error?: string };
      if (!res.ok || !data.siteMedia) {
        throw new Error(data.error || 'Gagal mengembalikan Foto Hero default.');
      }
      onUpdated(data.siteMedia, 'Foto Hero dikembalikan ke default.');
    } catch (err) {
      setHeroError(err instanceof Error ? err.message : 'Gagal mereset Foto Hero.');
    } finally {
      setHeroSaving(false);
    }
  };

  const saveAbout = async () => {
    setAboutSaving(true);
    setAboutError(null);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          slot: 'about',
          imageUrl: aboutUrl,
          imageAlt: aboutAlt.trim() || DEFAULT_SITE_MEDIA.aboutImageAlt,
          caption: aboutCaption.trim() || DEFAULT_SITE_MEDIA.aboutCaption,
        }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { siteMedia?: SiteMediaConfig; error?: string };
      if (!res.ok || !data.siteMedia) {
        throw new Error(data.error || 'Gagal menyimpan Foto About.');
      }
      await cleanupSlotTemps('about', aboutUrl);
      onUpdated(data.siteMedia, 'Foto About berhasil diperbarui.');
    } catch (err) {
      setAboutError(err instanceof Error ? err.message : 'Gagal menyimpan Foto About.');
    } finally {
      setAboutSaving(false);
    }
  };

  const resetAbout = async () => {
    setAboutSaving(true);
    setAboutError(null);
    try {
      await cleanupSlotTemps('about', null);
      const res = await fetch('/api/admin/media?slot=about', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { siteMedia?: SiteMediaConfig; error?: string };
      if (!res.ok || !data.siteMedia) {
        throw new Error(data.error || 'Gagal mengembalikan Foto About default.');
      }
      onUpdated(data.siteMedia, 'Foto About dikembalikan ke default.');
    } catch (err) {
      setAboutError(err instanceof Error ? err.message : 'Gagal mereset Foto About.');
    } finally {
      setAboutSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[18px] border border-[#f9a8d4]/70 bg-[#fdf2f8] px-4 py-3.5 text-[13px] font-medium text-[#18181b]">
        Foto <strong className="font-bold text-[#c82882]">Hero</strong> dan foto{' '}
        <strong className="font-bold text-[#c82882]">About</strong> dikelola terpisah. Mengganti atau
        mengatur crop di salah satu kartu tidak akan memengaruhi kartu lainnya.
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* CARD 1: HERO PHOTO (1:1 STICKER + MINI CURSOR AVATAR) */}
        <section className="flex flex-col justify-between rounded-[24px] border border-[#e4e4e7] bg-white p-6 shadow-[0_8px_24px_-12px_rgba(24,24,27,0.08)]">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded-full bg-[#fdf2f8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#c82882]">
                  SLOT 1 · RASIO 1:1
                </span>
                <h2 className="mt-2 text-[20px] font-extrabold tracking-[-0.4px] text-[#18181b]">
                  Foto Hero (Halaman Atas)
                </h2>
                <p className="mt-0.5 text-[13px] text-[#52525c]">
                  Tampil pada kartu stiker utama Hero, avatar mini cursor Ayska, dan Resume.
                </p>
              </div>
              {heroDirty && (
                <span className="shrink-0 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-bold text-[#92400e]">
                  Belum disimpan
                </span>
              )}
            </div>

            {/* Live Hero Sticker Preview */}
            <div className="mt-5 flex flex-col items-center justify-center rounded-[20px] border border-[#e4e4e7] bg-[#fafafa] px-4 py-7">
              <div className="relative">
                <div className="relative h-[200px] w-[200px] -rotate-4 overflow-hidden rounded-[30px] border-[6px] border-white bg-[#fdf2f8] shadow-[0_16px_34px_rgba(236,72,153,0.18),0_6px_16px_rgba(0,0,0,0.1)]">
                  <img
                    src={heroUrl}
                    alt={heroAlt}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_SITE_MEDIA.heroImageUrl;
                    }}
                    className="h-full w-full object-cover object-top"
                  />
                  {heroUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-[12px] font-bold text-[#c82882]">
                      Mengunggah...
                    </div>
                  )}
                </div>

                {/* Live Mini Cursor Tag Preview */}
                <div className="mt-4 flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f472b6] py-1 pr-3 pl-1 shadow-[0_4px_12px_rgba(236,72,153,0.3)]">
                    <img
                      src={heroUrl}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_SITE_MEDIA.heroImageUrl;
                      }}
                      className="h-6 w-6 rounded-full border border-white object-cover object-top"
                    />
                    <span className="text-[12px] font-extrabold text-[#18181b]">Ayska</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Controls */}
            <input
              ref={heroInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) openCropWithFile('hero', f);
                e.target.value = '';
              }}
              className="sr-only"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={heroUploading || heroSaving}
                onClick={() => heroInputRef.current?.click()}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#18181b] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[#c82882] disabled:opacity-50"
              >
                Ganti &amp; Edit Foto Hero
              </button>
              <button
                type="button"
                disabled={heroUploading || heroSaving}
                onClick={() =>
                  setCropTarget({
                    slot: 'hero',
                    sourceUrl: heroUrl,
                    isObjectUrl: false,
                  })
                }
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[13px] font-bold text-[#18181b] hover:border-[#ec4899] hover:text-[#c82882] disabled:opacity-50"
              >
                Atur Ulang Crop
              </button>
            </div>

            <div className="mt-4">
              <label
                htmlFor="hero-alt-input"
                className="block text-[13px] font-bold text-[#18181b]"
              >
                Teks Alt Foto Hero
              </label>
              <input
                id="hero-alt-input"
                type="text"
                maxLength={160}
                value={heroAlt}
                onChange={(e) => setHeroAlt(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
              />
            </div>

            {heroError && (
              <p
                role="alert"
                className="mt-3 rounded-[10px] border border-[#fecdd3] bg-[#fff1f2] px-3 py-2 text-[12px] font-semibold text-[#be123c]"
              >
                {heroError}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#f4f4f5] pt-4">
            <button
              type="button"
              disabled={heroSaving || heroUploading || heroUrl === DEFAULT_SITE_MEDIA.heroImageUrl}
              onClick={resetHero}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[12px] font-bold text-[#52525c] hover:border-[#fecdd3] hover:bg-[#fff1f2] hover:text-[#be123c] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Kembalikan Default
            </button>
            <button
              type="button"
              disabled={!heroDirty || heroSaving || heroUploading}
              onClick={saveHero}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#c82882] px-5 text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(200,40,130,0.22)] transition-colors hover:bg-[#ec4899] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {heroSaving ? 'Menyimpan...' : 'Simpan Foto Hero'}
            </button>
          </div>
        </section>

        {/* CARD 2: ABOUT PHOTO (4:4.6 POLAROID + CAPTION) */}
        <section className="flex flex-col justify-between rounded-[24px] border border-[#e4e4e7] bg-white p-6 shadow-[0_8px_24px_-12px_rgba(24,24,27,0.08)]">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded-full bg-[#fdf2f8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#c82882]">
                  SLOT 2 · RASIO 4:4.6
                </span>
                <h2 className="mt-2 text-[20px] font-extrabold tracking-[-0.4px] text-[#18181b]">
                  Foto About (Bingkai Polaroid)
                </h2>
                <p className="mt-0.5 text-[13px] text-[#52525c]">
                  Tampil terpisah di kartu Polaroid pada section About lengkap dengan caption.
                </p>
              </div>
              {aboutDirty && (
                <span className="shrink-0 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-bold text-[#92400e]">
                  Belum disimpan
                </span>
              )}
            </div>

            {/* Live About Polaroid Preview */}
            <div className="mt-5 flex items-center justify-center rounded-[20px] border border-[#e4e4e7] bg-[#fafafa] px-4 py-6">
              <figure className="w-[215px] -rotate-2 rounded-[20px] border border-[#e4e4e7] bg-white p-3 pb-4 shadow-[0_14px_30px_rgba(0,0,0,0.08)]">
                <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-[12px] bg-[#f4f4f5]">
                  <img
                    src={aboutUrl}
                    alt={aboutAlt}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_SITE_MEDIA.aboutImageUrl;
                    }}
                    className="h-full w-full object-cover object-top"
                  />
                  {aboutUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-[12px] font-bold text-[#c82882]">
                      Mengunggah...
                    </div>
                  )}
                </div>
                <figcaption className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                  <span className="truncate font-hand text-[16px] font-bold text-[#18181b]">
                    {aboutCaption || DEFAULT_SITE_MEDIA.aboutCaption}
                  </span>
                  <span className="shrink-0 rounded-full bg-[#fdf2f8] px-2 py-0.5 font-mono text-[9px] font-bold text-[#c82882]">
                    AI Track
                  </span>
                </figcaption>
              </figure>
            </div>

            {/* About Controls */}
            <input
              ref={aboutInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) openCropWithFile('about', f);
                e.target.value = '';
              }}
              className="sr-only"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={aboutUploading || aboutSaving}
                onClick={() => aboutInputRef.current?.click()}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#18181b] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[#c82882] disabled:opacity-50"
              >
                Ganti &amp; Edit Foto About
              </button>
              <button
                type="button"
                disabled={aboutUploading || aboutSaving}
                onClick={() =>
                  setCropTarget({
                    slot: 'about',
                    sourceUrl: aboutUrl,
                    isObjectUrl: false,
                  })
                }
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[13px] font-bold text-[#18181b] hover:border-[#ec4899] hover:text-[#c82882] disabled:opacity-50"
              >
                Atur Ulang Crop
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="about-caption-input"
                  className="block text-[13px] font-bold text-[#18181b]"
                >
                  Caption Polaroid
                </label>
                <input
                  id="about-caption-input"
                  type="text"
                  maxLength={60}
                  value={aboutCaption}
                  onChange={(e) => setAboutCaption(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="about-alt-input"
                  className="block text-[13px] font-bold text-[#18181b]"
                >
                  Teks Alt Foto About
                </label>
                <input
                  id="about-alt-input"
                  type="text"
                  maxLength={160}
                  value={aboutAlt}
                  onChange={(e) => setAboutAlt(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[13px] text-[#18181b] focus:border-[#c82882] focus:outline-none"
                />
              </div>
            </div>

            {aboutError && (
              <p
                role="alert"
                className="mt-3 rounded-[10px] border border-[#fecdd3] bg-[#fff1f2] px-3 py-2 text-[12px] font-semibold text-[#be123c]"
              >
                {aboutError}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#f4f4f5] pt-4">
            <button
              type="button"
              disabled={
                aboutSaving ||
                aboutUploading ||
                (aboutUrl === DEFAULT_SITE_MEDIA.aboutImageUrl &&
                  aboutCaption === DEFAULT_SITE_MEDIA.aboutCaption)
              }
              onClick={resetAbout}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[12px] font-bold text-[#52525c] hover:border-[#fecdd3] hover:bg-[#fff1f2] hover:text-[#be123c] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Kembalikan Default
            </button>
            <button
              type="button"
              disabled={!aboutDirty || aboutSaving || aboutUploading}
              onClick={saveAbout}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#c82882] px-5 text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(200,40,130,0.22)] transition-colors hover:bg-[#ec4899] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {aboutSaving ? 'Menyimpan...' : 'Simpan Foto About'}
            </button>
          </div>
        </section>
      </div>

      <ImageCropModal
        open={Boolean(cropTarget)}
        sourceUrl={cropTarget?.sourceUrl || null}
        slotMode={cropTarget?.slot || 'hero'}
        title={
          cropTarget?.slot === 'about'
            ? 'Edit & Sesuaikan Foto About (Polaroid)'
            : 'Edit & Sesuaikan Foto Hero (Stiker 1:1)'
        }
        onCancel={closeCrop}
        onConfirm={handleCroppedConfirm}
      />
    </div>
  );
}
