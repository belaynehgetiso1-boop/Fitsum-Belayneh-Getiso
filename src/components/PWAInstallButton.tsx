import React, { useState } from 'react';
import {
  Check,
  CloudOff,
  Copy,
  Download,
  ExternalLink,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import { useRouter } from '../context/RouterContext.tsx';
import { openOfflineManager } from '../lib/offlineStorage.ts';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'footer' | 'mobile' | 'navbar' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'footer',
}) => {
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
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label =
    variant === 'navbar'
      ? isAm
        ? 'ጫን'
        : 'Install App'
      : variant === 'mobile'
        ? isAm
          ? 'መተግበሪያውን በስልክዎ ይጫኑ'
          : 'Install App on Phone'
        : variant === 'hero' || variant === 'card'
          ? isAm
            ? isIOS
              ? 'መተግበሪያውን በiPhone ጫን'
              : 'መተግበሪያውን ጫን'
            : 'Install App'
          : isAm
            ? isIOS
              ? 'መተግበሪያውን በiPhone ጫን'
              : 'መተግበሪያውን ጫን'
            : 'Install App';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const buttonClasses =
    variant === 'hero'
      ? 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-bold text-[#0F172A] bg-amber-300 border border-amber-200 rounded-lg hover:bg-amber-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
      : variant === 'card'
        ? 'inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
        : variant === 'mobile'
          ? 'inline-flex items-center justify-center gap-2 min-h-[44px] py-2.5 px-4 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors w-full cursor-pointer'
          : variant === 'navbar'
            ? 'inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-bold bg-slate-800 text-amber-300 border border-amber-400/50 rounded-md hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap';

  return (
    <>
      <button
        type="button"
        data-pwa-ui="true"
        onClick={handleClick}
        className={buttonClasses}
      >
        {isIOS ? (
          <Smartphone className="w-4 h-4 shrink-0" />
        ) : (
          <Download className="w-4 h-4 shrink-0" />
        )}
        <span>{label}</span>
      </button>

      {showGuideModal && (
        <div
          data-pwa-ui="true"
          className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white text-[#0F172A] border border-slate-200 rounded-t-3xl sm:rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <img
                  src="/apple-touch-icon.png"
                  alt="Menorah Pathfinder Club"
                  data-pwa-ui="true"
                  className="w-11 h-11 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">
                    {isAm
                      ? 'የሜኖራ ክለብ መተግበሪያን ይጫኑ'
                      : 'Install Menorah Club App'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isIOS
                      ? isAm
                        ? 'ለiPhone / iPad + ከመስመር ውጭ መጠቀሚያ'
                        : 'iPhone / iPad app with offline mode'
                      : isAm
                        ? 'ለAndroid እና ኮምፒውተር + ከመስመር ውጭ'
                        : 'Phone & desktop app with offline mode'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isInstallable && (
              <button
                type="button"
                onClick={() => {
                  void install().then((ok) => {
                    if (ok) setShowGuideModal(false);
                  });
                }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-xl hover:bg-amber-400 transition-colors cursor-pointer shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>
                  {isAm
                    ? 'መተግበሪያውን አሁን ይጫኑ'
                    : 'Install App to Your Device'}
                </span>
              </button>
            )}

            {isInIframe && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2.5">
                <p>
                  {isAm
                    ? 'አሁን እየተመለከቱ ያሉት በውስጣዊ ቅድመ-ዕይታ መስኮት ውስጥ ነው። መተግበሪያውን በስልክዎ መነሻ ገጽ ላይ ለመጫን በቀጥታ በአሳሽዎ ውስጥ ይክፈቱት፦'
                    : 'Embedded previews block direct home-screen installation. Open this app directly in Chrome (Android) or Safari (iPhone) to install:'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={
                      typeof window !== 'undefined' ? window.location.href : '/'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] text-amber-300 font-bold hover:bg-slate-800 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>
                      {isAm
                        ? 'በአሳሽ ውስጥ ክፈትና ጫን'
                        : 'Open in Browser to Install'}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 transition-colors cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{isAm ? 'ሊንኩ ተቀድቷል' : 'Link Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>
                          {isAm ? 'የመተግበሪያውን ሊንክ ቅዳ' : 'Copy App Link'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {isIOS ? (
              <div className="space-y-3.5">
                {iosBrowser === 'inapp' && !isInIframe && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                    <p className="font-semibold">
                      {isAm
                        ? 'በውስጣዊ መተግበሪያ (Telegram/Instagram) ውስጥ ነዎት። በiPhone ላይ ለመጫን መጀመሪያ «Open in Safari» ይጫኑ ወይም ሊንኩን ይቅዱ፦'
                        : 'You are viewing inside an in-app browser. Tap “Open in Safari” (or copy link into Safari) to add to your iPhone Home Screen:'}
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 cursor-pointer"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{isAm ? 'ሊንኩ ተቀድቷል' : 'Link Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{isAm ? 'ሊንክ ቅዳና Safari ክፈት' : 'Copy Link for Safari'}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {canWebShare && !isInIframe && iosBrowser !== 'inapp' && (
                  <button
                    type="button"
                    onClick={() => void openIOSShareMenu()}
                    className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-xl hover:bg-amber-400 transition-colors cursor-pointer shadow-sm"
                  >
                    <Share className="w-4 h-4" />
                    <span>
                      {isAm
                        ? 'የiPhone Share ምናሌን ክፈት (አንድ-ንኪ)'
                        : 'Open iPhone Share Menu (1-Tap)'}
                    </span>
                  </button>
                )}

                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="w-7 h-7 rounded-lg bg-[#0F172A] text-amber-400 flex items-center justify-center shrink-0">
                      <Share className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        {isAm ? '1. Share የሚለውን ይጫኑ' : '1. Tap the Share button'}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {iosBrowser === 'chrome' || iosBrowser === 'edge'
                          ? isAm
                            ? 'በiPhone Chrome/Edge ከላይ ቀኝ ጥግ ያለውን የShare ምልክት ይጫኑ።'
                            : 'In Chrome/Edge on iPhone, tap the Share icon at the top-right address bar.'
                          : isAm
                            ? 'በSafari ከታች መሃል ላይ ያለውን ወደ ላይ ቀስት ያለበትን Share ምልክት ይጫኑ።'
                            : 'In Safari, tap the Share icon (square with upward arrow) at the bottom bar.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="w-7 h-7 rounded-lg bg-[#0F172A] text-amber-400 flex items-center justify-center shrink-0">
                      <PlusSquare className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        {isAm
                          ? '2. «Add to Home Screen» ይምረጡ'
                          : '2. Tap “Add to Home Screen”'}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {isAm
                          ? 'ዝርዝሩን ወደ ታች አውርደው «Add to Home Screen» የሚለውን ይንኩ።'
                          : 'Scroll down the share sheet and choose “Add to Home Screen”.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        {isAm ? '3. «Add» ይጫኑ — ተጠናቋል!' : '3. Tap “Add” — Done!'}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {isAm
                          ? 'የሜኖራ ክለብ አዶ ልክ እንደ ተወላጅ የiPhone መተግበሪያ በስልክዎ ላይ ይቀመጣል።'
                          : 'Menorah Club appears on your iPhone Home Screen and launches full-screen offline.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-600 space-y-2.5 leading-relaxed">
                <p>
                  {isAm
                    ? 'ይህ ድረ-ገጽ ለAndroid ስልክ እና ኮምፒውተር የPWA መተግበሪያ ሆኖ ተዘጋጅቷል፦'
                    : 'Install Menorah Pathfinder Club directly onto your Android phone or computer:'}
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-800 font-medium bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs sm:text-sm">
                  <li>
                    {isAm
                      ? 'በChrome አድራሻ መስመር ላይ ያለውን የInstall ምልክት ወይም ከላይ ቀኝ ጥግ ያለውን ⋮ ምናሌ ይክፈቱ።'
                      : 'Tap the Install icon in Chrome’s address bar or open the ⋮ browser menu.'}
                  </li>
                  <li>
                    {isAm
                      ? '«Install app» ወይም «Add to Home screen» የሚለውን ይጫኑ።'
                      : 'Select “Install app” or “Add to Home screen” and confirm.'}
                  </li>
                </ol>
              </div>
            )}

            {/* Advanced Offline Pack Callout */}
            <div className="p-3.5 rounded-xl bg-slate-900 text-white space-y-2.5">
              <div className="flex items-start gap-2.5">
                <CloudOff className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-white">
                    {isAm
                      ? 'የላቀ ከመስመር ውጭ ሁነታ (Advanced Offline Mode)'
                      : 'Advanced Offline Mode Included'}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    {isAm
                      ? 'ያለ ኢንተርኔት ለመጠቀም መርሃ-ግብሮችን፣ የክፍል ትምህርቶችን እና ፎቶዎችን አስቀድመው በስልክዎ ላይ ያስቀምጡ።'
                      : 'Pre-save club events, classes, study guides, and gallery photos for full offline use on campouts.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowGuideModal(false);
                  openOfflineManager();
                }}
                className="w-full min-h-[40px] px-3 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-400/40 rounded-lg transition-colors cursor-pointer"
              >
                {isAm
                  ? 'ከመስመር ውጭ መረጃን ያዘጋጁ (Offline Hub)'
                  : 'Open Offline Mode & Sync Pack'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[44px] py-2.5 px-4 text-sm font-bold bg-slate-100 text-[#0F172A] rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {isAm ? 'ዝጋ' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
