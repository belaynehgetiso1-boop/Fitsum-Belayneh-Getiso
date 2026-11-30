import type { NextFunction, Request, Response } from 'express';
import {
  listBlockedActors,
  recordSecurityIncident,
  removeBlockedActorById,
  upsertBlockedActor,
} from '../db/queries.ts';

const PRIMARY_OWNER_EMAIL = 'belaynehgetiso1@gmail.com';
const LOOPBACK_IPS = new Set(['127.0.0.1', '::1', 'localhost', '']);

let blockedKeysCache = new Set<string>();
let cacheInitialized = false;

interface SlidingCounter {
  count: number;
  windowStart: number;
}

const rateBuckets = new Map<string, SlidingCounter>();
const authTamperBuckets = new Map<string, SlidingCounter>();
const privEscalationBuckets = new Map<string, SlidingCounter>();

export function getClientIp(req: Request): string {
  const raw = (req.ip || req.socket?.remoteAddress || '').trim();
  if (raw.startsWith('::ffff:')) {
    return raw.slice('::ffff:'.length);
  }
  return raw;
}

export function isLoopbackIp(ip: string): boolean {
  return LOOPBACK_IPS.has(ip.trim().toLowerCase());
}

export async function refreshBlockedActorCache(): Promise<void> {
  const rows = await listBlockedActors();
  const next = new Set<string>();
  for (const row of rows) {
    if (
      row.identifierType === 'email' &&
      row.identifierValue.toLowerCase() === PRIMARY_OWNER_EMAIL
    ) {
      continue;
    }
    next.add(row.identifierKey);
  }
  blockedKeysCache = next;
  cacheInitialized = true;
}

export async function ensureSecurityCacheLoaded(): Promise<void> {
  if (!cacheInitialized) {
    await refreshBlockedActorCache();
  }
}

export function isActorBlocked(params: {
  ip?: string | null;
  email?: string | null;
  uid?: string | null;
}): boolean {
  const emailNorm = params.email?.trim().toLowerCase() || '';
  if (emailNorm === PRIMARY_OWNER_EMAIL) {
    return false;
  }
  if (emailNorm && blockedKeysCache.has(`email:${emailNorm}`)) {
    return true;
  }
  const uidNorm = params.uid?.trim().toLowerCase() || '';
  if (uidNorm && blockedKeysCache.has(`uid:${uidNorm}`)) {
    return true;
  }
  const ipNorm = params.ip?.trim().toLowerCase() || '';
  if (ipNorm && !isLoopbackIp(ipNorm) && blockedKeysCache.has(`ip:${ipNorm}`)) {
    return true;
  }
  return false;
}

export async function permanentlyBlockActor(input: {
  ip?: string | null;
  email?: string | null;
  uid?: string | null;
  reason: string;
  severity?: 'critical' | 'high';
  detectedPath?: string | null;
  userAgent?: string | null;
  blockedBy?: string;
}): Promise<boolean> {
  const emailNorm = input.email?.trim().toLowerCase() || '';
  if (emailNorm === PRIMARY_OWNER_EMAIL) {
    return false;
  }

  let didBlock = false;
  if (emailNorm) {
    await upsertBlockedActor({
      identifierType: 'email',
      identifierValue: emailNorm,
      reason: input.reason,
      severity: input.severity,
      detectedPath: input.detectedPath,
      userAgent: input.userAgent,
      blockedBy: input.blockedBy,
    });
    blockedKeysCache.add(`email:${emailNorm}`);
    didBlock = true;
  }

  const uidNorm = input.uid?.trim().toLowerCase() || '';
  if (uidNorm) {
    await upsertBlockedActor({
      identifierType: 'uid',
      identifierValue: uidNorm,
      reason: input.reason,
      severity: input.severity,
      detectedPath: input.detectedPath,
      userAgent: input.userAgent,
      blockedBy: input.blockedBy,
    });
    blockedKeysCache.add(`uid:${uidNorm}`);
    didBlock = true;
  }

  const ipNorm = input.ip?.trim().toLowerCase() || '';
  if (ipNorm && !isLoopbackIp(ipNorm)) {
    await upsertBlockedActor({
      identifierType: 'ip',
      identifierValue: ipNorm,
      reason: input.reason,
      severity: input.severity,
      detectedPath: input.detectedPath,
      userAgent: input.userAgent,
      blockedBy: input.blockedBy,
    });
    blockedKeysCache.add(`ip:${ipNorm}`);
    didBlock = true;
  }

  return didBlock;
}

export async function unblockActorById(id: number): Promise<boolean> {
  const removed = await removeBlockedActorById(id);
  if (removed) {
    await refreshBlockedActorCache();
  }
  return removed;
}

const SKIP_MEDIA_KEYS = new Set([
  'mediaUrl',
  'attachmentUrl',
  'photoUrl',
  'coverImageUrl',
  'heroImageUrl',
]);

const DATA_MEDIA_PREFIX_REGEX =
  /^data:(image\/(png|jpeg|jpg|webp)|application\/pdf|audio\/[a-z0-9.+-]+|video\/[a-z0-9.+-]+)(?:;[^;,]+)*;base64,/i;

function collectInspectableStrings(
  value: unknown,
  parentKey = '',
  depth = 0,
  out: string[] = [],
): string[] {
  if (depth > 5 || out.length > 80) return out;
  if (typeof value === 'string') {
    if (
      SKIP_MEDIA_KEYS.has(parentKey) &&
      DATA_MEDIA_PREFIX_REGEX.test(value.trim())
    ) {
      return out;
    }
    if (value.length > 0 && value.length <= 8000) {
      out.push(value);
    }
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectInspectableStrings(item, parentKey, depth + 1, out);
    }
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectInspectableStrings(v, k, depth + 1, out);
    }
  }
  return out;
}

const PATH_TRAVERSAL_PATTERN =
  /(\.\.[\\/]|%2e%2e[%2f\\/]|\x00|%00|\/etc\/(?:passwd|shadow|hosts)|\/proc\/self)/i;

const SCANNER_PROBE_PATTERN =
  /^\/(?:\.env|\.git|\.htaccess|\.htpasswd|\.aws|\.ssh|wp-admin|wp-login\.php|wp-content|phpmyadmin|pma|adminer|xmlrpc\.php|shell\.php|cmd\.php|cgi-bin|actuator|server-status|boaform|vendor\/phpunit)/i;

const SQLI_PATTERN =
  /(\bUNION\s+(?:ALL\s+)?SELECT\b|\bSELECT\b.{1,40}\bFROM\s+information_schema\b|\b(?:DROP|TRUNCATE|ALTER)\s+TABLE\b|pg_sleep\s*\(|waitfor\s+delay\b|xp_cmdshell|load_file\s*\(|'\s*(?:OR|AND)\s+['"]?\d+['"]?\s*=\s*['"]?\d+|"\s*(?:OR|AND)\s+["']?\d+["']?\s*=\s*["']?\d+)/i;

const XSS_SSTI_PATTERN =
  /(<\s*script\b|javascript\s*:|on(?:error|load|mouseover|focus)\s*=\s*["']?[^"'\s>]+|\bdocument\.cookie\b|\$\{\s*7\s*\*\s*7\s*\}|\{\{\s*7\s*\*\s*7\s*\}\})/i;

function detectPenetrationAttempt(req: Request): {
  attackType: string;
  details: string;
} | null {
  const rawUrl = req.originalUrl || req.url || '';
  let decodedUrl = rawUrl;
  try {
    decodedUrl = decodeURIComponent(rawUrl);
  } catch {
    decodedUrl = rawUrl;
  }

  if (PATH_TRAVERSAL_PATTERN.test(decodedUrl)) {
    return {
      attackType: 'path_traversal',
      details: `Path traversal / sensitive file probe in URL: ${rawUrl.slice(0, 140)}`,
    };
  }

  if (SCANNER_PROBE_PATTERN.test(req.path || '')) {
    return {
      attackType: 'scanner_probe',
      details: `Blocked scanner / exploit probe path: ${req.path.slice(0, 140)}`,
    };
  }

  const samples: string[] = [decodedUrl];
  if (req.query && typeof req.query === 'object') {
    collectInspectableStrings(req.query, 'query', 0, samples);
  }
  if (req.body && typeof req.body === 'object') {
    collectInspectableStrings(req.body, 'body', 0, samples);
  }

  for (const text of samples) {
    if (SQLI_PATTERN.test(text)) {
      return {
        attackType: 'sqli_probe',
        details: `SQL injection signature detected: ${text.slice(0, 120)}`,
      };
    }
    if (XSS_SSTI_PATTERN.test(text)) {
      return {
        attackType: 'xss_probe',
        details: `XSS / script injection signature detected: ${text.slice(0, 120)}`,
      };
    }
  }

  return null;
}

function incrementBucket(
  map: Map<string, SlidingCounter>,
  key: string,
  windowMs: number,
): number {
  const now = Date.now();
  const existing = map.get(key);
  if (!existing || now - existing.windowStart > windowMs) {
    map.set(key, { count: 1, windowStart: now });
    return 1;
  }
  existing.count += 1;
  return existing.count;
}

export async function recordAuthTamperAttempt(
  req: Request,
  reason: string,
): Promise<void> {
  const ip = getClientIp(req);
  const count = incrementBucket(authTamperBuckets, ip || 'unknown', 180_000);
  const shouldBlock = count >= 6;
  if (shouldBlock) {
    await permanentlyBlockActor({
      ip,
      reason: `Repeated invalid authentication / token tampering (${count} attempts)`,
      severity: 'critical',
      detectedPath: req.originalUrl,
      userAgent: req.headers['user-agent'] || null,
    });
  }
  await recordSecurityIncident({
    ipAddress: ip,
    attackType: 'auth_tamper',
    requestPath: req.originalUrl || req.path,
    requestMethod: req.method,
    details: reason,
    autoBlocked: shouldBlock,
  });
}

export async function recordPrivilegeEscalationAttempt(
  req: Request,
  actor: { email?: string | null; uid?: string | null },
  reason: string,
): Promise<void> {
  const ip = getClientIp(req);
  const email = actor.email?.trim().toLowerCase() || '';
  if (email === PRIMARY_OWNER_EMAIL) return;

  const bucketKey = email || ip || 'unknown';
  const count = incrementBucket(privEscalationBuckets, bucketKey, 300_000);
  const shouldBlock = count >= 3;
  if (shouldBlock) {
    await permanentlyBlockActor({
      ip,
      email,
      uid: actor.uid || null,
      reason: `Repeated unauthorized admin/owner privilege escalation (${count} attempts)`,
      severity: 'critical',
      detectedPath: req.originalUrl,
      userAgent: req.headers['user-agent'] || null,
    });
  }
  await recordSecurityIncident({
    ipAddress: ip,
    email: email || null,
    uid: actor.uid || null,
    attackType: 'privilege_escalation',
    requestPath: req.originalUrl || req.path,
    requestMethod: req.method,
    details: reason,
    autoBlocked: shouldBlock,
  });
}

export const securityHeadersMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), geolocation=(), payment=(), usb=()',
  );
  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains',
    );
  }
  if (
    req.path.startsWith('/api/') &&
    req.path !== '/api/events' &&
    req.path !== '/api/gallery' &&
    req.path !== '/api/site-config'
  ) {
    res.setHeader(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, private',
    );
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
};

export const intrusionGuardMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await ensureSecurityCacheLoaded();
    const ip = getClientIp(req);

    if (isActorBlocked({ ip })) {
      return res.status(403).json({
        error:
          'Access permanently blocked due to detected intrusion or security policy violation.',
      });
    }

    if (req.path.startsWith('/api/') && req.path !== '/api/health') {
      const rateCount = incrementBucket(rateBuckets, ip || 'unknown', 60_000);
      if (rateCount > 500 && !isLoopbackIp(ip)) {
        await permanentlyBlockActor({
          ip,
          reason: `Automated flood / DoS rate abuse (${rateCount} req/min)`,
          severity: 'critical',
          detectedPath: req.originalUrl,
          userAgent: req.headers['user-agent'] || null,
        });
        await recordSecurityIncident({
          ipAddress: ip,
          attackType: 'rate_abuse',
          requestPath: req.originalUrl || req.path,
          requestMethod: req.method,
          details: `Exceeded 500 API requests in 60s (${rateCount})`,
          autoBlocked: true,
        });
        return res.status(403).json({
          error:
            'Access permanently blocked due to automated traffic flood detection.',
        });
      }
      if (rateCount > 220) {
        return res.status(429).json({
          error: 'Too many requests. Please slow down.',
        });
      }
    }

    const attack = detectPenetrationAttempt(req);
    if (attack) {
      const blocked = await permanentlyBlockActor({
        ip,
        reason: attack.details,
        severity: 'critical',
        detectedPath: req.originalUrl || req.path,
        userAgent: req.headers['user-agent'] || null,
      });
      await recordSecurityIncident({
        ipAddress: ip,
        attackType: attack.attackType,
        requestPath: req.originalUrl || req.path,
        requestMethod: req.method,
        details: attack.details,
        autoBlocked: blocked || true,
      });
      return res.status(403).json({
        error:
          'Security violation detected. This request has been blocked and logged.',
      });
    }

    return next();
  } catch (error) {
    console.error('Security guard error:', error);
    return next();
  }
};
