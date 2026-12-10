import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_SITE_MEDIA } from '../data/ayska';
import type {
  CertificationCategory,
  CertificationItem,
  ProjectItem,
  SiteMediaConfig,
} from '../types/portfolio';
import { Toast } from '../components/Toast';
import { useDynamicFavicon } from '../hooks/useDynamicFavicon';
import { readPortfolioCache, writePortfolioCache } from '../hooks/usePortfolioData';
import { ImageLightbox, type LightboxImage } from '../components/ImageLightbox';
import { AdminLogin } from '../components/admin/AdminLogin';
import { ProjectFormModal } from '../components/admin/ProjectFormModal';
import { CertificationFormModal } from '../components/admin/CertificationFormModal';
import { SiteMediaManager } from '../components/admin/SiteMediaManager';
import { ConfirmDeleteModal } from '../components/admin/ConfirmDeleteModal';

type AdminTab = 'projects' | 'certifications' | 'media';

export default function AdminPage() {
  const [authState, setAuthState] = useState<'checking' | 'guest' | 'authenticated'>('checking');
  const [username, setUsername] = useState<string>('');
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [certifications, setCertifications] = useState<CertificationItem[]>([]);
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

  // Modals
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'project'; item: ProjectItem }
    | { type: 'certification'; item: CertificationItem }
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
      const [projRes, certRes, mediaRes] = await Promise.all([
        fetch('/api/admin/projects', { credentials: 'same-origin' }),
        fetch('/api/admin/certifications', { credentials: 'same-origin' }),
        fetch('/api/admin/media', { credentials: 'same-origin' }),
      ]);

      if (projRes.status === 401 || certRes.status === 401 || mediaRes.status === 401) {
        handleAuthExpired();
        return;
      }

      if (!projRes.ok || !certRes.ok || !mediaRes.ok) {
        throw new Error('Gagal memuat data dari server.');
      }

      const [projData, certData, mediaData] = (await Promise.all([
        projRes.json(),
        certRes.json(),
        mediaRes.json(),
      ])) as [
        { projects: ProjectItem[] },
        { certifications: CertificationItem[] },
        { siteMedia: SiteMediaConfig },
      ];

      const nextProjects = projData.projects || [];
      const nextCerts = certData.certifications || [];
      const nextMedia = mediaData.siteMedia || DEFAULT_SITE_MEDIA;

      setProjects(nextProjects);
      setCertifications(nextCerts);
      setSiteMedia(nextMedia);
      setMediaLoaded(true);

      writePortfolioCache({
        siteMedia: nextMedia,
        projects: nextProjects.filter((p) => p.isPublished),
        certifications: nextCerts.filter((c) => c.isPublished),
      });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat data admin.');
    } finally {
      setLoadingData(false);
    }
  }, [handleAuthExpired]);

  // Initial session check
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
    setProjects([]);
    setCertifications([]);
    showToast('Berhasil keluar dari halaman admin.');
  };

  // Reorder projects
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
      if (res.status === 401) {
        handleAuthExpired();
        return;
      }
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { projects?: ProjectItem[] };
      if (data.projects) setProjects(data.projects);
      showToast('Urutan proyek diperbarui.');
    } catch {
      setProjects(prev);
      showToast('Gagal mengubah urutan proyek.');
    }
  };

  // Reorder certifications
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
      if (res.status === 401) {
        handleAuthExpired();
        return;
      }
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { certifications?: CertificationItem[] };
      if (data.certifications) setCertifications(data.certifications);
      showToast('Urutan sertifikasi diperbarui.');
    } catch {
      setCertifications(prev);
      showToast('Gagal mengubah urutan sertifikasi.');
    }
  };

  const toggleProjectPublish = async (item: ProjectItem) => {
    setBusyId(item.id);
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          id: item.id,
          action: 'togglePublish',
          isPublished: !item.isPublished,
        }),
      });
      if (res.status === 401) {
        handleAuthExpired();
        return;
      }
      const data = (await res.json()) as { projects?: ProjectItem[]; error?: string };
      if (!res.ok || !data.projects) throw new Error(data.error);
      setProjects(data.projects);
      showToast(
        !item.isPublished ? 'Proyek sekarang Tayang di web.' : 'Proyek dipindahkan ke Draft.'
      );
    } catch {
      showToast('Gagal mengubah status tayang proyek.');
    } finally {
      setBusyId(null);
    }
  };

  const toggleCertPublish = async (item: CertificationItem) => {
    setBusyId(item.id);
    try {
      const res = await fetch('/api/admin/certifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          id: item.id,
          action: 'togglePublish',
          isPublished: !item.isPublished,
        }),
      });
      if (res.status === 401) {
        handleAuthExpired();
        return;
      }
      const data = (await res.json()) as {
        certifications?: CertificationItem[];
        error?: string;
      };
      if (!res.ok || !data.certifications) throw new Error(data.error);
      setCertifications(data.certifications);
      showToast(
        !item.isPublished ? 'Sertifikasi sekarang Tayang di web.' : 'Sertifikasi dipindah ke Draft.'
      );
    } catch {
      showToast('Gagal mengubah status sertifikasi.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.type === 'project'
          ? `/api/admin/projects?id=${encodeURIComponent(deleteTarget.item.id)}`
          : `/api/admin/certifications?id=${encodeURIComponent(deleteTarget.item.id)}`;

      const res = await fetch(endpoint, {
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
        certifications?: CertificationItem[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus item.');

      if (deleteTarget.type === 'project' && data.projects) {
        setProjects(data.projects);
        writePortfolioCache({ projects: data.projects.filter((p) => p.isPublished) });
        showToast('Proyek berhasil dihapus.');
      } else if (deleteTarget.type === 'certification' && data.certifications) {
        setCertifications(data.certifications);
        writePortfolioCache({
          certifications: data.certifications.filter((c) => c.isPublished),
        });
        showToast('Sertifikasi berhasil dihapus.');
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
    query.length > 0 || statusFilter !== 'all' || certCategoryFilter !== 'Semua';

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
        <div className="mx-auto flex w-full max-w-[1060px] flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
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
              <span aria-hidden="true">↗</span>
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

      <main className="mx-auto w-full max-w-[1060px] px-5 py-8 sm:px-8">
        {/* Segmented Tabs + Primary Action */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div
            role="tablist"
            aria-label="Bagian konten portofolio"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'projects'}
              onClick={() => {
                setActiveTab('projects');
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className={`min-h-[44px] cursor-pointer rounded-full px-4 text-[13px] font-bold transition-colors ${
                activeTab === 'projects'
                  ? 'bg-[#c82882] text-white shadow-[0_6px_16px_rgba(200,40,130,0.22)]'
                  : 'border border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
              }`}
            >
              Proyek ({projects.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'certifications'}
              onClick={() => {
                setActiveTab('certifications');
                setSearchQuery('');
                setStatusFilter('all');
                setCertCategoryFilter('Semua');
              }}
              className={`min-h-[44px] cursor-pointer rounded-full px-4 text-[13px] font-bold transition-colors ${
                activeTab === 'certifications'
                  ? 'bg-[#c82882] text-white shadow-[0_6px_16px_rgba(200,40,130,0.22)]'
                  : 'border border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
              }`}
            >
              Sertifikasi &amp; Peran ({certifications.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'media'}
              onClick={() => setActiveTab('media')}
              className={`min-h-[44px] cursor-pointer rounded-full px-4 text-[13px] font-bold transition-colors ${
                activeTab === 'media'
                  ? 'bg-[#c82882] text-white shadow-[0_6px_16px_rgba(200,40,130,0.22)]'
                  : 'border border-[#e4e4e7] bg-white text-[#52525c] hover:text-[#18181b]'
              }`}
            >
              Foto Hero &amp; About
            </button>
          </div>

          {activeTab === 'projects' && (
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setProjectModalOpen(true);
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#18181b] px-5 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(24,24,27,0.14)] transition-colors hover:bg-[#c82882]"
            >
              + Tambah Proyek
            </button>
          )}

          {activeTab === 'certifications' && (
            <button
              type="button"
              onClick={() => {
                setEditingCert(null);
                setCertModalOpen(true);
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#18181b] px-5 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(24,24,27,0.14)] transition-colors hover:bg-[#c82882]"
            >
              + Tambah Sertifikasi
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
                className="h-[116px] animate-pulse rounded-[20px] border border-[#e4e4e7] bg-white"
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
                  paling atas otomatis menjadi 3 kartu yang mengintip di Folder 3D halaman utama.
                </p>

                {filteredProjects.length === 0 ? (
                  <div className="rounded-[22px] border border-dashed border-[#d4d4d8] bg-white px-6 py-12 text-center">
                    <p className="text-[15px] font-bold text-[#18181b]">
                      {projects.length === 0
                        ? 'Belum ada proyek tersimpan'
                        : 'Tidak ada proyek yang cocok dengan filter'}
                    </p>
                    <p className="mt-1 text-[13px] text-[#52525c]">
                      {projects.length === 0
                        ? 'Tambahkan proyek pertamamu lengkap dengan gambar dan deskripsi.'
                        : 'Coba reset filter pencarian untuk melihat semua proyek.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (projects.length === 0) {
                          setEditingProject(null);
                          setProjectModalOpen(true);
                        } else {
                          setSearchQuery('');
                          setStatusFilter('all');
                        }
                      }}
                      className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#c82882] px-5 text-[13px] font-bold text-white hover:bg-[#ec4899]"
                    >
                      {projects.length === 0 ? '+ Tambah Proyek Pertama' : 'Reset Filter'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredProjects.map((project, idx) => (
                      <article
                        key={project.id}
                        className="flex flex-col gap-4 rounded-[20px] border border-[#e4e4e7] bg-white p-4 shadow-[0_2px_10px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center"
                      >
                        {/* Thumbnail */}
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

                        {/* Info */}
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
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                project.isPublished
                                  ? 'bg-[#dcfce7] text-[#166534]'
                                  : 'bg-[#f4f4f5] text-[#52525c]'
                              }`}
                            >
                              {project.isPublished ? 'Tayang' : 'Draft'}
                            </span>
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

                        {/* Actions */}
                        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                          {!isFiltered && (
                            <>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => void moveProject(idx, -1)}
                                aria-label={`Naikkan urutan ${project.title}`}
                                title="Naikkan urutan"
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[14px] font-bold text-[#18181b] hover:border-[#c82882] hover:text-[#c82882] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={idx === filteredProjects.length - 1}
                                onClick={() => void moveProject(idx, 1)}
                                aria-label={`Turunkan urutan ${project.title}`}
                                title="Turunkan urutan"
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[14px] font-bold text-[#18181b] hover:border-[#c82882] hover:text-[#c82882] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                ↓
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            disabled={busyId === project.id}
                            onClick={() => void toggleProjectPublish(project)}
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-3.5 text-[12px] font-bold text-[#52525c] hover:border-[#18181b] hover:text-[#18181b] disabled:opacity-40"
                          >
                            {project.isPublished ? 'Jadikan Draft' : 'Tayangkan'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProject(project);
                              setProjectModalOpen(true);
                            }}
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[12px] font-bold text-[#18181b] hover:border-[#c82882] hover:bg-[#fdf2f8] hover:text-[#c82882]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ type: 'project', item: project })
                            }
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#fecdd3] bg-[#fff1f2] px-3.5 text-[12px] font-bold text-[#be123c] hover:bg-[#ffe4e6]"
                          >
                            Hapus
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: CERTIFICATIONS */}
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
                  <div className="rounded-[22px] border border-dashed border-[#d4d4d8] bg-white px-6 py-12 text-center">
                    <p className="text-[15px] font-bold text-[#18181b]">
                      {certifications.length === 0
                        ? 'Belum ada sertifikasi tersimpan'
                        : 'Tidak ada item yang cocok dengan filter'}
                    </p>
                    <p className="mt-1 text-[13px] text-[#52525c]">
                      {certifications.length === 0
                        ? 'Tambahkan sertifikat, prestasi, atau peran organisasi pertamamu.'
                        : 'Reset pencarian atau filter kategori untuk melihat semua data.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (certifications.length === 0) {
                          setEditingCert(null);
                          setCertModalOpen(true);
                        } else {
                          setSearchQuery('');
                          setStatusFilter('all');
                          setCertCategoryFilter('Semua');
                        }
                      }}
                      className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#c82882] px-5 text-[13px] font-bold text-white hover:bg-[#ec4899]"
                    >
                      {certifications.length === 0
                        ? '+ Tambah Sertifikasi Pertama'
                        : 'Reset Filter'}
                    </button>
                  </div>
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
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                cert.isPublished
                                  ? 'bg-[#dcfce7] text-[#166534]'
                                  : 'bg-[#f4f4f5] text-[#52525c]'
                              }`}
                            >
                              {cert.isPublished ? 'Tayang' : 'Draft'}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-[#52525c]">
                              {cert.date}
                            </span>
                          </div>
                          <h3 className="mt-1.5 truncate text-[16px] font-extrabold text-[#18181b]">
                            {cert.title}
                          </h3>
                          <p className="text-[13px] font-semibold text-[#52525c]">
                            {cert.issuer}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[13px] text-[#52525c]">
                            {cert.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                          {!isFiltered && (
                            <>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => void moveCert(idx, -1)}
                                aria-label={`Naikkan urutan ${cert.title}`}
                                title="Naikkan urutan"
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[14px] font-bold text-[#18181b] hover:border-[#c82882] hover:text-[#c82882] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={idx === filteredCerts.length - 1}
                                onClick={() => void moveCert(idx, 1)}
                                aria-label={`Turunkan urutan ${cert.title}`}
                                title="Turunkan urutan"
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-[14px] font-bold text-[#18181b] hover:border-[#c82882] hover:text-[#c82882] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                ↓
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            disabled={busyId === cert.id}
                            onClick={() => void toggleCertPublish(cert)}
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-3.5 text-[12px] font-bold text-[#52525c] hover:border-[#18181b] hover:text-[#18181b] disabled:opacity-40"
                          >
                            {cert.isPublished ? 'Jadikan Draft' : 'Tayangkan'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCert(cert);
                              setCertModalOpen(true);
                            }}
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#e4e4e7] bg-white px-4 text-[12px] font-bold text-[#18181b] hover:border-[#c82882] hover:bg-[#fdf2f8] hover:text-[#c82882]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ type: 'certification', item: cert })
                            }
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[#fecdd3] bg-[#fff1f2] px-3.5 text-[12px] font-bold text-[#be123c] hover:bg-[#ffe4e6]"
                          >
                            Hapus
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: HERO & ABOUT PHOTOS (COMPLETELY SEPARATE) */}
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
          </div>
        )}
      </main>

      {/* Modals */}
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

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'project' ? 'Hapus Proyek?' : 'Hapus Sertifikasi?'
        }
        itemName={deleteTarget?.item.title || ''}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />

      <ImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
      <Toast message={toastMessage} />
    </div>
  );
}
