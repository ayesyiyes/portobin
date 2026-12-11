import { readPortfolioStore } from './_lib/storage.js';
import type { PublicPortfolioPayload } from '../src/types/portfolio.js';

export async function GET(): Promise<Response> {
  try {
    const store = await readPortfolioStore();
    const payload: PublicPortfolioPayload = {
      profile: store.profile,
      cv: store.cv,
      siteMedia: store.siteMedia,
      projects: store.projects
        .filter((p) => p.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      skills: store.skills
        .filter((s) => s.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      certifications: store.certifications
        .filter((c) => c.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      experiences: store.experiences
        .filter((e) => e.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      updatedAt: store.updatedAt,
    };

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[api/portfolio] Failed to load public portfolio:', err);
    return new Response(
      JSON.stringify({ error: 'Gagal memuat data portofolio.' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}
