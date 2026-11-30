import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter, type RouteSlug } from '../context/RouterContext.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

export const Navbar: React.FC = () => {
  const { locale, slug, t, setLocale, navigate } = useRouter();
  const { user, hasJoined, classroomUnreadCount } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const alreadyJoined = Boolean(user && hasJoined);

  const navItems: { slug: RouteSlug; label: string }[] = [
    { slug: 'about', label: t.nav.about },
    { slug: 'classes', label: t.nav.classes },
    { slug: 'classroom', label: t.nav.classroom },
    { slug: 'adventurers', label: t.nav.adventurers },
    { slug: 'courses', label: t.nav.courses },
    { slug: 'progress', label: t.nav.progress },
    { slug: 'events', label: t.nav.events },
    { slug: 'gallery', label: t.nav.gallery },
    { slug: 'leadership', label: t.nav.leadership },
  ];

  const handleNav = (next: RouteSlug) => {
    setMobileOpen(false);
    navigate(next);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 xl:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('')}
          className="text-base sm:text-lg font-bold tracking-tight text-white hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm"
        >
          {t.brand.shortName}
        </button>

        {/* Zone 2: concise single-line text nav links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-2.5 xl:gap-4 text-xs xl:text-[13px] font-medium text-slate-300"
        >
          {navItems.map((item) => {
            const active = slug === item.slug;
            const showAlertBadge =
              item.slug === 'classroom' && classroomUnreadCount > 0;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => handleNav(item.slug)}
                aria-label={
                  showAlertBadge
                    ? `${item.label} (${classroomUnreadCount} ${locale === 'am' ? 'ያልተነበቡ ማሳወቂያዎች' : 'unread alerts'})`
                    : item.label
                }
                className={`py-1 inline-flex items-center whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                  active
                    ? 'text-white border-[#F59E0B]'
                    : 'border-transparent hover:text-white hover:border-slate-500'
                }`}
              >
                <span>{item.label}</span>
                {showAlertBadge && (
                  <span
                    className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#F59E0B] text-[#0F172A] text-[10px] font-extrabold font-mono-tabular"
                    title={
                      locale === 'am'
                        ? `${classroomUnreadCount} አዲስ የክፍል ማሳወቂያዎች`
                        : `${classroomUnreadCount} unread class alerts`
                    }
                  >
                    {classroomUnreadCount > 99 ? '99+' : classroomUnreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install App + Language Switcher + Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton variant="navbar" />

          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center bg-slate-800/90 border border-slate-700 rounded-md p-0.5"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                locale === 'en'
                  ? 'bg-[#F59E0B] text-[#0F172A]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('am')}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                locale === 'am'
                  ? 'bg-[#F59E0B] text-[#0F172A]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              አማ
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleNav(alreadyJoined ? 'progress' : 'register')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-md hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {alreadyJoined
              ? locale === 'am'
                ? 'የግል ፖርታል'
                : 'My Portal'
              : t.nav.join}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.close : t.nav.menu}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0F172A] border-t border-slate-800 px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('')}
            className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium ${
              slug === '' ? 'bg-slate-800 text-[#F59E0B]' : 'text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            {t.nav.home}
          </button>
          {navItems.map((item) => {
            const showAlertBadge =
              item.slug === 'classroom' && classroomUnreadCount > 0;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => handleNav(item.slug)}
                className={`w-full flex items-center justify-between text-left px-3 py-2.5 rounded-md text-sm font-medium ${
                  slug === item.slug
                    ? 'bg-slate-800 text-[#F59E0B]'
                    : 'text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span>{item.label}</span>
                {showAlertBadge && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F59E0B] text-[#0F172A] text-[11px] font-extrabold font-mono-tabular">
                    {classroomUnreadCount}{' '}
                    {locale === 'am' ? 'አዲስ' : 'new'}
                  </span>
                )}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleNav(alreadyJoined ? 'progress' : 'register')}
                className="flex-1 py-2.5 px-4 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-md text-center"
              >
                {alreadyJoined
                  ? locale === 'am'
                    ? 'የግል ፖርታል'
                    : 'My Portal'
                  : t.nav.join}
              </button>
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="py-2.5 px-4 text-sm font-medium border border-slate-700 text-slate-300 rounded-md"
              >
                {t.nav.admin}
              </button>
            </div>
            <PWAInstallButton variant="mobile" />
          </div>
        </div>
      )}
    </header>
  );
};
