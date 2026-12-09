export type ProjectCategory = 'ML' | 'UI/UX' | 'Product' | 'Web' | 'Data';
export type ProjectPreviewType = 'ml' | 'food' | 'batik';

export interface ProjectItem {
  id: string;
  title: string;
  shortTitle: string;
  category: ProjectCategory;
  date: string;
  summary: string;
  highlights: string[];
  tags: string[];
  accentBg: string;
  accentColor: string;
  previewType: ProjectPreviewType;
  statusNote: string;
  imageUrl: string | null;
  imageAlt: string;
  demoUrl: string | null;
  repoUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
  updatedAt: string;
}

export type CertificationCategory = 'Sertifikasi' | 'Prestasi' | 'Organisasi';

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: CertificationCategory;
  description: string;
  imageUrl: string | null;
  imageAlt: string;
  credentialUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface SiteMediaConfig {
  heroImageUrl: string;
  heroImageAlt: string;
  aboutImageUrl: string;
  aboutImageAlt: string;
  aboutCaption: string;
  updatedAt: string;
}

export interface PortfolioStoreData {
  version: number;
  updatedAt: string;
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  certifications: CertificationItem[];
}

export interface PublicPortfolioPayload {
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  certifications: CertificationItem[];
  updatedAt: string;
}

export interface ProjectAccentPreset {
  id: string;
  label: string;
  accentBg: string;
  accentColor: string;
}

export const PROJECT_ACCENT_PRESETS: ProjectAccentPreset[] = [
  { id: 'blush', label: 'Soft Blush', accentBg: '#fdf2f8', accentColor: '#c82882' },
  { id: 'sakura', label: 'Sakura Pink', accentBg: '#fce7f3', accentColor: '#c82882' },
  { id: 'orchid', label: 'Orchid Plum', accentBg: '#fae8ff', accentColor: '#a21caf' },
];
