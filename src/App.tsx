import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { usePortfolioData } from './hooks/usePortfolioData';
import { useDynamicFavicon } from './hooks/useDynamicFavicon';
import { FlightPathOverlay } from './components/FlightPathOverlay';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { FeaturedFolders, type FolderKey } from './components/FeaturedFolders';
import { RecentExperience } from './components/RecentExperience';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingAvatarMenu } from './components/FloatingAvatarMenu';
import { ResumeModal } from './components/ResumeModal';
import { Toast } from './components/Toast';
import { FolderDetailPage } from './pages/FolderDetailPage';

const AdminPage = lazy(() => import('./pages/AdminPage'));

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

function getFolderFromPath(pathname: string): FolderKey | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/projects') return 'projects';
  if (clean === '/skills') return 'skills';
  if (clean === '/certs') return 'certs';
  return null;
}

const FOLDER_TO_PATH: Record<FolderKey, string> = {
  projects: '/projects',
  skills: '/skills',
  certs: '/certs',
};

function PublicSite({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: (path: string) => void;
}) {
  const {
    profile,
    cv,
    siteMedia,
    projects,
    skills,
    certifications,
    experiences,
    mediaReady,
  } = usePortfolioData();

  useDynamicFavicon(mediaReady ? siteMedia.heroImageUrl : null);

  const [resumeOpen, setResumeOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const copyToClipboard = useCallback(
    async (value: string, successLabel: string) => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = value;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        showToast(successLabel);
      } catch {
        showToast(`Salin manual: ${value}`);
      }
    },
    [showToast]
  );

  const activeFolderPage = getFolderFromPath(pathname);

  if (activeFolderPage) {
    return (
      <>
        <FolderDetailPage
          folderKey={activeFolderPage}
          profile={profile}
          projects={projects}
          skills={skills}
          certifications={certifications}
          onNavigate={onNavigate}
          onOpenResume={() => setResumeOpen(true)}
        />
        <ResumeModal
          open={resumeOpen}
          onClose={() => setResumeOpen(false)}
          cv={cv}
          email={profile.email}
        />
        <Toast message={toastMessage} />
      </>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-white text-[#18181b]">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      {/* Full-page Figma dashed flight path + scroll-driven paper plane */}
      <FlightPathOverlay />

      {/* Header Navbar */}
      <Navbar onOpenResume={() => setResumeOpen(true)} />

      {/* Main Sections matching Figma vertical flow */}
      <main id="main-content" className="relative z-10">
        <Hero
          profile={profile}
          heroImageUrl={siteMedia.heroImageUrl}
          heroImageAlt={siteMedia.heroImageAlt}
          mediaReady={mediaReady}
          onSelectCategory={(folder) => onNavigate(FOLDER_TO_PATH[folder])}
          onCopyEmail={() =>
            copyToClipboard(profile.email, `Email disalin: ${profile.email}`)
          }
          onShowToast={showToast}
        />

        <FeaturedFolders
          projects={projects}
          skills={skills}
          certifications={certifications}
          onOpenFolder={(folder) => onNavigate(FOLDER_TO_PATH[folder])}
        />

        <RecentExperience experiences={experiences} />

        <AboutSection
          profile={profile}
          aboutImageUrl={siteMedia.aboutImageUrl}
          aboutImageAlt={siteMedia.aboutImageAlt}
          aboutCaption={siteMedia.aboutCaption}
          mediaReady={mediaReady}
        />

        <ContactSection
          profile={profile}
          heroImageUrl={siteMedia.heroImageUrl}
          mediaReady={mediaReady}
          onCopy={copyToClipboard}
        />
      </main>

      {/* Footer */}
      <Footer profile={profile} />

      {/* Floating Bottom-Right Hand-Drawn Star Menu */}
      <FloatingAvatarMenu onOpenResume={() => setResumeOpen(true)} />

      {/* Uploaded CV Popup Modal */}
      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        cv={cv}
        email={profile.email}
      />

      {/* Toast Feedback */}
      <Toast message={toastMessage} />
    </div>
  );
}

export default function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {isAdminPath(pathname) ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#fafafa] px-5">
              <p className="text-[13px] font-semibold text-[#52525c]">
                Memuat halaman admin...
              </p>
            </div>
          }
        >
          <AdminPage />
        </Suspense>
      ) : (
        <PublicSite pathname={pathname} onNavigate={navigate} />
      )}
    </MotionConfig>
  );
}
