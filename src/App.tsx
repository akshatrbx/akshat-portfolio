import { useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ShowreelSection } from './components/ShowreelSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { CommissionForm } from './components/CommissionForm';
import { TestimonialsSection } from './components/TestimonialsSection';
import { NetworkSection } from './components/NetworkSection';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import type { InquiryLog, SiteSettings, VideoItem } from './types';
import {
  loadInquiries,
  loadSettings,
  loadVideos,
  saveInquiries,
  saveSettings,
  saveVideos,
} from './utils/storage';
import { getFeaturedVideo } from './utils/videoParser';

function isRouteAdmin(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash;
  return path === '/admin' || path.endsWith('/admin') || hash === '#/admin' || hash === '#admin';
}

export function App() {
  const [routeIsAdmin, setRouteIsAdmin] = useState<boolean>(() => isRouteAdmin());
  const [videos, setVideos] = useState<VideoItem[]>(() => loadVideos());
  const [settings, setSettings] = useState<SiteSettings>(() => loadSettings());
  const [inquiries, setInquiries] = useState<InquiryLog[]>(() => loadInquiries());
  const [preselectedProjectType, setPreselectedProjectType] = useState<string>('');

  useEffect(() => {
    const syncRoute = () => setRouteIsAdmin(isRouteAdmin());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const featuredVideo = useMemo(() => getFeaturedVideo(videos), [videos]);

  const navigateToAdmin = () => {
    window.location.hash = '#/admin';
    setRouteIsAdmin(true);
    window.scrollTo({ top: 0 });
  };

  const navigateToHome = () => {
    const cleanUrl = `${window.location.pathname}${window.location.search}`;
    window.history.pushState({}, '', cleanUrl);
    setRouteIsAdmin(false);
    window.scrollTo({ top: 0 });
  };

  const handleUpdateVideos = (next: VideoItem[]) => {
    setVideos(next);
    saveVideos(next);
  };

  const handleUpdateSettings = (next: SiteSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleInquiryLogged = (entry: InquiryLog) => {
    setInquiries((prev) => {
      const next = [entry, ...prev];
      saveInquiries(next);
      return next;
    });
  };

  const handleClearInquiries = () => {
    setInquiries([]);
    saveInquiries([]);
  };

  if (routeIsAdmin) {
    return (
      <AdminDashboard
        videos={videos}
        settings={settings}
        inquiries={inquiries}
        onBackToSite={navigateToHome}
        onUpdateVideos={handleUpdateVideos}
        onUpdateSettings={handleUpdateSettings}
        onClearInquiries={handleClearInquiries}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#090B0E] text-[#F3F5F8]">
      <Navbar availability={settings.availability} onOpenAdmin={navigateToAdmin} />

      <main>
        <Hero
          featuredVideo={featuredVideo}
          availability={settings.availability}
          onOpenAdmin={navigateToAdmin}
        />
        <ShowreelSection videos={videos} onOpenAdmin={navigateToAdmin} />
        <ProjectsSection />
        <ServicesSection onSelectTier={setPreselectedProjectType} />
        <CommissionForm
          webhookUrl={settings.discordWebhookUrl}
          availability={settings.availability}
          preselectedProjectType={preselectedProjectType}
          onInquiryLogged={handleInquiryLogged}
          onOpenAdmin={navigateToAdmin}
        />
        <TestimonialsSection />
        <NetworkSection />
      </main>

      <Footer availability={settings.availability} onOpenAdmin={navigateToAdmin} />
    </div>
  );
}

export default App;
