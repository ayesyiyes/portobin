import { useCallback, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AYSKA_PROFILE } from './data/ayska';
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

export default function App() {
  const [activeFolderModal, setActiveFolderModal] = useState<FolderKey | null>(null);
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

  const handleSelectHeroCategory = useCallback((folder: FolderKey) => {
    const foldersEl = document.getElementById('folders');
    if (foldersEl) {
      foldersEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      setActiveFolderModal(folder);
    }, 360);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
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
            onSelectCategory={handleSelectHeroCategory}
            onCopyEmail={() =>
              copyToClipboard(
                AYSKA_PROFILE.email,
                `Email disalin: ${AYSKA_PROFILE.email}`
              )
            }
            onShowToast={showToast}
          />

          <FeaturedFolders
            activeFolderModal={activeFolderModal}
            onOpenFolder={(folder) => setActiveFolderModal(folder)}
            onCloseFolder={() => setActiveFolderModal(null)}
          />

          <RecentExperience />

          <AboutSection />

          <ContactSection onCopy={copyToClipboard} />
        </main>

        {/* Footer */}
        <Footer
          onCopyEmail={() =>
            copyToClipboard(
              AYSKA_PROFILE.email,
              `Email disalin: ${AYSKA_PROFILE.email}`
            )
          }
        />

        {/* Floating Bottom-Right Avatar Menu */}
        <FloatingAvatarMenu onOpenResume={() => setResumeOpen(true)} />

        {/* Printable Resume Modal */}
        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

        {/* Toast Feedback */}
        <Toast message={toastMessage} />
      </div>
    </MotionConfig>
  );
}
