import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudOff,
  Database,
  DownloadCloud,
  RefreshCw,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext.tsx';
import { useOfflineMode } from '../hooks/useOfflineMode.ts';
import type { OfflineClubSnapshot } from '../lib/offlineStorage.ts';

interface OfflineManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSnapshotSynced?: (snapshot: OfflineClubSnapshot) => void;
}

export const OfflineManagerModal: React.FC<OfflineManagerModalProps> = ({
  isOpen,
  onClose,
  onSnapshotSynced,
}) => {
  const { locale } = useRouter();
  const isAm = locale === 'am';
  const {
    isOnline,
    swReady,
    syncing,
    syncProgress,
    syncError,
    stats,
    refreshStats,
    syncNow,
    clearCache,
  } = useOfflineMode(onSnapshotSynced);

  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActionMsg(null);
      void refreshStats();
    }
  }, [isOpen, refreshStats]);

  if (!isOpen) return null;

  const handleSync = async () => {
    setActionMsg(null);
    const result = await syncNow();
    if (result) {
      setActionMsg(
        isAm
          ? `ተጠናቋል፦ ${result.snapshot.events.length} መርሃ-ግብሮች፣ ${result.snapshot.announcements.length} ማስታወቂያዎች እና ${result.cachedPhotosCount} ፎቶዎች ከመስመር ውጭ እንዲሠሩ ተቀምጠዋል።`
          : `Synced ${result.snapshot.events.length} events, ${result.snapshot.announcements.length} announcements, and ${result.cachedPhotosCount} photos for offline access.`,
      );
    }
  };

  const handleClear = async () => {
    await clearCache();
    setActionMsg(
      isAm
        ? 'ከመስመር ውጭ የተቀመጠ መረጃ ተጸድቷል።'
        : 'Offline cached snapshots cleared.',
    );
  };

  const progressPct =
    syncProgress && syncProgress.total > 0
      ? Math.round((syncProgress.done / syncProgress.total) * 100)
      : 0;

  return (
    <div
      data-pwa-ui="true"
      className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-manager-title"
    >
      <div className="bg-white text-[#0F172A] border border-slate-200 rounded-t-3xl sm:rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 sticky top-0 bg-white/95 backdrop-blur-sm z-10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0F172A] text-[#F59E0B] flex items-center justify-center shrink-0">
              {isOnline ? (
                <DownloadCloud className="w-5 h-5" />
              ) : (
                <CloudOff className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="offline-manager-title"
                className="text-base font-bold text-[#0F172A] truncate"
              >
                {isAm ? 'ከመስመር ውጭ መጠቀሚያ (Offline Mode)' : 'Advanced Offline Mode'}
              </h2>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                {isOnline ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {isAm ? 'መስመር ላይ — ለማውረድ ዝግጁ' : 'Online — Ready to sync'}
                    </span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      {isAm
                        ? 'ከመስመር ውጭ — የተቀመጡ መረጃዎችን በመጠቀም ላይ'
                        : 'Offline — Serving local device cache'}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAm ? 'ዝጋ' : 'Close'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            {isAm
              ? 'ለካምፕ እና ያለ ኢንተርኔት ለሚደረጉ ጉዞዎች የክለቡን መርሃ-ግብሮች፣ ማስታወቂያዎች፣ የክፍል ትምህርቶች፣ መመሪያዎች እና የጋለሪ ፎቶዎች በስልክዎ ላይ ያስቀምጡ።'
              : 'Save club events, announcements, Pathfinder & Adventurer curriculum, study guides, and gallery photos directly to your phone for instant offline browsing on campouts or anywhere without signal.'}
          </p>

          {/* Status Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-medium text-slate-500">
                {isAm ? 'መርሃ-ግብሮች' : 'Events'}
              </div>
              <div className="text-lg font-bold text-[#0F172A] font-mono-tabular mt-0.5">
                {stats.eventsCount}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-medium text-slate-500">
                {isAm ? 'ማስታወቂያዎች' : 'Notices'}
              </div>
              <div className="text-lg font-bold text-[#0F172A] font-mono-tabular mt-0.5">
                {stats.announcementsCount}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-medium text-slate-500">
                {isAm ? 'የተቀመጡ ፎቶዎች' : 'Photos Cached'}
              </div>
              <div className="text-lg font-bold text-[#0F172A] font-mono-tabular mt-0.5">
                {stats.cachedPhotosCount}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-medium text-slate-500">
                {isAm ? 'ማከማቻ' : 'App Engine'}
              </div>
              <div className="text-sm font-bold text-emerald-700 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{swReady ? (isAm ? 'ዝግጁ' : 'Ready') : isAm ? 'ንቁ' : 'Active'}</span>
              </div>
            </div>
          </div>

          {/* Sync Details */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
            <div className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {stats.lastSyncedAt
                  ? `${isAm ? 'መጨረሻ የተቀመጠው' : 'Last synced'}: ${new Date(
                      stats.lastSyncedAt,
                    ).toLocaleString()}`
                  : isAm
                    ? 'እስካሁን ሙሉ ጥቅል አልተቀመጠም'
                    : 'Full campout pack not synced yet'}
              </span>
            </div>
            {stats.storageUsageMb !== null && (
              <span className="font-mono-tabular">
                {stats.storageUsageMb} MB {isAm ? 'ተጠቅሟል' : 'used'}
              </span>
            )}
          </div>

          {syncing && syncProgress && (
            <div className="space-y-1.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                <span>
                  {isAm
                    ? 'ከመስመር ውጭ መረጃዎችን በማስቀመጥ ላይ...'
                    : 'Caching club data & photos for offline use...'}
                </span>
                <span className="font-mono-tabular">
                  {syncProgress.done}/{syncProgress.total} ({progressPct}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#F59E0B] transition-transform duration-150 origin-left"
                  style={{ width: `${Math.max(6, progressPct)}%` }}
                />
              </div>
            </div>
          )}

          {actionMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900">
              {actionMsg}
            </div>
          )}

          {syncError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
              {syncError}
            </div>
          )}

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 leading-relaxed">
            {isAm
              ? 'ማሳሰቢያ፡ ሁሉም የህዝብ ፎቶዎች፣ መርሃ-ግብሮች፣ ክፍሎች እና የጥናት መመሪያዎች ከመስመር ውጭ ይሠራሉ። የአባላት ብቻ የሆኑ PDF ማውረጃዎች ግን መስመር ላይ በአድሚን የተረጋገጠ አባልነት ይፈልጋሉ።'
              : 'All public club photos, schedules, progressive classes, and study guides work offline. Protected PDF file downloads remain available online for Admin-approved members.'}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              disabled={!isOnline || syncing}
              onClick={() => void handleSync()}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold bg-[#0F172A] text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 text-[#F59E0B] ${syncing ? 'animate-spin' : ''}`}
              />
              <span>
                {syncing
                  ? isAm
                    ? 'በማስቀመጥ ላይ...'
                    : 'Syncing Offline Pack...'
                  : isAm
                    ? 'ሁሉንም ለከመስመር ውጭ አስቀምጥ'
                    : 'Save Full Offline Pack'}
              </span>
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleClear()}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isAm ? 'መሸጎጫ አጽዳ' : 'Clear Cache'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
