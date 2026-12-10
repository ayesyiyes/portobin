import { useEffect, useState } from 'react';
import { CERTIFICATIONS, DEFAULT_SITE_MEDIA, PROJECTS } from '../data/ayska';
import type {
  CertificationItem,
  ProjectItem,
  PublicPortfolioPayload,
  SiteMediaConfig,
} from '../types/portfolio';

const CACHE_KEY = 'ayska_portfolio_cache_v1';

interface CachedPortfolio {
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  certifications: CertificationItem[];
  updatedAt?: string;
}

export function readPortfolioCache(): CachedPortfolio | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedPortfolio>;
    if (!parsed || typeof parsed !== 'object' || !parsed.siteMedia) return null;
    return {
      siteMedia: {
        ...DEFAULT_SITE_MEDIA,
        ...parsed.siteMedia,
      },
      projects: Array.isArray(parsed.projects) ? parsed.projects : PROJECTS,
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : CERTIFICATIONS,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

export function writePortfolioCache(patch: Partial<CachedPortfolio>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = readPortfolioCache();
    const next: CachedPortfolio = {
      siteMedia: patch.siteMedia
        ? { ...DEFAULT_SITE_MEDIA, ...patch.siteMedia }
        : current?.siteMedia || DEFAULT_SITE_MEDIA,
      projects: patch.projects ?? current?.projects ?? PROJECTS,
      certifications: patch.certifications ?? current?.certifications ?? CERTIFICATIONS,
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

interface UsePortfolioDataResult {
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  certifications: CertificationItem[];
  mediaReady: boolean;
  isHydrated: boolean;
}

export function usePortfolioData(): UsePortfolioDataResult {
  const [initialCache] = useState<CachedPortfolio | null>(() => readPortfolioCache());
  const [siteMedia, setSiteMedia] = useState<SiteMediaConfig>(
    () => initialCache?.siteMedia || DEFAULT_SITE_MEDIA
  );
  const [projects, setProjects] = useState<ProjectItem[]>(
    () => initialCache?.projects || PROJECTS
  );
  const [certifications, setCertifications] = useState<CertificationItem[]>(
    () => initialCache?.certifications || CERTIFICATIONS
  );
  const [isHydrated, setIsHydrated] = useState(false);

  // Ready immediately on refresh/return visit via cache; waits for live fetch on cold visit
  // so old static /ayska.jpg NEVER flashes before the real Blob photo arrives.
  const mediaReady = Boolean(initialCache) || isHydrated;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch('/api/portfolio', {
          signal: controller.signal,
          cache: 'no-store',
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return;
        const data = (await res.json()) as Partial<PublicPortfolioPayload>;
        if (!active) return;

        const nextMedia = data.siteMedia
          ? { ...DEFAULT_SITE_MEDIA, ...data.siteMedia }
          : DEFAULT_SITE_MEDIA;
        const nextProjects = Array.isArray(data.projects) ? data.projects : PROJECTS;
        const nextCerts = Array.isArray(data.certifications)
          ? data.certifications
          : CERTIFICATIONS;

        setSiteMedia(nextMedia);
        setProjects(nextProjects);
        setCertifications(nextCerts);

        writePortfolioCache({
          siteMedia: nextMedia,
          projects: nextProjects,
          certifications: nextCerts,
          updatedAt: data.updatedAt,
        });
      } catch {
        // Silently retain cached or static fallback data when offline
      } finally {
        if (active) setIsHydrated(true);
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return { siteMedia, projects, certifications, mediaReady, isHydrated };
}
