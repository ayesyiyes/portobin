import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type {
  CertificationItem,
  ProfileConfig,
  ProjectItem,
  SkillItem,
} from '../types/portfolio';
import type { FolderKey } from '../components/FeaturedFolders';
import { ImageLightbox, type LightboxImage } from '../components/ImageLightbox';
import { Footer } from '../components/Footer';
import folderProjMdSvg from '../assets/figma/folder-proj-md.svg';
import folderBookMdSvg from '../assets/figma/folder-book-md.svg';
import folderLayersMdSvg from '../assets/figma/folder-layers-md.svg';

interface FolderDetailPageProps {
  folderKey: FolderKey;
  profile: ProfileConfig;
  projects: ProjectItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  onNavigate: (path: string) => void;
  onOpenResume: () => void;
}

const FOLDER_META: Record<
  FolderKey,
  { path: string; title: string; shortLabel: string; subtitle: string; icon: string }
> = {
  projects: {
    path: '/projects',
    title: 'Projects',
    shortLabel: 'Projects',
    subtitle: 'Karya pilihan yang pernah saya bangun dan kerjakan.',
    icon: folderProjMdSvg,
  },
  skills: {
    path: '/skills',
    title: 'Skills & Stack',
    shortLabel: 'Skills',
    subtitle: 'Daftar keahlian dan teknologi yang saya kuasai.',
    icon: folderBookMdSvg,
  },
  certs: {
    path: '/certs',
    title: 'Certs & Roles',
    shortLabel: 'Certs & Roles',
    subtitle: 'Sertifikasi, prestasi kompetisi, dan pengalaman organisasi aktif.',
    icon: folderLayersMdSvg,
  },
};

export function FolderDetailPage({
  folderKey,
  profile,
  projects,
  skills,
  certifications,
  onNavigate,
  onOpenResume,
}: FolderDetailPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);

  const meta = FOLDER_META[folderKey];

  useEffect(() => {
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [folderKey]);

  const query = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    if (!query) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.summary.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query))
    );
  }, [projects, query]);

  const filteredSkills = useMemo(() => {
    if (!query) return skills;
    return skills.filter(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query)
    );
  }, [skills, query]);

  const filteredCerts = useMemo(() => {
    if (!query) return certifications;
    return certifications.filter(
      (c) =>
        c.title.toLowerCase().includes(query) ||
        c.issuer.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
    );
  }, [certifications, query]);

  return (
    <div className="min-h-screen w-full bg-white text-[#18181b]">
      {/* Minimalist Professional Sticky Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#e4e4e7]/90 bg-white/90 backdrop-blur-md">
        <div className="mx-auto grid h-[62px] w-full max-w-[1050px] grid-cols-2 items-center px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
          {/* Left: Minimal Back Link */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg pr-2 text-[13px] font-bold text-[#52525c] transition-colors hover:text-[#18181b]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:-translate-x-0.5"
              >
                <path
                  d="M10 12.5L5.5 8L10 3.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Beranda</span>
            </button>
          </div>

          {/* Center (Desktop): Unified Segmented Switcher */}
          <nav
            aria-label="Navigasi halaman folder"
            className="hidden items-center rounded-full border border-[#e4e4e7]/80 bg-[#f4f4f5]/85 p-1 md:inline-flex"
          >
            {(['projects', 'skills', 'certs'] as const).map((key) => {
              const isActive = folderKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onNavigate(FOLDER_META[key].path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative min-h-[34px] cursor-pointer rounded-full px-4 text-[13px] font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-[#18181b] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                      : 'text-[#52525c] hover:text-[#18181b]'
                  }`}
                >
                  <span className="inline-flex items-center">
                    <span>{FOLDER_META[key].shortLabel}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right: Clean Minimal Resume Action */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[13px] font-bold text-[#18181b] transition-colors hover:border-[#18181b] hover:bg-[#18181b] hover:text-white"
            >
              Resume
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation: Flush 3-Column Underline Tabs */}
        <nav
          aria-label="Navigasi folder mobile"
          className="grid grid-cols-3 border-t border-[#f4f4f5] md:hidden"
        >
          {(['projects', 'skills', 'certs'] as const).map((key) => {
            const isActive = folderKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate(FOLDER_META[key].path)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[44px] cursor-pointer items-center justify-center px-2 text-[13px] font-bold transition-colors ${
                  isActive ? 'text-[#c82882]' : 'text-[#52525c] hover:text-[#18181b]'
                }`}
              >
                <span className="truncate">{FOLDER_META[key].shortLabel}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-4 bottom-0 left-4 h-[2px] rounded-full bg-[#c82882]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="relative mx-auto w-full max-w-[1050px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14">
        <div
          aria-hidden="true"
          className="canvas-grid-vignette pointer-events-none absolute top-0 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full opacity-55"
        />

        {/* Page Title Header */}
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-[52px] w-[52px] shrink-0 -rotate-6 items-center justify-center rounded-[16px] border-[1.6px] border-[#18181b] bg-[#fce7f3] shadow-[0_4px_12px_rgba(236,72,153,0.14)]">
              <img src={meta.icon} alt="" aria-hidden="true" className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.9px] text-[#18181b] sm:text-[38px]">
                {meta.title}
              </h1>
              <p className="mt-1.5 max-w-[600px] text-[15px] font-medium leading-relaxed text-[#52525c]">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <label className="relative block w-full sm:w-[270px]">
            <span className="sr-only">Cari di halaman {meta.title}</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Cari di ${meta.title.toLowerCase()}...`}
              className="h-11 w-full rounded-full border border-[#d4d4d8] bg-[#fafafa] px-4 text-[14px] font-medium text-[#18181b] placeholder:text-[#66666e] focus:border-[#c82882] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {/* Clean Direct Content per Folder (No Category Filters or Category Badges) */}
        <div className="relative mt-9">
          {/* PROJECTS PAGE */}
          {folderKey === 'projects' && (
            <>
              {filteredProjects.length === 0 ? (
                <EmptyFolderState
                  query={searchQuery}
                  onReset={() => setSearchQuery('')}
                />
              ) : (
                <div className="space-y-8">
                  {filteredProjects.map((project, idx) => (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                      className="overflow-hidden rounded-[26px] border border-[#e4e4e7] bg-[#fafafa] p-5 shadow-[0_8px_28px_-14px_rgba(24,24,27,0.08)] sm:p-7"
                    >
                      <div
                        className={`grid grid-cols-1 gap-6 ${
                          project.imageUrl
                            ? 'lg:grid-cols-[minmax(0,410px)_1fr] lg:items-start lg:gap-8'
                            : ''
                        }`}
                      >
                        {project.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                src: project.imageUrl!,
                                alt: project.imageAlt || project.title,
                                title: project.title,
                                subtitle: project.date,
                              })
                            }
                            aria-label={`Perbesar gambar proyek ${project.title}`}
                            className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[18px] border border-[#e4e4e7] bg-white shadow-[0_6px_18px_rgba(0,0,0,0.06)]"
                          >
                            <img
                              src={project.imageUrl}
                              alt={project.imageAlt || project.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-[#18181b]/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                              Perbesar gambar
                            </span>
                          </button>
                        )}

                        <div className="flex flex-col">
                          <span className="font-mono text-[12px] font-bold text-[#66666e]">
                            {project.date}
                          </span>

                          <h2 className="mt-1.5 text-[23px] font-extrabold leading-snug tracking-[-0.5px] text-[#18181b] sm:text-[26px]">
                            {project.title}
                          </h2>

                          <p className="mt-2.5 text-[15px] leading-relaxed text-[#3f3f46]">
                            {project.summary}
                          </p>

                          {project.highlights.length > 0 && (
                            <div className="mt-4">
                              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.8px] text-[#66666e]">
                                Poin Utama
                              </p>
                              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[#3f3f46]">
                                {project.highlights.map((h) => (
                                  <li key={h}>{h}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {(project.tags.length > 0 || project.demoUrl || project.repoUrl) && (
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#e4e4e7] pt-4">
                              <div className="flex flex-wrap gap-1.5">
                                {project.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-lg border border-[#e4e4e7] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#3f3f46]"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>

                              {(project.demoUrl || project.repoUrl) && (
                                <div className="flex flex-wrap items-center gap-2">
                                  {project.demoUrl && (
                                    <a
                                      href={project.demoUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex min-h-[42px] items-center rounded-full bg-[#c82882] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[#ec4899]"
                                    >
                                      Lihat Demo
                                    </a>
                                  )}
                                  {project.repoUrl && (
                                    <a
                                      href={project.repoUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex min-h-[42px] items-center rounded-full border border-[#d4d4d8] bg-white px-4 text-[13px] font-bold text-[#18181b] transition-colors hover:border-[#18181b]"
                                    >
                                      Repository
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* SKILLS PAGE */}
          {folderKey === 'skills' && (
            <>
              {filteredSkills.length === 0 ? (
                <EmptyFolderState
                  query={searchQuery}
                  onReset={() => setSearchQuery('')}
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredSkills.map((skill, idx) => (
                    <motion.div
                      key={skill.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.03 }}
                      className="flex flex-col justify-between rounded-[20px] border border-[#e4e4e7] bg-[#fafafa] p-5 transition-colors hover:border-[#f472b6] hover:bg-white"
                    >
                      <div>
                        <h2 className="text-[16px] font-bold leading-snug text-[#18181b]">
                          {skill.name}
                        </h2>
                        {skill.description && (
                          <p className="mt-2.5 text-[13px] leading-relaxed text-[#52525c]">
                            {skill.description}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* CERTIFICATIONS & ROLES PAGE */}
          {folderKey === 'certs' && (
            <>
              {filteredCerts.length === 0 ? (
                <EmptyFolderState
                  query={searchQuery}
                  onReset={() => setSearchQuery('')}
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {filteredCerts.map((cert, idx) => (
                    <motion.article
                      key={cert.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.04 }}
                      className="flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#e4e4e7] bg-[#fafafa] p-5 shadow-[0_4px_18px_-10px_rgba(24,24,27,0.06)]"
                    >
                      <div>
                        {cert.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                src: cert.imageUrl!,
                                alt: cert.imageAlt || cert.title,
                                title: cert.title,
                                subtitle: `${cert.issuer} · ${cert.date}`,
                              })
                            }
                            aria-label={`Perbesar sertifikat ${cert.title}`}
                            className="group relative mb-4 block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[14px] border border-[#e4e4e7] bg-white"
                          >
                            <img
                              src={cert.imageUrl}
                              alt={cert.imageAlt || cert.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-[#18181b]/80 px-3 py-1 text-[11px] font-bold text-white">
                              Lihat penuh
                            </span>
                          </button>
                        )}

                        <span className="font-mono text-[12px] font-bold text-[#66666e]">
                          {cert.date}
                        </span>

                        <h2 className="mt-1.5 text-[19px] font-extrabold leading-snug tracking-[-0.3px] text-[#18181b]">
                          {cert.title}
                        </h2>
                        <p className="mt-0.5 text-[14px] font-semibold text-[#52525c]">
                          {cert.issuer}
                        </p>
                        <p className="mt-2.5 text-[14px] leading-relaxed text-[#3f3f46]">
                          {cert.description}
                        </p>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer profile={profile} />
      <ImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}

function EmptyFolderState({
  query,
  onReset,
}: {
  query: string;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[22px] border border-dashed border-[#d4d4d8] bg-[#fafafa] px-6 py-14 text-center">
      <p className="text-[16px] font-bold text-[#18181b]">
        {query ? `Tidak ada hasil untuk "${query}"` : 'Belum ada item yang ditampilkan'}
      </p>
      <p className="mt-1 text-[13px] text-[#52525c]">
        {query
          ? 'Coba kata kunci lain untuk melihat daftar yang tersedia.'
          : 'Konten dapat ditambahkan kapan saja melalui halaman Admin.'}
      </p>
      {query && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 min-h-[44px] cursor-pointer rounded-full bg-[#18181b] px-5 text-[13px] font-bold text-white hover:bg-[#c82882]"
        >
          Reset pencarian
        </button>
      )}
    </div>
  );
}
