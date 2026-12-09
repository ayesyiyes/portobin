import { useRef, useState } from 'react';
import { ImageCropModal, type CropSlotMode } from './ImageCropModal';

interface ImageUploadFieldProps {
  label: string;
  helperText?: string;
  folder: CropSlotMode;
  value: string | null;
  onChange: (nextUrl: string | null) => void;
  onUploadedTempUrl?: (url: string) => void;
  onAuthExpired?: () => void;
  aspectPreviewClass?: string;
}

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_BYTES = 10 * 1024 * 1024; // 10 MB before client crop/compression

export function ImageUploadField({
  label,
  helperText,
  folder,
  value,
  onChange,
  onUploadedTempUrl,
  onAuthExpired,
  aspectPreviewClass = 'aspect-[16/10]',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [cropObjectUrl, setCropObjectUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const openFileForCrop = (file: File) => {
    setError(null);
    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Format tidak didukung. Pilih file JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > MAX_RAW_BYTES) {
      setError('Ukuran file terlalu besar (maksimal 10 MB).');
      return;
    }

    if (cropObjectUrl) {
      URL.revokeObjectURL(cropObjectUrl);
    }
    const objUrl = URL.createObjectURL(file);
    setCropObjectUrl(objUrl);
    setCropSource(objUrl);
  };

  const closeCropModal = () => {
    setCropSource(null);
    if (cropObjectUrl) {
      URL.revokeObjectURL(cropObjectUrl);
      setCropObjectUrl(null);
    }
  };

  const handleCroppedConfirm = async (croppedFile: File) => {
    closeCropModal();
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', croppedFile);
      formData.append('folder', folder);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
      });

      if (res.status === 401) {
        onAuthExpired?.();
        setError('Sesi login berakhir. Silakan masuk kembali.');
        return;
      }

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Gagal mengunggah gambar.');
      }

      onUploadedTempUrl?.(data.url);
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) openFileForCrop(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) openFileForCrop(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-bold text-[#18181b]">{label}</span>
        {helperText && (
          <span className="text-[11px] font-medium text-[#52525c]">{helperText}</span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
      />

      {value ? (
        <div className="overflow-hidden rounded-[16px] border border-[#e4e4e7] bg-[#fafafa] p-3">
          <div
            className={`relative w-full overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white ${aspectPreviewClass}`}
          >
            <img
              src={value}
              alt="Pratinjau gambar terunggah"
              className="h-full w-full object-cover"
            />
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-[13px] font-bold text-[#c82882]">
                Mengunggah gambar...
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-3.5 text-[12px] font-bold text-[#18181b] hover:border-[#ec4899] hover:text-[#c82882] disabled:opacity-50"
            >
              Ganti Gambar
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={() => setCropSource(value)}
              className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-3.5 text-[12px] font-bold text-[#18181b] hover:border-[#ec4899] hover:text-[#c82882] disabled:opacity-50"
            >
              Edit Framing
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange(null)}
              className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-[#fecdd3] bg-[#fff1f2] px-3.5 text-[12px] font-bold text-[#be123c] hover:bg-[#ffe4e6] disabled:opacity-50"
            >
              Hapus Gambar
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-[16px] border-2 border-dashed px-4 py-7 text-center transition-colors ${
            dragActive
              ? 'border-[#ec4899] bg-[#fdf2f8]'
              : 'border-[#d4d4d8] bg-[#fafafa] hover:border-[#f472b6]'
          }`}
        >
          <p className="text-[13px] font-bold text-[#18181b]">
            {uploading
              ? 'Mengunggah gambar ke Vercel Blob...'
              : 'Tarik gambar ke sini atau pilih dari perangkat'}
          </p>
          <p className="mt-1 text-[12px] text-[#52525c]">
            JPG, PNG, atau WebP (maks. 10 MB). Bisa crop & zoom sebelum dipasang.
          </p>
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="mt-3.5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#18181b] px-4 text-[12px] font-bold text-white transition-colors hover:bg-[#c82882] disabled:opacity-50"
          >
            {uploading ? 'Mengunggah...' : 'Pilih Gambar'}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-[12px] font-semibold text-[#be123c]">
          {error}
        </p>
      )}

      <ImageCropModal
        open={Boolean(cropSource)}
        sourceUrl={cropSource}
        slotMode={folder}
        onCancel={closeCropModal}
        onConfirm={handleCroppedConfirm}
      />
    </div>
  );
}
