import crypto from 'node:crypto';
import { put } from '@vercel/blob';
import { jsonResponse, requireAdmin } from '../_lib/auth.js';
import {
  collectReferencedImageUrls,
  isManagedBlobUrl,
  readPortfolioStore,
  safeDeleteBlob,
} from '../_lib/storage.js';

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB (safely below 4.5 MB Vercel Function body cap)
const ALLOWED_FOLDERS = new Set(['hero', 'about', 'projects', 'certs', 'cv']);

interface DetectedFileType {
  ext: 'jpg' | 'png' | 'webp' | 'pdf';
  mime: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
}

function detectFileByMagicBytes(
  bytes: Uint8Array,
  allowPdf: boolean
): DetectedFileType | null {
  if (bytes.length < 12) return null;

  // PDF: %PDF- (25 50 44 46 2D)
  if (
    allowPdf &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { ext: 'pdf', mime: 'application/pdf' };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }

  return null;
}

export async function POST(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return jsonResponse(
      { error: 'BLOB_READ_WRITE_TOKEN belum terpasang di server.' },
      500
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ error: 'Format upload multipart tidak valid.' }, 400);
  }

  const file = formData.get('file');
  const folderRaw = formData.get('folder');
  const folder =
    typeof folderRaw === 'string' && ALLOWED_FOLDERS.has(folderRaw)
      ? folderRaw
      : 'projects';

  if (!(file instanceof File)) {
    return jsonResponse({ error: 'File tidak ditemukan.' }, 400);
  }

  if (file.size === 0) {
    return jsonResponse({ error: 'File kosong.' }, 400);
  }

  if (file.size > MAX_FILE_BYTES) {
    return jsonResponse(
      { error: 'Ukuran file melebihi batas maksimal 4 MB.' },
      413
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const allowPdf = folder === 'cv';
    const detected = detectFileByMagicBytes(bytes, allowPdf);

    if (!detected) {
      return jsonResponse(
        {
          error: allowPdf
            ? 'Format CV tidak didukung. Gunakan file PDF, JPG, PNG, atau WebP.'
            : 'Format file tidak didukung. Gunakan gambar JPG, PNG, atau WebP.',
        },
        400
      );
    }

    const fileId = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
    const pathname = `portfolio/${folder}/${fileId}.${detected.ext}`;

    const blob = await put(pathname, Buffer.from(bytes), {
      access: 'public',
      addRandomSuffix: true,
      contentType: detected.mime,
    });

    return jsonResponse({
      url: blob.url,
      pathname: blob.pathname,
      contentType: detected.mime,
      fileName: file.name || `file.${detected.ext}`,
      size: bytes.byteLength,
    });
  } catch (err) {
    console.error('[api/admin/upload] POST error:', err);
    return jsonResponse({ error: 'Gagal mengunggah file ke Vercel Blob.' }, 500);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  const url = new URL(request.url);
  const targetUrl = (url.searchParams.get('url') || '').trim();
  if (!isManagedBlobUrl(targetUrl)) {
    return jsonResponse({ error: 'URL file tidak valid untuk dihapus.' }, 400);
  }

  try {
    const store = await readPortfolioStore();
    const referenced = collectReferencedImageUrls(store);
    if (referenced.has(targetUrl)) {
      return jsonResponse({ skipped: true, reason: 'Masih digunakan di data aktif.' });
    }
    await safeDeleteBlob(targetUrl, referenced);
    return jsonResponse({ deleted: true });
  } catch (err) {
    console.error('[api/admin/upload] DELETE error:', err);
    return jsonResponse({ error: 'Gagal membersihkan file sementara.' }, 500);
  }
}
