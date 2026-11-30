import React, { createContext, useContext, useEffect, useState } from 'react';
import { translations, type Locale, type TranslationBundle } from '../i18n/translations.ts';

export type RouteSlug =
  | ''
  | 'about'
  | 'classes'
  | 'classroom'
  | 'adventurers'
  | 'adventurers-register'
  | 'courses'
  | 'progress'
  | 'events'
  | 'gallery'
  | 'leadership'
  | 'register'
  | 'admin';

const VALID_SLUGS = new Set<RouteSlug>([
  '',
  'about',
  'classes',
  'classroom',
  'adventurers',
  'adventurers-register',
  'courses',
  'progress',
  'events',
  'gallery',
  'leadership',
  'register',
  'admin',
]);

function parsePath(pathname: string): { locale: Locale | null; slug: RouteSlug } {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) {
    return { locale: null, slug: '' };
  }
  if (parts[0] === 'en' || parts[0] === 'am') {
    const maybeSlug = (parts[1] || '') as RouteSlug;
    return {
      locale: parts[0],
      slug: VALID_SLUGS.has(maybeSlug) ? maybeSlug : '',
    };
  }
  const maybeSlug = parts[0] as RouteSlug;
  return {
    locale: null,
    slug: VALID_SLUGS.has(maybeSlug) ? maybeSlug : '',
  };
}

interface RouterContextValue {
  locale: Locale;
  slug: RouteSlug;
  t: TranslationBundle;
  inspectedMemberId: string | null;
  setLocale: (next: Locale) => void;
  navigate: (slug: RouteSlug, explicitLocale?: Locale) => void;
  visitMemberPortal: (memberId: string | null) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<{
    locale: Locale;
    slug: RouteSlug;
    inspectedMemberId: string | null;
  }>(() => {
    const parsed = parsePath(window.location.pathname);
    const params = new URLSearchParams(window.location.search);
    const memberParam = params.get('memberId');
    let stored: Locale = 'en';
    try {
      const saved = window.localStorage.getItem('menorah_locale');
      if (saved === 'am' || saved === 'en') stored = saved;
    } catch {
      // Ignore storage errors
    }
    return {
      locale: parsed.locale ?? stored,
      slug: parsed.slug,
      inspectedMemberId:
        parsed.slug === 'progress' && memberParam ? memberParam : null,
    };
  });

  useEffect(() => {
    document.documentElement.lang = state.locale;
    try {
      window.localStorage.setItem('menorah_locale', state.locale);
    } catch {
      // Ignore storage errors
    }
    const basePath = state.slug ? `/${state.locale}/${state.slug}` : `/${state.locale}`;
    const query =
      state.slug === 'progress' && state.inspectedMemberId
        ? `?memberId=${encodeURIComponent(state.inspectedMemberId)}`
        : '';
    const targetUrl = `${basePath}${query}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
  }, [state.locale, state.slug, state.inspectedMemberId]);

  useEffect(() => {
    const handlePop = () => {
      const parsed = parsePath(window.location.pathname);
      const params = new URLSearchParams(window.location.search);
      const memberParam = params.get('memberId');
      setState((prev) => ({
        locale: parsed.locale ?? prev.locale,
        slug: parsed.slug,
        inspectedMemberId:
          parsed.slug === 'progress' && memberParam ? memberParam : null,
      }));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = (nextSlug: RouteSlug, explicitLocale?: Locale) => {
    const targetLocale = explicitLocale ?? state.locale;
    const targetPath = nextSlug ? `/${targetLocale}/${nextSlug}` : `/${targetLocale}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setState({ locale: targetLocale, slug: nextSlug, inspectedMemberId: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visitMemberPortal = (memberId: string | null) => {
    if (!memberId) {
      navigate('admin');
      return;
    }
    const targetUrl = `/${state.locale}/progress?memberId=${encodeURIComponent(memberId)}`;
    window.history.pushState(null, '', targetUrl);
    setState((prev) => ({
      ...prev,
      slug: 'progress',
      inspectedMemberId: memberId,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setLocale = (next: Locale) => {
    if (next === state.locale) return;
    const basePath = state.slug ? `/${next}/${state.slug}` : `/${next}`;
    const query =
      state.slug === 'progress' && state.inspectedMemberId
        ? `?memberId=${encodeURIComponent(state.inspectedMemberId)}`
        : '';
    window.history.pushState(null, '', `${basePath}${query}`);
    setState((prev) => ({ ...prev, locale: next }));
  };

  return (
    <RouterContext.Provider
      value={{
        locale: state.locale,
        slug: state.slug,
        t: translations[state.locale],
        inspectedMemberId: state.inspectedMemberId,
        setLocale,
        navigate,
        visitMemberPortal,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}
