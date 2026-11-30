import React from 'react';
import { CheckCircle2, Settings2, WifiOff } from 'lucide-react';
import { useRouter } from '../context/RouterContext.tsx';
import { useOfflineMode } from '../hooks/useOfflineMode.ts';
import { openOfflineManager } from '../lib/offlineStorage.ts';

export const OfflineIndicator: React.FC = () => {
  const { locale } = useRouter();
  const isAm = locale === 'am';
  const { isOnline, justReconnected, stats } = useOfflineMode();

  if (isOnline && !justReconnected) return null;

  if (isOnline && justReconnected) {
    return (
      <div
        data-pwa-ui="true"
        role="status"
        className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-emerald-950 border border-emerald-500/60 px-3.5 py-2 text-xs font-semibold text-emerald-100 shadow-lg"
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          {isAm
            ? 'መስመር ላይ ተመልሰዋል — የክለብ መረጃ እየተዘመነ ነው'
            : 'Back online — Syncing latest club updates'}
        </span>
      </div>
    );
  }

  return (
    <div
      data-pwa-ui="true"
      role="status"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2.5 rounded-xl bg-[#0F172A] border border-[#F59E0B] px-3.5 py-2 text-xs font-semibold text-amber-300 shadow-xl"
    >
      <WifiOff className="w-4 h-4 text-[#F59E0B] shrink-0" />
      <span className="truncate max-w-[200px] sm:max-w-none">
        {isAm
          ? `ከመስመር ውጭ (${stats.cachedPhotosCount} ፎቶዎች ተቀምጠዋል)`
          : `Offline Mode — ${stats.eventsCount} events & ${stats.cachedPhotosCount} photos ready`}
      </span>
      <button
        type="button"
        onClick={openOfflineManager}
        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-400/15 text-amber-200 hover:bg-amber-400/25 border border-amber-400/30 cursor-pointer shrink-0"
      >
        <Settings2 className="w-3 h-3" />
        <span>{isAm ? 'ዝርዝር' : 'Offline Hub'}</span>
      </button>
    </div>
  );
};
