import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_CV,
  DEFAULT_PROFILE,
  DEFAULT_SITE_MEDIA,
} from '../data/ayska';
import type {
  CertificationCategory,
  CertificationItem,
  CvConfig,
  ExperienceItem,
  ProfileConfig,
  ProjectItem,
  SiteMediaConfig,
  SkillItem,
} from '../types/portfolio';
import { Toast } from '../components/Toast';
import { useDynamicFavicon } from '../hooks/useDynamicFavicon';
import { readPortfolioCache, writePortfolioCache } from '../hooks/usePortfolioData';
import { ImageLightbox, type LightboxImage } from '../components/ImageLightbox';
import { AdminLogin } from '../components/admin/AdminLogin';
import { ProjectFormModal } from '../components/admin/ProjectFormModal';
import { SkillFormModal } from '../components/admin/SkillFormModal';
import { CertificationFormModal } from '../components/admin/CertificationFormModal';
import { ExperienceFormModal } from '../components/admin/ExperienceFormModal';
import { SiteMediaManager } from '../components/admin/SiteMediaManager';
import { ProfileCvManager } from '../components/admin/ProfileCvManager';
import { ConfirmDeleteModal } from '../components/admin/ConfirmDeleteModal';

type AdminTab =
  | 'projects'
  | 'skills'
  | 'certifications'
  | 'experiences'
  | 'media'
  | 'profile';

export default function AdminPage() {
  const [authState, setAuthState] = useState<'checking' | 'guest' | 'authenticated'>('checking');
  const [username, setUsername] = useState<string>('');
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [certifications, setCertifications] = useState<CertificationItem[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [profile, setProfile] = useState<ProfileConfig>(
    () => readPortfolioCache()?.profile || DEFAULT_PROFILE
  );
  const [cv, setCv] = useState<CvConfig>(
    () => readPortfolioCache()?.cv || DEFAULT_CV
  );
  const [siteMedia, setSiteMedia] = useState<SiteMediaConfig>(
    () => readPortfolioCache()?.siteMedia || DEFAULT_SITE_MEDIA
  );
  const [mediaLoaded, setMediaLoaded] = useState(() => Boolean(readPortfolioCache()));
  useDynamicFavicon(mediaLoaded ? siteMedia.heroImageUrl : null);

  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [certCategoryFilter, setCertCategoryFilter] = useState<'Semua' | CertificationCategory>(
    'Semua'
  );
  const [skillGroupFilter, setSkillGroupFilter] = useState<string>('Semua');

  // Modals
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'project'; item: ProjectItem }
    | { type: 'skill'; item: SkillItem }
    | { type: 'certification'; item: CertificationItem }
    | { type: 'experience'; item: ExperienceItem }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2800);
  }, []);

  // Prevent search engines from indexing /admin
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Ayska Admin | Kelola Portofolio';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.title = prevTitle;
      document.head.removeChild(meta);
    };
  }, []);

  const handleAuthExpired = useCallback(() => {
    setAuthState('guest');
    setSessionNotice('Sesi login telah berakhir. Silakan masuk kembali.');
  }, []);

  const fetchAllAdminData = useCallback(async () => {
    setLoadingData(true);
    setLoadError(null);
    try {
      const [projRes, skillRes, certRes, expRes, mediaRes, profRes] = await Promise.all([
        fetch('/api/admin/projects', { credentials: 'same-origin' }),
        fetch('/api/admin/skills', { credentials: 'same-origin' }),
        fetch('/api/admin/certifications', { credentials: 'same-origin' }),
        fetch('/api/admin/experiences', { credentials: 'same-origin' }),
        fetch('/api/admin/media', { credentials: 'same-origin' }),
        fetch('/api/admin/profile', { credentials: 'same-origin' }),
      ]);

      if (
        [projRes, skillRes, certRes, expRes, mediaRes, profRes].some(
          (r) => r.status === 401
        )
      ) {
        handleAuthExpired();
        return;
      }

      if (![projRes, skillRes, certRes, expRes, mediaRes, profRes].every((r) => r.ok)) {
        throw new Error('Gagal memuat data dari server.');
      }

      const [projData, skillData, certData, expData, mediaData, profData] =
        (await Promise.all([
          projRes.json(),
          skillRes.json(),
          certRes.json(),
          expRes.json(),
          mediaRes.json(),
          profRes.json(),
        ])) as [
          { projects: ProjectItem[] },
          { skills: SkillItem[] },
          { certifications: CertificationItem[] },
          { experiences: ExperienceItem[] },
          { siteMedia: SiteMediaConfig },
          { profile: ProfileConfig; cv: CvConfig },
        ];

      const nextProjects = projData.projects || [];
      const nextSkills = skillData.skills || [];
      const nextCerts = certData.certifications || [];
      const nextExps = expData.experiences || [];
      const nextMedia = mediaData.siteMedia || DEFAULT_SITE_MEDIA;
      const nextProfile = profData.profile || DEFAULT_PROFILE;
      const nextCv = profData.cv || DEFAULT_CV;

      setProjects(nextProjects);
      setSkills(nextSkills);
      setCertifications(nextCerts);
      setExperiences(nextExps);
      setSiteMedia(nextMedia);
      setProfile(nextProfile);
      setCv(nextCv);
      setMediaLoaded(true);

      writePortfolioCache({
        profile: nextProfile,
        cv: nextCv,
        siteMedia: nextMedia,
        projects: nextProjects.filter((p) => p.isPublished),
        skills: nextSkills.filter((s) => s.isPublished),
        certifications: nextCerts.filter((c) => c.isPublished),
        experiences: nextExps.filter((e) => e.isPublished),
      });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat data admin.');
    } finally {
      setLoadingData(false);
    }
  }, [handleAuthExpired]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth', { credentials: 'same-origin' });
        const data = (await res.json()) as {
          authenticated?: boolean;
          username?: string | null;
        };
        if (!active) return;
        if (data.authenticated) {
          setUsername(data.username || 'admin');
          setAuthState('authenticated');
          void fetchAllAdminData();
        } else {
          setAuthState('guest');
        }
      } catch {
        if (active) setAuthState('guest');
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchAllAdminData]);

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' });
    setAuthState('guest');
    setSessionNotice(null);
    showToast('Berhasil keluar dari halaman admin.');
  };

  // Generic reorder helpers
  const moveProject = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    const prev = projects;
    const next = [...projects];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((p, idx) => ({ ...p, sortOrder: idx }));
    setProjects(reindexed);

    try {
      const res = await fetch('/api/admin/projects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'reorder', ids: reindexed.map((p) => p.id) }),
      });
      if (res.status === 401) return handleAuthExpired();
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { projects?: ProjectItem[] };
      if (data.projects) {
        setProjects(data.projects);
        writePortfolioCache({ projects: data.projects.filter((p) => p.isPublished) });
      }
      showToast('Urutan proyek diperbarui.');
    } catch {
      setProjects(prev);
      showToast('Gagal mengubah urutan proyek.');
    }
  };

  const moveSkill = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= skills.length) return;
    const prev = skills;
    const next = [...skills];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((s, idx) => ({ ...s, sortOrder: idx }));
    setSkills(reindexed);

    try {
      const res = await fetch('/api/admin/skills', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'reorder', ids: reindexed.map((s) => s.id) }),
      });
      if (res.status === 401) return handleAuthExpired();
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { skills?: SkillItem[] };
      if (data.skills) {
        setSkills(data.skills);
        writePortfolioCache({ skills: data.skills.filter((s) => s.isPublished) });
      }
      showToast('Urutan keahlian diperbarui.');
    } catch {
      setSkills(prev);
      showToast('Gagal mengubah urutan keahlian.');
    }
  };

  const moveCert = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= certifications.length) return;
    const prev = certifications;
    const next = [...certifications];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((c, idx) => ({ ...c, sortOrder: idx }));
    setCertifications(reindexed);

    try {
      const res = await fetch('/api/admin/certifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'reorder', ids: reindexed.map((c) => c.id) }),
      });
      if (res.status === 401) return handleAuthExpired();
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { certifications?: CertificationItem[] };
      if (data.certifications) {
        setCertifications(data.certifications);
        writePortfolioCache({
          certifications: data.certifications.filter((c) => c.isPublished),
        });
      }
      showToast('Urutan sertifikasi diperbarui.');
    } catch {
      setCertifications(prev);
      showToast('Gagal mengubah urutan sertifikasi.');
    }
  };

  const moveExperience = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= experiences.length) return;
    const prev = experiences;
    const next = [...experiences];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((e, idx) => ({ ...e, sortOrder: idx }));
    setExperiences(reindexed);

    try {
      const res = await fetch('/api/admin/experiences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'reorder', ids: reindexed.map((e) => e.id) }),
      });
      if (res.status === 401) return handleAuthExpired();
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { experiences?: ExperienceItem[] };
      if (data.experiences) {
        setExperiences(data.experiences);
        writePortfolioCache({
          experiences: data.experiences.filter((e) => e.isPublished),
        });
      }
      showToast('Urutan pengalaman diperbarui.');
    } catch {
      setExperiences(prev);
      showToast('Gagal mengubah urutan pengalaman.');
    }
  };

  // Publish toggles
  const togglePublish = async (
    kind: 'projects' | 'skills' | 'certifications' | 'experiences',
    id: string,
    nextPublished: boolean
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/${kind}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ id, action: 'togglePublish', isPublished: nextPublished }),
      });
      if (res.status === 401) return handleAuthExpired();
      const data = (await res.json()) as {
        projects?: ProjectItem[];
        skills?: SkillItem[];
        certifications?: CertificationItem[];
        experiences?: ExperienceItem[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error);

      if (kind === 'projects' && data.projects) {
        setProjects(data.projects);
        writePortfolioCache({ projects: data.projects.filter((p) => p.isPublished) });
      } else if (kind === 'skills' && data.skills) {
        setSkills(data.skills);
        writePortfolioCache({ skills: data.skills.filter((s) => s.isPublished) });
      } else if (kind === 'certifications' && data.certifications) {
        setCertifications(data.certifications);
        writePortfolioCache({
          certifications: data.certifications.filter((c) => c.isPublished),
        });
      } else if (kind === 'experiences' && data.experiences) {
        setExperiences(data.experiences);
        writePortfolioCache({
          experiences: data.experiences.filter((e) => e.isPublished),
        });
      }
      showToast(nextPublished ? 'Item sekarang Tayang di web.' : 'Item dipindah ke Draft.');
    } catch {
      showToast('Gagal mengubah status tayang.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpointMap = {
        project: `/api/admin/projects?id=${encodeURIComponent(deleteTarget.item.id)}`,
        skill: `/api/admin/skills?id=${encodeURIComponent(deleteTarget.item.id)}`,
        certification: `/api/admin/certifications?id=${encodeURIComponent(deleteTarget.item.id)}`,
        experience: `/api/admin/experiences?id=${encodeURIComponent(deleteTarget.item.id)}`,
      };

      const res = await fetch(endpointMap[deleteTarget.type], {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (res.status === 401) {
        handleAuthExpired();
        setDeleteTarget(null);
        return;
      }

      const data = (await res.json()) as {
        projects?: ProjectItem[];
        skills?: SkillItem[];
        certifications?: CertificationItem[];
        experiences?: ExperienceItem[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus item.');

      if (deleteTarget.type === 'project' && data.projects) {
        setProjects(data.projects);
        writePortfolioCache({ projects: data.projects.filter((p) => p.isPublished) });
        showToast('Proyek berhasil dihapus.');
      } else if (deleteTarget.type === 'skill' && data.skills) {
        setSkills(data.skills);
        writePortfolioCache({ skills: data.skills.filter((s) => s.isPublished) });
        showToast('Keahlian berhasil dihapus.');
      } else if (deleteTarget.type === 'certification' && data.certifications) {
        setCertifications(data.certifications);
        writePortfolioCache({
          certifications: data.certifications.filter((c) => c.isPublished),
        });
        showToast('Sertifikasi berhasil dihapus.');
      } else if (deleteTarget.type === 'experience' && data.experiences) {
        setExperiences(data.experiences);
        writePortfolioCache({
          experiences: data.experiences.filter((e) => e.isPublished),
        });
        showToast('Pengalaman berhasil dihapus.');
      }
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus data.');
    } finally {
      setDeleting(false);
    }
  };

  const query = searchQuery.trim().toLowerCase();
  const isFiltered =
    query.length > 0 ||
    statusFilter !== 'all' ||
    certCategoryFilter !== 'Semua' ||
    skillGroupFilter !== 'Semua';

  const skillGroups = useMemo(
    () => Array.from(new Set(skills.map((s) => s.group))),
    [skills]
  );

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (statusFilter === 'published' && !p.isPublished) return false;
      if (statusFilter === 'draft' && p.isPublished) return false;
      if (!query) return true;
      return (
        p.title.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.summary.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [projects, statusFilter, query]);

  const filteredSkills = useMemo(() => {
    return skills.filter((s) => {
      if (statusFilter === 'published' && !s.isPublished) return false;
      if (statusFilter === 'draft' && s.isPublished) return false;
      if (skillGroupFilter !== 'Semua' && s.group !== skillGroupFilter) return false;
      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        s.group.toLowerCase().includes(query) ||
        s.level.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query)
      );
    });
  }, [skills, statusFilter, skillGroupFilter, query]);

  const filteredCerts = useMemo(() => {
    return certifications.filter((c) => {
      if (statusFilter === 'published' && !c.isPublished) return false;
      if (statusFilter === 'draft' && c.isPublished) return false;
      if (certCategoryFilter !== 'Semua' && c.category !== certCategoryFilter) return false;
      if (!query) return true;
      return (
        c.title.toLowerCase().includes(query) ||
        c.issuer.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
      );
    });
  }, [certifications, statusFilter, certCategoryFilter, query]);

  const filteredExperiences = useMemo(() => {
    return experiences.filter((e) => {
      if (statusFilter === 'published' && !e.isPublished) return false;
      if (statusFilter === 'draft' && e.isPublished) return false;
      if (!query) return true;
      return (
        e.role.toLowerCase().includes(query) ||
        e.organization.toLowerCase().includes(query) ||
        e.about.toLowerCase().includes(query) ||
        e.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [experiences, statusFilter, query]);

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCertCategoryFilter('Semua');
    setSkillGroupFilter('Semua');
  };

  if (authState === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa] px-5">
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-10 animate-pulse rounded-2xl border border-[#f9a8d4] bg-[#fdf2f8]" />
          <p className="text-[13px] font-semibold text-[#52525c]">Memeriksa sesi admin...</p>
        </div>
      </div>
    );
  }

  if (authState === 'guest') {
    return (
      <>
        <AdminLogin
          sessionNotice={sessionNotice}
          onSuccess={(user) => {
            setUsername(user);
            setSessionNotice(null);
            setAuthState('authenticated');
            void fetchAllAdminData();
          }}
        />
        <Toast message={toastMessage} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#18181b]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#e4e4e7] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#f9a8d4] bg-[#fdf2f8]">
              <img src="/favicon.svg?v=2" alt="" aria-hidden="true" className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-[17px] font-extrabold tracking-[-0.4px] text-[#18181b]">
                Ayska Admin
              </h1>
              <p className="text-[12px] font-medium text-[#52525c]">
                Masuk sebagai <span className="font-bold text-[#c82882]">{username}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#e4e4e7] bg-white px-4 text-[13px] font-bold text-[#18181b] transition-colors hover:border-[#ec4899] hover:text-[#c82882]"
            >
              <span>Lihat Website</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-[#fafafa] px-4 text-[13px] font-bold text-[#52525c] transition-colors hover:border-[#18181b] hover:bg-[#18181b] hover:text-white"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] px-5 py-8 sm:px-8">
        {/* Segmented Navigation Tabs + Context Primary CTA */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Bagian konten portofolio"
            className="flex flex-wrap gap-2"
          >
            {(
              [
                { key: 'projects', label: `Proyek (${projects.length})` },
                { key: 'skills', label: `Skills (${skills.length})` },
                { key: 'certifications', label: `Sertifikasi (${certifications.length})` },
                { key: 'experiences', label: `Pengalaman (${experiences.length})` },
                { key: 'media', label: 'Foto Hero & About' },
                { key: 'profile', label: cv.url ? 'Profil & CV ✓' : 'Profil & CV' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  resetFilters();
                }}
                className={`min-h-[42px] cursor-pointer rounded-full px-4 text-[13px] font-bold transition-colors ${
                  activeTab === tab.key
                    ? 'bg-[#c82882] text-white shadow-[0_6px_16px_rgba(200,40,130,0.22)]'
                    : 'border border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'projects' && (
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setProjectModalOpen(true);
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#18181b] px-5 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(24,24,27,0.14)] transition-colors hover:bg-[#c82882]"
            >
              + Tambah Proyek
            </button>
          )}
          {activeTab === 'skills' && (
            <button
              type="button"
              onClick={() => {
                setEditingSkill(null);
                setSkillModalOpen(true);
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#18181b] px-5 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(24,24,27,0.14)] transition-colors hover:bg-[#c82882]"
            >
              + Tambah Skill
            </button>
          )}
          {activeTab === 'certifications' && (
            <button
              type="button"
              onClick={() => {
                setEditingCert(null);
                setCertModalOpen(true);
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#18181b] px-5 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(24,24,27,0.14)] transition-colors hover:bg-[#c82882]"
            >
              + Tambah Sertifikasi
            </button>
          )}
          {activeTab === 'experiences' && (
            <button
              type="button"
              onClick={() => {
                setEditingExp(null);
                setExpModalOpen(true);
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#18181b] px-5 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(24,24,27,0.14)] transition-colors hover:bg-[#c82882]"
            >
              + Tambah Pengalaman
            </button>
          )}
        </div>

        {/* Error State */}
        {loadError && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#fecdd3] bg-[#fff1f2] p-4"
          >
            <p className="text-[13px] font-semibold text-[#be123c]">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchAllAdminData()}
              className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-[#be123c] px-4 text-[12px] font-bold text-white hover:bg-[#9f1239]"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loadingData ? (
          <div className="mt-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[112px] animate-pulse rounded-[20px] border border-[#e4e4e7] bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="mt-6">
            {/* TAB 1: PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-[18px] border border-[#e4e4e7] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'published', 'draft'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`min-h-[38px] cursor-pointer rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                          statusFilter === st
                            ? 'bg-[#18181b] text-white'
                            : 'border border-[#e4e4e7] bg-[#fafafa] text-[#52525c] hover:text-[#18181b]'
                        }`}
                      >
                        {st === 'all' ? 'Semua' : st === 'published' ? 'Tayang' : 'Draft'}
                      </button>
                    ))}
                  </div>
                  <label className="relative block w-full sm:w-[260px]">
                    <span className="sr-only">Cari proyek</span>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari judul atau tag proyek..."
                      className="h-10 w-full rounded-full border border-[#d4d4d8] bg-[#fafafa] px-4 text-[13px] font-medium text-[#18181b] placeholder:text-[#71717a] focus:border-[#c82882] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                <p className="text-[12px] font-medium text-[#52525c]">
                  Urutan 3 proyek berstatus <strong className="text-[#18181b]">Tayang</strong>{' '}
                  paling atas otomatis tampil di Folder 3D beranda, dan seluruhnya tampil lengkap di halaman <code>/projects</code>.
                </p>

                {filteredProjects.length === 0 ? (
                  <EmptyListCard
                    title={
                      projects.length === 0
                        ? 'Belum ada proyek tersimpan'
                        : 'Tidak ada proyek yang cocok dengan filter'
                    }
                    subtitle={
                      projects.length === 0
                        ? 'Tambahkan proyek pertamamu lengkap dengan gambar dan deskripsi.'
                        : 'Reset filter untuk melihat semua proyek.'
                    }
                    actionLabel={projects.length === 0 ? '+ Tambah Proyek Pertama' : 'Reset Filter'}
                    onAction={() => {
                      if (projects.length === 0) {
                        setEditingProject(null);
                        setProjectModalOpen(true);
                      } else {
                        resetFilters();
                      }
                    }}
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredProjects.map((project, idx) => (
                      <article
                        key={project.id}
                        className="flex flex-col gap-4 rounded-[20px] border border-[#e4e4e7] bg-white p-4 shadow-[0_2px_10px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center"
                      >
                        {project.imageUrl ? (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                src: project.imageUrl!,
                                alt: project.imageAlt,
                                title: project.title,
                                subtitle: `${project.category} · ${project.date}`,
                              })
                            }
                            aria-label={`Perbesar gambar ${project.title}`}
                            className="group relative h-[108px] w-full shrink-0 cursor-pointer overflow-hidden rounded-[14px] border border-[#e4e4e7] bg-[#fafafa] sm:h-[88px] sm:w-[136px]"
                          >
                            <img
                              src={project.imageUrl}
                              alt={project.imageAlt}
                              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                          </button>
                        ) : (
                          <div className="flex h-[88px] w-full shrink-0 flex-col items-center justify-center rounded-[14px] border border-dashed border-[#f9a8d4] bg-[#fdf2f8] text-center sm:w-[136px]">
                            <span className="font-mono text-[11px] font-bold text-[#c82882]">
                              {project.category}
                            </span>
                            <span className="mt-0.5 text-[11px] font-medium text-[#52525c]">
                              Tanpa gambar
                            </span>
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                              style={{
                                backgroundColor: project.accentBg,
                                color: project.accentColor,
                              }}
                            >
                              {project.category}
                            </span>
                            <StatusPill published={project.isPublished} />
                            <span className="font-mono text-[11px] font-bold text-[#52525c]">
                              {project.date}
                            </span>
                          </div>
                          <h3 className="mt-1.5 truncate text-[16px] font-extrabold text-[#18181b]">
                            {project.title}
                          </h3>
                          <p className="mt-0.5 line-clamp-2 text-[13px] text-[#52525c]">
                            {project.summary}
                          </p>
                        </div>

                        <RowActions
                          canReorder={!isFiltered}
                          isFirst={idx === 0}
                          isLast={idx === filteredProjects.length - 1}
                          isPublished={project.isPublished}
                          busy={busyId === project.id}
                          label={project.title}
                          onMoveUp={() => void moveProject(idx, -1)}
                          onMoveDown={() => void moveProject(idx, 1)}
                          onTogglePublish={() =>
                            void togglePublish('projects', project.id, !project.isPublished)
                          }
                          onEdit={() => {
                            setEditingProject(project);
                            setProjectModalOpen(true);
                          }}
                          onDelete={() => setDeleteTarget({ type: 'project', item: project })}
                        />
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SKILLS */}
            {activeTab === 'skills' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-[18px] border border-[#e4e4e7] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {['Semua', ...skillGroups].map((grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setSkillGroupFilter(grp)}
                        className={`min-h-[38px] cursor-pointer rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                          skillGroupFilter === grp
                            ? 'bg-[#18181b] text-white'
                            : 'border border-[#e4e4e7] bg-[#fafafa] text-[#52525c] hover:text-[#18181b]'
                        }`}
                      >
                        {grp}
                      </button>
                    ))}
                  </div>
                  <label className="relative block w-full sm:w-[240px]">
                    <span className="sr-only">Cari skill</span>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari nama skill..."
                      className="h-10 w-full rounded-full border border-[#d4d4d8] bg-[#fafafa] px-4 text-[13px] font-medium text-[#18181b] placeholder:text-[#71717a] focus:border-[#c82882] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                {filteredSkills.length === 0 ? (
                  <EmptyListCard
                    title={
                      skills.length === 0
                        ? 'Belum ada keahlian tersimpan'
                        : 'Tidak ada keahlian yang cocok'
                    }
                    subtitle={
                      skills.length === 0
                        ? 'Tambahkan skill pertamamu untuk ditampilkan di halaman /skills.'
                        : 'Reset filter untuk melihat semua keahlian.'
                    }
                    actionLabel={skills.length === 0 ? '+ Tambah Skill Pertama' : 'Reset Filter'}
                    onAction={() => {
                      if (skills.length === 0) {
                        setEditingSkill(null);
                        setSkillModalOpen(true);
                      } else {
                        resetFilters();
                      }
                    }}
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredSkills.map((skill, idx) => (
                      <article
                        key={skill.id}
                        className="flex flex-col gap-4 rounded-[20px] border border-[#e4e4e7] bg-white p-4 shadow-[0_2px_10px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-[#f9a8d4] bg-[#fdf2f8] px-2.5 py-0.5 text-[11px] font-bold text-[#c82882]">
                              {skill.group}
                            </span>
                            <span className="rounded-full bg-[#f4f4f5] px-2.5 py-0.5 text-[11px] font-bold text-[#3f3f46]">
                              {skill.level}
                            </span>
                            <StatusPill published={skill.isPublished} />
                          </div>
                          <h3 className="mt-1.5 text-[16px] font-extrabold text-[#18181b]">
                            {skill.name}
                          </h3>
                          {skill.description && (
                            <p className="mt-0.5 line-clamp-2 text-[13px] text-[#52525c]">
                              {skill.description}
                            </p>
                          )}
                        </div>

                        <RowActions
                          canReorder={!isFiltered}
                          isFirst={idx === 0}
                          isLast={idx === filteredSkills.length - 1}
                          isPublished={skill.isPublished}
                          busy={busyId === skill.id}
                          label={skill.name}
                          onMoveUp={() => void moveSkill(idx, -1)}
                          onMoveDown={() => void moveSkill(idx, 1)}
                          onTogglePublish={() =>
                            void togglePublish('skills', skill.id, !skill.isPublished)
                          }
                          onEdit={() => {
                            setEditingSkill(skill);
                            setSkillModalOpen(true);
                          }}
                          onDelete={() => setDeleteTarget({ type: 'skill', item: skill })}
                        />
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CERTIFICATIONS */}
            {activeTab === 'certifications' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-[18px] border border-[#e4e4e7] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['Semua', 'Sertifikasi', 'Prestasi', 'Organisasi'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCertCategoryFilter(cat)}
                        className={`min-h-[38px] cursor-pointer rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                          certCategoryFilter === cat
                            ? 'bg-[#18181b] text-white'
                            : 'border border-[#e4e4e7] bg-[#fafafa] text-[#52525c] hover:text-[#18181b]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <label className="relative block w-full sm:w-[240px]">
                    <span className="sr-only">Cari sertifikasi</span>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari sertifikasi atau instansi..."
                      className="h-10 w-full rounded-full border border-[#d4d4d8] bg-[#fafafa] px-4 text-[13px] font-medium text-[#18181b] placeholder:text-[#71717a] focus:border-[#c82882] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                {filteredCerts.length === 0 ? (
                  <EmptyListCard
                    title={
                      certifications.length === 0
                        ? 'Belum ada sertifikasi tersimpan'
                        : 'Tidak ada item yang cocok'
                    }
                    subtitle={
                      certifications.length === 0
                        ? 'Tambahkan sertifikat, prestasi, atau peran organisasi pertamamu.'
                        : 'Reset pencarian atau filter untuk melihat semua data.'
                    }
                    actionLabel={
                      certifications.length === 0 ? '+ Tambah Sertifikasi Pertama' : 'Reset Filter'
                    }
                    onAction={() => {
                      if (certifications.length === 0) {
                        setEditingCert(null);
                        setCertModalOpen(true);
                      } else {
                        resetFilters();
                      }
                    }}
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredCerts.map((cert, idx) => (
                      <article
                        key={cert.id}
                        className="flex flex-col gap-4 rounded-[20px] border border-[#e4e4e7] bg-white p-4 shadow-[0_2px_10px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center"
                      >
                        {cert.imageUrl ? (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                src: cert.imageUrl!,
                                alt: cert.imageAlt,
                                title: cert.title,
                                subtitle: `${cert.issuer} · ${cert.date}`,
                              })
                            }
                            aria-label={`Perbesar sertifikat ${cert.title}`}
                            className="group relative h-[108px] w-full shrink-0 cursor-pointer overflow-hidden rounded-[14px] border border-[#e4e4e7] bg-[#fafafa] sm:h-[88px] sm:w-[126px]"
                          >
                            <img
                              src={cert.imageUrl}
                              alt={cert.imageAlt}
                              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                          </button>
                        ) : (
                          <div className="flex h-[88px] w-full shrink-0 flex-col items-center justify-center rounded-[14px] border border-dashed border-[#f9a8d4] bg-[#fdf2f8] text-center sm:w-[126px]">
                            <span className="font-mono text-[11px] font-bold text-[#c82882]">
                              {cert.category}
                            </span>
                            <span className="mt-0.5 text-[11px] font-medium text-[#52525c]">
                              Tanpa foto
                            </span>
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-[#f9a8d4] bg-[#fdf2f8] px-2.5 py-0.5 text-[11px] font-bold text-[#c82882]">
                              {cert.category}
                            </span>
                            <StatusPill published={cert.isPublished} />
                            <span className="font-mono text-[11px] font-bold text-[#52525c]">
                              {cert.date}
                            </span>
                          </div>
                          <h3 className="mt-1.5 truncate text-[16px] font-extrabold text-[#18181b]">
                            {cert.title}
                          </h3>
                          <p className="text-[13px] font-semibold text-[#52525c]">{cert.issuer}</p>
                          <p className="mt-0.5 line-clamp-2 text-[13px] text-[#52525c]">
                            {cert.description}
                          </p>
                        </div>

                        <RowActions
                          canReorder={!isFiltered}
                          isFirst={idx === 0}
                          isLast={idx === filteredCerts.length - 1}
                          isPublished={cert.isPublished}
                          busy={busyId === cert.id}
                          label={cert.title}
                          onMoveUp={() => void moveCert(idx, -1)}
                          onMoveDown={() => void moveCert(idx, 1)}
                          onTogglePublish={() =>
                            void togglePublish('certifications', cert.id, !cert.isPublished)
                          }
                          onEdit={() => {
                            setEditingCert(cert);
                            setCertModalOpen(true);
                          }}
                          onDelete={() => setDeleteTarget({ type: 'certification', item: cert })}
                        />
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: EXPERIENCES / TIMELINE */}
            {activeTab === 'experiences' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-[18px] border border-[#e4e4e7] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'published', 'draft'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`min-h-[38px] cursor-pointer rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                          statusFilter === st
                            ? 'bg-[#18181b] text-white'
                            : 'border border-[#e4e4e7] bg-[#fafafa] text-[#52525c] hover:text-[#18181b]'
                        }`}
                      >
                        {st === 'all' ? 'Semua' : st === 'published' ? 'Tayang' : 'Draft'}
                      </button>
                    ))}
                  </div>
                  <label className="relative block w-full sm:w-[240px]">
                    <span className="sr-only">Cari pengalaman</span>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari peran atau instansi..."
                      className="h-10 w-full rounded-full border border-[#d4d4d8] bg-[#fafafa] px-4 text-[13px] font-medium text-[#18181b] placeholder:text-[#71717a] focus:border-[#c82882] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                {filteredExperiences.length === 0 ? (
                  <EmptyListCard
                    title={
                      experiences.length === 0
                        ? 'Belum ada pengalaman tersimpan'
                        : 'Tidak ada pengalaman yang cocok'
                    }
                    subtitle={
                      experiences.length === 0
                        ? 'Tambahkan riwayat pendidikan, organisasi, atau pengalaman pertamamu.'
                        : 'Reset filter untuk melihat semua pengalaman.'
                    }
                    actionLabel={
                      experiences.length === 0 ? '+ Tambah Pengalaman Pertama' : 'Reset Filter'
                    }
                    onAction={() => {
                      if (experiences.length === 0) {
                        setEditingExp(null);
                        setExpModalOpen(true);
                      } else {
                        resetFilters();
                      }
                    }}
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredExperiences.map((exp, idx) => (
                      <article
                        key={exp.id}
                        className="flex flex-col gap-4 rounded-[20px] border border-[#e4e4e7] bg-white p-4 shadow-[0_2px_10px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center"
                      >
                        <div
                          style={{ backgroundColor: exp.cardBg }}
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] border border-[#f472b6]/30"
                        >
                          <span
                            style={{ backgroundColor: exp.badgeBg }}
                            className="flex h-9 w-9 items-center justify-center rounded-[10px] font-mono text-[11px] font-bold text-white"
                          >
                            {exp.badgeText}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#c82882]">
                              {exp.period}
                            </span>
                            <StatusPill published={exp.isPublished} />
                          </div>
                          <h3 className="mt-1 truncate text-[16px] font-extrabold text-[#18181b]">
                            {exp.role}
                          </h3>
                          <p className="text-[13px] font-semibold text-[#52525c]">
                            @ {exp.organization} · {exp.location}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[13px] text-[#52525c]">
                            {exp.about}
                          </p>
                        </div>

                        <RowActions
                          canReorder={!isFiltered}
                          isFirst={idx === 0}
                          isLast={idx === filteredExperiences.length - 1}
                          isPublished={exp.isPublished}
                          busy={busyId === exp.id}
                          label={exp.role}
                          onMoveUp={() => void moveExperience(idx, -1)}
                          onMoveDown={() => void moveExperience(idx, 1)}
                          onTogglePublish={() =>
                            void togglePublish('experiences', exp.id, !exp.isPublished)
                          }
                          onEdit={() => {
                            setEditingExp(exp);
                            setExpModalOpen(true);
                          }}
                          onDelete={() => setDeleteTarget({ type: 'experience', item: exp })}
                        />
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: HERO & ABOUT PHOTOS */}
            {activeTab === 'media' && (
              <SiteMediaManager
                siteMedia={siteMedia}
                onUpdated={(nextMedia, msg) => {
                  setSiteMedia(nextMedia);
                  setMediaLoaded(true);
                  writePortfolioCache({ siteMedia: nextMedia });
                  showToast(msg);
                }}
                onAuthExpired={handleAuthExpired}
              />
            )}

            {/* TAB 6: PROFILE & CV */}
            {activeTab === 'profile' && (
              <ProfileCvManager
                profile={profile}
                cv={cv}
                onProfileUpdated={(nextProfile, msg) => {
                  setProfile(nextProfile);
                  writePortfolioCache({ profile: nextProfile });
                  showToast(msg);
                }}
                onCvUpdated={(nextCv, msg) => {
                  setCv(nextCv);
                  writePortfolioCache({ cv: nextCv });
                  showToast(msg);
                }}
                onAuthExpired={handleAuthExpired}
              />
            )}
          </div>
        )}
      </main>

      {/* CRUD Modals */}
      <ProjectFormModal
        open={projectModalOpen}
        editingItem={editingProject}
        onClose={() => setProjectModalOpen(false)}
        onSaved={(nextProjects, msg) => {
          setProjects(nextProjects);
          writePortfolioCache({ projects: nextProjects.filter((p) => p.isPublished) });
          showToast(msg);
        }}
        onAuthExpired={handleAuthExpired}
      />

      <SkillFormModal
        open={skillModalOpen}
        editingItem={editingSkill}
        existingGroups={skillGroups}
        onClose={() => setSkillModalOpen(false)}
        onSaved={(nextSkills, msg) => {
          setSkills(nextSkills);
          writePortfolioCache({ skills: nextSkills.filter((s) => s.isPublished) });
          showToast(msg);
        }}
        onAuthExpired={handleAuthExpired}
      />

      <CertificationFormModal
        open={certModalOpen}
        editingItem={editingCert}
        onClose={() => setCertModalOpen(false)}
        onSaved={(nextCerts, msg) => {
          setCertifications(nextCerts);
          writePortfolioCache({
            certifications: nextCerts.filter((c) => c.isPublished),
          });
          showToast(msg);
        }}
        onAuthExpired={handleAuthExpired}
      />

      <ExperienceFormModal
        open={expModalOpen}
        editingItem={editingExp}
        onClose={() => setExpModalOpen(false)}
        onSaved={(nextExps, msg) => {
          setExperiences(nextExps);
          writePortfolioCache({
            experiences: nextExps.filter((e) => e.isPublished),
          });
          showToast(msg);
        }}
        onAuthExpired={handleAuthExpired}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'project'
            ? 'Hapus Proyek?'
            : deleteTarget?.type === 'skill'
              ? 'Hapus Keahlian?'
              : deleteTarget?.type === 'experience'
                ? 'Hapus Pengalaman?'
                : 'Hapus Sertifikasi?'
        }
        itemName={
          deleteTarget
            ? deleteTarget.type === 'skill'
              ? deleteTarget.item.name
              : deleteTarget.type === 'experience'
                ? deleteTarget.item.role
                : deleteTarget.item.title
            : ''
        }
        description={
          deleteTarget?.type === 'skill' || deleteTarget?.type === 'experience'
            ? 'Data ini akan dihapus permanen dari portofolio dan tidak bisa dibatalkan.'
            : undefined
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />

      <ImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
      <Toast message={toastMessage} />
    </div>
  );
}

function StatusPill({ published }: { published: boolean }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
        published ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#f4f4f5] text-[#52525c]'
      }`}
    >
      {published ? 'Tayang' : 'Draft'}
    </span>
  );
}

function EmptyListCard({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="rounded-[22px] border border-dashed border-[#d4d4d8] bg-white px-6 py-12 text-center">
      <p className="text-[15px] font-bold text-[#18181b]">{title}</p>
      <p className="mt-1 text-[13px] text-[#52525c]">{subtitle}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#c82882] px-5 text-[13px] font-bold text-white hover:bg-[#ec4899]"
      >
        {actionLabel}
      </button>
    </div>
  );
}

function RowActions({
  canReorder,
  isFirst,
  isLast,
  isPublished,
  busy,
  label,
  onMoveUp,
  onMoveDown,
  onTogglePublish,
  onEdit,
  onDelete,
}: {
  canReorder: boolean;
  isFirst: boolean;
  isLast: boolean;
  isPublished: boolean;
  busy: boolean;
  label: string;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onTogglePublish: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
      {canReorder && (
        <>
          <button
            type="button"
            disabled={isFirst}
            onClick={onMoveUp}
            aria-label={`Naikkan urutan ${label}`}
            title="Naikkan urutan"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[14px] font-bold text-[#18181b] hover:border-[#c82882] hover:text-[#c82882] disabled:cursor-not-allowed disabled:opacity-35"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={onMoveDown}
            aria-label={`Turunkan urutan ${label}`}
            title="Turunkan urutan"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[14px] font-bold text-[#18181b] hover:border-[#c82882] hover:text-[#c82882] disabled:cursor-not-allowed disabled:opacity-35"
          >
            ↓
          </button>
        </>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={onTogglePublish}
        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-3.5 text-[12px] font-bold text-[#52525c] hover:border-[#18181b] hover:text-[#18181b] disabled:opacity-40"
      >
        {isPublished ? 'Draft' : 'Tayang'}
      </button>
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[12px] font-bold text-[#18181b] hover:border-[#c82882] hover:bg-[#fdf2f8] hover:text-[#c82882]"
      >
        Edit
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#fecdd3] bg-[#fff1f2] px-3.5 text-[12px] font-bold text-[#be123c] hover:bg-[#ffe4e6]"
      >
        Hapus
      </button>
    </div>
  );
}
