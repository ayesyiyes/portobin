import { jsonResponse, requireAdmin } from '../_lib/auth.js';
import {
  readPortfolioStore,
  slugifyId,
  validateSkillInput,
  writePortfolioStore,
} from '../_lib/storage.js';
import type { SkillItem } from '../../src/types/portfolio.js';

export async function GET(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const store = await readPortfolioStore();
    return jsonResponse({ skills: store.skills, updatedAt: store.updatedAt });
  } catch (err) {
    console.error('[api/admin/skills] GET error:', err);
    return jsonResponse({ error: 'Gagal memuat daftar keahlian.' }, 500);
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
    const validated = validateSkillInput(body);
    const store = await readPortfolioStore();
    const now = new Date().toISOString();

    const newItem: SkillItem = {
      ...validated,
      id: slugifyId(validated.name, 'skill'),
      sortOrder: 0,
      updatedAt: now,
    };

    const updatedSkills = [newItem, ...store.skills].map((s, idx) => ({
      ...s,
      sortOrder: idx,
    }));

    const saved = await writePortfolioStore({
      ...store,
      skills: updatedSkills,
    });

    return jsonResponse({ skill: newItem, skills: saved.skills }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal menambah keahlian.';
    console.error('[api/admin/skills] POST error:', err);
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
      const byId = new Map(store.skills.map((s) => [s.id, s]));
      const ordered: SkillItem[] = [];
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

      const reindexed = ordered.map((s, idx) => ({ ...s, sortOrder: idx }));
      const saved = await writePortfolioStore({ ...store, skills: reindexed });
      return jsonResponse({ skills: saved.skills });
    }

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return jsonResponse({ error: 'ID keahlian wajib disertakan.' }, 400);
    }

    const index = store.skills.findIndex((s) => s.id === id);
    if (index === -1) {
      return jsonResponse({ error: 'Keahlian tidak ditemukan.' }, 404);
    }

    const existing = store.skills[index];

    if (body.action === 'togglePublish' && typeof body.isPublished === 'boolean') {
      const updatedItem: SkillItem = {
        ...existing,
        isPublished: body.isPublished,
        updatedAt: new Date().toISOString(),
      };
      const nextSkills = [...store.skills];
      nextSkills[index] = updatedItem;
      const saved = await writePortfolioStore({ ...store, skills: nextSkills });
      return jsonResponse({ skill: updatedItem, skills: saved.skills });
    }

    const validated = validateSkillInput(body);
    const updatedItem: SkillItem = {
      ...validated,
      id: existing.id,
      sortOrder: existing.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    const nextSkills = [...store.skills];
    nextSkills[index] = updatedItem;

    const saved = await writePortfolioStore({ ...store, skills: nextSkills });
    return jsonResponse({ skill: updatedItem, skills: saved.skills });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal memperbarui keahlian.';
    console.error('[api/admin/skills] PUT error:', err);
    return jsonResponse({ error: msg }, 400);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    return jsonResponse({ error: 'Parameter id keahlian wajib diisi.' }, 400);
  }

  try {
    const store = await readPortfolioStore();
    const exists = store.skills.some((s) => s.id === id);
    if (!exists) {
      return jsonResponse({ error: 'Keahlian tidak ditemukan.' }, 404);
    }

    const remaining = store.skills
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, sortOrder: idx }));

    const saved = await writePortfolioStore({ ...store, skills: remaining });
    return jsonResponse({ deletedId: id, skills: saved.skills });
  } catch (err) {
    console.error('[api/admin/skills] DELETE error:', err);
    return jsonResponse({ error: 'Gagal menghapus keahlian.' }, 500);
  }
}
