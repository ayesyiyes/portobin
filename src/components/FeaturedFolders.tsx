import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CERTIFICATIONS,
  PROJECTS,
  SKILLS,
  type CertificationItem,
  type ProjectItem,
  type SkillItem,
} from '../data/ayska';
import folderHeaderSvg from '../assets/figma/folder-header.svg';
import folderBackSvg from '../assets/figma/folder-back.svg';
import folderFrontSvg from '../assets/figma/folder-front.svg';
import folderProjMdSvg from '../assets/figma/folder-proj-md.svg';
import folderBookMdSvg from '../assets/figma/folder-book-md.svg';
import folderLayersMdSvg from '../assets/figma/folder-layers-md.svg';
import folderArrowSvg from '../assets/figma/folder-arrow.svg';

export type FolderKey = 'projects' | 'skills' | 'certs';

interface FeaturedFoldersProps {
  projects?: ProjectItem[];
  skills?: SkillItem[];
  certifications?: CertificationItem[];
  onOpenFolder: (folder: FolderKey) => void;
}

interface FolderMeta {
  key: FolderKey;
  title: string;
  subtitle: string;
  iconMd: string;
  quickItems: string[];
}

export function FeaturedFolders({
  projects = PROJECTS,
  skills = SKILLS,
  certifications = CERTIFICATIONS,
  onOpenFolder,
}: FeaturedFoldersProps) {
  const [hoveredKey, setHoveredKey] = useState<FolderKey | null>(null);

  const folders: FolderMeta[] = useMemo(() => {
    const projectQuick =
      projects.length > 0
        ? projects.slice(0, 3).map((p) => p.title)
        : ['Belum ada proyek dipublikasikan'];

    const skillGroups = Array.from(new Set(skills.map((s) => s.group)));
    const skillQuick =
      skills.length > 0
        ? skillGroups.slice(0, 3).map((grp) => {
            const names = skills
              .filter((s) => s.group === grp)
              .slice(0, 2)
              .map((s) => s.name)
              .join(', ');
            return `${grp}: ${names}`;
          })
        : ['Belum ada keahlian dipublikasikan'];

    const certQuick =
      certifications.length > 0
        ? certifications.slice(0, 3).map((c) => c.title)
        : ['Belum ada sertifikasi dipublikasikan'];

    return [
      {
        key: 'projects',
        title: 'Projects',
        subtitle: 'Karya ML & Web Development pilihan',
        iconMd: folderProjMdSvg,
        quickItems: projectQuick,
      },
      {
        key: 'skills',
        title: 'Skills & Stack',
        subtitle: 'Data Science, Web Development & Soft Skills',
        iconMd: folderBookMdSvg,
        quickItems: skillQuick,
      },
      {
        key: 'certs',
        title: 'Certs & Roles',
        subtitle: 'Sertifikasi, prestasi & organisasi',
        iconMd: folderLayersMdSvg,
        quickItems: certQuick,
      },
    ];
  }, [projects, skills, certifications]);

  return (
    <section
      id="folders"
      className="relative z-10 w-full px-5 py-16 sm:px-8 sm:py-20"
    >
      {/* Subtle canvas grid vignette matching node 1:126 */}
      <div
        aria-hidden="true"
        className="canvas-grid-vignette pointer-events-none absolute top-20 left-1/2 h-[620px] w-[900px] -translate-x-1/2 rounded-full opacity-60"
      />

      <div className="relative mx-auto flex w-full max-w-[1050px] flex-col">
        {/* Section Header matching node 1:128 */}
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            {/* Tilted -12deg soft blush folder badge */}
            <div className="flex h-[42px] w-[42px] shrink-0 -rotate-12 items-center justify-center rounded-[12px] border-[1.6px] border-[#18181b] bg-[#fce7f3] shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
              <img src={folderHeaderSvg} alt="" aria-hidden="true" className="h-[22px] w-[22px]" />
            </div>
            <div>
              <h2 className="text-[26px] font-bold leading-[34px] tracking-[-0.75px] text-[#18181b] sm:text-[30px] sm:leading-[36px]">
                Featured Folders
              </h2>
              <p className="pt-1 text-[14px] font-medium leading-5 text-[#66666e]">
                Open a folder. Peek around.
              </p>
            </div>
          </div>

          {/* Right Action Pills matching node 1:139 */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenFolder('skills')}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[13px] font-bold text-[#27272a] shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-colors hover:border-[#18181b]/30 hover:bg-[#fafafa]"
            >
              Lihat Keahlian
            </button>
            <button
              type="button"
              onClick={() => onOpenFolder('projects')}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#18181b] px-4 text-[13px] font-bold text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#ec4899]"
            >
              Semua Proyek
            </button>
          </div>
        </div>

        {/* 3-Column Interactive Mac Folder Grid matching node 1:145 */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-2 md:gap-7 lg:grid-cols-3 lg:gap-10">
          {folders.map((folder, index) => {
            const isHovered = hoveredKey === folder.key;
            return (
              <motion.article
                key={folder.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                onMouseEnter={() => setHoveredKey(folder.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocusCapture={() => setHoveredKey(folder.key)}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setHoveredKey(null);
                  }
                }}
                className={`group flex flex-col rounded-[24px] border p-3.5 transition-[background-color,border-color,box-shadow] duration-200 sm:p-4 ${
                  isHovered
                    ? 'border-[#d4d4d8] bg-white shadow-[0_20px_44px_-10px_rgba(24,24,27,0.14),0_4px_14px_rgba(24,24,27,0.06)]'
                    : 'border-transparent bg-transparent shadow-none'
                }`}
              >
                {/* Interactive 3D Folder Button -> Opens Dedicated Page */}
                <button
                  type="button"
                  onClick={() => onOpenFolder(folder.key)}
                  aria-label={`Buka halaman ${folder.title}: ${folder.subtitle}`}
                  className="w-full cursor-pointer text-left focus-visible:outline-none"
                >
                  {/* Folder Stage Box matching node 1:148 (h-250px, subtle border & dot stage) */}
                  <div className="folder-stage-bg relative h-[250px] w-full overflow-hidden rounded-[16px] border border-[#e4e4e7]/70">
                    {/* Soft shadow ellipse on floor */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1.5 left-1/2 h-4 w-[78%] -translate-x-1/2 rounded-full bg-black/12 blur-md"
                    />

                    {/* Folder Back SVG */}
                    <img
                      src={folderBackSvg}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-2 left-1/2 w-[92%] max-w-[274px] -translate-x-1/2 select-none"
                    />

                    {/* Peeking Mini Window Cards fanning out with spring animation on hover */}
                    <FolderPeekCards
                      folderKey={folder.key}
                      isOpen={isHovered}
                      projects={projects}
                      skills={skills}
                      certifications={certifications}
                    />

                    {/* Folder Front Cover SVG */}
                    <motion.div
                      animate={
                        isHovered
                          ? { y: 4, scaleY: 0.96, originY: 1 }
                          : { y: 0, scaleY: 1, originY: 1 }
                      }
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className="pointer-events-none absolute bottom-2 left-1/2 h-[154px] w-[92%] max-w-[274px] -translate-x-1/2"
                    >
                      <img
                        src={folderFrontSvg}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                      />
                    </motion.div>
                  </div>

                  {/* Folder Header Row underneath matching node 1:200 */}
                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <img
                          src={folder.iconMd}
                          alt=""
                          aria-hidden="true"
                          className="h-5 w-5"
                        />
                        <h3 className="text-[20px] font-bold leading-7 tracking-[-0.5px] text-[#18181b] transition-colors group-hover:text-[#ec4899]">
                          {folder.title}
                        </h3>
                      </div>
                      <p className="pt-0.5 text-[14px] font-medium leading-5 text-[#52525c]">
                        {folder.subtitle}
                      </p>
                    </div>
                    <img
                      src={folderArrowSvg}
                      alt=""
                      aria-hidden="true"
                      className="mt-1 h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                </button>

                {/* Desktop-only fixed-height hover preview slot: zero wasted gap on mobile, zero layout shift on desktop */}
                <div className="hidden lg:mt-3 lg:block lg:h-[152px] lg:overflow-hidden lg:pt-2">
                  {isHovered && (
                    <motion.div
                      key="items"
                      initial={{ y: 6 }}
                      animate={{ y: 0 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="flex flex-col gap-1.5 border-t border-[#e4e4e7] pt-3 opacity-100"
                    >
                      {folder.quickItems.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => onOpenFolder(folder.key)}
                          className="flex min-h-[36px] cursor-pointer items-center justify-between rounded-xl border border-[#e4e4e7] bg-[#fafafa] px-3 py-1.5 text-left text-[13px] font-semibold text-[#18181b] opacity-100 transition-colors hover:border-[#f472b6] hover:bg-[#fdf2f8] hover:text-[#c82882]"
                        >
                          <span className="truncate">{item}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProjectPeekGraphic({ project }: { project: ProjectItem }) {
  if (project.imageUrl) {
    return (
      <div className="mt-1.5 flex-1 overflow-hidden rounded-[8px] border border-[#e4e4e7]/70 bg-[#fafafa]">
        <img src={project.imageUrl} alt="" className="h-full w-full object-cover" />
      </div>
    );
  }

  if (project.previewType === 'food') {
    return (
      <div className="mt-1.5 flex flex-1 flex-col justify-between rounded-[8px] border border-[#e4e4e7]/70 bg-[#fce7f3]/70 p-2">
        <div className="flex items-center justify-between">
          <span className="h-2.5 w-14 rounded bg-[#f472b6]" />
          <span className="h-3 w-8 rounded-full bg-white" />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <span className="h-9 rounded bg-white shadow-2xs" />
          <span className="h-9 rounded bg-white shadow-2xs" />
        </div>
        <span className="truncate font-mono text-[8px] font-bold text-[#c82882]">
          {project.tags.slice(0, 2).join(' · ') || project.category}
        </span>
      </div>
    );
  }

  if (project.previewType === 'batik') {
    return (
      <div className="mt-1.5 flex flex-1 flex-col justify-between rounded-[8px] border border-[#e4e4e7]/70 bg-[#fae8ff]/70 p-2">
        <div className="grid grid-cols-3 gap-1 pt-1">
          <span className="h-7 rounded bg-[#f9a8d4]" />
          <span className="h-7 rounded bg-[#f472b6]" />
          <span className="h-7 rounded bg-[#ec4899]/80" />
        </div>
        <span className="truncate font-mono text-[8px] font-bold text-[#a21caf]">
          {project.tags.slice(0, 2).join(' · ') || project.category}
        </span>
      </div>
    );
  }

  return (
    <div className="mt-1.5 flex flex-1 flex-col justify-between rounded-[8px] border border-[#e4e4e7]/70 bg-[#fdf2f8] p-2">
      <div className="flex items-end gap-1 pt-2">
        <span className="h-5 w-3 rounded-t bg-[#fce7f3]" />
        <span className="h-9 w-3 rounded-t bg-[#fbcfe8]" />
        <span className="h-7 w-3 rounded-t bg-[#f9a8d4]" />
        <span className="h-12 w-3 rounded-t bg-[#f472b6]" />
        <span className="h-10 w-3 rounded-t bg-[#ec4899]" />
      </div>
      <span className="truncate font-mono text-[8px] font-bold text-[#c82882]">
        {project.tags.slice(0, 2).join(' · ') || project.category}
      </span>
    </div>
  );
}

function FolderPeekCards({
  folderKey,
  isOpen,
  projects,
  skills,
  certifications,
}: {
  folderKey: FolderKey;
  isOpen: boolean;
  projects: ProjectItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
}) {
  if (folderKey === 'projects') {
    const [p0, p1, p2] = projects.slice(0, 3);
    return (
      <>
        {p0 && (
          <motion.div
            animate={
              isOpen
                ? { y: -26, x: -12, rotate: -12, scale: 1.03 }
                : { y: 0, x: 0, rotate: -8.5, scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="pointer-events-none absolute top-[48px] left-[6%] flex h-[155px] w-[150px] flex-col overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          >
            <MiniWindowBar tag={p0.category} />
            <ProjectPeekGraphic project={p0} />
            <p className="truncate pt-1.5 text-[9px] font-bold text-[#18181b]">
              {p0.shortTitle || p0.title}
            </p>
          </motion.div>
        )}

        {p1 && (
          <motion.div
            animate={
              isOpen
                ? { y: -34, rotate: 0, scale: 1.05 }
                : { y: 0, rotate: -1.5, scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="pointer-events-none absolute top-[44px] left-1/2 flex h-[165px] w-[166px] -translate-x-1/2 flex-col overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.09)]"
          >
            <MiniWindowBar tag={p1.category} />
            <ProjectPeekGraphic project={p1} />
            <p className="truncate pt-1.5 text-[9px] font-bold text-[#18181b]">
              {p1.shortTitle || p1.title}
            </p>
          </motion.div>
        )}

        {p2 && (
          <motion.div
            animate={
              isOpen
                ? { y: -24, x: 12, rotate: 9, scale: 1.03 }
                : { y: 0, x: 0, rotate: 3.5, scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="pointer-events-none absolute top-[48px] right-[6%] flex h-[160px] w-[154px] flex-col overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          >
            <MiniWindowBar tag={p2.category} />
            <ProjectPeekGraphic project={p2} />
            <p className="truncate pt-1.5 text-[9px] font-bold text-[#18181b]">
              {p2.shortTitle || p2.title}
            </p>
          </motion.div>
        )}
      </>
    );
  }

  if (folderKey === 'skills') {
    const groups = Array.from(new Set(skills.map((s) => s.group)));
    const g0 = groups[0] || 'Data & AI';
    const g1 = groups[1] || 'Web Dev';
    const g0Skills = skills.filter((s) => s.group === g0).slice(0, 2);
    const g1Skills = skills.filter((s) => s.group === g1).slice(0, 2);

    return (
      <>
        <motion.div
          animate={
            isOpen ? { y: -24, x: -10, rotate: -10 } : { y: 0, x: 0, rotate: -6 }
          }
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="pointer-events-none absolute top-[54px] left-[10%] flex h-[146px] w-[156px] flex-col rounded-[12px] border border-[#e4e4e7] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.07)]"
        >
          <MiniWindowBar tag={g0} />
          <div className="mt-2 space-y-1.5">
            {g0Skills.map((s, i) => (
              <span
                key={s.id}
                className={`block truncate rounded px-1.5 py-1 text-[8.5px] font-bold ${
                  i === 0 ? 'bg-[#fdf2f8] text-[#c82882]' : 'bg-[#f4f4f5] text-[#3f3f46]'
                }`}
              >
                {s.name}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div
          animate={
            isOpen ? { y: -28, x: 10, rotate: 7 } : { y: 0, x: 0, rotate: 4 }
          }
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="pointer-events-none absolute top-[50px] right-[10%] flex h-[150px] w-[160px] flex-col rounded-[12px] border border-[#e4e4e7] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        >
          <MiniWindowBar tag={g1} />
          <div className="mt-2 space-y-1.5">
            {g1Skills.map((s, i) => (
              <span
                key={s.id}
                className={`block truncate rounded px-1.5 py-1 text-[8.5px] font-bold ${
                  i === 0 ? 'bg-[#fce7f3] text-[#c82882]' : 'bg-[#f4f4f5] text-[#3f3f46]'
                }`}
              >
                {s.name}
              </span>
            ))}
          </div>
        </motion.div>
      </>
    );
  }

  const c0 = certifications[0];
  const c1 = certifications[1];

  return (
    <>
      <motion.div
        animate={
          isOpen ? { y: -24, x: -10, rotate: -9 } : { y: 0, x: 0, rotate: -5 }
        }
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="pointer-events-none absolute top-[54px] left-[10%] flex h-[146px] w-[156px] flex-col overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.07)]"
      >
        <MiniWindowBar tag={c0?.category || '2025'} />
        {c0?.imageUrl ? (
          <div className="mt-1.5 flex-1 overflow-hidden rounded-[6px] border border-[#e4e4e7]">
            <img src={c0.imageUrl} alt="" className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="mt-2 space-y-1.5">
            <span className="block truncate rounded bg-[#fce7f3] px-1.5 py-1 text-[9px] font-bold text-[#c82882]">
              {c0?.title || 'Juara 1 Nasional'}
            </span>
            <span className="block truncate rounded bg-[#fdf2f8] px-1.5 py-1 text-[8px] font-semibold text-[#c82882]">
              {c0?.issuer || 'Azure AI-900 · DigiUp'}
            </span>
          </div>
        )}
      </motion.div>

      <motion.div
        animate={
          isOpen ? { y: -28, x: 10, rotate: 8 } : { y: 0, x: 0, rotate: 4 }
        }
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="pointer-events-none absolute top-[50px] right-[10%] flex h-[150px] w-[160px] flex-col overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
      >
        <MiniWindowBar tag={c1?.category || '2026'} />
        {c1?.imageUrl ? (
          <div className="mt-1.5 flex-1 overflow-hidden rounded-[6px] border border-[#e4e4e7]">
            <img src={c1.imageUrl} alt="" className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="mt-2 space-y-1.5">
            <span className="block truncate rounded bg-[#f4f4f5] px-1.5 py-1 text-[9px] font-bold text-[#18181b]">
              {c1?.title || 'Ketua OSIS'}
            </span>
            <span className="block truncate rounded bg-[#f4f4f5] px-1.5 py-1 text-[8px] font-semibold text-[#3f3f46]">
              {c1?.issuer || 'Dewan Ambalan · SBH'}
            </span>
          </div>
        )}
      </motion.div>
    </>
  );
}

function MiniWindowBar({ tag }: { tag: string }) {
  return (
    <div className="flex items-center justify-between border-b border-[#f4f4f5] pb-1.5">
      <div className="flex items-center gap-1" aria-hidden="true">
        <span className="h-[6px] w-[6px] rounded-full bg-[#ff6467]" />
        <span className="h-[6px] w-[6px] rounded-full bg-[#ffb900]" />
        <span className="h-[6px] w-[6px] rounded-full bg-[#00d492]" />
      </div>
      <span className="max-w-[78px] truncate rounded bg-[#f4f4f5] px-1.5 py-[1px] text-[7.5px] font-bold text-[#3f3f46]">
        {tag}
      </span>
    </div>
  );
}
