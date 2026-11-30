import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import { useRouter } from '../context/RouterContext.tsx';

const DISMISS_KEY = 'menorah_pwa_banner_dismissed';

export const PWAInstallBanner: React.FC = () => {
  const { locale } = useRouter();
  const isAm = locale === 'am';
  const {
    isInstallable,
    isInstalled,
    isIOS,
    iosBrowser,
    canWebShare,
    isInIframe,
    install,
    openIOSShareMenu,
  } = usePWAInstall();

  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [dwellReady, setDwellReady] = useState(false);
  const [showIOSSteps, setShowIOSSteps] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDwellReady(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  const dismissBanner = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  };

  if (isInstalled || dismissed || isInIframe || !dwellReady) {
    return null;
  }
  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) dismissBanner();
      return;
    }
    if (isIOS) {
      if (!showIOSSteps) {
        setShowIOSSteps(true);
        return;
      }
      if (canWebShare && iosBrowser !== 'inapp') {
        await openIOSShareMenu();
      }
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      data-pwa-ui="true"
      role="region"
      aria-label={
        isAm ? 'መተግበሪያውን ይጫኑ' : 'Install Menorah Pathfinder Club App'
      }
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-40 bg-[#0F172A] text-white border border-slate-700 rounded-2xl shadow-2xl p-4"
    >
      <div className="flex items-start gap-3">
        <img
          src="/apple-touch-icon.png"
          alt="Menorah Pathfinder Club"
          data-pwa-ui="true"
          className="w-11 h-11 rounded-xl object-cover border border-slate-700 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-white leading-tight">
            {isAm
              ? isIOS
                ? 'በiPhone ላይ መተግበሪያውን ይጫኑ'
                : 'የሜኖራ ክለብ መተግበሪያን ይጫኑ'
              : isIOS
                ? 'Get Menorah App on iPhone'
                : 'Get the Menorah Club App'}
          </p>
          <p className="text-xs text-slate-300 mt-1 leading-snug">
            {isAm
              ? 'ልክ እንደ ተወላጅ መተግበሪያ በስልክዎ ላይ ከመስመር ውጭ ለመጠቀም ይጫኑ።'
              : 'Install to your phone Home Screen for offline access and instant launch.'}
          </p>

          {showIOSSteps && isIOS && (
            <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-700 space-y-2 text-[11px] text-slate-200">
              {iosBrowser === 'inapp' ? (
                <div className="space-y-1.5">
                  <p className="text-amber-300 font-semibold">
                    {isAm
                      ? 'በSafari ውስጥ ለመክፈት ሊንኩን ይቅዱ፦'
                      : 'Open in Safari first to install on iPhone:'}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-800 border border-slate-600 text-amber-300 font-semibold cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>{isAm ? 'ተቀድቷል' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>{isAm ? 'ሊንክ ቅዳ' : 'Copy Safari Link'}</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Share className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>
                      {iosBrowser === 'chrome' || iosBrowser === 'edge'
                        ? isAm
                          ? '1. ከላይ ቀኝ ጥግ Share (⬆) ይጫኑ'
                          : '1. Tap Share at the top-right bar'
                        : isAm
                          ? '1. ከታች መሃል Share (⬆) ይጫኑ'
                          : '1. Tap Share at the bottom of Safari'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PlusSquare className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>
                      {isAm
                        ? '2. «Add to Home Screen» → «Add» ይጫኑ'
                        : '2. Tap “Add to Home Screen” → “Add”'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              type="button"
              onClick={handleAction}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
            >
              {isIOS ? (
                showIOSSteps && canWebShare && iosBrowser !== 'inapp' ? (
                  <Share className="w-3.5 h-3.5" />
                ) : (
                  <Smartphone className="w-3.5 h-3.5" />
                )
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {isAm
                  ? isIOS
                    ? showIOSSteps && canWebShare && iosBrowser !== 'inapp'
                      ? 'Share ምናሌን ክፈት'
                      : 'በiPhone ይጫኑ'
                    : 'አሁን ይጫኑ'
                  : isIOS
                    ? showIOSSteps && canWebShare && iosBrowser !== 'inapp'
                      ? 'Open Share Menu'
                      : 'Install on iPhone'
                    : 'Install App'}
              </span>
            </button>
            <button
              type="button"
              onClick={dismissBanner}
              className="min-h-[40px] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              {isAm ? 'በኋላ' : 'Not now'}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissBanner}
          aria-label="Dismiss install banner"
          className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
