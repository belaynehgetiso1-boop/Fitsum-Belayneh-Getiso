import React, { useCallback, useEffect, useRef } from 'react';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import {
  clearPersistedShutdown,
  SECURITY_SHUTDOWN_EVENT,
  triggerAppShutdown,
  type AppShutdownPayload,
  type ProtectionViolationType,
} from '../lib/contentProtection.ts';

function isMediaOrProtectedTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('[data-pwa-ui="true"]')) return false;
  const tag = target.tagName.toUpperCase();
  if (tag === 'IMG' || tag === 'VIDEO' || tag === 'AUDIO' || tag === 'SOURCE') {
    return true;
  }
  if (target.closest('[data-protected-media="true"]')) {
    return true;
  }
  const anchor = target.closest('a');
  if (anchor) {
    if (anchor.hasAttribute('download')) return true;
    const href = (anchor.getAttribute('href') || '').toLowerCase();
    if (
      /\/assets\/.*\.(pdf|mp4|webm|mov|mp3|wav|m4a|ogg|jpg|jpeg|png|webp)(\?|$)/i.test(
        href,
      )
    ) {
      return true;
    }
  }
  return false;
}

export const ContentProtectionGuard: React.FC = () => {
  const {
    user,
    loading,
    adminChecked,
    registrationStatus,
    isAdmin,
    isOwner,
    isTeacher,
    getIdToken,
  } = useAuth();
  const { locale } = useRouter();
  const isAm = locale === 'am';

  const authSettled = !loading && (!user || adminChecked);
  const isConfirmedMember = Boolean(
    user &&
      (registrationStatus === 'approved' || isAdmin || isOwner || isTeacher),
  );
  const shieldActive = !isConfirmedMember;

  const shieldActiveRef = useRef(shieldActive);
  shieldActiveRef.current = shieldActive;

  const authSettledRef = useRef(authSettled);
  authSettledRef.current = authSettled;

  const lastReportRef = useRef<Record<string, number>>({});

  const reportViolation = useCallback(
    async (
      violationType: ProtectionViolationType,
      details: string,
      path?: string,
    ) => {
      const now = Date.now();
      const last = lastReportRef.current[violationType] || 0;
      if (now - last < 3000) return;
      lastReportRef.current[violationType] = now;

      try {
        const token = await getIdToken();
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        await fetch('/api/security/report-violation', {
          method: 'POST',
          headers,
          keepalive: true,
          body: JSON.stringify({
            violationType,
            details,
            path: path || window.location.pathname || '/',
          }),
        });
      } catch {
        // Non-blocking security log
      }
    },
    [getIdToken],
  );

  const obscureForCaptureAttempt = useCallback(
    (
      violationType: ProtectionViolationType,
      reasonEn: string,
      reasonAm: string,
    ) => {
      if (!authSettledRef.current || !shieldActiveRef.current) return;
      const payload = triggerAppShutdown({ violationType, reasonEn, reasonAm });
      void reportViolation(violationType, reasonEn, payload.path);
    },
    [reportViolation],
  );

  useEffect(() => {
    const onShutdownEvent = (ev: Event) => {
      if (!authSettledRef.current || !shieldActiveRef.current) return;
      const detail = (ev as CustomEvent<AppShutdownPayload>).detail;
      if (!detail) return;
      void reportViolation(
        detail.violationType,
        detail.reasonEn,
        detail.path,
      );
    };
    window.addEventListener(SECURITY_SHUTDOWN_EVENT, onShutdownEvent);
    return () => {
      window.removeEventListener(SECURITY_SHUTDOWN_EVENT, onShutdownEvent);
    };
  }, [reportViolation]);

  useEffect(() => {
    if (authSettled && isConfirmedMember) {
      document.body.classList.remove('unconfirmed-member-shield');
      clearPersistedShutdown();
      return;
    }
    if (shieldActive) {
      document.body.classList.add('unconfirmed-member-shield');
    } else {
      document.body.classList.remove('unconfirmed-member-shield');
    }
    return () => {
      document.body.classList.remove('unconfirmed-member-shield');
    };
  }, [authSettled, isConfirmedMember, shieldActive]);

  useEffect(() => {
    if (!shieldActive) return;

    const isEditableTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toUpperCase();
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      );
    };

    // Quietly prevent copy/cut, drag-save, context-menu save, and direct asset links
    // without shutting down or locking out normal browsing.
    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isEditableTarget(e.target)) return;
      if (isMediaOrProtectedTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      if (isMediaOrProtectedTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleClickCapture = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      if (target.closest('[data-pwa-ui="true"]')) return;

      const anchor = target.closest('a');
      if (!anchor) return;
      const href = (anchor.getAttribute('href') || '').toLowerCase();
      if (
        anchor.hasAttribute('download') ||
        /\/assets\/.*\.(pdf|mp4|webm|mov|mp3|wav|m4a|ogg|jpg|jpeg|png|webp)(\?|$)/i.test(
          href,
        )
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleSelectStart = (e: Event) => {
      if (isEditableTarget(e.target)) return;
      if (isMediaOrProtectedTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleBeforePrint = (e: Event) => {
      e.preventDefault();
      obscureForCaptureAttempt(
        'print_attempt',
        'Protected content obscured: browser printing or Save-as-PDF is restricted to Admin-approved members.',
        'የተጠበቀ ይዘት ተሸፍኗል፦ ማተም ወይም በPDF ማስቀመጥ በአስተዳዳሪ ለተረጋገጡ አባላት ብቻ የተፈቀደ ነው።',
      );
    };

    const handleKeyTrigger = (e: KeyboardEvent) => {
      const keyLower = (e.key || '').toLowerCase();
      const code = e.code || '';
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      // 1. Supported PrintScreen capture signal
      if (
        e.key === 'PrintScreen' ||
        code === 'PrintScreen' ||
        e.keyCode === 44
      ) {
        e.preventDefault();
        obscureForCaptureAttempt(
          'screenshot_attempt',
          'Protected content obscured: PrintScreen capture attempt detected for unapproved visitor.',
          'የተጠበቀ ይዘት ተሸፍኗል፦ ያልተረጋገጠ ተጠቃሚ ስክሪንሾት (PrintScreen) ሲያነሳ ተገኝቷል።',
        );
        return;
      }

      // 2. Supported OS/browser screenshot keyboard shortcuts (Cmd+Shift+3/4/5/6, Win+Shift+S, Ctrl+Shift+S)
      const isMacCaptureShortcut =
        e.metaKey &&
        e.shiftKey &&
        (['Digit3', 'Digit4', 'Digit5', 'Digit6', 'KeyS'].includes(code) ||
          ['3', '4', '5', '6', '#', '$', '%', '^', 's'].includes(keyLower));
      const isBrowserCaptureShortcut =
        ctrlOrMeta && e.shiftKey && (keyLower === 's' || code === 'KeyS');

      if (isMacCaptureShortcut || isBrowserCaptureShortcut) {
        e.preventDefault();
        obscureForCaptureAttempt(
          'screenshot_attempt',
          'Protected content obscured: screenshot shortcut detected for unapproved visitor.',
          'የተጠበቀ ይዘት ተሸፍኗል፦ ያልተረጋገጠ ተጠቃሚ የስክሪንሾት አቋራጭ ቁልፍ ሲጫን ተገኝቷል።',
        );
        return;
      }

      if (e.type === 'keyup') {
        return;
      }

      // 3. Supported browser Print / Save-as-PDF shortcut
      if (ctrlOrMeta && (keyLower === 'p' || code === 'KeyP')) {
        e.preventDefault();
        obscureForCaptureAttempt(
          'print_attempt',
          'Protected content obscured: printing or Save-as-PDF is restricted to Admin-approved members.',
          'የተጠበቀ ይዘት ተሸፍኗል፦ ማተም ወይም በPDF ማስቀመጥ በአስተዳዳሪ ለተረጋገጡ አባላት ብቻ ነው።',
        );
        return;
      }

      // Quietly block Ctrl/Cmd+S page save for unapproved visitors
      if (ctrlOrMeta && (keyLower === 's' || code === 'KeyS')) {
        e.preventDefault();
      }
    };

    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('click', handleClickCapture, true);
    document.addEventListener('selectstart', handleSelectStart);
    window.addEventListener('keydown', handleKeyTrigger, true);
    window.addEventListener('keyup', handleKeyTrigger, true);
    window.addEventListener('beforeprint', handleBeforePrint);

    return () => {
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('click', handleClickCapture, true);
      document.removeEventListener('selectstart', handleSelectStart);
      window.removeEventListener('keydown', handleKeyTrigger, true);
      window.removeEventListener('keyup', handleKeyTrigger, true);
      window.removeEventListener('beforeprint', handleBeforePrint);
    };
  }, [shieldActive, obscureForCaptureAttempt]);

  useEffect(() => {
    const mediaDevices = navigator?.mediaDevices;
    if (!mediaDevices || typeof mediaDevices.getDisplayMedia !== 'function') {
      return;
    }

    const originalGetDisplayMedia =
      mediaDevices.getDisplayMedia.bind(mediaDevices);

    try {
      mediaDevices.getDisplayMedia = (async (
        constraints?: DisplayMediaStreamOptions,
      ) => {
        if (shieldActiveRef.current) {
          obscureForCaptureAttempt(
            'screen_record_attempt',
            'Protected content obscured: browser screen recording is restricted to Admin-approved members.',
            'የተጠበቀ ይዘት ተሸፍኗል፦ ስክሪን መቅዳት በአስተዳዳሪ/ባለቤት ለተረጋገጡ አባላት ብቻ የተፈቀደ ነው።',
          );
          throw new DOMException(
            'Screen recording is restricted to Admin/Owner-approved members.',
            'NotAllowedError',
          );
        }
        return originalGetDisplayMedia(constraints);
      }) as typeof mediaDevices.getDisplayMedia;
    } catch {
      // Browser may freeze mediaDevices in some environments
    }

    return () => {
      try {
        mediaDevices.getDisplayMedia = originalGetDisplayMedia;
      } catch {
        // Ignore immutable host objects
      }
    };
  }, [obscureForCaptureAttempt]);

  if (!authSettled || isConfirmedMember) {
    return null;
  }

  return (
    <div
      className="fixed bottom-3 left-3 z-40 pointer-events-none select-none inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0F172A]/85 text-amber-300 border border-amber-500/30 text-[10px] font-bold shadow-sm backdrop-blur-sm"
      aria-hidden="true"
    >
      <Lock className="w-3 h-3 text-amber-400" />
      <span>
        {isAm
          ? 'የተጠበቀ እይታ · ማውረድ ለተረጋገጡ አባላት ብቻ'
          : 'Protected View · Downloads for Approved Members Only'}
      </span>
    </div>
  );
};
