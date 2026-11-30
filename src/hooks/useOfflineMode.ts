import { useCallback, useEffect, useState } from 'react';
import {
  clearOfflinePack,
  getOfflineCacheStats,
  syncOfflinePack,
  type OfflineCacheStats,
  type OfflineClubSnapshot,
} from '../lib/offlineStorage.ts';

export function useOfflineMode(
  onSnapshotSynced?: (snapshot: OfflineClubSnapshot) => void,
) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [swReady, setSwReady] = useState<boolean>(false);
  const [justReconnected, setJustReconnected] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncProgress, setSyncProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [stats, setStats] = useState<OfflineCacheStats>({
    lastSyncedAt: null,
    eventsCount: 0,
    announcementsCount: 0,
    galleryCount: 0,
    cachedPhotosCount: 0,
    cacheEntriesCount: 0,
    storageUsageMb: null,
    storageQuotaMb: null,
  });

  const refreshStats = useCallback(async () => {
    const nextStats = await getOfflineCacheStats();
    setStats(nextStats);
  }, []);

  useEffect(() => {
    void refreshStats();

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => setSwReady(false));
    }

    let reconnectTimer: number | null = null;
    const goOnline = () => {
      setIsOnline(true);
      setJustReconnected(true);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      reconnectTimer = window.setTimeout(() => setJustReconnected(false), 4500);
    };
    const goOffline = () => {
      setIsOnline(false);
      setJustReconnected(false);
    };

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
    };
  }, [refreshStats]);

  const syncNow = useCallback(async () => {
    if (!navigator.onLine) {
      setSyncError('Connect to the internet first to download fresh updates.');
      return null;
    }
    setSyncing(true);
    setSyncError(null);
    setSyncProgress({ done: 0, total: 1 });
    try {
      const result = await syncOfflinePack((done, total) => {
        setSyncProgress({ done, total });
      });
      onSnapshotSynced?.(result.snapshot);
      await refreshStats();
      return result;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to sync offline pack.';
      setSyncError(msg);
      return null;
    } finally {
      setSyncing(false);
      setSyncProgress(null);
    }
  }, [onSnapshotSynced, refreshStats]);

  const clearCache = useCallback(async () => {
    await clearOfflinePack();
    await refreshStats();
  }, [refreshStats]);

  return {
    isOnline,
    swReady,
    justReconnected,
    syncing,
    syncProgress,
    syncError,
    stats,
    refreshStats,
    syncNow,
    clearCache,
  };
}
