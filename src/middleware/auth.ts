import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import {
  getClassTeacherByEmail,
  getOrCreateUser,
  isEmailAuthorizedAdmin,
} from '../db/queries.ts';
import {
  ensureSecurityCacheLoaded,
  getClientIp,
  isActorBlocked,
  recordAuthTamperAttempt,
  recordPrivilegeEscalationAttempt,
} from './security.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  userRole?: string;
}

export const PRIMARY_OWNER_EMAIL = 'belaynehgetiso1@gmail.com';

// Official club contact account is explicitly NOT an admin or owner account.
export const OFFICIAL_NON_ADMIN_EMAILS = new Set([
  'menorahpathfinders@gmail.com',
]);

export function isOfficialNonAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return OFFICIAL_NON_ADMIN_EMAILS.has(email.trim().toLowerCase());
}

export function isPrimaryOwnerEmail(
  email?: string | null,
  emailVerified?: boolean,
): boolean {
  if (!email) return false;
  if (emailVerified === false) return false;
  return email.trim().toLowerCase() === PRIMARY_OWNER_EMAIL;
}

export function isStaticAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (OFFICIAL_NON_ADMIN_EMAILS.has(normalized)) return false;
  if (normalized === PRIMARY_OWNER_EMAIL) return true;
  const envAdmins = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item && !OFFICIAL_NON_ADMIN_EMAILS.has(item));
  return envAdmins.includes(normalized);
}

export async function isAdminEmail(
  email?: string | null,
  emailVerified?: boolean,
): Promise<boolean> {
  if (!email) return false;
  if (emailVerified === false) return false;
  const normalized = email.trim().toLowerCase();
  if (OFFICIAL_NON_ADMIN_EMAILS.has(normalized)) return false;
  if (isStaticAdminEmail(normalized)) return true;
  return await isEmailAuthorizedAdmin(normalized);
}

export async function getTeacherAccessInfo(
  email?: string | null,
  emailVerified?: boolean,
): Promise<{ isTeacher: boolean; teacherClasses: string[]; fullName: string | null }> {
  if (!email || emailVerified === false || isOfficialNonAdminEmail(email)) {
    return { isTeacher: false, teacherClasses: [], fullName: null };
  }
  const rec = await getClassTeacherByEmail(email);
  if (!rec || rec.assignedClasses.length === 0) {
    return { isTeacher: false, teacherClasses: [], fullName: null };
  }
  return {
    isTeacher: true,
    teacherClasses: rec.assignedClasses,
    fullName: rec.fullName,
  };
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return next();
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
  } catch {
    // Ignore optional auth failure
  }
  return next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Empty token' });
  }

  try {
    await ensureSecurityCacheLoaded();
    const decodedToken = await adminAuth.verifyIdToken(token);
    const email = decodedToken.email || '';

    if (
      isActorBlocked({
        ip: getClientIp(req),
        email,
        uid: decodedToken.uid,
      })
    ) {
      return res.status(403).json({
        error:
          'This account or network address has been permanently blocked by club security.',
      });
    }

    req.user = decodedToken;

    const adminAllowed = await isAdminEmail(
      email,
      decodedToken.email_verified,
    );
    await getOrCreateUser(
      decodedToken.uid,
      email,
      decodedToken.name || undefined,
      adminAllowed ? 'admin' : 'member',
    );
    req.userRole = adminAllowed ? 'admin' : 'member';
    return next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    void recordAuthTamperAttempt(
      req,
      'Invalid or tampered Firebase authentication token presented',
    );
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const allowed = await isAdminEmail(
    req.user.email,
    req.user.email_verified,
  );
  if (!allowed) {
    void recordPrivilegeEscalationAttempt(
      req,
      { email: req.user.email, uid: req.user.uid },
      `Non-admin attempted admin endpoint: ${req.originalUrl}`,
    );
    return res.status(403).json({
      error:
        'Forbidden: Admin Portal access is restricted to authorized club leadership emails (menorahpathfinders@gmail.com is a contact account, not an admin).',
    });
  }
  return next();
};

export const requireOwner = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!isPrimaryOwnerEmail(req.user.email, req.user.email_verified)) {
    void recordPrivilegeEscalationAttempt(
      req,
      { email: req.user.email, uid: req.user.uid },
      `Non-owner attempted Primary Owner endpoint: ${req.originalUrl}`,
    );
    return res.status(403).json({
      error:
        'Forbidden: This action requires Primary Owner privileges (belaynehgetiso1@gmail.com). Secondary admins cannot authorize new admins or alter core owner settings.',
    });
  }
  return next();
};
