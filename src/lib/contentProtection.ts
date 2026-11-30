export type ProtectionViolationType =
  | 'screenshot_attempt'
  | 'screen_record_attempt'
  | 'media_download_attempt'
  | 'copy_attempt'
  | 'print_attempt'
  | 'devtools_or_inspect_attempt';

export interface AppShutdownPayload {
  violationType: ProtectionViolationType;
  reasonEn: string;
  reasonAm: string;
  triggeredAt: string;
  path: string;
}

export const APP_SHUTDOWN_STORAGE_KEY = 'menorah_session_lock_v1';
export const SECURITY_SHUTDOWN_EVENT = 'menorah:security-shutdown';

const DEFAULT_DOCUMENT_TITLE =
  'Menorah Pathfinder Club | የሜኖራ ጎዳና ፈላጊ ክለብ — Durame SDA Church';

export function purgeLegacyLockStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('menorah_app_shutdown_v1');
    window.localStorage.removeItem(APP_SHUTDOWN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  try {
    window.sessionStorage.removeItem('menorah_app_shutdown_v1');
    window.sessionStorage.removeItem(APP_SHUTDOWN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

// Immediately clean up any stale lock state from earlier versions on load
purgeLegacyLockStorage();

export function applyPrivacyCurtain(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.add('security-privacy-curtain');
}

export function removePrivacyCurtain(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.remove('security-privacy-curtain');
}

export function readPersistedShutdown(): AppShutdownPayload | null {
  purgeLegacyLockStorage();
  return null;
}

export function clearPersistedShutdown(): void {
  removePrivacyCurtain();
  purgeLegacyLockStorage();
  if (typeof document !== 'undefined') {
    document.title = DEFAULT_DOCUMENT_TITLE;
  }
}

export function pauseAllActiveMedia(): void {
  if (typeof document === 'undefined') return;
  try {
    const mediaNodes = document.querySelectorAll('video, audio');
    mediaNodes.forEach((node) => {
      const el = node as HTMLMediaElement;
      try {
        el.pause();
        el.muted = true;
        if (el.srcObject && 'getTracks' in el.srcObject) {
          (el.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
          el.srcObject = null;
        }
      } catch {
        // Ignore individual element cleanup errors
      }
    });
  } catch {
    // Ignore DOM query errors
  }
}

export function triggerAppShutdown(input: {
  violationType: ProtectionViolationType;
  reasonEn: string;
  reasonAm: string;
}): AppShutdownPayload {
  const payload: AppShutdownPayload = {
    violationType: input.violationType,
    reasonEn: input.reasonEn,
    reasonAm: input.reasonAm,
    triggeredAt: new Date().toISOString(),
    path:
      typeof window !== 'undefined'
        ? window.location.pathname || '/'
        : '/',
  };

  // Obscure protected visuals and pause media for the current capture-warning overlay
  applyPrivacyCurtain();
  pauseAllActiveMedia();

  if (typeof document !== 'undefined') {
    document.title = 'Protected Content Obscured — Menorah Pathfinder Club';
  }

  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    navigator.clipboard.writeText('').catch(() => {});
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<AppShutdownPayload>(SECURITY_SHUTDOWN_EVENT, {
        detail: payload,
      }),
    );
  }

  return payload;
}

export async function downloadAuthorizedMedia(input: {
  mediaUrl: string;
  getIdToken: () => Promise<string | null>;
  filename?: string;
}): Promise<void> {
  const { mediaUrl, getIdToken, filename } = input;
  const trimmed = mediaUrl.trim();
  if (!trimmed) {
    throw new Error('Missing media URL.');
  }

  const isLocalAsset =
    trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/');

  let downloadUrl = trimmed;
  let revokeAfter = false;

  if (isLocalAsset) {
    const token = await getIdToken();
    if (!token) {
      throw new Error('Sign in with an approved club account to download media.');
    }
    const res = await fetch(
      `/api/media/download?path=${encodeURIComponent(trimmed)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(
        errData.error ||
          'Authorized club membership is required to download this file.',
      );
    }
    const blob = await res.blob();
    downloadUrl = URL.createObjectURL(blob);
    revokeAfter = true;
  }

  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download =
    filename ||
    trimmed.split('/').pop()?.split('?')[0] ||
    'menorah-club-media';
  document.body.appendChild(a);
  a.click();
  a.remove();

  if (revokeAfter) {
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 2500);
  }
}
