import { DEFAULT_SITE_MEDIA } from '../../src/data/ayska.js';
import { jsonResponse, requireAdmin } from '../_lib/auth.js';
import {
  collectReferencedImageUrls,
  readPortfolioStore,
  safeDeleteBlob,
  sanitizeImageUrl,
  writePortfolioStore,
} from '../_lib/storage.js';

export async function GET(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const store = await readPortfolioStore();
    return jsonResponse({ siteMedia: store.siteMedia });
  } catch (err) {
    console.error('[api/admin/media] GET error:', err);
    return jsonResponse({ error: 'Gagal memuat konfigurasi foto Hero dan About.' }, 500);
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

  const slot = body.slot === 'hero' || body.slot === 'about' ? body.slot : null;
  if (!slot) {
    return jsonResponse(
      { error: 'Slot media wajib berupa "hero" atau "about".' },
      400
    );
  }

  try {
    const store = await readPortfolioStore();
    const prevMedia = store.siteMedia;
    const now = new Date().toISOString();

    let oldUrlToCheck: string | null = null;
    const nextMedia = { ...prevMedia, updatedAt: now };

    if (slot === 'hero') {
      const nextUrl = sanitizeImageUrl(body.imageUrl) || DEFAULT_SITE_MEDIA.heroImageUrl;
      const nextAlt =
        typeof body.imageAlt === 'string' && body.imageAlt.trim()
          ? body.imageAlt.trim().slice(0, 160)
          : DEFAULT_SITE_MEDIA.heroImageAlt;
      if (prevMedia.heroImageUrl !== nextUrl) {
        oldUrlToCheck = prevMedia.heroImageUrl;
      }
      nextMedia.heroImageUrl = nextUrl;
      nextMedia.heroImageAlt = nextAlt;
    } else {
      const nextUrl = sanitizeImageUrl(body.imageUrl) || DEFAULT_SITE_MEDIA.aboutImageUrl;
      const nextAlt =
        typeof body.imageAlt === 'string' && body.imageAlt.trim()
          ? body.imageAlt.trim().slice(0, 160)
          : DEFAULT_SITE_MEDIA.aboutImageAlt;
      const nextCaption =
        typeof body.caption === 'string' && body.caption.trim()
          ? body.caption.trim().slice(0, 60)
          : DEFAULT_SITE_MEDIA.aboutCaption;
      if (prevMedia.aboutImageUrl !== nextUrl) {
        oldUrlToCheck = prevMedia.aboutImageUrl;
      }
      nextMedia.aboutImageUrl = nextUrl;
      nextMedia.aboutImageAlt = nextAlt;
      nextMedia.aboutCaption = nextCaption;
    }

    const saved = await writePortfolioStore({
      ...store,
      siteMedia: nextMedia,
    });

    if (oldUrlToCheck) {
      const stillReferenced = collectReferencedImageUrls(saved);
      await safeDeleteBlob(oldUrlToCheck, stillReferenced);
    }

    return jsonResponse({ siteMedia: saved.siteMedia });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal menyimpan foto.';
    console.error('[api/admin/media] PUT error:', err);
    return jsonResponse({ error: msg }, 400);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  const url = new URL(request.url);
  const slot = url.searchParams.get('slot');
  if (slot !== 'hero' && slot !== 'about') {
    return jsonResponse(
      { error: 'Parameter slot wajib "hero" atau "about".' },
      400
    );
  }

  try {
    const store = await readPortfolioStore();
    const prevMedia = store.siteMedia;
    const now = new Date().toISOString();
    const nextMedia = { ...prevMedia, updatedAt: now };

    const oldUrl =
      slot === 'hero' ? prevMedia.heroImageUrl : prevMedia.aboutImageUrl;

    if (slot === 'hero') {
      nextMedia.heroImageUrl = DEFAULT_SITE_MEDIA.heroImageUrl;
      nextMedia.heroImageAlt = DEFAULT_SITE_MEDIA.heroImageAlt;
    } else {
      nextMedia.aboutImageUrl = DEFAULT_SITE_MEDIA.aboutImageUrl;
      nextMedia.aboutImageAlt = DEFAULT_SITE_MEDIA.aboutImageAlt;
      nextMedia.aboutCaption = DEFAULT_SITE_MEDIA.aboutCaption;
    }

    const saved = await writePortfolioStore({
      ...store,
      siteMedia: nextMedia,
    });

    const stillReferenced = collectReferencedImageUrls(saved);
    await safeDeleteBlob(oldUrl, stillReferenced);

    return jsonResponse({ siteMedia: saved.siteMedia });
  } catch (err) {
    console.error('[api/admin/media] DELETE error:', err);
    return jsonResponse({ error: 'Gagal mereset foto ke default.' }, 500);
  }
}
