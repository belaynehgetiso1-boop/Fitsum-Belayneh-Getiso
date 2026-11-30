import React, { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { RouterProvider, useRouter } from './context/RouterContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { OfflineManagerModal } from './components/OfflineManagerModal.tsx';
import { PWAInstallBanner } from './components/PWAInstallBanner.tsx';
import { ContentProtectionGuard } from './components/ContentProtectionGuard.tsx';
import { AppShutdownScreen } from './components/AppShutdownScreen.tsx';
import {
  clearPersistedShutdown,
  pauseAllActiveMedia,
  SECURITY_SHUTDOWN_EVENT,
  type AppShutdownPayload,
} from './lib/contentProtection.ts';
import {
  loadOfflineSnapshot,
  OPEN_OFFLINE_MANAGER_EVENT,
  saveOfflineSnapshot,
  type OfflineClubSnapshot,
} from './lib/offlineStorage.ts';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ClassesPage } from './pages/ClassesPage.tsx';
import { ClassroomPage } from './pages/ClassroomPage.tsx';
import { EventsPage } from './pages/EventsPage.tsx';
import { GalleryPage } from './pages/GalleryPage.tsx';
import { LeadershipPage } from './pages/LeadershipPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { ProgressPage } from './pages/ProgressPage.tsx';
import { CoursesPage } from './pages/CoursesPage.tsx';
import { AdventurersPage } from './pages/AdventurersPage.tsx';
import { AdventurerRegisterPage } from './pages/AdventurerRegisterPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import type {
  ClubAnnouncement,
  ClubEvent,
  GalleryItem,
  LeaderEntry,
  SiteSettings,
} from './types/models.ts';

const AppShell: React.FC = () => {
  const { slug } = useRouter();
  const {
    user,
    loading: authLoading,
    adminChecked,
    registrationStatus,
    isAdmin,
    isOwner,
    isTeacher,
  } = useAuth();
  const [events, setEvents] = useState<ClubEvent[]>([]);
  const [announcements, setAnnouncements] = useState<ClubAnnouncement[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [leaders, setLeaders] = useState<LeaderEntry[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offlineManagerOpen, setOfflineManagerOpen] = useState(false);
  const [shutdownPayload, setShutdownPayload] =
    useState<AppShutdownPayload | null>(null);

  const authSettled = !authLoading && (!user || adminChecked);
  const isConfirmedMember = Boolean(
    user &&
      (registrationStatus === 'approved' || isAdmin || isOwner || isTeacher),
  );

  useEffect(() => {
    if (authSettled && isConfirmedMember) {
      clearPersistedShutdown();
      setShutdownPayload(null);
    }
  }, [authSettled, isConfirmedMember]);

  useEffect(() => {
    const onSecurityShutdown = (ev: Event) => {
      if (isConfirmedMember) return;
      const detail = (ev as CustomEvent<AppShutdownPayload>).detail;
      if (detail) {
        pauseAllActiveMedia();
        setShutdownPayload(detail);
      }
    };
    window.addEventListener(SECURITY_SHUTDOWN_EVENT, onSecurityShutdown);
    return () => {
      window.removeEventListener(SECURITY_SHUTDOWN_EVENT, onSecurityShutdown);
    };
  }, [isConfirmedMember]);

  const applyOfflineSnapshot = useCallback((snapshot: OfflineClubSnapshot) => {
    setEvents(snapshot.events);
    setGallery(snapshot.gallery);
    if (snapshot.siteSettings) setSiteSettings(snapshot.siteSettings);
    if (snapshot.leaders?.length) setLeaders(snapshot.leaders);
    setAnnouncements(snapshot.announcements || []);
    setError(null);
    setLoading(false);
  }, []);

  const loadPublicData = useCallback(async () => {
    setError(null);
    let hasCachedSnapshot = false;

    const cached = await loadOfflineSnapshot();
    if (cached) {
      hasCachedSnapshot = true;
      setEvents((prev) => (prev.length === 0 ? cached.events : prev));
      setGallery((prev) => (prev.length === 0 ? cached.gallery : prev));
      setSiteSettings((prev) => prev || cached.siteSettings);
      setLeaders((prev) => (prev.length === 0 ? cached.leaders : prev));
      setAnnouncements((prev) =>
        prev.length === 0 ? cached.announcements : prev,
      );
      setLoading(false);
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (!hasCachedSnapshot) {
        setError('Offline Mode — Connect once to sync club data.');
      }
      setLoading(false);
      return;
    }

    try {
      const [evRes, galRes, cfgRes, annRes] = await Promise.all([
        fetch('/api/events'),
        fetch('/api/gallery'),
        fetch('/api/site-config'),
        fetch('/api/announcements'),
      ]);
      if (!evRes.ok || !galRes.ok) {
        throw new Error('Failed to load club records.');
      }
      const evJson = await evRes.json();
      const galJson = await galRes.json();
      const nextEvents: ClubEvent[] = evJson.events || [];
      const nextGallery: GalleryItem[] = galJson.items || [];
      setEvents(nextEvents);
      setGallery(nextGallery);

      let nextSettings: SiteSettings | null = null;
      let nextLeaders: LeaderEntry[] = [];
      if (cfgRes.ok) {
        const cfgJson = await cfgRes.json();
        nextSettings = cfgJson.settings || null;
        nextLeaders = cfgJson.leaders || [];
        setSiteSettings(nextSettings);
        setLeaders(nextLeaders);
      }
      let nextAnnouncements: ClubAnnouncement[] = [];
      if (annRes.ok) {
        const annJson = await annRes.json();
        nextAnnouncements = Array.isArray(annJson.announcements)
          ? annJson.announcements
          : [];
        setAnnouncements(nextAnnouncements);
      }

      void saveOfflineSnapshot({
        events: nextEvents,
        announcements: nextAnnouncements,
        gallery: nextGallery,
        leaders: nextLeaders,
        siteSettings: nextSettings,
        lastSyncedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Public data fetch error:', err);
      if (!hasCachedSnapshot) {
        setError('Unable to load club data.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const handleReconnect = () => {
      void loadPublicData();
    };
    const handleOpenOfflineManager = () => {
      setOfflineManagerOpen(true);
    };
    window.addEventListener('online', handleReconnect);
    window.addEventListener(OPEN_OFFLINE_MANAGER_EVENT, handleOpenOfflineManager);
    return () => {
      window.removeEventListener('online', handleReconnect);
      window.removeEventListener(
        OPEN_OFFLINE_MANAGER_EVENT,
        handleOpenOfflineManager,
      );
    };
  }, [loadPublicData]);

  const handleDismissSecurityWarning = useCallback(() => {
    clearPersistedShutdown();
    setShutdownPayload(null);
  }, []);

  const pathfinderEvents = events.filter((e) => e.division !== 'adventurer');
  const pathfinderGallery = gallery.filter((g) => g.division !== 'adventurer');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />
      <main className="flex-1">
        {slug === '' && (
          <HomePage
            events={pathfinderEvents}
            announcements={announcements}
            siteSettings={siteSettings}
          />
        )}
        {slug === 'about' && <AboutPage />}
        {slug === 'classes' && <ClassesPage />}
        {slug === 'classroom' && <ClassroomPage />}
        {slug === 'adventurers' && (
          <AdventurersPage
            events={events}
            gallery={gallery}
            loading={loading}
            onRefreshPublicData={loadPublicData}
          />
        )}
        {slug === 'adventurers-register' && (
          <AdventurerRegisterPage siteSettings={siteSettings} />
        )}
        {slug === 'courses' && <CoursesPage />}
        {slug === 'events' && (
          <EventsPage events={pathfinderEvents} loading={loading} error={error} />
        )}
        {slug === 'gallery' && (
          <GalleryPage
            items={pathfinderGallery}
            events={events}
            loading={loading}
            onRefreshPublicData={loadPublicData}
          />
        )}
        {slug === 'leadership' && (
          <LeadershipPage leaders={leaders} siteSettings={siteSettings} />
        )}
        {slug === 'register' && (
          <RegisterPage siteSettings={siteSettings} />
        )}
        {slug === 'progress' && (
          <ProgressPage siteSettings={siteSettings} />
        )}
        {slug === 'admin' && (
          <AdminPage
            events={events}
            gallery={gallery}
            leaders={leaders}
            siteSettings={siteSettings}
            onRefreshPublicData={loadPublicData}
          />
        )}
      </main>
      <Footer siteSettings={siteSettings} />
      <PWAInstallBanner />
      <OfflineIndicator />
      <OfflineManagerModal
        isOpen={offlineManagerOpen}
        onClose={() => setOfflineManagerOpen(false)}
        onSnapshotSynced={applyOfflineSnapshot}
      />
      <ContentProtectionGuard />
      {shutdownPayload && authSettled && !isConfirmedMember && (
        <AppShutdownScreen
          shutdown={shutdownPayload}
          onDismiss={handleDismissSecurityWarning}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <AppShell />
      </RouterProvider>
    </AuthProvider>
  );
}
