import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type IOSBrowserKind =
  | 'safari'
  | 'chrome'
  | 'edge'
  | 'firefox'
  | 'inapp'
  | 'other';

interface PWAInstallState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  iosBrowser: IOSBrowserKind;
  canWebShare: boolean;
  isInIframe: boolean;
}

const listeners = new Set<() => void>();

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const platform = (window.navigator.platform || '').toLowerCase();
  return (
    /iphone|ipad|ipod/.test(ua) ||
    ((platform === 'macintel' || /macintosh/.test(ua)) &&
      window.navigator.maxTouchPoints > 1)
  );
}

function detectAndroid(): boolean {
  if (typeof window === 'undefined') return false;
  return /android/i.test(window.navigator.userAgent);
}

function detectIOSBrowser(): IOSBrowserKind {
  if (typeof window === 'undefined') return 'other';
  const ua = window.navigator.userAgent;
  if (/(FBAN|FBAV|Instagram|Telegram|WhatsApp|TikTok|BytedanceWebview|Line|Snapchat|MicroMessenger)/i.test(ua)) {
    return 'inapp';
  }
  if (/CriOS/i.test(ua)) return 'chrome';
  if (/EdgiOS/i.test(ua)) return 'edge';
  if (/FxiOS/i.test(ua)) return 'firefox';
  if (/Safari/i.test(ua) && !/(CriOS|EdgiOS|FxiOS|OPiOS|DuckDuckGo)/i.test(ua)) {
    return 'safari';
  }
  return 'other';
}

function detectIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

declare global {
  interface Window {
    __deferredPWAInstallPrompt?: BeforeInstallPromptEvent | null;
    __pwaAppInstalled?: boolean;
  }
}

function getInitialDeferredPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window === 'undefined') return null;
  return window.__deferredPWAInstallPrompt || null;
}

const state: PWAInstallState = {
  deferredPrompt: getInitialDeferredPrompt(),
  isInstalled:
    detectStandalone() ||
    (typeof window !== 'undefined' && Boolean(window.__pwaAppInstalled)),
  isIOS: detectIOS(),
  isAndroid: detectAndroid(),
  iosBrowser: detectIOSBrowser(),
  canWebShare:
    typeof navigator !== 'undefined' && typeof navigator.share === 'function',
  isInIframe: detectIframe(),
};

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

let initialized = false;

export function initPWAInstallListener() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (window.__deferredPWAInstallPrompt && !state.deferredPrompt) {
    state.deferredPrompt = window.__deferredPWAInstallPrompt;
  }
  if (window.__pwaAppInstalled) {
    state.isInstalled = true;
    state.deferredPrompt = null;
  }

  const onPromptCaptured = (event?: Event) => {
    if (event && 'prompt' in event) {
      event.preventDefault();
      window.__deferredPWAInstallPrompt = event as BeforeInstallPromptEvent;
    }
    if (window.__deferredPWAInstallPrompt) {
      state.deferredPrompt = window.__deferredPWAInstallPrompt;
      notifyListeners();
    }
  };

  const onInstalled = () => {
    state.isInstalled = true;
    state.deferredPrompt = null;
    window.__deferredPWAInstallPrompt = null;
    window.__pwaAppInstalled = true;
    notifyListeners();
  };

  window.addEventListener('beforeinstallprompt', onPromptCaptured);
  window.addEventListener('menorah:beforeinstallprompt', () =>
    onPromptCaptured(),
  );
  window.addEventListener('appinstalled', onInstalled);
  window.addEventListener('menorah:appinstalled', onInstalled);

  const mediaQuery = window.matchMedia('(display-mode: standalone)');
  mediaQuery.addEventListener?.('change', (ev) => {
    if (ev.matches) {
      onInstalled();
    }
  });
}

initPWAInstallListener();

export function usePWAInstall() {
  const [, setTick] = useState(0);

  useEffect(() => {
    initPWAInstallListener();
    if (window.__deferredPWAInstallPrompt && !state.deferredPrompt) {
      state.deferredPrompt = window.__deferredPWAInstallPrompt;
      setTick((n) => n + 1);
    }
    const onChange = () => setTick((n) => n + 1);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    const promptEvent =
      state.deferredPrompt || window.__deferredPWAInstallPrompt || null;
    if (!promptEvent) return false;
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      state.deferredPrompt = null;
      window.__deferredPWAInstallPrompt = null;
      if (outcome === 'accepted') {
        state.isInstalled = true;
        window.__pwaAppInstalled = true;
        notifyListeners();
        return true;
      }
      notifyListeners();
      return false;
    } catch {
      return false;
    }
  };

  const openIOSShareMenu = async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return false;
    }
    try {
      await navigator.share({
        title: 'Menorah Pathfinder Club',
        text: 'Add Menorah Pathfinder Club to your Home Screen',
        url: window.location.origin,
      });
      return true;
    } catch {
      return false;
    }
  };

  return {
    isInstallable: Boolean(state.deferredPrompt),
    isInstalled: state.isInstalled,
    isIOS: state.isIOS,
    isAndroid: state.isAndroid,
    iosBrowser: state.iosBrowser,
    canWebShare: state.canWebShare,
    isInIframe: state.isInIframe,
    install,
    openIOSShareMenu,
  };
}
