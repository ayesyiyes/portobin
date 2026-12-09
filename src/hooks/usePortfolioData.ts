import { useEffect, useState } from 'react';
import { CERTIFICATIONS, DEFAULT_SITE_MEDIA, PROJECTS } from '../data/ayska';
import type {
  CertificationItem,
  ProjectItem,
  PublicPortfolioPayload,
  SiteMediaConfig,
} from '../types/portfolio';

interface UsePortfolioDataResult {
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  certifications: CertificationItem[];
  isHydrated: boolean;
}

export function usePortfolioData(): UsePortfolioDataResult {
  const [siteMedia, setSiteMedia] = useState<SiteMediaConfig>(DEFAULT_SITE_MEDIA);
  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [certifications, setCertifications] =
    useState<CertificationItem[]>(CERTIFICATIONS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch('/api/portfolio', {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return;
        const data = (await res.json()) as Partial<PublicPortfolioPayload>;
        if (!active) return;

        if (data.siteMedia) {
          setSiteMedia({
            ...DEFAULT_SITE_MEDIA,
            ...data.siteMedia,
          });
        }
        if (Array.isArray(data.projects)) {
          setProjects(data.projects);
        }
        if (Array.isArray(data.certifications)) {
          setCertifications(data.certifications);
        }
      } catch {
        // Silently retain static fallback seed data so public portfolio never breaks
      } finally {
        if (active) setIsHydrated(true);
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return { siteMedia, projects, certifications, isHydrated };
}
