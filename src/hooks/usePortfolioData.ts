import { useEffect, useState } from 'react';
import {
  CERTIFICATIONS,
  DEFAULT_CV,
  DEFAULT_PROFILE,
  DEFAULT_SITE_MEDIA,
  EXPERIENCES,
  PROJECTS,
  SKILLS,
} from '../data/ayska';
import type {
  CertificationItem,
  CvConfig,
  ExperienceItem,
  ProfileConfig,
  ProjectItem,
  PublicPortfolioPayload,
  SiteMediaConfig,
  SkillItem,
} from '../types/portfolio';

const CACHE_KEY = 'ayska_portfolio_cache_v2';

interface CachedPortfolio {
  profile: ProfileConfig;
  cv: CvConfig;
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  experiences: ExperienceItem[];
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
      profile: {
        ...DEFAULT_PROFILE,
        ...(parsed.profile || {}),
      },
      cv: {
        ...DEFAULT_CV,
        ...(parsed.cv || {}),
      },
      siteMedia: {
        ...DEFAULT_SITE_MEDIA,
        ...parsed.siteMedia,
      },
      projects: Array.isArray(parsed.projects) ? parsed.projects : PROJECTS,
      skills: Array.isArray(parsed.skills) ? parsed.skills : SKILLS,
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : CERTIFICATIONS,
      experiences: Array.isArray(parsed.experiences) ? parsed.experiences : EXPERIENCES,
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
      profile: patch.profile
        ? { ...DEFAULT_PROFILE, ...patch.profile }
        : current?.profile || DEFAULT_PROFILE,
      cv: patch.cv ? { ...DEFAULT_CV, ...patch.cv } : current?.cv || DEFAULT_CV,
      siteMedia: patch.siteMedia
        ? { ...DEFAULT_SITE_MEDIA, ...patch.siteMedia }
        : current?.siteMedia || DEFAULT_SITE_MEDIA,
      projects: patch.projects ?? current?.projects ?? PROJECTS,
      skills: patch.skills ?? current?.skills ?? SKILLS,
      certifications: patch.certifications ?? current?.certifications ?? CERTIFICATIONS,
      experiences: patch.experiences ?? current?.experiences ?? EXPERIENCES,
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

interface UsePortfolioDataResult {
  profile: ProfileConfig;
  cv: CvConfig;
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  experiences: ExperienceItem[];
  mediaReady: boolean;
  isHydrated: boolean;
}

export function usePortfolioData(): UsePortfolioDataResult {
  const [initialCache] = useState<CachedPortfolio | null>(() => readPortfolioCache());
  const [profile, setProfile] = useState<ProfileConfig>(
    () => initialCache?.profile || DEFAULT_PROFILE
  );
  const [cv, setCv] = useState<CvConfig>(() => initialCache?.cv || DEFAULT_CV);
  const [siteMedia, setSiteMedia] = useState<SiteMediaConfig>(
    () => initialCache?.siteMedia || DEFAULT_SITE_MEDIA
  );
  const [projects, setProjects] = useState<ProjectItem[]>(
    () => initialCache?.projects || PROJECTS
  );
  const [skills, setSkills] = useState<SkillItem[]>(() => initialCache?.skills || SKILLS);
  const [certifications, setCertifications] = useState<CertificationItem[]>(
    () => initialCache?.certifications || CERTIFICATIONS
  );
  const [experiences, setExperiences] = useState<ExperienceItem[]>(
    () => initialCache?.experiences || EXPERIENCES
  );
  const [isHydrated, setIsHydrated] = useState(false);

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

        const nextProfile = data.profile
          ? { ...DEFAULT_PROFILE, ...data.profile }
          : DEFAULT_PROFILE;
        const nextCv = data.cv ? { ...DEFAULT_CV, ...data.cv } : DEFAULT_CV;
        const nextMedia = data.siteMedia
          ? { ...DEFAULT_SITE_MEDIA, ...data.siteMedia }
          : DEFAULT_SITE_MEDIA;
        const nextProjects = Array.isArray(data.projects) ? data.projects : PROJECTS;
        const nextSkills = Array.isArray(data.skills) ? data.skills : SKILLS;
        const nextCerts = Array.isArray(data.certifications)
          ? data.certifications
          : CERTIFICATIONS;
        const nextExps = Array.isArray(data.experiences) ? data.experiences : EXPERIENCES;

        setProfile(nextProfile);
        setCv(nextCv);
        setSiteMedia(nextMedia);
        setProjects(nextProjects);
        setSkills(nextSkills);
        setCertifications(nextCerts);
        setExperiences(nextExps);

        writePortfolioCache({
          profile: nextProfile,
          cv: nextCv,
          siteMedia: nextMedia,
          projects: nextProjects,
          skills: nextSkills,
          certifications: nextCerts,
          experiences: nextExps,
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

  return {
    profile,
    cv,
    siteMedia,
    projects,
    skills,
    certifications,
    experiences,
    mediaReady,
    isHydrated,
  };
}
