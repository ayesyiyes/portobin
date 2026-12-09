import { del, list, put } from '@vercel/blob';
import {
  CERTIFICATIONS,
  DEFAULT_SITE_MEDIA,
  PROJECTS,
} from '../../src/data/ayska.js';
import type {
  CertificationCategory,
  CertificationItem,
  PortfolioStoreData,
  ProjectCategory,
  ProjectItem,
  ProjectPreviewType,
  SiteMediaConfig,
} from '../../src/types/portfolio.js';
import { PROJECT_ACCENT_PRESETS } from '../../src/types/portfolio.js';

const MANIFEST_PATHNAME = 'portfolio/data.json';

const VALID_PROJECT_CATEGORIES: ProjectCategory[] = ['ML', 'UI/UX', 'Product', 'Web', 'Data'];
const VALID_PREVIEW_TYPES: ProjectPreviewType[] = ['ml', 'food', 'batik'];
const VALID_CERT_CATEGORIES: CertificationCategory[] = ['Sertifikasi', 'Prestasi', 'Organisasi'];

export function createSeedStoreData(): PortfolioStoreData {
  const now = new Date().toISOString();
  return {
    version: 1,
    updatedAt: now,
    siteMedia: { ...DEFAULT_SITE_MEDIA, updatedAt: now },
    projects: PROJECTS.map((p, idx) => ({ ...p, sortOrder: idx })),
    certifications: CERTIFICATIONS.map((c, idx) => ({ ...c, sortOrder: idx })),
  };
}

function normalizeStoreData(raw: Partial<PortfolioStoreData> | null | undefined): PortfolioStoreData {
  const fallback = createSeedStoreData();
  if (!raw || typeof raw !== 'object') return fallback;

  const siteMedia: SiteMediaConfig = {
    heroImageUrl:
      typeof raw.siteMedia?.heroImageUrl === 'string' && raw.siteMedia.heroImageUrl.trim()
        ? raw.siteMedia.heroImageUrl.trim()
        : DEFAULT_SITE_MEDIA.heroImageUrl,
    heroImageAlt:
      typeof raw.siteMedia?.heroImageAlt === 'string' && raw.siteMedia.heroImageAlt.trim()
        ? raw.siteMedia.heroImageAlt.trim()
        : DEFAULT_SITE_MEDIA.heroImageAlt,
    aboutImageUrl:
      typeof raw.siteMedia?.aboutImageUrl === 'string' && raw.siteMedia.aboutImageUrl.trim()
        ? raw.siteMedia.aboutImageUrl.trim()
        : DEFAULT_SITE_MEDIA.aboutImageUrl,
    aboutImageAlt:
      typeof raw.siteMedia?.aboutImageAlt === 'string' && raw.siteMedia.aboutImageAlt.trim()
        ? raw.siteMedia.aboutImageAlt.trim()
        : DEFAULT_SITE_MEDIA.aboutImageAlt,
    aboutCaption:
      typeof raw.siteMedia?.aboutCaption === 'string' && raw.siteMedia.aboutCaption.trim()
        ? raw.siteMedia.aboutCaption.trim()
        : DEFAULT_SITE_MEDIA.aboutCaption,
    updatedAt:
      typeof raw.siteMedia?.updatedAt === 'string'
        ? raw.siteMedia.updatedAt
        : fallback.updatedAt,
  };

  const projects = Array.isArray(raw.projects)
    ? raw.projects
        .map((p, idx) => ({
          ...p,
          sortOrder: typeof p.sortOrder === 'number' ? p.sortOrder : idx,
          isPublished: typeof p.isPublished === 'boolean' ? p.isPublished : true,
          imageUrl: typeof p.imageUrl === 'string' && p.imageUrl.trim() ? p.imageUrl.trim() : null,
          imageAlt: typeof p.imageAlt === 'string' ? p.imageAlt : p.title || '',
          demoUrl: typeof p.demoUrl === 'string' && p.demoUrl.trim() ? p.demoUrl.trim() : null,
          repoUrl: typeof p.repoUrl === 'string' && p.repoUrl.trim() ? p.repoUrl.trim() : null,
          highlights: Array.isArray(p.highlights) ? p.highlights : [],
          tags: Array.isArray(p.tags) ? p.tags : [],
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : fallback.projects;

  const certifications = Array.isArray(raw.certifications)
    ? raw.certifications
        .map((c, idx) => ({
          ...c,
          sortOrder: typeof c.sortOrder === 'number' ? c.sortOrder : idx,
          isPublished: typeof c.isPublished === 'boolean' ? c.isPublished : true,
          imageUrl: typeof c.imageUrl === 'string' && c.imageUrl.trim() ? c.imageUrl.trim() : null,
          imageAlt: typeof c.imageAlt === 'string' ? c.imageAlt : c.title || '',
          credentialUrl:
            typeof c.credentialUrl === 'string' && c.credentialUrl.trim()
              ? c.credentialUrl.trim()
              : null,
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : fallback.certifications;

  return {
    version: typeof raw.version === 'number' ? raw.version : 1,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : fallback.updatedAt,
    siteMedia,
    projects,
    certifications,
  };
}

export async function readPortfolioStore(): Promise<PortfolioStoreData> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return createSeedStoreData();
  }

  const listed = await list({ prefix: MANIFEST_PATHNAME, limit: 5 });
  const manifestBlob = listed.blobs.find((b) => b.pathname === MANIFEST_PATHNAME);

  if (!manifestBlob) {
    const seed = createSeedStoreData();
    await writePortfolioStore(seed);
    return seed;
  }

  const res = await fetch(`${manifestBlob.url}?v=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Gagal membaca manifest portofolio (${res.status})`);
  }

  const parsed = (await res.json()) as Partial<PortfolioStoreData>;
  return normalizeStoreData(parsed);
}

export async function writePortfolioStore(data: PortfolioStoreData): Promise<PortfolioStoreData> {
  const next: PortfolioStoreData = {
    ...data,
    version: (data.version || 0) + 1,
    updatedAt: new Date().toISOString(),
  };

  await put(MANIFEST_PATHNAME, JSON.stringify(next, null, 2), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0,
  });

  return next;
}

export function isManagedBlobUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.endsWith('.public.blob.vercel-storage.com') &&
      parsed.pathname.startsWith('/portfolio/')
    );
  } catch {
    return false;
  }
}

export function collectReferencedImageUrls(store: PortfolioStoreData): Set<string> {
  const urls = new Set<string>();
  if (store.siteMedia.heroImageUrl) urls.add(store.siteMedia.heroImageUrl);
  if (store.siteMedia.aboutImageUrl) urls.add(store.siteMedia.aboutImageUrl);
  for (const p of store.projects) {
    if (p.imageUrl) urls.add(p.imageUrl);
  }
  for (const c of store.certifications) {
    if (c.imageUrl) urls.add(c.imageUrl);
  }
  return urls;
}

export async function safeDeleteBlob(
  url: string | null | undefined,
  stillReferenced?: Set<string>
): Promise<void> {
  if (!isManagedBlobUrl(url)) return;
  if (stillReferenced && stillReferenced.has(url)) return;
  try {
    await del(url);
  } catch (err) {
    console.error('[blob-cleanup] Gagal menghapus blob lama:', url, err);
  }
}

export function sanitizeOptionalHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('URL harus diawali http:// atau https://');
    }
    return parsed.toString();
  } catch {
    throw new Error(`Format URL tidak valid: ${trimmed}`);
  }
}

export function sanitizeImageUrl(raw: unknown): string | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw !== 'string') throw new Error('Format URL gambar tidak valid.');
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed === '/ayska.jpg') return '/ayska.jpg';
  if (isManagedBlobUrl(trimmed)) return trimmed;
  return sanitizeOptionalHttpUrl(trimmed);
}

export function slugifyId(input: string, fallbackPrefix: string): string {
  const base = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  const suffix = Math.random().toString(36).slice(2, 6);
  return base ? `${base}-${suffix}` : `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function validateProjectInput(
  body: Record<string, unknown>,
  existing?: ProjectItem
): Omit<ProjectItem, 'id' | 'sortOrder' | 'updatedAt'> {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title || title.length > 140) {
    throw new Error('Judul proyek wajib diisi (maksimal 140 karakter).');
  }

  const shortTitleRaw =
    typeof body.shortTitle === 'string' && body.shortTitle.trim()
      ? body.shortTitle.trim()
      : title.slice(0, 28);
  const shortTitle = shortTitleRaw.slice(0, 40);

  const category = VALID_PROJECT_CATEGORIES.includes(body.category as ProjectCategory)
    ? (body.category as ProjectCategory)
    : 'ML';

  const date = typeof body.date === 'string' ? body.date.trim() : '';
  if (!date || date.length > 60) {
    throw new Error('Tanggal atau periode proyek wajib diisi.');
  }

  const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
  if (!summary || summary.length > 1000) {
    throw new Error('Ringkasan proyek wajib diisi (maksimal 1000 karakter).');
  }

  const highlights = Array.isArray(body.highlights)
    ? body.highlights
        .map((h) => (typeof h === 'string' ? h.trim() : ''))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const tags = Array.isArray(body.tags)
    ? body.tags
        .map((t) => (typeof t === 'string' ? t.trim() : ''))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  const preset =
    PROJECT_ACCENT_PRESETS.find(
      (p) => p.accentBg === body.accentBg && p.accentColor === body.accentColor
    ) ||
    PROJECT_ACCENT_PRESETS.find((p) => p.id === body.accentPresetId) ||
    PROJECT_ACCENT_PRESETS[0];

  const previewType = VALID_PREVIEW_TYPES.includes(body.previewType as ProjectPreviewType)
    ? (body.previewType as ProjectPreviewType)
    : existing?.previewType || 'ml';

  const statusNote =
    typeof body.statusNote === 'string' ? body.statusNote.trim().slice(0, 140) : '';

  const imageUrl = sanitizeImageUrl(body.imageUrl);
  const imageAlt =
    typeof body.imageAlt === 'string' && body.imageAlt.trim()
      ? body.imageAlt.trim().slice(0, 160)
      : `Pratinjau proyek ${title}`;

  const demoUrl = sanitizeOptionalHttpUrl(body.demoUrl);
  const repoUrl = sanitizeOptionalHttpUrl(body.repoUrl);
  const isPublished = typeof body.isPublished === 'boolean' ? body.isPublished : true;

  return {
    title,
    shortTitle,
    category,
    date,
    summary,
    highlights,
    tags,
    accentBg: preset.accentBg,
    accentColor: preset.accentColor,
    previewType,
    statusNote,
    imageUrl,
    imageAlt,
    demoUrl,
    repoUrl,
    isPublished,
  };
}

export function validateCertificationInput(
  body: Record<string, unknown>
): Omit<CertificationItem, 'id' | 'sortOrder' | 'updatedAt'> {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title || title.length > 160) {
    throw new Error('Judul sertifikasi atau peran wajib diisi (maksimal 160 karakter).');
  }

  const issuer = typeof body.issuer === 'string' ? body.issuer.trim() : '';
  if (!issuer || issuer.length > 120) {
    throw new Error('Penyelenggara atau instansi wajib diisi.');
  }

  const date = typeof body.date === 'string' ? body.date.trim() : '';
  if (!date || date.length > 60) {
    throw new Error('Tanggal atau tahun wajib diisi.');
  }

  const category = VALID_CERT_CATEGORIES.includes(body.category as CertificationCategory)
    ? (body.category as CertificationCategory)
    : 'Sertifikasi';

  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!description || description.length > 1000) {
    throw new Error('Deskripsi wajib diisi (maksimal 1000 karakter).');
  }

  const imageUrl = sanitizeImageUrl(body.imageUrl);
  const imageAlt =
    typeof body.imageAlt === 'string' && body.imageAlt.trim()
      ? body.imageAlt.trim().slice(0, 160)
      : `Sertifikat ${title}`;
  const credentialUrl = sanitizeOptionalHttpUrl(body.credentialUrl);
  const isPublished = typeof body.isPublished === 'boolean' ? body.isPublished : true;

  return {
    title,
    issuer,
    date,
    category,
    description,
    imageUrl,
    imageAlt,
    credentialUrl,
    isPublished,
  };
}
