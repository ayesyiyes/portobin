import { jsonResponse, requireAdmin } from '../_lib/auth.js';
import {
  collectReferencedImageUrls,
  readPortfolioStore,
  safeDeleteBlob,
  slugifyId,
  validateProjectInput,
  writePortfolioStore,
} from '../_lib/storage.js';
import type { ProjectItem } from '../../src/types/portfolio.js';

export async function GET(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const store = await readPortfolioStore();
    return jsonResponse({ projects: store.projects, updatedAt: store.updatedAt });
  } catch (err) {
    console.error('[api/admin/projects] GET error:', err);
    return jsonResponse({ error: 'Gagal memuat daftar proyek.' }, 500);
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
    const validated = validateProjectInput(body);
    const store = await readPortfolioStore();
    const now = new Date().toISOString();

    const newItem: ProjectItem = {
      ...validated,
      id: slugifyId(validated.title, 'project'),
      sortOrder: 0,
      updatedAt: now,
    };

    // Place new project at the top and re-index sortOrder cleanly
    const updatedProjects = [newItem, ...store.projects].map((p, idx) => ({
      ...p,
      sortOrder: idx,
    }));

    const saved = await writePortfolioStore({
      ...store,
      projects: updatedProjects,
    });

    return jsonResponse({ project: newItem, projects: saved.projects }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal menambah proyek.';
    console.error('[api/admin/projects] POST error:', err);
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

    // Reorder mode: { action: 'reorder', ids: string[] }
    if (body.action === 'reorder' && Array.isArray(body.ids)) {
      const ids = body.ids.filter((x): x is string => typeof x === 'string');
      const byId = new Map(store.projects.map((p) => [p.id, p]));
      const ordered: ProjectItem[] = [];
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

      const reindexed = ordered.map((p, idx) => ({ ...p, sortOrder: idx }));
      const saved = await writePortfolioStore({ ...store, projects: reindexed });
      return jsonResponse({ projects: saved.projects });
    }

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return jsonResponse({ error: 'ID proyek wajib disertakan.' }, 400);
    }

    const index = store.projects.findIndex((p) => p.id === id);
    if (index === -1) {
      return jsonResponse({ error: 'Proyek tidak ditemukan.' }, 404);
    }

    const existing = store.projects[index];

    // Quick publish toggle mode: { id, action: 'togglePublish', isPublished }
    if (body.action === 'togglePublish' && typeof body.isPublished === 'boolean') {
      const updatedItem: ProjectItem = {
        ...existing,
        isPublished: body.isPublished,
        updatedAt: new Date().toISOString(),
      };
      const nextProjects = [...store.projects];
      nextProjects[index] = updatedItem;
      const saved = await writePortfolioStore({ ...store, projects: nextProjects });
      return jsonResponse({ project: updatedItem, projects: saved.projects });
    }

    const validated = validateProjectInput(body, existing);
    const updatedItem: ProjectItem = {
      ...validated,
      id: existing.id,
      sortOrder: existing.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    const nextProjects = [...store.projects];
    nextProjects[index] = updatedItem;

    const saved = await writePortfolioStore({ ...store, projects: nextProjects });

    if (existing.imageUrl && existing.imageUrl !== updatedItem.imageUrl) {
      const stillReferenced = collectReferencedImageUrls(saved);
      await safeDeleteBlob(existing.imageUrl, stillReferenced);
    }

    return jsonResponse({ project: updatedItem, projects: saved.projects });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal memperbarui proyek.';
    console.error('[api/admin/projects] PUT error:', err);
    return jsonResponse({ error: msg }, 400);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = requireAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    return jsonResponse({ error: 'Parameter id proyek wajib diisi.' }, 400);
  }

  try {
    const store = await readPortfolioStore();
    const target = store.projects.find((p) => p.id === id);
    if (!target) {
      return jsonResponse({ error: 'Proyek tidak ditemukan.' }, 404);
    }

    const remaining = store.projects
      .filter((p) => p.id !== id)
      .map((p, idx) => ({ ...p, sortOrder: idx }));

    const saved = await writePortfolioStore({ ...store, projects: remaining });

    if (target.imageUrl) {
      const stillReferenced = collectReferencedImageUrls(saved);
      await safeDeleteBlob(target.imageUrl, stillReferenced);
    }

    return jsonResponse({ deletedId: id, projects: saved.projects });
  } catch (err) {
    console.error('[api/admin/projects] DELETE error:', err);
    return jsonResponse({ error: 'Gagal menghapus proyek.' }, 500);
  }
}
