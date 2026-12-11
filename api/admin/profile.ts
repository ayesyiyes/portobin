import { DEFAULT_CV } from '../../src/data/ayska.js';
import { jsonResponse, requireAdmin } from '../_lib/auth.js';
import {
  collectReferencedImageUrls,
  readPortfolioStore,
  safeDeleteBlob,
  sanitizeImageUrl,
  validateProfileInput,
  writePortfolioStore,
} from '../_lib/storage.js';

export async function GET(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const store = await readPortfolioStore();
    return jsonResponse({
      profile: store.profile,
      cv: store.cv,
      updatedAt: store.updatedAt,
    });
  } catch (err) {
    console.error('[api/admin/profile] GET error:', err);
    return jsonResponse({ error: 'Gagal memuat data profil dan CV.' }, 500);
  }
}

export async function PUT(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Format JSON tidak valid.' }, 400);
  }

  try {
    const store = await readPortfolioStore();

    // Update CV file metadata/url independently
    if (body.action === 'updateCv') {
      const nextUrl = sanitizeImageUrl(body.url);
      const oldUrl = store.cv.url;
      const nextCv = nextUrl
        ? {
            url: nextUrl,
            fileName:
              typeof body.fileName === 'string' && body.fileName.trim()
                ? body.fileName.trim().slice(0, 140)
                : 'CV-Ayska-Eveline.pdf',
            mimeType:
              typeof body.mimeType === 'string' && body.mimeType.trim()
                ? body.mimeType.trim().slice(0, 80)
                : 'application/pdf',
            updatedAt: new Date().toISOString(),
          }
        : { ...DEFAULT_CV };

      const saved = await writePortfolioStore({
        ...store,
        cv: nextCv,
      });

      if (oldUrl && oldUrl !== nextCv.url) {
        const stillReferenced = collectReferencedImageUrls(saved);
        await safeDeleteBlob(oldUrl, stillReferenced);
      }

      return jsonResponse({ cv: saved.cv, profile: saved.profile });
    }

    // Update profile & contact details
    const nextProfile = validateProfileInput(body, store.profile);
    const saved = await writePortfolioStore({
      ...store,
      profile: nextProfile,
    });

    return jsonResponse({ profile: saved.profile, cv: saved.cv });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal menyimpan profil atau CV.';
    console.error('[api/admin/profile] PUT error:', err);
    return jsonResponse({ error: msg }, 400);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  const url = new URL(request.url);
  const target = url.searchParams.get('target');
  if (target !== 'cv') {
    return jsonResponse({ error: 'Parameter target tidak valid.' }, 400);
  }

  try {
    const store = await readPortfolioStore();
    const oldUrl = store.cv.url;

    const saved = await writePortfolioStore({
      ...store,
      cv: { ...DEFAULT_CV },
    });

    if (oldUrl) {
      const stillReferenced = collectReferencedImageUrls(saved);
      await safeDeleteBlob(oldUrl, stillReferenced);
    }

    return jsonResponse({ cv: saved.cv });
  } catch (err) {
    console.error('[api/admin/profile] DELETE error:', err);
    return jsonResponse({ error: 'Gagal menghapus file CV.' }, 500);
  }
}
