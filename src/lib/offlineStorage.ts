import type {
  ClubAnnouncement,
  ClubEvent,
  GalleryItem,
  LeaderEntry,
  SiteSettings,
} from '../types/models.ts';

export interface OfflineClubSnapshot {
  events: ClubEvent[];
  announcements: ClubAnnouncement[];
  gallery: GalleryItem[];
  leaders: LeaderEntry[];
  siteSettings: SiteSettings | null;
  lastSyncedAt: string;
}

export interface OfflineCacheStats {
  lastSyncedAt: string | null;
  eventsCount: number;
  announcementsCount: number;
  galleryCount: number;
  cachedPhotosCount: number;
  cacheEntriesCount: number;
  storageUsageMb: number | null;
  storageQuotaMb: number | null;
}

export interface OfflineSyncResult {
  snapshot: OfflineClubSnapshot;
  cachedPhotosCount: number;
  failedPhotosCount: number;
}

export const OFFLINE_API_CACHE = 'menorah-api-cache';
export const OFFLINE_IMAGES_CACHE = 'menorah-public-images-cache';
export const OPEN_OFFLINE_MANAGER_EVENT = 'menorah:open-offline-manager';
export const OPEN_INSTALL_MODAL_EVENT = 'menorah:open-install-modal';

const DB_NAME = 'menorah_offline_db';
const DB_VERSION = 1;
const STORE_NAME = 'snapshots';
const SNAPSHOT_KEY = 'club_public_snapshot_v1';
const FALLBACK_LS_KEY = 'menorah_offline_snapshot_v1';

const STATIC_PUBLIC_PHOTOS = [
  '/apple-touch-icon.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/assets/adventurers/adventurer_hero.jpg',
];

function openOfflineDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveOfflineSnapshot(
  snapshot: OfflineClubSnapshot,
): Promise<void> {
  try {
    const db = await openOfflineDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.put(snapshot, SNAPSHOT_KEY);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            resolve();
          };
        } catch {
          db.close();
          resolve();
        }
      });
    }
  } catch {
    // Ignore IndexedDB quota/private-mode errors
  }

  try {
    window.localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore localStorage quota/private-mode errors
  }
}

export async function loadOfflineSnapshot(): Promise<OfflineClubSnapshot | null> {
  try {
    const db = await openOfflineDb();
    if (db) {
      const fromDb = await new Promise<OfflineClubSnapshot | null>(
        (resolve) => {
          try {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const store = tx.objectStore(STORE_NAME);
            const req = store.get(SNAPSHOT_KEY);
            req.onsuccess = () => {
              db.close();
              resolve((req.result as OfflineClubSnapshot) || null);
            };
            req.onerror = () => {
              db.close();
              resolve(null);
            };
          } catch {
            db.close();
            resolve(null);
          }
        },
      );
      if (fromDb && Array.isArray(fromDb.events)) {
        return fromDb;
      }
    }
  } catch {
    // Fall back to localStorage below
  }

  try {
    const raw = window.localStorage.getItem(FALLBACK_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OfflineClubSnapshot;
    if (parsed && Array.isArray(parsed.events)) {
      return parsed;
    }
  } catch {
    // Ignore malformed fallback
  }
  return null;
}

function isCacheablePublicImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('data:')) return false;
  if (
    !url.startsWith('/assets/') &&
    !url.startsWith('/src/assets/') &&
    !url.startsWith('/pwa-') &&
    url !== '/apple-touch-icon.png'
  ) {
    return false;
  }
  const clean = url.split('?')[0].toLowerCase();
  return /\.(jpg|jpeg|png|webp|svg|gif)$/.test(clean);
}

export async function syncOfflinePack(
  onProgress?: (done: number, total: number) => void,
): Promise<OfflineSyncResult> {
  const apiUrls = [
    '/api/events',
    '/api/gallery',
    '/api/site-config',
    '/api/announcements',
    '/api/comments?targetType=club&targetId=gallery-wall',
  ];

  const [evRes, galRes, cfgRes, annRes, comRes] = await Promise.all([
    fetch('/api/events'),
    fetch('/api/gallery'),
    fetch('/api/site-config'),
    fetch('/api/announcements'),
    fetch('/api/comments?targetType=club&targetId=gallery-wall').catch(
      () => null,
    ),
  ]);

  if (!evRes.ok || !galRes.ok) {
    throw new Error('Unable to sync club data while offline.');
  }

  const evClone = evRes.clone();
  const galClone = galRes.clone();
  const cfgClone = cfgRes.ok ? cfgRes.clone() : null;
  const annClone = annRes.ok ? annRes.clone() : null;
  const comClone = comRes && comRes.ok ? comRes.clone() : null;

  const evJson = await evRes.json();
  const galJson = await galRes.json();
  const cfgJson = cfgRes.ok ? await cfgRes.json() : {};
  const annJson = annRes.ok ? await annRes.json() : {};

  const events: ClubEvent[] = Array.isArray(evJson.events) ? evJson.events : [];
  const gallery: GalleryItem[] = Array.isArray(galJson.items)
    ? galJson.items
    : [];
  const leaders: LeaderEntry[] = Array.isArray(cfgJson.leaders)
    ? cfgJson.leaders
    : [];
  const siteSettings: SiteSettings | null = cfgJson.settings || null;
  const announcements: ClubAnnouncement[] = Array.isArray(annJson.announcements)
    ? annJson.announcements
    : [];

  const snapshot: OfflineClubSnapshot = {
    events,
    announcements,
    gallery,
    leaders,
    siteSettings,
    lastSyncedAt: new Date().toISOString(),
  };

  await saveOfflineSnapshot(snapshot);

  // Store API responses in Cache Storage for offline reload resilience
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const apiCache = await window.caches.open(OFFLINE_API_CACHE);
      const puts: Promise<void>[] = [
        apiCache.put(apiUrls[0], evClone),
        apiCache.put(apiUrls[1], galClone),
      ];
      if (cfgClone) puts.push(apiCache.put(apiUrls[2], cfgClone));
      if (annClone) puts.push(apiCache.put(apiUrls[3], annClone));
      if (comClone) puts.push(apiCache.put(apiUrls[4], comClone));
      await Promise.all(puts);
    } catch {
      // Cache API may be unavailable in restricted frames
    }
  }

  // Collect unique public inline image URLs (skip videos & protected PDFs)
  const imageUrlSet = new Set<string>(STATIC_PUBLIC_PHOTOS);
  for (const item of gallery) {
    if (item.mediaType !== 'video' && isCacheablePublicImageUrl(item.mediaUrl)) {
      imageUrlSet.add(item.mediaUrl);
    }
  }
  const imageUrls = Array.from(imageUrlSet).slice(0, 120);
  const total = imageUrls.length;
  let done = 0;
  let cachedPhotosCount = 0;
  let failedPhotosCount = 0;
  onProgress?.(0, total);

  if (typeof window !== 'undefined' && 'caches' in window && total > 0) {
    try {
      const imgCache = await window.caches.open(OFFLINE_IMAGES_CACHE);
      const batchSize = 6;
      for (let i = 0; i < imageUrls.length; i += batchSize) {
        const batch = imageUrls.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (url) => {
            try {
              const existing = await imgCache.match(url);
              if (existing) {
                cachedPhotosCount += 1;
              } else {
                const response = await fetch(url, {
                  credentials: 'same-origin',
                });
                if (response.ok) {
                  await imgCache.put(url, response);
                  cachedPhotosCount += 1;
                } else {
                  failedPhotosCount += 1;
                }
              }
            } catch {
              failedPhotosCount += 1;
            } finally {
              done += 1;
              onProgress?.(done, total);
            }
          }),
        );
      }
    } catch {
      failedPhotosCount = total;
    }
  }

  return {
    snapshot,
    cachedPhotosCount,
    failedPhotosCount,
  };
}

export async function getOfflineCacheStats(): Promise<OfflineCacheStats> {
  const snapshot = await loadOfflineSnapshot();
  let cachedPhotosCount = 0;
  let cacheEntriesCount = 0;

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const imgCache = await window.caches.open(OFFLINE_IMAGES_CACHE);
      const imgKeys = await imgCache.keys();
      cachedPhotosCount = imgKeys.length;

      const cacheNames = await window.caches.keys();
      const counts = await Promise.all(
        cacheNames.map(async (name) => {
          const c = await window.caches.open(name);
          const keys = await c.keys();
          return keys.length;
        }),
      );
      cacheEntriesCount = counts.reduce((acc, n) => acc + n, 0);
    } catch {
      // Ignore cache read restrictions
    }
  }

  let storageUsageMb: number | null = null;
  let storageQuotaMb: number | null = null;
  if (
    typeof navigator !== 'undefined' &&
    navigator.storage &&
    typeof navigator.storage.estimate === 'function'
  ) {
    try {
      const estimate = await navigator.storage.estimate();
      if (typeof estimate.usage === 'number') {
        storageUsageMb = Number((estimate.usage / (1024 * 1024)).toFixed(1));
      }
      if (typeof estimate.quota === 'number') {
        storageQuotaMb = Number((estimate.quota / (1024 * 1024)).toFixed(0));
      }
    } catch {
      // Ignore estimate failures
    }
  }

  return {
    lastSyncedAt: snapshot?.lastSyncedAt || null,
    eventsCount: snapshot?.events.length || 0,
    announcementsCount: snapshot?.announcements.length || 0,
    galleryCount: snapshot?.gallery.length || 0,
    cachedPhotosCount,
    cacheEntriesCount,
    storageUsageMb,
    storageQuotaMb,
  };
}

export async function clearOfflinePack(): Promise<void> {
  try {
    const db = await openOfflineDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(SNAPSHOT_KEY);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            resolve();
          };
        } catch {
          db.close();
          resolve();
        }
      });
    }
  } catch {
    // Ignore
  }

  try {
    window.localStorage.removeItem(FALLBACK_LS_KEY);
  } catch {
    // Ignore
  }

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      await Promise.all([
        window.caches.delete(OFFLINE_API_CACHE),
        window.caches.delete(OFFLINE_IMAGES_CACHE),
      ]);
    } catch {
      // Ignore
    }
  }
}

export function openOfflineManager(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_OFFLINE_MANAGER_EVENT));
  }
}
