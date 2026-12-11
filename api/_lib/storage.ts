import { del, list, put } from '@vercel/blob';
import {
  CERTIFICATIONS,
  DEFAULT_CV,
  DEFAULT_PROFILE,
  DEFAULT_SITE_MEDIA,
  EXPERIENCES,
  PROJECTS,
  SKILLS,
} from '../../src/data/ayska.js';
import type {
  CertificationCategory,
  CertificationItem,
  CvConfig,
  ExperienceItem,
  PortfolioStoreData,
  ProfileConfig,
  ProjectCategory,
  ProjectItem,
  ProjectPreviewType,
  SiteMediaConfig,
  SkillItem,
  SkillLevel,
} from '../../src/types/portfolio.js';
import {
  EXPERIENCE_CARD_PRESETS,
  PROJECT_ACCENT_PRESETS,
} from '../../src/types/portfolio.js';

const LEGACY_MANIFEST_PATHNAME = 'portfolio/data.json';
const MANIFEST_PREFIX = 'portfolio/manifest/';

const VALID_PROJECT_CATEGORIES: ProjectCategory[] = ['ML', 'Web', 'Product', 'Data', 'UI/UX'];
const VALID_PREVIEW_TYPES: ProjectPreviewType[] = ['ml', 'food', 'batik'];
const VALID_CERT_CATEGORIES: CertificationCategory[] = ['Sertifikasi', 'Prestasi', 'Organisasi'];
const VALID_SKILL_LEVELS: SkillLevel[] = ['Basic', 'Intermediate', 'Advanced'];

export function createSeedStoreData(): PortfolioStoreData {
  const now = new Date().toISOString();
  return {
    version: 1,
    updatedAt: now,
    profile: { ...DEFAULT_PROFILE, updatedAt: now },
    cv: { ...DEFAULT_CV },
    siteMedia: { ...DEFAULT_SITE_MEDIA, updatedAt: now },
    projects: PROJECTS.map((p, idx) => ({ ...p, sortOrder: idx })),
    skills: SKILLS.map((s, idx) => ({ ...s, sortOrder: idx })),
    certifications: CERTIFICATIONS.map((c, idx) => ({ ...c, sortOrder: idx })),
    experiences: EXPERIENCES.map((e, idx) => ({ ...e, sortOrder: idx })),
  };
}

function pickStr(val: unknown, fallback: string, maxLen = 400): string {
  if (typeof val === 'string' && val.trim()) {
    return val.trim().slice(0, maxLen);
  }
  return fallback;
}

function normalizeStoreData(raw: Partial<PortfolioStoreData> | null | undefined): PortfolioStoreData {
  const fallback = createSeedStoreData();
  if (!raw || typeof raw !== 'object') return fallback;

  const rawProfile = raw.profile || ({} as Partial<ProfileConfig>);
  const profile: ProfileConfig = {
    fullName: pickStr(rawProfile.fullName, DEFAULT_PROFILE.fullName, 120),
    shortName: pickStr(rawProfile.shortName, DEFAULT_PROFILE.shortName, 40),
    role: pickStr(rawProfile.role, DEFAULT_PROFILE.role, 120),
    school: pickStr(rawProfile.school, DEFAULT_PROFILE.school, 120),
    major: pickStr(rawProfile.major, DEFAULT_PROFILE.major, 140),
    track: pickStr(rawProfile.track, DEFAULT_PROFILE.track, 80),
    languages: pickStr(rawProfile.languages, DEFAULT_PROFILE.languages, 80),
    city: pickStr(rawProfile.city, DEFAULT_PROFILE.city, 100),
    currentRole2026: pickStr(rawProfile.currentRole2026, DEFAULT_PROFILE.currentRole2026, 80),
    email: pickStr(rawProfile.email, DEFAULT_PROFILE.email, 120),
    phoneDisplay: pickStr(rawProfile.phoneDisplay, DEFAULT_PROFILE.phoneDisplay, 40),
    phoneRaw: pickStr(rawProfile.phoneRaw, DEFAULT_PROFILE.phoneRaw, 30),
    whatsappUrl: pickStr(rawProfile.whatsappUrl, DEFAULT_PROFILE.whatsappUrl, 200),
    linkedinUrl: pickStr(rawProfile.linkedinUrl, DEFAULT_PROFILE.linkedinUrl, 240),
    instagramUrl: pickStr(rawProfile.instagramUrl, DEFAULT_PROFILE.instagramUrl, 240),
    instagramHandle: pickStr(rawProfile.instagramHandle, DEFAULT_PROFILE.instagramHandle, 60),
    heroSummary: pickStr(rawProfile.heroSummary, DEFAULT_PROFILE.heroSummary, 400),
    aboutBio: pickStr(rawProfile.aboutBio, DEFAULT_PROFILE.aboutBio, 1200),
    footerTagline: pickStr(rawProfile.footerTagline, DEFAULT_PROFILE.footerTagline, 240),
    updatedAt: typeof rawProfile.updatedAt === 'string' ? rawProfile.updatedAt : fallback.updatedAt,
  };

  const rawCv = raw.cv || ({} as Partial<CvConfig>);
  const cv: CvConfig = {
    url: typeof rawCv.url === 'string' && rawCv.url.trim() ? rawCv.url.trim() : null,
    fileName:
      typeof rawCv.fileName === 'string' && rawCv.fileName.trim() ? rawCv.fileName.trim() : null,
    mimeType:
      typeof rawCv.mimeType === 'string' && rawCv.mimeType.trim() ? rawCv.mimeType.trim() : null,
    updatedAt: typeof rawCv.updatedAt === 'string' ? rawCv.updatedAt : null,
  };

  const siteMedia: SiteMediaConfig = {
    heroImageUrl: pickStr(raw.siteMedia?.heroImageUrl, DEFAULT_SITE_MEDIA.heroImageUrl, 500),
    heroImageAlt: pickStr(raw.siteMedia?.heroImageAlt, DEFAULT_SITE_MEDIA.heroImageAlt, 180),
    aboutImageUrl: pickStr(raw.siteMedia?.aboutImageUrl, DEFAULT_SITE_MEDIA.aboutImageUrl, 500),
    aboutImageAlt: pickStr(raw.siteMedia?.aboutImageAlt, DEFAULT_SITE_MEDIA.aboutImageAlt, 180),
    aboutCaption: pickStr(raw.siteMedia?.aboutCaption, DEFAULT_SITE_MEDIA.aboutCaption, 80),
    updatedAt:
      typeof raw.siteMedia?.updatedAt === 'string' ? raw.siteMedia.updatedAt : fallback.updatedAt,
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

  const skills = Array.isArray(raw.skills)
    ? raw.skills
        .map((s, idx) => ({
          id: typeof s.id === 'string' && s.id.trim() ? s.id : `skill-${idx}`,
          name: typeof s.name === 'string' ? s.name.trim() : '',
          level: VALID_SKILL_LEVELS.includes(s.level) ? s.level : 'Intermediate',
          group: typeof s.group === 'string' && s.group.trim() ? s.group.trim() : 'Umum',
          description: typeof s.description === 'string' ? s.description.trim() : '',
          isPublished: typeof s.isPublished === 'boolean' ? s.isPublished : true,
          sortOrder: typeof s.sortOrder === 'number' ? s.sortOrder : idx,
          updatedAt: typeof s.updatedAt === 'string' ? s.updatedAt : fallback.updatedAt,
        }))
        .filter((s) => s.name.length > 0)
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : fallback.skills;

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

  const experiences = Array.isArray(raw.experiences)
    ? raw.experiences
        .map((e, idx) => ({
          ...e,
          sortOrder: typeof e.sortOrder === 'number' ? e.sortOrder : idx,
          isPublished: typeof e.isPublished === 'boolean' ? e.isPublished : true,
          details: Array.isArray(e.details) ? e.details : [],
          tags: Array.isArray(e.tags) ? e.tags : [],
          updatedAt: typeof e.updatedAt === 'string' ? e.updatedAt : fallback.updatedAt,
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : fallback.experiences;

  return {
    version: typeof raw.version === 'number' ? raw.version : 1,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : fallback.updatedAt,
    profile,
    cv,
    siteMedia,
    projects,
    skills,
    certifications,
    experiences,
  };
}

export async function readPortfolioStore(): Promise<PortfolioStoreData> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return createSeedStoreData();
  }

  // Strongly consistent metadata list: always picks the newest immutable manifest URL (zero CDN staleness)
  const listed = await list({ prefix: MANIFEST_PREFIX, limit: 50 });
  if (listed.blobs.length > 0) {
    const sorted = [...listed.blobs].sort((a, b) =>
      b.pathname.localeCompare(a.pathname)
    );
    const latest = sorted[0];
    const res = await fetch(latest.url, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Gagal membaca manifest portofolio (${res.status})`);
    }
    const parsed = (await res.json()) as Partial<PortfolioStoreData>;
    return normalizeStoreData(parsed);
  }

  // One-time seamless migration from legacy overwritten portfolio/data.json
  const legacyList = await list({ prefix: LEGACY_MANIFEST_PATHNAME, limit: 5 });
  const legacyBlob = legacyList.blobs.find(
    (b) => b.pathname === LEGACY_MANIFEST_PATHNAME
  );

  if (legacyBlob) {
    const res = await fetch(`${legacyBlob.url}?v=${Date.now()}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const parsed = (await res.json()) as Partial<PortfolioStoreData>;
      const migrated = normalizeStoreData(parsed);
      await writePortfolioStore(migrated);
      try {
        await del(legacyBlob.url);
      } catch {
        // Ignore cleanup failure on legacy file
      }
      return migrated;
    }
  }

  const seed = createSeedStoreData();
  await writePortfolioStore(seed);
  return seed;
}

export async function writePortfolioStore(data: PortfolioStoreData): Promise<PortfolioStoreData> {
  const next: PortfolioStoreData = {
    ...data,
    version: (data.version || 0) + 1,
    updatedAt: new Date().toISOString(),
  };

  // Write a brand-new immutable manifest blob so Vercel Blob CDN NEVER serves stale overwrites
  const stamp = String(Date.now()).padStart(15, '0');
  const ver = String(next.version).padStart(8, '0');
  const pathname = `${MANIFEST_PREFIX}v-${stamp}-${ver}.json`;

  const created = await put(pathname, JSON.stringify(next, null, 2), {
    access: 'public',
    addRandomSuffix: true,
    contentType: 'application/json',
  });

  // Clean up older manifest blobs in the background (keep only the newly written one)
  try {
    const existing = await list({ prefix: MANIFEST_PREFIX, limit: 50 });
    const oldUrls = existing.blobs
      .filter((b) => b.url !== created.url)
      .map((b) => b.url);
    if (oldUrls.length > 0) {
      await del(oldUrls);
    }
  } catch (err) {
    console.error('[manifest-cleanup] Gagal membersihkan manifest lama:', err);
  }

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
  if (store.cv.url) urls.add(store.cv.url);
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
  if (typeof raw !== 'string') throw new Error('Format URL file tidak valid.');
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
    : 'Web';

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

export function validateSkillInput(
  body: Record<string, unknown>
): Omit<SkillItem, 'id' | 'sortOrder' | 'updatedAt'> {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 100) {
    throw new Error('Nama keahlian wajib diisi (maksimal 100 karakter).');
  }

  const level = VALID_SKILL_LEVELS.includes(body.level as SkillLevel)
    ? (body.level as SkillLevel)
    : 'Intermediate';

  const group = typeof body.group === 'string' ? body.group.trim() : '';
  if (!group || group.length > 60) {
    throw new Error('Kategori keahlian wajib diisi (maksimal 60 karakter).');
  }

  const description =
    typeof body.description === 'string' ? body.description.trim().slice(0, 320) : '';
  const isPublished = typeof body.isPublished === 'boolean' ? body.isPublished : true;

  return {
    name,
    level,
    group,
    description,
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

export function validateExperienceInput(
  body: Record<string, unknown>
): Omit<ExperienceItem, 'id' | 'sortOrder' | 'updatedAt'> {
  const role = typeof body.role === 'string' ? body.role.trim() : '';
  if (!role || role.length > 120) {
    throw new Error('Peran atau jabatan wajib diisi (maksimal 120 karakter).');
  }

  const organization = typeof body.organization === 'string' ? body.organization.trim() : '';
  if (!organization || organization.length > 120) {
    throw new Error('Instansi atau organisasi wajib diisi.');
  }

  const period = typeof body.period === 'string' ? body.period.trim() : '';
  if (!period || period.length > 60) {
    throw new Error('Periode waktu wajib diisi (contoh: 2024 - SEKARANG).');
  }

  const shortPeriod =
    typeof body.shortPeriod === 'string' && body.shortPeriod.trim()
      ? body.shortPeriod.trim().slice(0, 24)
      : period.slice(0, 20);

  const location =
    typeof body.location === 'string' && body.location.trim()
      ? body.location.trim().slice(0, 100)
      : 'Sidoarjo, Jawa Timur';

  const about = typeof body.about === 'string' ? body.about.trim() : '';
  if (!about || about.length > 1000) {
    throw new Error('Ringkasan pengalaman wajib diisi (maksimal 1000 karakter).');
  }

  const details = Array.isArray(body.details)
    ? body.details
        .map((d) => (typeof d === 'string' ? d.trim() : ''))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const tags = Array.isArray(body.tags)
    ? body.tags
        .map((t) => (typeof t === 'string' ? t.trim() : ''))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const badgeText =
    typeof body.badgeText === 'string' && body.badgeText.trim()
      ? body.badgeText.trim().toUpperCase().slice(0, 4)
      : organization.slice(0, 2).toUpperCase();

  const preset =
    EXPERIENCE_CARD_PRESETS.find((p) => p.cardBg === body.cardBg) ||
    EXPERIENCE_CARD_PRESETS.find((p) => p.id === body.presetId) ||
    EXPERIENCE_CARD_PRESETS[0];

  const isPublished = typeof body.isPublished === 'boolean' ? body.isPublished : true;

  return {
    period,
    shortPeriod,
    role,
    organization,
    location,
    cardBg: preset.cardBg,
    badgeText,
    badgeBg: preset.badgeBg,
    about,
    details,
    tags,
    isPublished,
  };
}

export function validateProfileInput(
  body: Record<string, unknown>,
  existing: ProfileConfig
): ProfileConfig {
  const fullName = pickStr(body.fullName, existing.fullName, 120);
  const shortName = pickStr(body.shortName, existing.shortName, 40);
  const role = pickStr(body.role, existing.role, 120);
  const school = pickStr(body.school, existing.school, 120);
  const major = pickStr(body.major, existing.major, 140);
  const track = pickStr(body.track, existing.track, 80);
  const languages = pickStr(body.languages, existing.languages, 80);
  const city = pickStr(body.city, existing.city, 100);
  const currentRole2026 = pickStr(body.currentRole2026, existing.currentRole2026, 80);
  const email = pickStr(body.email, existing.email, 120);
  const phoneDisplay = pickStr(body.phoneDisplay, existing.phoneDisplay, 40);
  const phoneRaw = pickStr(body.phoneRaw, existing.phoneRaw, 30);

  const whatsappUrl =
    sanitizeOptionalHttpUrl(body.whatsappUrl) || existing.whatsappUrl;
  const linkedinUrl =
    sanitizeOptionalHttpUrl(body.linkedinUrl) || existing.linkedinUrl;
  const instagramUrl =
    sanitizeOptionalHttpUrl(body.instagramUrl) || existing.instagramUrl;
  const instagramHandle = pickStr(body.instagramHandle, existing.instagramHandle, 60);

  const heroSummary = pickStr(body.heroSummary, existing.heroSummary, 400);
  const aboutBio = pickStr(body.aboutBio, existing.aboutBio, 1200);
  const footerTagline = pickStr(body.footerTagline, existing.footerTagline, 240);

  return {
    fullName,
    shortName,
    role,
    school,
    major,
    track,
    languages,
    city,
    currentRole2026,
    email,
    phoneDisplay,
    phoneRaw,
    whatsappUrl,
    linkedinUrl,
    instagramUrl,
    instagramHandle,
    heroSummary,
    aboutBio,
    footerTagline,
    updatedAt: new Date().toISOString(),
  };
}
