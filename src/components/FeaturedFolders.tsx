import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
import folderProjSmSvg from '../assets/figma/folder-proj-sm.svg';
import folderProjMdSvg from '../assets/figma/folder-proj-md.svg';
import folderBookSmSvg from '../assets/figma/folder-book-sm.svg';
import folderBookMdSvg from '../assets/figma/folder-book-md.svg';
import folderLayersSmSvg from '../assets/figma/folder-layers-sm.svg';
import folderLayersMdSvg from '../assets/figma/folder-layers-md.svg';
import folderArrowSvg from '../assets/figma/folder-arrow.svg';

export type FolderKey = 'projects' | 'skills' | 'certs';

interface FeaturedFoldersProps {
  activeFolderModal: FolderKey | null;
  onOpenFolder: (folder: FolderKey) => void;
  onCloseFolder: () => void;
}

interface FolderMeta {
  key: FolderKey;
  title: string;
  subtitle: string;
  helperText: string;
  iconSm: string;
  iconMd: string;
  quickItems: string[];
}

const FOLDERS: FolderMeta[] = [
  {
    key: 'projects',
    title: 'Projects',
    subtitle: 'Karya ML & UI/UX pilihan',
    helperText: 'Klik folder untuk lihat detail 3 proyek...',
    iconSm: folderProjSmSvg,
    iconMd: folderProjMdSvg,
    quickItems: [
      'Fish Quality & Price Prediction',
      'Website Pemesanan Makanan Terjadwal',
      'Tjapkoe: Aplikasi Kustomisasi Batik',
    ],
  },
  {
    key: 'skills',
    title: 'Skills & Stack',
    subtitle: 'Data Science, Figma & Soft Skills',
    helperText: 'Klik folder untuk lihat 10 keahlian...',
    iconSm: folderBookSmSvg,
    iconMd: folderBookMdSvg,
    quickItems: [
      'Python, Data Analysis & ML',
      'UI Design (Figma) & UX Research',
      'MySQL, Public Speaking & Teamwork',
    ],
  },
  {
    key: 'certs',
    title: 'Certs & Roles',
    subtitle: 'Sertifikasi, prestasi & organisasi',
    helperText: 'Klik folder untuk lihat 6 pencapaian...',
    iconSm: folderLayersSmSvg,
    iconMd: folderLayersMdSvg,
    quickItems: [
      'Juara 1 Nasional Insys Fest 5.0',
      'Telkom DigiUp Python & Azure AI-900',
      'Ketua OSIS & Dewan Ambalan 2026',
    ],
  },
];

export function FeaturedFolders({
  activeFolderModal,
  onOpenFolder,
  onCloseFolder,
}: FeaturedFoldersProps) {
  const [hoveredKey, setHoveredKey] = useState<FolderKey | null>(null);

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
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {FOLDERS.map((folder, index) => {
            const isHovered = hoveredKey === folder.key;
            return (
              <motion.article
                key={folder.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="group flex flex-col rounded-[24px] border border-transparent p-3 transition-colors hover:border-[#e4e4e7] hover:bg-white/80 sm:p-4"
              >
                {/* Interactive 3D Folder Button */}
                <button
                  type="button"
                  onClick={() => onOpenFolder(folder.key)}
                  onMouseEnter={() => setHoveredKey(folder.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setHoveredKey(folder.key)}
                  onBlur={() => setHoveredKey(null)}
                  aria-label={`Buka folder ${folder.title}: ${folder.subtitle}`}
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
                    <FolderPeekCards folderKey={folder.key} isOpen={isHovered} />

                    {/* Folder Front Translucent Cover SVG + bottom-left label */}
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
                      <div className="absolute bottom-3.5 left-5 flex items-center gap-2">
                        <img
                          src={folder.iconSm}
                          alt=""
                          aria-hidden="true"
                          className="h-4 w-4"
                        />
                        <span className="text-[14px] font-bold leading-5 tracking-[-0.35px] text-[#18181b]">
                          {folder.title}
                        </span>
                      </div>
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
                      <p className="pt-0.5 text-[14px] font-medium leading-5 text-[#66666e]">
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

                {/* Preview List under each folder (real items instead of "Folder kosong") */}
                <div className="mt-4 flex flex-col gap-1.5 border-t border-[#e4e4e7]/80 pt-3">
                  {folder.quickItems.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => onOpenFolder(folder.key)}
                      className="flex min-h-[36px] cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-[13px] font-medium text-[#52525c] transition-colors hover:bg-[#f4f4f5] hover:text-[#18181b]"
                    >
                      <span className="truncate">{item}</span>
                      <span aria-hidden="true" className="ml-2 text-[11px] text-[#66666e]">
                        ↗
                      </span>
                    </button>
                  ))}
                  <p className="px-2 pt-1 text-[12px] font-medium text-[#66666e]">
                    {folder.helperText}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Accessible Interactive Folder Inspector Modal */}
      <FolderInspectorModal
        folderKey={activeFolderModal}
        onClose={onCloseFolder}
        onSwitchFolder={onOpenFolder}
      />
    </section>
  );
}

/**
 * Mini peeking browser/document cards inside each 3D Mac folder, matching
 * Figma angles (-8.5deg, -1.5deg, +3.5deg) and fanning upward on hover.
 */
function FolderPeekCards({
  folderKey,
  isOpen,
}: {
  folderKey: FolderKey;
  isOpen: boolean;
}) {
  if (folderKey === 'projects') {
    return (
      <>
        {/* Card 1 (Left tilted -8.5deg): Fish Quality & Price */}
        <motion.div
          animate={
            isOpen
              ? { y: -26, x: -12, rotate: -12, scale: 1.03 }
              : { y: 0, x: 0, rotate: -8.5, scale: 1 }
          }
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="pointer-events-none absolute top-[48px] left-[6%] flex h-[155px] w-[150px] flex-col overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        >
          <MiniWindowBar tag="ML" />
          <div className="mt-1.5 flex flex-1 flex-col justify-between rounded-[8px] border border-[#e4e4e7]/70 bg-[#fdf2f8] p-2">
            <div className="flex items-end gap-1 pt-2">
              <span className="h-5 w-3 rounded-t bg-[#fce7f3]" />
              <span className="h-9 w-3 rounded-t bg-[#fbcfe8]" />
              <span className="h-7 w-3 rounded-t bg-[#f9a8d4]" />
              <span className="h-12 w-3 rounded-t bg-[#f472b6]" />
              <span className="h-10 w-3 rounded-t bg-[#ec4899]" />
            </div>
            <span className="font-mono text-[8px] font-bold text-[#c82882]">
              Python · EDA · Model
            </span>
          </div>
          <p className="truncate pt-1.5 text-[9px] font-bold text-[#18181b]">
            Fish Quality &amp; Price
          </p>
        </motion.div>

        {/* Card 2 (Center tilted -1.5deg): Website Pemesanan Makanan */}
        <motion.div
          animate={
            isOpen
              ? { y: -34, rotate: 0, scale: 1.05 }
              : { y: 0, rotate: -1.5, scale: 1 }
          }
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="pointer-events-none absolute top-[44px] left-1/2 flex h-[165px] w-[166px] -translate-x-1/2 flex-col overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.09)]"
        >
          <MiniWindowBar tag="UI/UX" />
          <div className="mt-1.5 flex flex-1 flex-col justify-between rounded-[8px] border border-[#e4e4e7]/70 bg-[#fce7f3]/70 p-2">
            <div className="flex items-center justify-between">
              <span className="h-2.5 w-14 rounded bg-[#f472b6]" />
              <span className="h-3 w-8 rounded-full bg-white" />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <span className="h-9 rounded bg-white shadow-2xs" />
              <span className="h-9 rounded bg-white shadow-2xs" />
            </div>
            <span className="font-mono text-[8px] font-bold text-[#c82882]">
              Figma · Design Thinking
            </span>
          </div>
          <p className="truncate pt-1.5 text-[9px] font-bold text-[#18181b]">
            Pemesanan Makanan Terjadwal
          </p>
        </motion.div>

        {/* Card 3 (Right tilted +3.5deg): Tjapkoe Batik */}
        <motion.div
          animate={
            isOpen
              ? { y: -24, x: 12, rotate: 9, scale: 1.03 }
              : { y: 0, x: 0, rotate: 3.5, scale: 1 }
          }
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="pointer-events-none absolute top-[48px] right-[6%] flex h-[160px] w-[154px] flex-col overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        >
          <MiniWindowBar tag="#1" />
          <div className="mt-1.5 flex flex-1 flex-col justify-between rounded-[8px] border border-[#e4e4e7]/70 bg-[#fae8ff]/70 p-2">
            <div className="grid grid-cols-3 gap-1 pt-1">
              <span className="h-7 rounded bg-[#f9a8d4]" />
              <span className="h-7 rounded bg-[#f472b6]" />
              <span className="h-7 rounded bg-[#ec4899]/80" />
            </div>
            <span className="font-mono text-[8px] font-bold text-[#a21caf]">
              Tjapkoe · Insys Fest 5.0
            </span>
          </div>
          <p className="truncate pt-1.5 text-[9px] font-bold text-[#18181b]">
            Tjapkoe Batik Customizer
          </p>
        </motion.div>
      </>
    );
  }

  if (folderKey === 'skills') {
    return (
      <>
        <motion.div
          animate={
            isOpen
              ? { y: -24, x: -10, rotate: -10 }
              : { y: 0, x: 0, rotate: -6 }
          }
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="pointer-events-none absolute top-[54px] left-[10%] flex h-[146px] w-[156px] flex-col rounded-[12px] border border-[#e4e4e7] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.07)]"
        >
          <MiniWindowBar tag="Data" />
          <div className="mt-2 space-y-1.5">
            <span className="block rounded bg-[#fdf2f8] px-1.5 py-1 text-[9px] font-bold text-[#c82882]">
              Python · ML · EDA
            </span>
            <span className="block rounded bg-[#f4f4f5] px-1.5 py-1 text-[8px] font-semibold text-[#3f3f46]">
              Deep Learning (Basic)
            </span>
          </div>
        </motion.div>

        <motion.div
          animate={
            isOpen
              ? { y: -28, x: 10, rotate: 7 }
              : { y: 0, x: 0, rotate: 4 }
          }
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="pointer-events-none absolute top-[50px] right-[10%] flex h-[150px] w-[160px] flex-col rounded-[12px] border border-[#e4e4e7] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        >
          <MiniWindowBar tag="UI/UX" />
          <div className="mt-2 space-y-1.5">
            <span className="block rounded bg-[#fce7f3] px-1.5 py-1 text-[9px] font-bold text-[#c82882]">
              Figma · UX Research
            </span>
            <span className="block rounded bg-[#f4f4f5] px-1.5 py-1 text-[8px] font-semibold text-[#3f3f46]">
              MySQL · Public Speaking
            </span>
          </div>
        </motion.div>
      </>
    );
  }

  return (
    <>
      <motion.div
        animate={
          isOpen ? { y: -24, x: -10, rotate: -9 } : { y: 0, x: 0, rotate: -5 }
        }
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="pointer-events-none absolute top-[54px] left-[10%] flex h-[146px] w-[156px] flex-col rounded-[12px] border border-[#e4e4e7] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.07)]"
      >
        <MiniWindowBar tag="2025" />
        <div className="mt-2 space-y-1.5">
          <span className="block rounded bg-[#fce7f3] px-1.5 py-1 text-[9px] font-bold text-[#c82882]">
            Juara 1 Nasional
          </span>
          <span className="block rounded bg-[#fdf2f8] px-1.5 py-1 text-[8px] font-semibold text-[#c82882]">
            Azure AI-900 · DigiUp
          </span>
        </div>
      </motion.div>

      <motion.div
        animate={
          isOpen ? { y: -28, x: 10, rotate: 8 } : { y: 0, x: 0, rotate: 4 }
        }
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="pointer-events-none absolute top-[50px] right-[10%] flex h-[150px] w-[160px] flex-col rounded-[12px] border border-[#e4e4e7] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
      >
        <MiniWindowBar tag="2026" />
        <div className="mt-2 space-y-1.5">
          <span className="block rounded bg-[#f4f4f5] px-1.5 py-1 text-[9px] font-bold text-[#18181b]">
            Ketua OSIS
          </span>
          <span className="block rounded bg-[#f4f4f5] px-1.5 py-1 text-[8px] font-semibold text-[#3f3f46]">
            Dewan Ambalan · SBH
          </span>
        </div>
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
      <span className="rounded bg-[#f4f4f5] px-1.5 py-[1px] text-[7.5px] font-bold text-[#3f3f46]">
        {tag}
      </span>
    </div>
  );
}

function FolderInspectorModal({
  folderKey,
  onClose,
  onSwitchFolder,
}: {
  folderKey: FolderKey | null;
  onClose: () => void;
  onSwitchFolder: (folder: FolderKey) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState<'Semua' | SkillItem['group']>('Semua');

  useEffect(() => {
    setSearchQuery('');
    setSkillFilter('Semua');
  }, [folderKey]);

  useEffect(() => {
    if (!folderKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [folderKey, onClose]);

  const query = searchQuery.trim().toLowerCase();

  const filteredProjects: ProjectItem[] = PROJECTS.filter(
    (p) =>
      !query ||
      p.title.toLowerCase().includes(query) ||
      p.summary.toLowerCase().includes(query) ||
      p.tags.some((t) => t.toLowerCase().includes(query))
  );

  const filteredSkills: SkillItem[] = SKILLS.filter((s) => {
    const matchesGroup = skillFilter === 'Semua' || s.group === skillFilter;
    const matchesQuery =
      !query ||
      s.name.toLowerCase().includes(query) ||
      s.group.toLowerCase().includes(query) ||
      s.level.toLowerCase().includes(query);
    return matchesGroup && matchesQuery;
  });

  const filteredCerts: CertificationItem[] = CERTIFICATIONS.filter(
    (c) =>
      !query ||
      c.title.toLowerCase().includes(query) ||
      c.issuer.toLowerCase().includes(query) ||
      c.description.toLowerCase().includes(query)
  );

  return (
    <AnimatePresence>
      {folderKey && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="folder-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[86dvh] w-full max-w-[780px] flex-col overflow-hidden rounded-[24px] border border-[#e4e4e7] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.22)]"
          >
            {/* Window Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4e7] bg-[#f7f7f5] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full bg-[#ff6467]" />
                  <span className="h-3 w-3 rounded-full bg-[#ffb900]" />
                  <span className="h-3 w-3 rounded-full bg-[#00d492]" />
                </div>
                <h3
                  id="folder-modal-title"
                  className="text-[16px] font-bold tracking-[-0.3px] text-[#18181b]"
                >
                  {folderKey === 'projects'
                    ? 'Folder: Projects'
                    : folderKey === 'skills'
                      ? 'Folder: Skills & Stack'
                      : 'Folder: Certs & Roles'}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup jendela folder"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#deded9] bg-white text-[15px] font-bold text-[#18181b] transition-colors hover:bg-[#18181b] hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Folder Switcher Tabs & Search Input */}
            <div className="flex flex-col gap-3 border-b border-[#e4e4e7] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih folder">
                {FOLDERS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={folderKey === tab.key}
                    onClick={() => onSwitchFolder(tab.key)}
                    className={`min-h-[40px] cursor-pointer rounded-full px-3.5 text-[13px] font-bold transition-colors ${
                      folderKey === tab.key
                        ? 'bg-[#c82882] text-white'
                        : 'border border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
                    }`}
                  >
                    {tab.title}
                  </button>
                ))}
              </div>

              <label className="relative block w-full sm:w-[220px]">
                <span className="sr-only">Cari isi folder</span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari item..."
                  className="h-10 w-full rounded-full border border-[#deded9] bg-[#fafafa] px-3.5 text-[13px] font-medium text-[#18181b] placeholder:text-[#66666e] focus:border-[#ec4899] focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {folderKey === 'projects' && (
                <div className="space-y-4">
                  {filteredProjects.length === 0 ? (
                    <EmptySearchState
                      query={searchQuery}
                      onReset={() => setSearchQuery('')}
                    />
                  ) : (
                    filteredProjects.map((project) => (
                      <div
                        key={project.id}
                        className="rounded-[18px] border border-[#e4e4e7] bg-[#fafafa] p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className="inline-flex rounded-full px-3 py-1 text-[11px] font-bold"
                            style={{
                              backgroundColor: project.accentBg,
                              color: project.accentColor,
                            }}
                          >
                            {project.category}
                          </span>
                          <span className="font-mono text-[12px] font-bold text-[#66666e]">
                            {project.date}
                          </span>
                        </div>
                        <h4 className="mt-2.5 text-[19px] font-bold tracking-[-0.4px] text-[#18181b]">
                          {project.title}
                        </h4>
                        <p className="mt-2 text-[14px] leading-relaxed text-[#52525c]">
                          {project.summary}
                        </p>
                        <ul className="mt-3 list-disc space-y-1 pl-5 text-[13px] text-[#3f3f46]">
                          {project.highlights.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-1.5">
                            {project.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md border border-[#e4e4e7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3f3f46]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          {/* Honest placeholder status (R-26 / R-38) */}
                          <span className="text-[12px] font-semibold text-[#66666e]">
                            {project.statusNote}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {folderKey === 'skills' && (
                <div>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {(['Semua', 'Data & AI', 'UI/UX', 'Database', 'Soft Skills'] as const).map(
                      (grp) => (
                        <button
                          key={grp}
                          type="button"
                          onClick={() => setSkillFilter(grp)}
                          className={`min-h-[38px] cursor-pointer rounded-full px-3 text-[12px] font-bold transition-colors ${
                            skillFilter === grp
                              ? 'bg-[#18181b] text-white'
                              : 'border border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
                          }`}
                        >
                          {grp}
                        </button>
                      )
                    )}
                  </div>

                  {filteredSkills.length === 0 ? (
                    <EmptySearchState
                      query={searchQuery}
                      onReset={() => {
                        setSearchQuery('');
                        setSkillFilter('Semua');
                      }}
                    />
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {filteredSkills.map((skill) => (
                        <div
                          key={skill.name}
                          className="flex items-center justify-between gap-3 rounded-[14px] border border-[#e4e4e7] bg-[#fafafa] px-4 py-3.5"
                        >
                          <div>
                            <p className="text-[14px] font-bold text-[#18181b]">{skill.name}</p>
                            <p className="text-[12px] font-medium text-[#66666e]">{skill.group}</p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              skill.level === 'Intermediate'
                                ? 'bg-[#fdf2f8] text-[#c82882]'
                                : 'bg-[#f4f4f5] text-[#52525c]'
                            }`}
                          >
                            {skill.level}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {folderKey === 'certs' && (
                <div className="space-y-3">
                  {filteredCerts.length === 0 ? (
                    <EmptySearchState
                      query={searchQuery}
                      onReset={() => setSearchQuery('')}
                    />
                  ) : (
                    filteredCerts.map((cert) => (
                      <div
                        key={cert.id}
                        className="rounded-[16px] border border-[#e4e4e7] bg-[#fafafa] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#c82882] border border-[#e4e4e7]">
                            {cert.category}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-[#66666e]">
                            {cert.date}
                          </span>
                        </div>
                        <h4 className="mt-2 text-[16px] font-bold text-[#18181b]">
                          {cert.title}
                        </h4>
                        <p className="text-[13px] font-semibold text-[#52525c]">{cert.issuer}</p>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#52525c]">
                          {cert.description}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function EmptySearchState({
  query,
  onReset,
}: {
  query: string;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[#deded9] bg-[#fafafa] px-6 py-10 text-center">
      <p className="text-[15px] font-bold text-[#18181b]">
        Tidak ada hasil untuk &ldquo;{query}&rdquo;
      </p>
      <p className="mt-1 text-[13px] text-[#66666e]">
        Coba kata kunci lain atau reset filter untuk melihat semua isi folder.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 min-h-[40px] cursor-pointer rounded-full bg-[#18181b] px-4 text-[13px] font-bold text-white hover:bg-[#ec4899]"
      >
        Reset pencarian
      </button>
    </div>
  );
}
