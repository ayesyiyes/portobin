import { jsonResponse, requireAdmin } from '../_lib/auth.js';
import {
  collectReferencedImageUrls,
  readPortfolioStore,
  safeDeleteBlob,
  slugifyId,
  validateCertificationInput,
  writePortfolioStore,
} from '../_lib/storage.js';
import type { CertificationItem } from '../../src/types/portfolio.js';

export async function GET(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const store = await readPortfolioStore();
    return jsonResponse({
      certifications: store.certifications,
      updatedAt: store.updatedAt,
    });
  } catch (err) {
    console.error('[api/admin/certifications] GET error:', err);
    return jsonResponse({ error: 'Gagal memuat daftar sertifikasi.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Format JSON tidak valid.' }, 400);
  }

  try {
    const validated = validateCertificationInput(body);
    const store = await readPortfolioStore();
    const now = new Date().toISOString();

    const newItem: CertificationItem = {
      ...validated,
      id: slugifyId(validated.title, 'cert'),
      sortOrder: 0,
      updatedAt: now,
    };

    const updatedCerts = [newItem, ...store.certifications].map((c, idx) => ({
      ...c,
      sortOrder: idx,
    }));

    const saved = await writePortfolioStore({
      ...store,
      certifications: updatedCerts,
    });

    return jsonResponse(
      { certification: newItem, certifications: saved.certifications },
      201
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal menambah sertifikasi.';
    console.error('[api/admin/certifications] POST error:', err);
    return jsonResponse({ error: msg }, 400);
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

    if (body.action === 'reorder' && Array.isArray(body.ids)) {
      const ids = body.ids.filter((x): x is string => typeof x === 'string');
      const byId = new Map(store.certifications.map((c) => [c.id, c]));
      const ordered: CertificationItem[] = [];
      for (const id of ids) {
        const item = byId.get(id);
        if (item) {
          ordered.push(item);
          byId.delete(id);
        }
      }
      for (const leftover of byId.values()) {
        ordered.push(leftover);
      }

      const reindexed = ordered.map((c, idx) => ({ ...c, sortOrder: idx }));
      const saved = await writePortfolioStore({
        ...store,
        certifications: reindexed,
      });
      return jsonResponse({ certifications: saved.certifications });
    }

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return jsonResponse({ error: 'ID sertifikasi wajib disertakan.' }, 400);
    }

    const index = store.certifications.findIndex((c) => c.id === id);
    if (index === -1) {
      return jsonResponse({ error: 'Sertifikasi tidak ditemukan.' }, 404);
    }

    const existing = store.certifications[index];

    if (body.action === 'togglePublish' && typeof body.isPublished === 'boolean') {
      const updatedItem: CertificationItem = {
        ...existing,
        isPublished: body.isPublished,
        updatedAt: new Date().toISOString(),
      };
      const nextCerts = [...store.certifications];
      nextCerts[index] = updatedItem;
      const saved = await writePortfolioStore({ ...store, certifications: nextCerts });
      return jsonResponse({
        certification: updatedItem,
        certifications: saved.certifications,
      });
    }

    const validated = validateCertificationInput(body);
    const updatedItem: CertificationItem = {
      ...validated,
      id: existing.id,
      sortOrder: existing.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    const nextCerts = [...store.certifications];
    nextCerts[index] = updatedItem;

    const saved = await writePortfolioStore({ ...store, certifications: nextCerts });

    if (existing.imageUrl && existing.imageUrl !== updatedItem.imageUrl) {
      const stillReferenced = collectReferencedImageUrls(saved);
      await safeDeleteBlob(existing.imageUrl, stillReferenced);
    }

    return jsonResponse({
      certification: updatedItem,
      certifications: saved.certifications,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal memperbarui sertifikasi.';
    console.error('[api/admin/certifications] PUT error:', err);
    return jsonResponse({ error: msg }, 400);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    return jsonResponse({ error: 'Parameter id sertifikasi wajib diisi.' }, 400);
  }

  try {
    const store = await readPortfolioStore();
    const target = store.certifications.find((c) => c.id === id);
    if (!target) {
      return jsonResponse({ error: 'Sertifikasi tidak ditemukan.' }, 404);
    }

    const remaining = store.certifications
      .filter((c) => c.id !== id)
      .map((c, idx) => ({ ...c, sortOrder: idx }));

    const saved = await writePortfolioStore({ ...store, certifications: remaining });

    if (target.imageUrl) {
      const stillReferenced = collectReferencedImageUrls(saved);
      await safeDeleteBlob(target.imageUrl, stillReferenced);
    }

    return jsonResponse({ deletedId: id, certifications: saved.certifications });
  } catch (err) {
    console.error('[api/admin/certifications] DELETE error:', err);
    return jsonResponse({ error: 'Gagal menghapus sertifikasi.' }, 500);
  }
}
