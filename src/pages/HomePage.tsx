import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CloudOff,
  Edit3,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { translations } from '../i18n/translations.ts';
import type {
  ClubAnnouncement,
  ClubEvent,
  SiteSettings,
} from '../types/models.ts';
import { PathfinderEmblem } from '../components/PathfinderEmblem.tsx';
import { DualCalendarLine } from '../components/DualCalendarLine.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { PWAInstallButton } from '../components/PWAInstallButton.tsx';
import { openOfflineManager } from '../lib/offlineStorage.ts';

interface HomePageProps {
  events: ClubEvent[];
  announcements?: ClubAnnouncement[];
  siteSettings?: SiteSettings | null;
}

function getCountdown(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

export const HomePage: React.FC<HomePageProps> = ({
  events,
  announcements = [],
  siteSettings,
}) => {
  const { locale, t, navigate } = useRouter();
  const { user, hasJoined, isAdmin, isOwner } = useAuth();
  const alreadyJoined = Boolean(user && hasJoined);
  const canEditAnnouncements = Boolean(user && (isAdmin || isOwner));
  const [idealView, setIdealView] = useState<'active' | 'parallel'>('active');
  const [activeAnnIndex, setActiveAnnIndex] = useState(0);

  const now = Date.now();
  const pinnedEvent = siteSettings?.featuredEventId
    ? events.find((ev) => ev.id === siteSettings.featuredEventId)
    : undefined;
  const upcomingEvent =
    pinnedEvent ||
    events.find(
      (ev) =>
        ev.titleEn.toLowerCase().includes('great program') ||
        ev.titleEn.toLowerCase().includes('january'),
    ) ||
    events.find((ev) => new Date(ev.eventDate).getTime() >= now) ||
    events[0] ||
    null;

  const activeAnnouncements = announcements.filter((a) => a.isActive);
  const safeAnnIndex =
    activeAnnouncements.length > 0
      ? activeAnnIndex % activeAnnouncements.length
      : 0;
  const activeAnnouncement =
    activeAnnouncements.length > 0 ? activeAnnouncements[safeAnnIndex] : null;

  const countdownTargetIso =
    activeAnnouncement && activeAnnouncement.showCountdown && activeAnnouncement.targetDate
      ? activeAnnouncement.targetDate
      : !activeAnnouncement && upcomingEvent
        ? upcomingEvent.eventDate
        : null;

  const [countdown, setCountdown] = useState(() =>
    countdownTargetIso
      ? getCountdown(countdownTargetIso)
      : { days: 0, hours: 0, mins: 0, secs: 0 },
  );

  useEffect(() => {
    if (!countdownTargetIso) return;
    setCountdown(getCountdown(countdownTargetIso));
    const timer = window.setInterval(() => {
      setCountdown(getCountdown(countdownTargetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdownTargetIso]);

  const openAnnouncementsEditor = () => {
    try {
      window.sessionStorage.setItem('adminInitialTab', 'announcements');
    } catch {
      // ignore storage errors
    }
    navigate('admin');
  };

  const otherLocale = locale === 'en' ? 'am' : 'en';
  const otherT = translations[otherLocale];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#0F172A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={
              siteSettings?.heroImageUrl ||
              '/assets/aistudio/photo_2026-11-24_06-58-51_98550a8d.jpg'
            }
            alt="Menorah Pathfinder Club members in full uniform with flags at Durame Seventh-day Adventist Church"
            className="w-full h-full object-cover object-center opacity-40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#0F172A]/88 to-[#0F172A]/55"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Dominant Anchor */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-4">
                <PathfinderEmblem className="w-16 h-16 shrink-0" />
                <div>
                  <p className="text-xs font-medium tracking-wide text-amber-300">
                    {siteSettings
                      ? locale === 'am'
                        ? siteSettings.heroEyebrowAm
                        : siteSettings.heroEyebrowEn
                      : t.hero.eyebrow}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {t.brand.meaningLabel}
                  </p>
                </div>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-white text-balance leading-[1.12]">
                {siteSettings
                  ? locale === 'am'
                    ? siteSettings.heroTitleAm
                    : siteSettings.heroTitleEn
                  : t.hero.clubName}
              </h1>

              <p className="text-base sm:text-lg font-medium text-amber-300">
                {siteSettings
                  ? locale === 'am'
                    ? siteSettings.heroSubtitleAm
                    : siteSettings.heroSubtitleEn
                  : t.hero.subtitle}
              </p>

              <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
                {siteSettings
                  ? locale === 'am'
                    ? siteSettings.heroTaglineAm
                    : siteSettings.heroTaglineEn
                  : t.hero.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                {alreadyJoined ? (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('courses')}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>
                        {locale === 'am' ? 'ኮርሶችን ተማር' : 'Explore Courses'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('progress')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white border border-slate-600 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>
                        {locale === 'am'
                          ? 'የግል ፖርታሌ'
                          : 'My Pathfinder Portal'}
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('register')}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t.hero.ctaPrimary}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('about')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white border border-slate-600 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t.hero.ctaSecondary}</span>
                    </button>
                  </>
                )}
                <PWAInstallButton variant="hero" />
              </div>
            </div>

            {/* Right Column: Featured Announcement (Multi-kind & Editable by Owner/Admin) */}
            <div className="lg:col-span-5 flex flex-col justify-end">
              <div className="bg-[#0F172A]/92 backdrop-blur-md border border-slate-700/80 rounded-xl p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-semibold tracking-wide text-amber-400 truncate">
                      {siteSettings
                        ? locale === 'am'
                          ? siteSettings.announcementHeadingAm
                          : siteSettings.announcementHeadingEn
                        : t.hero.nextEventHeading}
                    </span>
                    {canEditAnnouncements && (
                      <button
                        type="button"
                        onClick={openAnnouncementsEditor}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30 rounded hover:bg-amber-400/25 cursor-pointer shrink-0"
                        title={
                          locale === 'am'
                            ? 'ማስታወቂያዎችን አስተካክል'
                            : 'Edit Announcements'
                        }
                      >
                        <Edit3 className="w-2.5 h-2.5" />
                        <span>{locale === 'am' ? 'አስተካክል' : 'Edit'}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {activeAnnouncement ? (
                      <span className="text-xs font-medium text-slate-300">
                        {locale === 'am'
                          ? activeAnnouncement.dateLabelAm ||
                            activeAnnouncement.dateLabelEn ||
                            ''
                          : activeAnnouncement.dateLabelEn ||
                            activeAnnouncement.dateLabelAm ||
                            ''}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-slate-300">
                        {upcomingEvent
                          ? upcomingEvent.ethiopianDateLabel.split('/')[
                              locale === 'am' ? 1 : 0
                            ]?.trim() ||
                            (locale === 'am' ? 'ጥር 2019 ዓ.ም' : 'January 2027')
                          : locale === 'am'
                            ? 'ጥር 2019 ዓ.ም'
                            : 'January 2027'}
                      </span>
                    )}
                  </div>
                </div>

                {activeAnnouncement ? (
                  <>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded ${
                            activeAnnouncement.kind === 'urgent'
                              ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                              : activeAnnouncement.kind === 'sabbath'
                                ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/40'
                                : 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                          }`}
                        >
                          <Bell className="w-3 h-3" />
                          <span>
                            {locale === 'am'
                              ? activeAnnouncement.badgeAm
                              : activeAnnouncement.badgeEn}
                          </span>
                        </span>

                        {activeAnnouncements.length > 1 && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveAnnIndex(
                                  (prev) =>
                                    (prev - 1 + activeAnnouncements.length) %
                                    activeAnnouncements.length,
                                )
                              }
                              aria-label="Previous announcement"
                              className="p-1 rounded border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-[11px] font-mono-tabular text-slate-400 px-1">
                              {safeAnnIndex + 1}/{activeAnnouncements.length}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveAnnIndex(
                                  (prev) =>
                                    (prev + 1) % activeAnnouncements.length,
                                )
                              }
                              aria-label="Next announcement"
                              className="p-1 rounded border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <h2 className="text-xl font-bold text-white leading-snug">
                        {locale === 'am'
                          ? activeAnnouncement.titleAm
                          : activeAnnouncement.titleEn}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                        {locale === 'am'
                          ? activeAnnouncement.bodyAm
                          : activeAnnouncement.bodyEn}
                      </p>

                      {activeAnnouncement.showCountdown &&
                        activeAnnouncement.targetDate && (
                          <DualCalendarLine
                            isoDate={activeAnnouncement.targetDate}
                            ethiopianLabel={
                              [
                                activeAnnouncement.dateLabelEn,
                                activeAnnouncement.dateLabelAm,
                              ]
                                .filter(Boolean)
                                .join(' / ') ||
                              activeAnnouncement.targetDate.slice(0, 10)
                            }
                            locale={locale}
                            dark
                          />
                        )}

                      {(activeAnnouncement.locationEn ||
                        activeAnnouncement.locationAm) && (
                        <p className="inline-flex items-center gap-1.5 text-xs text-slate-300 pt-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>
                            {locale === 'am'
                              ? activeAnnouncement.locationAm ||
                                activeAnnouncement.locationEn
                              : activeAnnouncement.locationEn ||
                                activeAnnouncement.locationAm}
                          </span>
                        </p>
                      )}
                    </div>

                    {activeAnnouncement.showCountdown &&
                      activeAnnouncement.targetDate && (
                        <div className="grid grid-cols-4 gap-2 pt-1">
                          {[
                            { val: countdown.days, label: t.hero.days },
                            { val: countdown.hours, label: t.hero.hours },
                            { val: countdown.mins, label: t.hero.mins },
                            { val: countdown.secs, label: t.hero.secs },
                          ].map((unit) => (
                            <div
                              key={unit.label}
                              className="bg-slate-900/90 border border-slate-800 rounded-lg py-2.5 px-2 text-center"
                            >
                              <div className="text-xl sm:text-2xl font-bold font-mono-tabular text-white">
                                {String(unit.val).padStart(2, '0')}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                {unit.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                    {activeAnnouncement.ctaRoute && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(activeAnnouncement.ctaRoute as never)
                        }
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-amber-300 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {locale === 'am'
                            ? activeAnnouncement.ctaLabelAm ||
                              activeAnnouncement.ctaLabelEn ||
                              t.hero.viewAllEvents
                            : activeAnnouncement.ctaLabelEn ||
                              activeAnnouncement.ctaLabelAm ||
                              t.hero.viewAllEvents}
                        </span>
                      </button>
                    )}
                  </>
                ) : upcomingEvent ? (
                  <>
                    <div className="space-y-2.5">
                      <h2 className="text-xl font-bold text-white leading-snug">
                        {locale === 'am'
                          ? upcomingEvent.titleAm
                          : upcomingEvent.titleEn}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {locale === 'am'
                          ? upcomingEvent.descriptionAm
                          : upcomingEvent.descriptionEn}
                      </p>
                      <DualCalendarLine
                        isoDate={upcomingEvent.eventDate}
                        ethiopianLabel={upcomingEvent.ethiopianDateLabel}
                        locale={locale}
                        dark
                      />
                      {(upcomingEvent.locationEn || upcomingEvent.locationAm) && (
                        <p className="inline-flex items-center gap-1.5 text-xs text-slate-300 pt-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>
                            {locale === 'am'
                              ? upcomingEvent.locationAm
                              : upcomingEvent.locationEn}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-4 gap-2 pt-1">
                      {[
                        { val: countdown.days, label: t.hero.days },
                        { val: countdown.hours, label: t.hero.hours },
                        { val: countdown.mins, label: t.hero.mins },
                        { val: countdown.secs, label: t.hero.secs },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="bg-slate-900/90 border border-slate-800 rounded-lg py-2.5 px-2 text-center"
                        >
                          <div className="text-xl sm:text-2xl font-bold font-mono-tabular text-white">
                            {String(unit.val).padStart(2, '0')}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('events')}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-amber-300 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{t.hero.viewAllEvents}</span>
                    </button>
                  </>
                ) : (
                  <p className="text-sm text-slate-300">{t.events.emptyState}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All Active Announcements Board (shown when multiple announcements of any kind exist) */}
      {activeAnnouncements.length > 1 && (
        <section className="bg-[#FFFBEB] border-b border-amber-200/80 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                  {siteSettings
                    ? locale === 'am'
                      ? siteSettings.announcementHeadingAm
                      : siteSettings.announcementHeadingEn
                    : t.hero.nextEventHeading}
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  {locale === 'am'
                    ? 'ሁሉም የክለብ ማስታወቂያዎች እና መልዕክቶች'
                    : 'Active Club Announcements & Notices'}
                </h2>
              </div>
              {canEditAnnouncements && (
                <button
                  type="button"
                  onClick={openAnnouncementsEditor}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {locale === 'am'
                      ? 'ማስታወቂያዎችን አስተዳድር'
                      : 'Manage Announcements'}
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeAnnouncements.map((ann) => (
                <article
                  key={ann.id}
                  className="bg-white border border-amber-200 rounded-xl p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                          ann.kind === 'urgent'
                            ? 'bg-red-100 text-red-800'
                            : ann.kind === 'sabbath'
                              ? 'bg-indigo-100 text-indigo-800'
                              : ann.kind === 'event'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {locale === 'am' ? ann.badgeAm : ann.badgeEn}
                      </span>
                      {(ann.dateLabelEn || ann.dateLabelAm) && (
                        <span className="text-[11px] font-mono-tabular text-slate-500">
                          {locale === 'am'
                            ? ann.dateLabelAm || ann.dateLabelEn
                            : ann.dateLabelEn || ann.dateLabelAm}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-extrabold text-[#0F172A] leading-snug">
                      {locale === 'am' ? ann.titleAm : ann.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                      {locale === 'am' ? ann.bodyAm : ann.bodyEn}
                    </p>
                    {(ann.locationEn || ann.locationAm) && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                        <span>
                          {locale === 'am'
                            ? ann.locationAm || ann.locationEn
                            : ann.locationEn || ann.locationAm}
                        </span>
                      </p>
                    )}
                  </div>

                  {ann.ctaRoute && (
                    <button
                      type="button"
                      onClick={() => navigate(ann.ctaRoute as never)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:text-amber-700 cursor-pointer self-start pt-2 border-t border-slate-100 w-full"
                    >
                      <span>
                        {locale === 'am'
                          ? ann.ctaLabelAm ||
                            ann.ctaLabelEn ||
                            t.hero.viewAllEvents
                          : ann.ctaLabelEn ||
                            ann.ctaLabelAm ||
                            t.hero.viewAllEvents}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Stats & Milestones Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              {t.stats.sectionTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              {t.stats.sectionSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: siteSettings?.statHikesCount || t.stats.hikesCount,
                label: t.stats.hikesLabel,
                note: t.stats.hikesNote,
              },
              {
                num: siteSettings?.statProgramsCount || t.stats.programsCount,
                label: t.stats.programsLabel,
                note: t.stats.programsNote,
              },
              {
                num: siteSettings?.statWorkshopsCount || t.stats.workshopsCount,
                label: t.stats.workshopsLabel,
                note: t.stats.workshopsNote,
              },
              {
                num: siteSettings?.statFoundedYear || t.stats.foundedYear,
                label: t.stats.foundedLabel,
                note: t.stats.foundedNote,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 space-y-2"
              >
                <div className="text-3xl font-extrabold font-mono-tabular text-[#0F172A]">
                  {stat.num}
                </div>
                <div className="text-sm font-bold text-[#B45309]">
                  {stat.label}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {stat.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pathfinder Ideals Section (Aim, Motto, Pledge, Law) */}
      <section className="bg-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                {t.ideals.heading}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                {t.ideals.subheading}
              </p>
            </div>

            <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-1 self-start">
              <button
                type="button"
                onClick={() => setIdealView('active')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  idealView === 'active'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {locale === 'am' ? 'በአማርኛ ብቻ' : 'English Only'}
              </button>
              <button
                type="button"
                onClick={() => setIdealView('parallel')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  idealView === 'parallel'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {locale === 'am' ? 'ጎን ለጎን (አማ / EN)' : 'Bilingual (EN / አማ)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Aim, Motto & Pledge */}
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-3">
                <h3 className="text-xs font-bold tracking-wide text-[#DC2626]">
                  {t.ideals.aimTitle}
                </h3>
                <p className="text-lg font-bold text-[#0F172A] leading-snug">
                  {t.ideals.aimText}
                </p>
                {idealView === 'parallel' && (
                  <p className="text-sm text-slate-600 pt-2 border-t border-slate-100 leading-relaxed">
                    {otherT.ideals.aimText}
                  </p>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-3">
                <h3 className="text-xs font-bold tracking-wide text-[#B45309]">
                  {t.ideals.mottoTitle}
                </h3>
                <p className="text-lg font-bold text-[#0F172A] leading-snug">
                  {t.ideals.mottoText}
                </p>
                {idealView === 'parallel' && (
                  <p className="text-sm text-slate-600 pt-2 border-t border-slate-100 leading-relaxed">
                    {otherT.ideals.mottoText}
                  </p>
                )}
              </div>

              <div className="bg-[#0F172A] text-white rounded-xl p-6 sm:p-7 space-y-3">
                <h3 className="text-xs font-bold tracking-wide text-amber-400">
                  {t.ideals.pledgeTitle}
                </h3>
                <p className="text-base font-medium text-slate-100 leading-relaxed">
                  {t.ideals.pledgeText}
                </p>
                {idealView === 'parallel' && (
                  <p className="text-sm text-slate-300 pt-3 border-t border-slate-800 leading-relaxed">
                    {otherT.ideals.pledgeText}
                  </p>
                )}
              </div>
            </div>

            {/* 8-Point Pathfinder Law */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A] mb-6">
                  {t.ideals.lawTitle}
                </h3>
                <ol className="divide-y divide-slate-100">
                  {t.ideals.lawItems.map((item, idx) => (
                    <li
                      key={item}
                      className="py-3 first:pt-0 last:pb-0 flex items-baseline gap-4"
                    >
                      <span className="text-xs font-bold font-mono-tabular text-[#B45309] w-6 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="space-y-1">
                        <p className="text-sm sm:text-base font-medium text-[#0F172A]">
                          {item}
                        </p>
                        {idealView === 'parallel' && (
                          <p className="text-xs sm:text-sm text-slate-500">
                            {otherT.ideals.lawItems[idx]}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309] hover:text-amber-700 transition-colors cursor-pointer"
                >
                  <span>
                    {locale === 'am'
                      ? 'ኮርሶች፣ መመሪያዎችና መዝሙር'
                      : 'Courses, Manuals & Songbooks'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('adventurers')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#800020] hover:underline transition-colors cursor-pointer"
                  >
                    <span>{t.nav.adventurers}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('classes')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] hover:text-[#B45309] transition-colors cursor-pointer"
                  >
                    <span>{t.nav.classes}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Authentic Club Photo Strip */}
      <section className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                src: '/assets/aistudio/photo_2026-11-24_06-57-21__2__e2cc4d59.jpg',
                title:
                  locale === 'am'
                    ? 'የቤተክርስቲያን መዝሙርና የሰንበት ፕሮግራም'
                    : 'Sabbath Sanctuary Worship & Praise',
                route: 'events' as const,
              },
              {
                src: '/assets/aistudio/photo_2026-11-24_07-06-11_5edebf0b.jpg',
                title:
                  locale === 'am'
                    ? 'የዱራሜ ተራራ የእግር ጉዞዎች'
                    : 'Highland Hikes & Mountain Fellowship',
                route: 'gallery' as const,
              },
              {
                src: '/assets/aistudio/photo_2026-11-24_07-07-03_a2d4908a.jpg',
                title:
                  locale === 'am'
                    ? 'የሰልፍ ትርኢትና የተግባር ሥልጠና'
                    : 'Uniform Drill, Salute & Class Honors',
                route: 'classes' as const,
              },
            ].map((card) => (
              <button
                key={card.src}
                type="button"
                onClick={() => navigate(card.route)}
                className="group text-left bg-[#F8FAFC] border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={card.src}
                    alt={card.title}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-4">
                  <span className="text-sm font-bold text-[#0F172A]">
                    {card.title}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#B45309] transition-colors shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Install Mobile App & Offline Mode Section */}
      <section className="bg-[#0F172A] text-white border-t border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4 max-w-2xl">
              <img
                src="/apple-touch-icon.png"
                alt="Menorah Pathfinder Club"
                data-pwa-ui="true"
                className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shrink-0 shadow-md"
              />
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {locale === 'am'
                    ? 'የሜኖራ ክለብ መተግበሪያን በስልክዎ ላይ ይጫኑ'
                    : 'Install Menorah Club App on Your Phone'}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {locale === 'am'
                    ? 'በAndroid እና iPhone ላይ በአንድ ንኪ ይጫኑ፤ መርሃ-ግብሮችን፣ የክፍል ትምህርቶችንና የጥናት መመሪያዎችን ያለ ኢንተርኔት (Offline Mode) ይጠቀሙ።'
                    : 'Install directly onto Android, iPhone, or desktop for instant full-screen launch and advanced offline access to schedules, classes, study guides, and club photos.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <PWAInstallButton variant="card" />
              <button
                type="button"
                data-pwa-ui="true"
                onClick={openOfflineManager}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-semibold text-amber-300 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CloudOff className="w-4 h-4 text-[#F59E0B]" />
                <span>
                  {locale === 'am' ? 'ከመስመር ውጭ ሁነታ' : 'Offline Mode'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
