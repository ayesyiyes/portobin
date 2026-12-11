export type ProjectCategory = 'ML' | 'Web' | 'Product' | 'Data' | 'UI/UX';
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

export type SkillLevel = 'Basic' | 'Intermediate' | 'Advanced';

export interface SkillItem {
  id: string;
  name: string;
  level: SkillLevel;
  group: string;
  description: string;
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

export interface ExperienceItem {
  id: string;
  period: string;
  shortPeriod: string;
  role: string;
  organization: string;
  location: string;
  cardBg: string;
  badgeText: string;
  badgeBg: string;
  about: string;
  details: string[];
  tags: string[];
  isPublished: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface ProfileConfig {
  fullName: string;
  shortName: string;
  role: string;
  school: string;
  major: string;
  track: string;
  languages: string;
  city: string;
  currentRole2026: string;
  email: string;
  phoneDisplay: string;
  phoneRaw: string;
  whatsappUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  heroSummary: string;
  aboutBio: string;
  footerTagline: string;
  updatedAt: string;
}

export interface CvConfig {
  url: string | null;
  fileName: string | null;
  mimeType: string | null;
  updatedAt: string | null;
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
  profile: ProfileConfig;
  cv: CvConfig;
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  experiences: ExperienceItem[];
}

export interface PublicPortfolioPayload {
  profile: ProfileConfig;
  cv: CvConfig;
  siteMedia: SiteMediaConfig;
  projects: ProjectItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  experiences: ExperienceItem[];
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

export interface ExperienceCardPreset {
  id: string;
  label: string;
  cardBg: string;
  badgeBg: string;
}

export const EXPERIENCE_CARD_PRESETS: ExperienceCardPreset[] = [
  { id: 'sakura', label: 'Sakura Pink', cardBg: '#f9a8d4', badgeBg: '#ec4899' },
  { id: 'rose', label: 'Rose Pink', cardBg: '#f472b6', badgeBg: '#c82882' },
  { id: 'pastel', label: 'Pastel Blush', cardBg: '#fbcfe8', badgeBg: '#ec4899' },
  { id: 'lilac', label: 'Soft Lilac', cardBg: '#f5d0fe', badgeBg: '#c026d3' },
  { id: 'orchid', label: 'Orchid Pink', cardBg: '#f0abfc', badgeBg: '#a21caf' },
  { id: 'blush', label: 'Light Blush', cardBg: '#fce7f3', badgeBg: '#c82882' },
];

export const DEFAULT_SKILL_GROUPS = [
  'Data & AI',
  'Web Development',
  'Database',
  'Soft Skills',
];
