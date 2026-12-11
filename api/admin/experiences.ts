import { jsonResponse, requireAdmin } from '../_lib/auth.js';
import {
  readPortfolioStore,
  slugifyId,
  validateExperienceInput,
  writePortfolioStore,
} from '../_lib/storage.js';
import type { ExperienceItem } from '../../src/types/portfolio.js';

export async function GET(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const store = await readPortfolioStore();
    return jsonResponse({
      experiences: store.experiences,
      updatedAt: store.updatedAt,
    });
  } catch (err) {
    console.error('[api/admin/experiences] GET error:', err);
    return jsonResponse({ error: 'Gagal memuat daftar pengalaman.' }, 500);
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
    const validated = validateExperienceInput(body);
    const store = await readPortfolioStore();
    const now = new Date().toISOString();

    const newItem: ExperienceItem = {
      ...validated,
      id: slugifyId(validated.role, 'exp'),
      sortOrder: 0,
      updatedAt: now,
    };

    const updatedExps = [newItem, ...store.experiences].map((e, idx) => ({
      ...e,
      sortOrder: idx,
    }));

    const saved = await writePortfolioStore({
      ...store,
      experiences: updatedExps,
    });

    return jsonResponse({ experience: newItem, experiences: saved.experiences }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal menambah pengalaman.';
    console.error('[api/admin/experiences] POST error:', err);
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
      const byId = new Map(store.experiences.map((e) => [e.id, e]));
      const ordered: ExperienceItem[] = [];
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

      const reindexed = ordered.map((e, idx) => ({ ...e, sortOrder: idx }));
      const saved = await writePortfolioStore({ ...store, experiences: reindexed });
      return jsonResponse({ experiences: saved.experiences });
    }

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return jsonResponse({ error: 'ID pengalaman wajib disertakan.' }, 400);
    }

    const index = store.experiences.findIndex((e) => e.id === id);
    if (index === -1) {
      return jsonResponse({ error: 'Pengalaman tidak ditemukan.' }, 404);
    }

    const existing = store.experiences[index];

    if (body.action === 'togglePublish' && typeof body.isPublished === 'boolean') {
      const updatedItem: ExperienceItem = {
        ...existing,
        isPublished: body.isPublished,
        updatedAt: new Date().toISOString(),
      };
      const nextExps = [...store.experiences];
      nextExps[index] = updatedItem;
      const saved = await writePortfolioStore({ ...store, experiences: nextExps });
      return jsonResponse({ experience: updatedItem, experiences: saved.experiences });
    }

    const validated = validateExperienceInput(body);
    const updatedItem: ExperienceItem = {
      ...validated,
      id: existing.id,
      sortOrder: existing.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    const nextExps = [...store.experiences];
    nextExps[index] = updatedItem;

    const saved = await writePortfolioStore({ ...store, experiences: nextExps });
    return jsonResponse({ experience: updatedItem, experiences: saved.experiences });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal memperbarui pengalaman.';
    console.error('[api/admin/experiences] PUT error:', err);
    return jsonResponse({ error: msg }, 400);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    return jsonResponse({ error: 'Parameter id pengalaman wajib diisi.' }, 400);
  }

  try {
    const store = await readPortfolioStore();
    const exists = store.experiences.some((e) => e.id === id);
    if (!exists) {
      return jsonResponse({ error: 'Pengalaman tidak ditemukan.' }, 404);
    }

    const remaining = store.experiences
      .filter((e) => e.id !== id)
      .map((e, idx) => ({ ...e, sortOrder: idx }));

    const saved = await writePortfolioStore({ ...store, experiences: remaining });
    return jsonResponse({ deletedId: id, experiences: saved.experiences });
  } catch (err) {
    console.error('[api/admin/experiences] DELETE error:', err);
    return jsonResponse({ error: 'Gagal menghapus pengalaman.' }, 500);
  }
}
