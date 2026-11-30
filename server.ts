import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  addAuthorizedAdmin,
  createAnnouncement,
  createAssignmentSubmission,
  createClassroomMaterial,
  createEvent,
  createGalleryItem,
  createLeader,
  createMediaComment,
  createMemberProfileByAdmin,
  createRegistration,
  deleteAnnouncementById,
  deleteClassroomMaterialById,
  deleteEventById,
  deleteGalleryItemById,
  deleteLeaderById,
  deleteMediaCommentById,
  deleteMemberProfileById,
  deleteRegistrationById,
  ensureDefaultAnnouncements,
  getAnnouncementById,
  getAssignmentSubmissionById,
  getClassroomMaterialById,
  getMediaCommentById,
  getMemberJoinStatusByEmail,
  getMemberProfileById,
  getOrCreateMemberProfile,
  getRegistrationById,
  getSiteSettings,
  listAllMemberProfiles,
  listAnnouncements,
  listAssignmentSubmissionsByClass,
  listAuthorizedAdmins,
  listBlockedActors,
  listClassroomMaterialsByClass,
  listClassroomNotificationsForUser,
  listClassTeachers,
  listConfirmedStudentsByClass,
  listEvents,
  listGalleryItems,
  listLeaders,
  listMediaComments,
  listPublicMemberDirectory,
  listRegistrations,
  listSecurityIncidents,
  markClassroomNotificationsRead,
  recordSecurityIncident,
  removeAuthorizedAdminById,
  removeClassTeacherById,
  reviewAssignmentSubmissionById,
  safeParseCourseQuizProgress,
  safeParseStudyReminders,
  serializeMemberProfile,
  syncRegistrationToMemberProfile,
  updateAnnouncementById,
  updateEventById,
  updateGalleryItemById,
  updateLeaderById,
  updateMediaCommentById,
  updateMemberProfileById,
  updateRegistrationById,
  updateSiteSettings,
  upsertClassTeacher,
} from './src/db/queries.ts';
import {
  getTeacherAccessInfo,
  isAdminEmail,
  isOfficialNonAdminEmail,
  isPrimaryOwnerEmail,
  optionalAuth,
  requireAdmin,
  requireAuth,
  requireOwner,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  getClientIp,
  intrusionGuardMiddleware,
  isLoopbackIp,
  permanentlyBlockActor,
  refreshBlockedActorCache,
  securityHeadersMiddleware,
  unblockActorById,
} from './src/middleware/security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CATEGORIES = new Set([
  'campout',
  'hike',
  'workshop',
  'sabbath',
  'outreach',
]);
const ALLOWED_GALLERY_CATEGORIES = new Set([
  'campout',
  'hike',
  'workshop',
  'sabbath',
  'outreach',
  'investiture',
  'family-camp',
  'crafts-awards',
]);
const ALLOWED_CLASSES = new Set([
  'Friend',
  'Companion',
  'Explorer',
  'Ranger',
  'Voyager',
  'Guide',
]);
const ALLOWED_ADVENTURER_CLASSES = new Set([
  'Little Lamb',
  'Eager Beaver',
  'Busy Bee',
  'Sunbeam',
  'Builder',
  'Helping Hand',
]);
const ALLOWED_ALL_CLASSES = new Set([
  ...ALLOWED_CLASSES,
  ...ALLOWED_ADVENTURER_CLASSES,
]);
const ALLOWED_DIVISIONS = new Set(['pathfinder', 'adventurer']);
const ALLOWED_EVENT_DIVISIONS = new Set(['pathfinder', 'adventurer', 'both']);
const ALLOWED_REG_STATUS = new Set(['pending', 'approved', 'declined']);
const ALLOWED_CLASS_STATUS = new Set([
  'In Progress',
  'Ready for Investiture',
  'Invested',
  'Paused',
]);
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeStringArray(value: unknown, maxItems = 40, maxLen = 80): string[] {
  if (!Array.isArray(value)) return [];
  const unique = new Set<string>();
  for (const item of value) {
    if (typeof item === 'string') {
      const cleaned = item.trim().slice(0, maxLen);
      if (cleaned) unique.add(cleaned);
    }
    if (unique.size >= maxItems) break;
  }
  return Array.from(unique);
}

function isSafeMediaUrl(url: string, allowDataImage = false): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return true;
  }
  if (
    allowDataImage &&
    /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const CLASS_MANUAL_FILES: Record<
  string,
  { className: string; fileName: string; downloadName: string }
> = {
  friend: {
    className: 'Friend',
    fileName: 'Manual-Friend_9ef2288d.pdf',
    downloadName: 'Pathfinder-Friend-Manual.pdf',
  },
  companion: {
    className: 'Companion',
    fileName: 'Companion-Manual_af71a255.pdf',
    downloadName: 'Pathfinder-Companion-Manual.pdf',
  },
  explorer: {
    className: 'Explorer',
    fileName: 'Manual-Explorer_103cc34e.pdf',
    downloadName: 'Pathfinder-Explorer-Manual.pdf',
  },
  ranger: {
    className: 'Ranger',
    fileName: 'Manual-Ranger_f2413c51.pdf',
    downloadName: 'Pathfinder-Ranger-Manual.pdf',
  },
  voyager: {
    className: 'Voyager',
    fileName: 'Voyager-Manual_e93581c5.pdf',
    downloadName: 'Pathfinder-Voyager-Manual.pdf',
  },
  guide: {
    className: 'Guide',
    fileName: 'Guide-Manual_67668a73.pdf',
    downloadName: 'Pathfinder-Guide-Manual.pdf',
  },
};

const PROTECTED_MANUAL_FILENAMES = new Set(
  Object.values(CLASS_MANUAL_FILES).map((m) => m.fileName.toLowerCase()),
);

const ALLOWED_MATERIAL_TYPES = new Set([
  'pdf',
  'video',
  'audio',
  'assignment',
  'note',
]);

const ALLOWED_SUBMISSION_STATUS = new Set([
  'submitted',
  'reviewed',
  'completed',
]);

function normalizePathfinderClass(raw: string): string | null {
  const norm = raw.trim().toLowerCase();
  for (const cls of ALLOWED_CLASSES) {
    if (cls.toLowerCase() === norm) return cls;
  }
  return null;
}

function isSafeClassroomMediaUrl(
  url: string,
  materialType: string,
): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.length > 22 * 1024 * 1024) return false;
  if (trimmed.startsWith('/assets/')) return true;

  if (materialType === 'pdf') {
    if (
      /^data:application\/pdf(?:;[^;,]+)*;base64,[A-Za-z0-9+/=]+$/i.test(
        trimmed,
      )
    ) {
      return true;
    }
  } else if (materialType === 'audio') {
    if (
      /^data:audio\/(webm|ogg|mp4|mpeg|mp3|wav|aac|x-m4a|flac)(?:;[^;,]+)*;base64,[A-Za-z0-9+/=]+$/i.test(
        trimmed,
      )
    ) {
      return true;
    }
  } else if (materialType === 'video') {
    if (
      /^data:video\/(mp4|webm|ogg|quicktime)(?:;[^;,]+)*;base64,[A-Za-z0-9+/=]+$/i.test(
        trimmed,
      )
    ) {
      return true;
    }
  } else if (materialType === 'submission') {
    if (
      /^data:(application\/pdf|image\/(webp|jpeg|png)|audio\/(webm|ogg|mp4|mpeg|mp3|wav|aac|x-m4a))(?:;[^;,]+)*;base64,[A-Za-z0-9+/=]+$/i.test(
        trimmed,
      )
    ) {
      return true;
    }
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = 3000;

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  await refreshBlockedActorCache();
  await ensureDefaultAnnouncements();

  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: '25mb' }));
  app.use(intrusionGuardMiddleware);

  // Block unauthenticated direct static access to official Pathfinder class PDF manuals
  app.use((req, res, next) => {
    const base = path.posix.basename(req.path || '').toLowerCase();
    if (PROTECTED_MANUAL_FILENAMES.has(base)) {
      return res.status(403).json({
        error:
          'Official Pathfinder class PDF manuals require confirmed membership. Please sign in and download through the club portal.',
      });
    }
    return next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public: site settings & leadership directory
  app.get('/api/site-config', async (_req, res) => {
    try {
      const [settings, leadership] = await Promise.all([
        getSiteSettings(),
        listLeaders(),
      ]);
      res.json({ settings, leaders: leadership });
    } catch (error) {
      console.error('GET /api/site-config error:', error);
      res.status(500).json({ error: 'Unable to load site configuration.' });
    }
  });

  // Public: active announcements (all kinds)
  app.get('/api/announcements', async (_req, res) => {
    try {
      const items = await listAnnouncements(true);
      res.json({ announcements: items });
    } catch (error) {
      console.error('GET /api/announcements error:', error);
      res.status(500).json({ error: 'Unable to load announcements.' });
    }
  });

  // Public: list events
  app.get('/api/events', async (_req, res) => {
    try {
      const items = await listEvents();
      res.json({ events: items });
    } catch (error) {
      console.error('GET /api/events error:', error);
      res.status(500).json({ error: 'Unable to load events.' });
    }
  });

  // Public: list gallery items
  app.get('/api/gallery', async (_req, res) => {
    try {
      const items = await listGalleryItems();
      res.json({ items });
    } catch (error) {
      console.error('GET /api/gallery error:', error);
      res.status(500).json({ error: 'Unable to load gallery.' });
    }
  });

  // Protected Admin Only: member progress roll is kept strictly private (owner + admin only)
  app.get(
    '/api/progress/directory',
    requireAuth,
    requireAdmin,
    async (_req, res) => {
      try {
        const members = await listPublicMemberDirectory();
        res.json({ members });
      } catch (error) {
        console.error('GET /api/progress/directory error:', error);
        res.status(500).json({ error: 'Unable to load club progress roll.' });
      }
    },
  );

  // Protected Google-Sign-In Required: submit new member registration (links verified Google email)
  app.post('/api/registrations', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user?.email || req.user.email_verified === false) {
        return res.status(403).json({
          error:
            'A verified Google account is required to register and join Menorah Club.',
        });
      }

      const settings = await getSiteSettings();
      if (!settings.registrationOpen) {
        return res.status(403).json({
          error:
            settings.registrationClosedMessageEn ||
            'Youth registration is currently paused.',
        });
      }

      const googleEmail = req.user.email.trim().toLowerCase();
      const rawEmail = sanitizeText(req.body?.email, 160).toLowerCase();
      const email =
        rawEmail && EMAIL_REGEX.test(rawEmail) ? rawEmail : googleEmail;
      const fullName = sanitizeText(req.body?.fullName, 120);
      const parentName = sanitizeText(req.body?.parentName, 120);
      const parentPhone = sanitizeText(req.body?.parentPhone, 40);
      const emergencyContact = sanitizeText(req.body?.emergencyContact, 40);
      const uniformSize = sanitizeText(req.body?.uniformSize, 24);
      const medicalNotes = sanitizeText(req.body?.medicalNotes, 600);
      const bio = sanitizeText(req.body?.bio, 800);
      const pledgeConfirmed = Boolean(req.body?.pledgeConfirmed);
      const rawScore = req.body?.verificationScore;
      const verificationScore =
        rawScore !== undefined && rawScore !== null && Number.isFinite(Number(rawScore))
          ? Math.max(0, Math.min(100, Math.round(Number(rawScore))))
          : null;
      const genderRaw = sanitizeText(req.body?.gender, 16);
      const assignedClassRaw = sanitizeText(req.body?.assignedClass, 32);
      const divisionRaw =
        req.body?.division === 'adventurer' ? 'adventurer' : 'pathfinder';
      const ageNum = Number(req.body?.age);
      const hasUniform = Boolean(req.body?.hasUniform);

      if (!fullName || fullName.length < 2) {
        return res
          .status(400)
          .json({ error: 'Valid youth full name is required.' });
      }
      if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
        return res
          .status(400)
          .json({ error: 'Valid age (1–120) is required.' });
      }
      if (genderRaw !== 'Male' && genderRaw !== 'Female') {
        return res
          .status(400)
          .json({ error: 'Gender must be Male or Female.' });
      }
      const validClassSet =
        divisionRaw === 'adventurer'
          ? ALLOWED_ADVENTURER_CLASSES
          : ALLOWED_CLASSES;
      if (!validClassSet.has(assignedClassRaw)) {
        return res.status(400).json({
          error:
            divisionRaw === 'adventurer'
              ? 'Invalid Adventurer class selected.'
              : 'Invalid Pathfinder class selected.',
        });
      }
      if (!parentName || parentName.length < 2) {
        return res
          .status(400)
          .json({ error: 'Parent or guardian name is required.' });
      }
      if (!parentPhone || !/^[+\d\s()-]{7,25}$/.test(parentPhone)) {
        return res
          .status(400)
          .json({ error: 'Valid parent phone number is required.' });
      }
      if (divisionRaw === 'pathfinder') {
        if (!bio || bio.length < 10) {
          return res.status(400).json({
            error:
              'Please provide a short personal biography (at least 10 characters) to complete Pathfinder verification.',
          });
        }
        if (!pledgeConfirmed) {
          return res.status(400).json({
            error:
              'Please read and confirm the Pathfinder Pledge to complete registration.',
          });
        }
        if (verificationScore === null || verificationScore < 60) {
          return res.status(400).json({
            error:
              'Please complete the Pathfinder verification quiz (minimum 60% score required).',
          });
        }
      }

      const created = await createRegistration({
        email,
        fullName,
        age: ageNum,
        gender: genderRaw,
        assignedClass: assignedClassRaw,
        division: divisionRaw,
        parentName,
        parentPhone,
        emergencyContact: emergencyContact || null,
        uniformSize: uniformSize || null,
        medicalNotes: medicalNotes || null,
        bio: bio || null,
        pledgeConfirmed,
        verificationScore,
        hasUniform,
      });

      await syncRegistrationToMemberProfile(created);

      return res.status(201).json({
        registration: {
          id: created.id,
          fullName: created.fullName,
          assignedClass: created.assignedClass,
          division: created.division,
          status: created.status,
          submittedAt: created.submittedAt,
        },
      });
    } catch (error) {
      console.error('POST /api/registrations error:', error);
      return res.status(500).json({ error: 'Unable to save registration.' });
    }
  });

  // Protected: verify current user, strict owner/admin/teacher role & club join status
  app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res) => {
    const email = req.user?.email || '';
    const officialContactOnly = isOfficialNonAdminEmail(email);
    const isOwner =
      !officialContactOnly &&
      isPrimaryOwnerEmail(email, req.user?.email_verified);
    const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
      officialContactOnly
        ? Promise.resolve(false)
        : isAdminEmail(email, req.user?.email_verified),
      getMemberJoinStatusByEmail(email),
      getTeacherAccessInfo(email, req.user?.email_verified),
    ]);
    const isAdmin = !officialContactOnly && (isOwner || isAdminRaw);
    res.json({
      uid: req.user?.uid,
      email,
      displayName: req.user?.name || email,
      role: isOwner
        ? 'owner'
        : isAdmin
          ? 'admin'
          : teacherInfo.isTeacher
            ? 'teacher'
            : 'member',
      isAdmin,
      isOwner,
      isTeacher: teacherInfo.isTeacher,
      teacherClasses: teacherInfo.teacherClasses,
      hasJoined: joinStatus.hasJoined,
      registrationStatus: joinStatus.registrationStatus,
      assignedClass: joinStatus.assignedClass,
      memberFullName: joinStatus.memberFullName,
    });
  });

  // Protected: Confirmed-member / Admin / Owner / Teacher PDF manual download
  app.get(
    '/api/class-manuals/:classId/download',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const key = String(req.params.classId || '')
          .trim()
          .toLowerCase();
        const manual = CLASS_MANUAL_FILES[key];
        if (!manual) {
          return res.status(404).json({ error: 'Class manual not found.' });
        }

        const email = req.user?.email || '';
        const officialContactOnly = isOfficialNonAdminEmail(email);
        const isOwner =
          !officialContactOnly &&
          isPrimaryOwnerEmail(email, req.user?.email_verified);
        const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
          officialContactOnly
            ? Promise.resolve(false)
            : isAdminEmail(email, req.user?.email_verified),
          getMemberJoinStatusByEmail(email),
          getTeacherAccessInfo(email, req.user?.email_verified),
        ]);

        const isConfirmedMember = joinStatus.registrationStatus === 'approved';
        const allowed =
          isOwner ||
          isAdminRaw ||
          teacherInfo.isTeacher ||
          isConfirmedMember;

        if (!allowed) {
          await recordSecurityIncident({
            ipAddress: getClientIp(req),
            email: email || null,
            uid: req.user?.uid || null,
            attackType: 'media_download_attempt',
            requestPath: req.originalUrl || req.path,
            requestMethod: req.method,
            details: `Unconfirmed user attempted manual PDF download (${key})`,
            autoBlocked: false,
          });
          return res.status(403).json({
            error:
              'Confirmed club membership (approved by an Admin or Owner) is required before downloading official class PDF manuals.',
          });
        }

        const baseDir = path.resolve(__dirname, 'protected_assets', 'manuals');
        const resolvedPath = path.resolve(baseDir, manual.fileName);
        if (!resolvedPath.startsWith(baseDir + path.sep)) {
          return res.status(403).json({ error: 'Invalid manual file path.' });
        }
        if (!fs.existsSync(resolvedPath)) {
          return res.status(404).json({ error: 'Manual file not found.' });
        }

        const disposition =
          req.query.preview === '1' ? 'inline' : 'attachment';
        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          `${disposition}; filename="${manual.downloadName}"`,
        );
        return res.sendFile(resolvedPath);
      } catch (error) {
        console.error('GET /api/class-manuals/:classId/download error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to serve class manual PDF.' });
      }
    },
  );

  // Protected: Authorized media file download for Admin-approved members, Teachers, Admins, and Owner
  app.get('/api/media/download', requireAuth, async (req: AuthRequest, res) => {
    try {
      const requestedPath =
        typeof req.query.path === 'string' ? req.query.path.trim() : '';
      if (
        !requestedPath ||
        requestedPath.includes('..') ||
        requestedPath.includes('\0')
      ) {
        return res.status(400).json({ error: 'Invalid media path.' });
      }

      const email = req.user?.email || '';
      const officialContactOnly = isOfficialNonAdminEmail(email);
      const isOwner =
        !officialContactOnly &&
        isPrimaryOwnerEmail(email, req.user?.email_verified);
      const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
        officialContactOnly
          ? Promise.resolve(false)
          : isAdminEmail(email, req.user?.email_verified),
        getMemberJoinStatusByEmail(email),
        getTeacherAccessInfo(email, req.user?.email_verified),
      ]);

      const isConfirmedMember = joinStatus.registrationStatus === 'approved';
      const allowed =
        isOwner || isAdminRaw || teacherInfo.isTeacher || isConfirmedMember;

      if (!allowed) {
        await recordSecurityIncident({
          ipAddress: getClientIp(req),
          email: email || null,
          uid: req.user?.uid || null,
          attackType: 'media_download_attempt',
          requestPath: req.originalUrl || req.path,
          requestMethod: req.method,
          details: `Unapproved user attempted authorized media download (${requestedPath})`,
          autoBlocked: false,
        });
        return res.status(403).json({
          error:
            'Confirmed club membership (approved by an Admin or Owner) is required before downloading protected club media.',
        });
      }

      const normalized = requestedPath.split('?')[0];
      let resolvedPath = '';
      if (normalized.startsWith('/assets/')) {
        const baseDir = path.resolve(__dirname, 'public', 'assets');
        const rel = normalized.slice('/assets/'.length);
        const candidate = path.resolve(baseDir, rel);
        if (!candidate.startsWith(baseDir + path.sep)) {
          return res.status(403).json({ error: 'Forbidden media path.' });
        }
        resolvedPath = candidate;
      } else if (normalized.startsWith('/src/assets/images/')) {
        const baseDir = path.resolve(__dirname, 'src', 'assets', 'images');
        const rel = normalized.slice('/src/assets/images/'.length);
        const candidate = path.resolve(baseDir, rel);
        if (!candidate.startsWith(baseDir + path.sep)) {
          return res.status(403).json({ error: 'Forbidden media path.' });
        }
        resolvedPath = candidate;
      } else {
        return res.status(400).json({ error: 'Unsupported media path.' });
      }

      if (!fs.existsSync(resolvedPath) || !fs.statSync(resolvedPath).isFile()) {
        return res.status(404).json({ error: 'Protected media file not found.' });
      }

      const safeFilename = path
        .basename(resolvedPath)
        .replace(/[^a-zA-Z0-9._-]/g, '_');
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${safeFilename}"`,
      );
      return res.sendFile(resolvedPath);
    } catch (error) {
      console.error('GET /api/media/download error:', error);
      return res
        .status(500)
        .json({ error: 'Unable to download protected media file.' });
    }
  });

  // Public Read (PUBLIC_VIEW = true) & Approved-Member Write/Edit Comments
  const ALLOWED_COMMENT_TARGETS = new Set(['gallery', 'club']);

  app.get('/api/comments', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const targetTypeRaw = sanitizeText(req.query?.targetType, 24) || 'club';
      const targetType = ALLOWED_COMMENT_TARGETS.has(targetTypeRaw)
        ? targetTypeRaw
        : 'club';
      const targetId =
        sanitizeText(req.query?.targetId, 120) || 'gallery-wall';

      const email = (req.user?.email || '').trim().toLowerCase();
      const officialContactOnly = isOfficialNonAdminEmail(email);
      const isOwner =
        Boolean(email) &&
        !officialContactOnly &&
        isPrimaryOwnerEmail(email, req.user?.email_verified);
      const [isAdminRaw, joinStatus, teacherInfo] = email
        ? await Promise.all([
            officialContactOnly
              ? Promise.resolve(false)
              : isAdminEmail(email, req.user?.email_verified),
            getMemberJoinStatusByEmail(email),
            getTeacherAccessInfo(email, req.user?.email_verified),
          ])
        : [false, { registrationStatus: null }, { isTeacher: false }];

      const isApprovedCaller =
        Boolean(email) &&
        (isOwner ||
          isAdminRaw ||
          teacherInfo.isTeacher ||
          joinStatus.registrationStatus === 'approved');

      const rows = await listMediaComments({ targetType, targetId });
      const serialized = rows.map((row) => {
        const isAuthor = Boolean(email && row.authorEmail === email);
        return {
          id: row.id,
          targetType: row.targetType,
          targetId: row.targetId,
          authorName: row.authorName,
          authorRoleLabel: row.authorRoleLabel,
          body: row.body,
          isEdited: row.isEdited,
          canEdit: isOwner || (isApprovedCaller && isAuthor),
          canDelete:
            isOwner ||
            (!officialContactOnly && isAdminRaw) ||
            (isApprovedCaller && isAuthor),
          createdAt: row.createdAt.toISOString(),
          updatedAt: row.updatedAt.toISOString(),
        };
      });

      return res.json({ comments: serialized });
    } catch (error) {
      console.error('GET /api/comments error:', error);
      return res.status(500).json({ error: 'Unable to load comments.' });
    }
  });

  app.post('/api/comments', requireAuth, async (req: AuthRequest, res) => {
    try {
      const targetTypeRaw = sanitizeText(req.body?.targetType, 24) || 'club';
      if (!ALLOWED_COMMENT_TARGETS.has(targetTypeRaw)) {
        return res.status(400).json({ error: 'Invalid comment target type.' });
      }
      const targetId = sanitizeText(req.body?.targetId, 120) || 'gallery-wall';
      const body = sanitizeText(req.body?.body, 1000);
      if (!body || body.length < 2) {
        return res
          .status(400)
          .json({ error: 'Comment must be at least 2 characters long.' });
      }

      const email = req.user?.email || '';
      const officialContactOnly = isOfficialNonAdminEmail(email);
      const isOwner =
        !officialContactOnly &&
        isPrimaryOwnerEmail(email, req.user?.email_verified);
      const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
        officialContactOnly
          ? Promise.resolve(false)
          : isAdminEmail(email, req.user?.email_verified),
        getMemberJoinStatusByEmail(email),
        getTeacherAccessInfo(email, req.user?.email_verified),
      ]);

      const isConfirmedMember = joinStatus.registrationStatus === 'approved';
      const canComment =
        isOwner || isAdminRaw || teacherInfo.isTeacher || isConfirmedMember;

      if (!canComment) {
        return res.status(403).json({
          error:
            'Only Admin-approved club members may write or submit comments.',
        });
      }

      const authorRoleLabel = isOwner
        ? 'Owner'
        : isAdminRaw
          ? 'Admin'
          : teacherInfo.isTeacher
            ? 'Teacher'
            : 'Approved Member';

      const created = await createMediaComment({
        targetType: targetTypeRaw as 'gallery' | 'club',
        targetId,
        authorUid: req.user?.uid || email,
        authorEmail: email,
        authorName:
          joinStatus.memberFullName ||
          teacherInfo.fullName ||
          req.user?.name ||
          email.split('@')[0],
        authorRoleLabel,
        body,
      });

      return res.status(201).json({
        comment: {
          id: created.id,
          targetType: created.targetType,
          targetId: created.targetId,
          authorName: created.authorName,
          authorRoleLabel: created.authorRoleLabel,
          body: created.body,
          isEdited: created.isEdited,
          canEdit: true,
          canDelete: true,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      });
    } catch (error) {
      console.error('POST /api/comments error:', error);
      return res.status(500).json({ error: 'Unable to submit comment.' });
    }
  });

  app.patch(
    '/api/comments/:id',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid comment ID.' });
        }
        const existing = await getMediaCommentById(id);
        if (!existing) {
          return res.status(404).json({ error: 'Comment not found.' });
        }

        const email = (req.user?.email || '').trim().toLowerCase();
        const officialContactOnly = isOfficialNonAdminEmail(email);
        const isOwner =
          !officialContactOnly &&
          isPrimaryOwnerEmail(email, req.user?.email_verified);
        const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
          officialContactOnly
            ? Promise.resolve(false)
            : isAdminEmail(email, req.user?.email_verified),
          getMemberJoinStatusByEmail(email),
          getTeacherAccessInfo(email, req.user?.email_verified),
        ]);

        const isApproved =
          isOwner ||
          isAdminRaw ||
          teacherInfo.isTeacher ||
          joinStatus.registrationStatus === 'approved';
        const isAuthor = existing.authorEmail === email;

        if (!isOwner && (!isApproved || !isAuthor)) {
          return res.status(403).json({
            error:
              'Only the approved author or the Club Owner may edit this comment.',
          });
        }

        const body = sanitizeText(req.body?.body, 1000);
        if (!body || body.length < 2) {
          return res
            .status(400)
            .json({ error: 'Comment must be at least 2 characters long.' });
        }

        const updated = await updateMediaCommentById(id, body);
        if (!updated) {
          return res.status(404).json({ error: 'Comment not found.' });
        }

        return res.json({
          comment: {
            id: updated.id,
            targetType: updated.targetType,
            targetId: updated.targetId,
            authorName: updated.authorName,
            authorRoleLabel: updated.authorRoleLabel,
            body: updated.body,
            isEdited: updated.isEdited,
            canEdit: true,
            canDelete: true,
            createdAt: updated.createdAt.toISOString(),
            updatedAt: updated.updatedAt.toISOString(),
          },
        });
      } catch (error) {
        console.error('PATCH /api/comments/:id error:', error);
        return res.status(500).json({ error: 'Unable to update comment.' });
      }
    },
  );

  app.delete(
    '/api/comments/:id',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid comment ID.' });
        }
        const existing = await getMediaCommentById(id);
        if (!existing) {
          return res.status(404).json({ error: 'Comment not found.' });
        }

        const email = (req.user?.email || '').trim().toLowerCase();
        const officialContactOnly = isOfficialNonAdminEmail(email);
        const isOwner =
          !officialContactOnly &&
          isPrimaryOwnerEmail(email, req.user?.email_verified);
        const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
          officialContactOnly
            ? Promise.resolve(false)
            : isAdminEmail(email, req.user?.email_verified),
          getMemberJoinStatusByEmail(email),
          getTeacherAccessInfo(email, req.user?.email_verified),
        ]);

        const isApproved =
          isOwner ||
          isAdminRaw ||
          teacherInfo.isTeacher ||
          joinStatus.registrationStatus === 'approved';
        const isAuthor = existing.authorEmail === email;

        if (
          !isOwner &&
          !(!officialContactOnly && isAdminRaw) &&
          !(isApproved && isAuthor)
        ) {
          return res.status(403).json({
            error: 'Forbidden: Only the comment author, Admins, or Owner may delete this comment.',
          });
        }

        await deleteMediaCommentById(id);
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/comments/:id error:', error);
        return res.status(500).json({ error: 'Unable to delete comment.' });
      }
    },
  );

  // Protected Member: get or auto-create own member profile & linked registration
  app.get('/api/member/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email;
      if (!uid || !email) {
        return res
          .status(400)
          .json({ error: 'Signed-in account must include an email address.' });
      }

      const { profile, linkedRegistration } = await getOrCreateMemberProfile({
        uid,
        email,
        displayName: req.user?.name || null,
        photoUrl:
          typeof req.user?.picture === 'string' ? req.user.picture : null,
      });

      const isAdmin = await isAdminEmail(email, req.user?.email_verified);
      const safeProfile = isAdmin
        ? profile
        : { ...profile, adminNotes: undefined };
      const safeReg = linkedRegistration
        ? {
            id: linkedRegistration.id,
            fullName: linkedRegistration.fullName,
            assignedClass: linkedRegistration.assignedClass,
            status: linkedRegistration.status,
            submittedAt: linkedRegistration.submittedAt,
          }
        : null;

      return res.json({
        profile: safeProfile,
        linkedRegistration: safeReg,
        isAdmin,
      });
    } catch (error) {
      console.error('GET /api/member/profile error:', error);
      return res.status(500).json({ error: 'Unable to load member profile.' });
    }
  });

  // Protected Member: update ONLY the signed-in owner's own profile fields
  app.patch(
    '/api/member/profile',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const uid = req.user?.uid;
        const email = req.user?.email;
        if (!uid || !email) {
          return res.status(400).json({ error: 'Authenticated email required.' });
        }

        const { profile } = await getOrCreateMemberProfile({
          uid,
          email,
          displayName: req.user?.name || null,
          photoUrl:
            typeof req.user?.picture === 'string' ? req.user.picture : null,
        });

        const updates: Parameters<typeof updateMemberProfileById>[1] = {};

        if (req.body?.fullName !== undefined) {
          const fullName = sanitizeText(req.body.fullName, 120);
          if (!fullName || fullName.length < 2) {
            return res.status(400).json({ error: 'Full name is required.' });
          }
          updates.fullName = fullName;
        }

        if (req.body?.age !== undefined) {
          if (req.body.age === null || req.body.age === '') {
            updates.age = null;
          } else {
            const ageNum = Number(req.body.age);
            if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
              return res
                .status(400)
                .json({ error: 'Valid age (1–120) is required.' });
            }
            updates.age = ageNum;
          }
        }

        if (req.body?.gender !== undefined) {
          const gender = sanitizeText(req.body.gender, 16);
          if (gender && gender !== 'Male' && gender !== 'Female') {
            return res
              .status(400)
              .json({ error: 'Gender must be Male or Female.' });
          }
          updates.gender = gender || null;
        }

        if (req.body?.photoUrl !== undefined) {
          const photoUrl = String(req.body.photoUrl || '').trim();
          if (photoUrl && !isSafeMediaUrl(photoUrl, true)) {
            return res.status(400).json({ error: 'Invalid profile photo.' });
          }
          updates.photoUrl = photoUrl || null;
        }

        if (req.body?.assignedClass !== undefined) {
          const assignedClass = sanitizeText(req.body.assignedClass, 32);
          if (!ALLOWED_ALL_CLASSES.has(assignedClass)) {
            return res
              .status(400)
              .json({ error: 'Invalid club class selected.' });
          }
          updates.assignedClass = assignedClass;
        }

        if (req.body?.completedRequirements !== undefined) {
          updates.completedRequirements = sanitizeStringArray(
            req.body.completedRequirements,
            40,
            80,
          );
        }

        if (req.body?.completedCourses !== undefined) {
          updates.completedCourses = sanitizeStringArray(
            req.body.completedCourses,
            30,
            64,
          );
        }

        if (req.body?.courseQuizProgress !== undefined) {
          const parsedProgress = safeParseCourseQuizProgress(
            JSON.stringify(req.body.courseQuizProgress),
          );
          updates.courseQuizProgress = parsedProgress;
          const baseCompleted = new Set(
            updates.completedCourses ?? profile.completedCourses ?? [],
          );
          for (const [cid, entry] of Object.entries(parsedProgress)) {
            if (entry.passed) {
              baseCompleted.add(cid);
            }
          }
          updates.completedCourses = Array.from(baseCompleted);
        }

        if (req.body?.preferredLanguage !== undefined) {
          updates.preferredLanguage =
            req.body.preferredLanguage === 'am' ? 'am' : 'en';
        }

        if (req.body?.studyReminders !== undefined) {
          updates.studyReminders = safeParseStudyReminders(
            JSON.stringify(req.body.studyReminders),
          );
        }

        if (req.body?.healthNotes !== undefined) {
          updates.healthNotes =
            sanitizeText(req.body.healthNotes, 600) || null;
        }
        if (req.body?.bio !== undefined) {
          updates.bio = sanitizeText(req.body.bio, 800) || null;
        }
        if (req.body?.parentName !== undefined) {
          updates.parentName = sanitizeText(req.body.parentName, 120) || null;
        }
        if (req.body?.parentPhone !== undefined) {
          const phone = sanitizeText(req.body.parentPhone, 40);
          if (phone && !/^[+\d\s()-]{7,25}$/.test(phone)) {
            return res
              .status(400)
              .json({ error: 'Valid parent phone number is required.' });
          }
          updates.parentPhone = phone || null;
        }
        if (req.body?.emergencyContact !== undefined) {
          updates.emergencyContact =
            sanitizeText(req.body.emergencyContact, 40) || null;
        }
        if (req.body?.uniformSize !== undefined) {
          updates.uniformSize = sanitizeText(req.body.uniformSize, 24) || null;
        }
        if (req.body?.hasUniform !== undefined) {
          updates.hasUniform = Boolean(req.body.hasUniform);
        }

        const updated = await updateMemberProfileById(profile.id, updates);
        if (!updated) {
          return res.status(404).json({ error: 'Profile not found.' });
        }
        const isAdmin = await isAdminEmail(email, req.user?.email_verified);
        return res.json({
          profile: isAdmin ? updated : { ...updated, adminNotes: undefined },
        });
      } catch (error) {
        console.error('PATCH /api/member/profile error:', error);
        return res.status(500).json({ error: 'Unable to save member profile.' });
      }
    },
  );

  // Protected Member: submit a registration request directly from signed-in profile & link it
  app.post(
    '/api/member/link-registration',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const uid = req.user?.uid;
        const email = req.user?.email?.trim().toLowerCase();
        if (!uid || !email) {
          return res.status(400).json({ error: 'Authenticated email required.' });
        }

        const settings = await getSiteSettings();
        if (!settings.registrationOpen) {
          return res.status(403).json({
            error:
              settings.registrationClosedMessageEn ||
              'Youth registration is currently paused.',
          });
        }

        const { profile, linkedRegistration } = await getOrCreateMemberProfile({
          uid,
          email,
          displayName: req.user?.name || null,
          photoUrl:
            typeof req.user?.picture === 'string' ? req.user.picture : null,
        });

        if (linkedRegistration) {
          return res.json({
            profile,
            linkedRegistration: {
              id: linkedRegistration.id,
              fullName: linkedRegistration.fullName,
              assignedClass: linkedRegistration.assignedClass,
              status: linkedRegistration.status,
              submittedAt: linkedRegistration.submittedAt,
            },
          });
        }

        const fullName = sanitizeText(
          req.body?.fullName || profile.fullName,
          120,
        );
        const ageNum = Number(req.body?.age ?? profile.age);
        const genderRaw = sanitizeText(
          req.body?.gender || profile.gender || '',
          16,
        );
        const assignedClassRaw = sanitizeText(
          req.body?.assignedClass || profile.assignedClass,
          32,
        );
        const parentName = sanitizeText(
          req.body?.parentName || profile.parentName || '',
          120,
        );
        const parentPhone = sanitizeText(
          req.body?.parentPhone || profile.parentPhone || '',
          40,
        );
        const emergencyContact = sanitizeText(
          req.body?.emergencyContact ?? profile.emergencyContact ?? '',
          40,
        );
        const uniformSize = sanitizeText(
          req.body?.uniformSize ?? profile.uniformSize ?? 'M',
          24,
        );
        const medicalNotes = sanitizeText(
          req.body?.healthNotes ?? profile.healthNotes ?? '',
          600,
        );
        const hasUniform = Boolean(
          req.body?.hasUniform ?? profile.hasUniform,
        );

        if (!fullName || fullName.length < 2) {
          return res
            .status(400)
            .json({ error: 'Valid youth full name is required.' });
        }
        if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
          return res
            .status(400)
            .json({ error: 'Valid age (1–120) is required.' });
        }
        if (genderRaw !== 'Male' && genderRaw !== 'Female') {
          return res
            .status(400)
            .json({ error: 'Gender must be Male or Female.' });
        }
        if (!ALLOWED_ALL_CLASSES.has(assignedClassRaw)) {
          return res
            .status(400)
            .json({ error: 'Invalid club class selected.' });
        }
        if (!parentName || parentName.length < 2) {
          return res
            .status(400)
            .json({ error: 'Parent or guardian name is required.' });
        }
        if (!parentPhone || !/^[+\d\s()-]{7,25}$/.test(parentPhone)) {
          return res
            .status(400)
            .json({ error: 'Valid parent phone number is required.' });
        }

        const divisionForLinked = ALLOWED_ADVENTURER_CLASSES.has(assignedClassRaw)
          ? 'adventurer'
          : 'pathfinder';

        const createdReg = await createRegistration({
          email,
          fullName,
          age: ageNum,
          gender: genderRaw,
          assignedClass: assignedClassRaw,
          division: divisionForLinked,
          parentName,
          parentPhone,
          emergencyContact: emergencyContact || null,
          uniformSize: uniformSize || null,
          medicalNotes: medicalNotes || null,
          hasUniform,
        });

        const updatedProfile = await updateMemberProfileById(profile.id, {
          registrationId: createdReg.id,
          fullName,
          age: ageNum,
          gender: genderRaw,
          assignedClass: assignedClassRaw,
          parentName,
          parentPhone,
          emergencyContact: emergencyContact || null,
          uniformSize: uniformSize || null,
          healthNotes: medicalNotes || null,
          hasUniform,
        });

        return res.status(201).json({
          profile: updatedProfile,
          linkedRegistration: {
            id: createdReg.id,
            fullName: createdReg.fullName,
            assignedClass: createdReg.assignedClass,
            status: createdReg.status,
            submittedAt: createdReg.submittedAt,
          },
        });
      } catch (error) {
        console.error('POST /api/member/link-registration error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to submit and link registration.' });
      }
    },
  );

  // Protected Admin: list all registrations & confirmed members
  app.get(
    '/api/admin/registrations',
    requireAuth,
    requireAdmin,
    async (_req, res) => {
      try {
        const rows = await listRegistrations();
        res.json({ registrations: rows });
      } catch (error) {
        console.error('GET /api/admin/registrations error:', error);
        res.status(500).json({ error: 'Unable to load registrations.' });
      }
    },
  );

  // Protected Admin: directly register/add a youth member
  app.post(
    '/api/admin/registrations',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const fullName = sanitizeText(req.body?.fullName, 120);
        const parentName = sanitizeText(req.body?.parentName, 120);
        const parentPhone = sanitizeText(req.body?.parentPhone, 40);
        const emergencyContact = sanitizeText(req.body?.emergencyContact, 40);
        const uniformSize = sanitizeText(req.body?.uniformSize, 24);
        const medicalNotes = sanitizeText(req.body?.medicalNotes, 600);
        const adminNotes = sanitizeText(req.body?.adminNotes, 600);
        const genderRaw = sanitizeText(req.body?.gender, 16);
        const assignedClassRaw = sanitizeText(req.body?.assignedClass, 32);
        const divisionRaw =
          req.body?.division === 'adventurer' ||
          ALLOWED_ADVENTURER_CLASSES.has(assignedClassRaw)
            ? 'adventurer'
            : 'pathfinder';
        const statusRaw = sanitizeText(req.body?.status, 16) || 'approved';
        const ageNum = Number(req.body?.age);
        const hasUniform = Boolean(req.body?.hasUniform);

        if (!fullName || fullName.length < 2) {
          return res
            .status(400)
            .json({ error: 'Valid youth full name is required.' });
        }
        if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
          return res
            .status(400)
            .json({ error: 'Valid age (1–120) is required.' });
        }
        if (genderRaw !== 'Male' && genderRaw !== 'Female') {
          return res
            .status(400)
            .json({ error: 'Gender must be Male or Female.' });
        }
        if (!ALLOWED_ALL_CLASSES.has(assignedClassRaw)) {
          return res
            .status(400)
            .json({ error: 'Invalid club class selected.' });
        }
        if (!parentName || parentName.length < 2) {
          return res
            .status(400)
            .json({ error: 'Parent or guardian name is required.' });
        }
        if (!parentPhone || !/^[+\d\s()-]{7,25}$/.test(parentPhone)) {
          return res
            .status(400)
            .json({ error: 'Valid parent phone number is required.' });
        }
        if (!ALLOWED_REG_STATUS.has(statusRaw)) {
          return res.status(400).json({ error: 'Invalid status value.' });
        }

        const created = await createRegistration({
          fullName,
          age: ageNum,
          gender: genderRaw,
          assignedClass: assignedClassRaw,
          division: divisionRaw,
          parentName,
          parentPhone,
          emergencyContact: emergencyContact || null,
          uniformSize: uniformSize || null,
          medicalNotes: medicalNotes || null,
          hasUniform,
          status: statusRaw as 'pending' | 'approved' | 'declined',
          adminNotes: adminNotes || null,
          reviewedBy: req.user?.email || null,
          reviewedAt: statusRaw === 'approved' ? new Date() : null,
        });

        return res.status(201).json({ registration: created });
      } catch (error) {
        console.error('POST /api/admin/registrations error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to create member record.' });
      }
    },
  );

  // Protected Admin: confirm/decline/pend registration request OR edit registered person details
  app.patch(
    '/api/admin/registrations/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid registration ID.' });
        }

        const updates: Parameters<typeof updateRegistrationById>[1] = {};

        if (req.body?.status !== undefined) {
          const status = sanitizeText(req.body.status, 16);
          if (!ALLOWED_REG_STATUS.has(status)) {
            return res
              .status(400)
              .json({ error: 'Status must be pending, approved, or declined.' });
          }
          updates.status = status as 'pending' | 'approved' | 'declined';
          updates.reviewedBy = req.user?.email || null;
          updates.reviewedAt = new Date();
        }

        if (req.body?.adminNotes !== undefined) {
          updates.adminNotes = sanitizeText(req.body.adminNotes, 600) || null;
          updates.reviewedBy = req.user?.email || null;
          updates.reviewedAt = new Date();
        }

        if (req.body?.fullName !== undefined) {
          const fullName = sanitizeText(req.body.fullName, 120);
          if (!fullName || fullName.length < 2) {
            return res
              .status(400)
              .json({ error: 'Valid youth full name is required.' });
          }
          updates.fullName = fullName;
        }

        if (req.body?.age !== undefined) {
          const ageNum = Number(req.body.age);
          if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
            return res
              .status(400)
              .json({ error: 'Valid age (1–120) is required.' });
          }
          updates.age = ageNum;
        }

        if (req.body?.gender !== undefined) {
          const gender = sanitizeText(req.body.gender, 16);
          if (gender !== 'Male' && gender !== 'Female') {
            return res
              .status(400)
              .json({ error: 'Gender must be Male or Female.' });
          }
          updates.gender = gender;
        }

        if (req.body?.assignedClass !== undefined) {
          const assignedClass = sanitizeText(req.body.assignedClass, 32);
          if (!ALLOWED_ALL_CLASSES.has(assignedClass)) {
            return res
              .status(400)
              .json({ error: 'Invalid club class selected.' });
          }
          updates.assignedClass = assignedClass;
          if (req.body?.division === undefined) {
            updates.division = ALLOWED_ADVENTURER_CLASSES.has(assignedClass)
              ? 'adventurer'
              : 'pathfinder';
          }
        }
        if (req.body?.division !== undefined) {
          const div = sanitizeText(req.body.division, 24);
          if (!ALLOWED_DIVISIONS.has(div)) {
            return res.status(400).json({ error: 'Invalid club division.' });
          }
          updates.division = div as 'pathfinder' | 'adventurer';
        }

        if (req.body?.parentName !== undefined) {
          const parentName = sanitizeText(req.body.parentName, 120);
          if (!parentName || parentName.length < 2) {
            return res
              .status(400)
              .json({ error: 'Parent or guardian name is required.' });
          }
          updates.parentName = parentName;
        }

        if (req.body?.parentPhone !== undefined) {
          const parentPhone = sanitizeText(req.body.parentPhone, 40);
          if (!parentPhone || !/^[+\d\s()-]{7,25}$/.test(parentPhone)) {
            return res
              .status(400)
              .json({ error: 'Valid parent phone number is required.' });
          }
          updates.parentPhone = parentPhone;
        }

        if (req.body?.emergencyContact !== undefined) {
          updates.emergencyContact =
            sanitizeText(req.body.emergencyContact, 40) || null;
        }
        if (req.body?.uniformSize !== undefined) {
          updates.uniformSize = sanitizeText(req.body.uniformSize, 24) || null;
        }
        if (req.body?.medicalNotes !== undefined) {
          updates.medicalNotes =
            sanitizeText(req.body.medicalNotes, 600) || null;
        }
        if (req.body?.bio !== undefined) {
          updates.bio = sanitizeText(req.body.bio, 800) || null;
        }
        if (req.body?.pledgeConfirmed !== undefined) {
          updates.pledgeConfirmed = Boolean(req.body.pledgeConfirmed);
        }
        if (req.body?.hasUniform !== undefined) {
          updates.hasUniform = Boolean(req.body.hasUniform);
        }

        if (Object.keys(updates).length === 0) {
          return res.status(400).json({ error: 'No fields provided to update.' });
        }

        const updated = await updateRegistrationById(id, updates);
        if (!updated) {
          return res.status(404).json({ error: 'Registration not found.' });
        }
        await syncRegistrationToMemberProfile(updated);
        return res.json({ registration: updated });
      } catch (error) {
        console.error('PATCH /api/admin/registrations/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to update registration.' });
      }
    },
  );

  // Protected Owner Only: delete registration
  app.delete(
    '/api/admin/registrations/:id',
    requireAuth,
    requireOwner,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid registration ID.' });
        }
        const ok = await deleteRegistrationById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Registration not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/admin/registrations/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to delete registration.' });
      }
    },
  );

  // Protected Admin: create event
  app.post('/api/admin/events', requireAuth, requireAdmin, async (req, res) => {
    try {
      const titleEn = sanitizeText(req.body?.titleEn, 180);
      const titleAm = sanitizeText(req.body?.titleAm, 180);
      const descriptionEn = sanitizeText(req.body?.descriptionEn, 1200);
      const descriptionAm = sanitizeText(req.body?.descriptionAm, 1200);
      const ethiopianDateLabel = sanitizeText(
        req.body?.ethiopianDateLabel,
        120,
      );
      const locationEn = sanitizeText(req.body?.locationEn, 180);
      const locationAm = sanitizeText(req.body?.locationAm, 180);
      const category = sanitizeText(req.body?.category, 32);
      const divisionRaw = sanitizeText(
        req.body?.division || 'pathfinder',
        24,
      );
      const eventDateStr = sanitizeText(req.body?.eventDate, 64);
      const coverImageUrl =
        typeof req.body?.coverImageUrl === 'string'
          ? req.body.coverImageUrl.trim()
          : '';

      if (!titleEn || !titleAm) {
        return res.status(400).json({
          error: 'Both English and Amharic titles are required.',
        });
      }
      const parsedDate = new Date(eventDateStr);
      if (!eventDateStr || Number.isNaN(parsedDate.getTime())) {
        return res
          .status(400)
          .json({ error: 'Valid event date is required.' });
      }
      if (!ethiopianDateLabel) {
        return res
          .status(400)
          .json({ error: 'Ethiopian calendar date label is required.' });
      }
      if (!ALLOWED_CATEGORIES.has(category)) {
        return res.status(400).json({ error: 'Invalid event category.' });
      }
      if (!ALLOWED_EVENT_DIVISIONS.has(divisionRaw)) {
        return res.status(400).json({ error: 'Invalid event division.' });
      }
      if (coverImageUrl && !isSafeMediaUrl(coverImageUrl, true)) {
        return res.status(400).json({ error: 'Invalid cover image URL.' });
      }

      const created = await createEvent({
        titleEn,
        titleAm,
        descriptionEn: descriptionEn || null,
        descriptionAm: descriptionAm || null,
        eventDate: parsedDate,
        ethiopianDateLabel,
        locationEn: locationEn || null,
        locationAm: locationAm || null,
        category,
        division: divisionRaw as 'pathfinder' | 'adventurer' | 'both',
        coverImageUrl:
          coverImageUrl ||
          (divisionRaw === 'adventurer'
            ? '/assets/adventurers/adventurer_family_camp.jpg'
            : '/assets/aistudio/photo_2026-11-24_06-57-24_5463130a.jpg'),
      });

      return res.status(201).json({ event: created });
    } catch (error) {
      console.error('POST /api/admin/events error:', error);
      return res.status(500).json({ error: 'Unable to create event.' });
    }
  });

  // Protected Admin: edit event
  app.patch(
    '/api/admin/events/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid event ID.' });
        }

        const updates: Parameters<typeof updateEventById>[1] = {};
        if (req.body?.titleEn !== undefined) {
          const titleEn = sanitizeText(req.body.titleEn, 180);
          if (!titleEn) {
            return res
              .status(400)
              .json({ error: 'English title cannot be empty.' });
          }
          updates.titleEn = titleEn;
        }
        if (req.body?.titleAm !== undefined) {
          const titleAm = sanitizeText(req.body.titleAm, 180);
          if (!titleAm) {
            return res
              .status(400)
              .json({ error: 'Amharic title cannot be empty.' });
          }
          updates.titleAm = titleAm;
        }
        if (req.body?.descriptionEn !== undefined) {
          updates.descriptionEn =
            sanitizeText(req.body.descriptionEn, 1200) || null;
        }
        if (req.body?.descriptionAm !== undefined) {
          updates.descriptionAm =
            sanitizeText(req.body.descriptionAm, 1200) || null;
        }
        if (req.body?.eventDate !== undefined) {
          const parsedDate = new Date(String(req.body.eventDate));
          if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({ error: 'Invalid event date.' });
          }
          updates.eventDate = parsedDate;
        }
        if (req.body?.ethiopianDateLabel !== undefined) {
          const label = sanitizeText(req.body.ethiopianDateLabel, 120);
          if (!label) {
            return res
              .status(400)
              .json({ error: 'Ethiopian calendar label is required.' });
          }
          updates.ethiopianDateLabel = label;
        }
        if (req.body?.locationEn !== undefined) {
          updates.locationEn = sanitizeText(req.body.locationEn, 180) || null;
        }
        if (req.body?.locationAm !== undefined) {
          updates.locationAm = sanitizeText(req.body.locationAm, 180) || null;
        }
        if (req.body?.category !== undefined) {
          const category = sanitizeText(req.body.category, 32);
          if (!ALLOWED_CATEGORIES.has(category)) {
            return res.status(400).json({ error: 'Invalid event category.' });
          }
          updates.category = category;
        }
        if (req.body?.division !== undefined) {
          const divisionRaw = sanitizeText(req.body.division, 24);
          if (!ALLOWED_EVENT_DIVISIONS.has(divisionRaw)) {
            return res.status(400).json({ error: 'Invalid event division.' });
          }
          updates.division = divisionRaw as
            | 'pathfinder'
            | 'adventurer'
            | 'both';
        }
        if (req.body?.coverImageUrl !== undefined) {
          const coverImageUrl = String(req.body.coverImageUrl || '').trim();
          if (coverImageUrl && !isSafeMediaUrl(coverImageUrl, true)) {
            return res.status(400).json({ error: 'Invalid cover image URL.' });
          }
          updates.coverImageUrl = coverImageUrl || null;
        }

        const updated = await updateEventById(id, updates);
        if (!updated) {
          return res.status(404).json({ error: 'Event not found.' });
        }
        return res.json({ event: updated });
      } catch (error) {
        console.error('PATCH /api/admin/events/:id error:', error);
        return res.status(500).json({ error: 'Unable to update event.' });
      }
    },
  );

  // Protected Admin: delete event
  app.delete(
    '/api/admin/events/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid event ID.' });
        }
        const ok = await deleteEventById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Event not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/admin/events/:id error:', error);
        return res.status(500).json({ error: 'Unable to delete event.' });
      }
    },
  );

  // Protected Admin: create gallery item (supports WebP compressed data URL or external URL)
  app.post('/api/admin/gallery', requireAuth, requireAdmin, async (req, res) => {
    try {
      const captionEn = sanitizeText(req.body?.captionEn, 300);
      const captionAm = sanitizeText(req.body?.captionAm, 300);
      const mediaType =
        req.body?.mediaType === 'video' ? 'video' : 'image';
      const mediaUrl =
        typeof req.body?.mediaUrl === 'string' ? req.body.mediaUrl.trim() : '';
      const eventYearEc =
        sanitizeText(req.body?.eventYearEc, 32) || '2019 E.C.';
      const divisionRaw =
        req.body?.division === 'adventurer' ? 'adventurer' : 'pathfinder';
      const categoryRaw = sanitizeText(req.body?.category, 32);
      const category = ALLOWED_GALLERY_CATEGORIES.has(categoryRaw)
        ? categoryRaw
        : divisionRaw === 'adventurer'
          ? 'investiture'
          : 'campout';

      if (!captionEn || !captionAm) {
        return res.status(400).json({
          error: 'Both English and Amharic captions are required.',
        });
      }
      if (!isSafeMediaUrl(mediaUrl, mediaType === 'image')) {
        return res
          .status(400)
          .json({ error: 'Invalid media URL or image payload.' });
      }

      const created = await createGalleryItem({
        captionEn,
        captionAm,
        mediaType,
        mediaUrl,
        eventYearEc,
        category,
        division: divisionRaw,
      });

      return res.status(201).json({ item: created });
    } catch (error) {
      console.error('POST /api/admin/gallery error:', error);
      return res.status(500).json({ error: 'Unable to save gallery item.' });
    }
  });

  // Protected Admin: edit gallery item metadata
  app.patch(
    '/api/admin/gallery/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid gallery item ID.' });
        }
        const updates: Parameters<typeof updateGalleryItemById>[1] = {};
        if (req.body?.captionEn !== undefined) {
          const captionEn = sanitizeText(req.body.captionEn, 300);
          if (!captionEn) {
            return res
              .status(400)
              .json({ error: 'English caption cannot be empty.' });
          }
          updates.captionEn = captionEn;
        }
        if (req.body?.captionAm !== undefined) {
          const captionAm = sanitizeText(req.body.captionAm, 300);
          if (!captionAm) {
            return res
              .status(400)
              .json({ error: 'Amharic caption cannot be empty.' });
          }
          updates.captionAm = captionAm;
        }
        if (req.body?.eventYearEc !== undefined) {
          const yr = sanitizeText(req.body.eventYearEc, 32);
          if (yr) updates.eventYearEc = yr;
        }
        if (req.body?.category !== undefined) {
          const cat = sanitizeText(req.body.category, 32);
          if (!ALLOWED_GALLERY_CATEGORIES.has(cat)) {
            return res.status(400).json({ error: 'Invalid category.' });
          }
          updates.category = cat;
        }
        if (req.body?.division !== undefined) {
          const div = sanitizeText(req.body.division, 24);
          if (!ALLOWED_DIVISIONS.has(div)) {
            return res.status(400).json({ error: 'Invalid club division.' });
          }
          updates.division = div as 'pathfinder' | 'adventurer';
        }

        const updated = await updateGalleryItemById(id, updates);
        if (!updated) {
          return res.status(404).json({ error: 'Gallery item not found.' });
        }
        return res.json({ item: updated });
      } catch (error) {
        console.error('PATCH /api/admin/gallery/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to update gallery item.' });
      }
    },
  );

  // Protected Admin: delete gallery item
  app.delete(
    '/api/admin/gallery/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid gallery item ID.' });
        }
        const ok = await deleteGalleryItemById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Gallery item not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/admin/gallery/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to delete gallery item.' });
      }
    },
  );

  // Protected Owner Only: update site-wide hero, announcement, stats, channels & registration toggle
  app.patch(
    '/api/admin/site-settings',
    requireAuth,
    requireOwner,
    async (req, res) => {
      try {
        const b = req.body || {};
        const updates: Parameters<typeof updateSiteSettings>[0] = {};

        const textFields = [
          ['heroEyebrowEn', 180],
          ['heroEyebrowAm', 180],
          ['heroTitleEn', 180],
          ['heroTitleAm', 180],
          ['heroSubtitleEn', 220],
          ['heroSubtitleAm', 220],
          ['heroTaglineEn', 600],
          ['heroTaglineAm', 600],
          ['announcementHeadingEn', 180],
          ['announcementHeadingAm', 180],
          ['statHikesCount', 24],
          ['statProgramsCount', 24],
          ['statWorkshopsCount', 24],
          ['statFoundedYear', 32],
          ['clubPhone', 40],
          ['clubEmail', 120],
          ['telegramHandle', 64],
          ['tiktokHandle', 64],
        ] as const;

        for (const [key, maxLen] of textFields) {
          if (b[key] !== undefined) {
            const cleaned = sanitizeText(b[key], maxLen);
            if (!cleaned) {
              return res.status(400).json({ error: `${key} cannot be empty.` });
            }
            updates[key] = cleaned;
          }
        }

        if (b.heroImageUrl !== undefined) {
          const heroImageUrl = String(b.heroImageUrl || '').trim();
          if (!isSafeMediaUrl(heroImageUrl, true)) {
            return res.status(400).json({ error: 'Invalid hero image URL.' });
          }
          updates.heroImageUrl = heroImageUrl;
        }

        if (b.featuredEventId !== undefined) {
          if (b.featuredEventId === null || b.featuredEventId === '') {
            updates.featuredEventId = null;
          } else if (UUID_REGEX.test(String(b.featuredEventId))) {
            updates.featuredEventId = String(b.featuredEventId);
          } else {
            return res
              .status(400)
              .json({ error: 'Invalid featured event ID.' });
          }
        }

        if (b.registrationOpen !== undefined) {
          updates.registrationOpen = Boolean(b.registrationOpen);
        }
        if (b.registrationClosedMessageEn !== undefined) {
          updates.registrationClosedMessageEn =
            sanitizeText(b.registrationClosedMessageEn, 400) || null;
        }
        if (b.registrationClosedMessageAm !== undefined) {
          updates.registrationClosedMessageAm =
            sanitizeText(b.registrationClosedMessageAm, 400) || null;
        }

        const updated = await updateSiteSettings(updates);
        return res.json({ settings: updated });
      } catch (error) {
        console.error('PATCH /api/admin/site-settings error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to update site settings.' });
      }
    },
  );

  // Protected Owner & Admin: Update Announcement Section Header & Featured Event Link
  app.patch(
    '/api/admin/announcement-settings',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const b = req.body || {};
        const updates: Parameters<typeof updateSiteSettings>[0] = {};

        if (b.announcementHeadingEn !== undefined) {
          const headingEn = sanitizeText(b.announcementHeadingEn, 180);
          if (!headingEn) {
            return res
              .status(400)
              .json({ error: 'Announcement heading (EN) cannot be empty.' });
          }
          updates.announcementHeadingEn = headingEn;
        }
        if (b.announcementHeadingAm !== undefined) {
          const headingAm = sanitizeText(b.announcementHeadingAm, 180);
          if (!headingAm) {
            return res
              .status(400)
              .json({ error: 'Announcement heading (AM) cannot be empty.' });
          }
          updates.announcementHeadingAm = headingAm;
        }
        if (b.featuredEventId !== undefined) {
          if (b.featuredEventId === null || b.featuredEventId === '') {
            updates.featuredEventId = null;
          } else if (UUID_REGEX.test(String(b.featuredEventId))) {
            updates.featuredEventId = String(b.featuredEventId);
          } else {
            return res
              .status(400)
              .json({ error: 'Invalid featured event ID.' });
          }
        }

        const updated = await updateSiteSettings(updates);
        return res.json({ settings: updated });
      } catch (error) {
        console.error('PATCH /api/admin/announcement-settings error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to update announcement section header.' });
      }
    },
  );

  const ALLOWED_ANNOUNCEMENT_KINDS = new Set([
    'event',
    'general',
    'sabbath',
    'urgent',
    'registration',
    'investiture',
    'campout',
    'custom',
  ]);
  const ALLOWED_ANNOUNCEMENT_DIVISIONS = new Set([
    'all',
    'pathfinder',
    'adventurer',
  ]);
  const ALLOWED_ANNOUNCEMENT_ROUTES = new Set([
    '',
    'events',
    'register',
    'adventurers',
    'adventurers-register',
    'courses',
    'classes',
    'classroom',
    'gallery',
    'about',
    'leadership',
  ]);

  // Protected Owner & Admin: List all announcements (active + hidden)
  app.get(
    '/api/admin/announcements',
    requireAuth,
    requireAdmin,
    async (_req, res) => {
      try {
        const items = await listAnnouncements(false);
        return res.json({ announcements: items });
      } catch (error) {
        console.error('GET /api/admin/announcements error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to load announcements.' });
      }
    },
  );

  // Protected Owner & Admin: Create any kind of announcement
  app.post(
    '/api/admin/announcements',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const b = req.body || {};
        const kindRaw = sanitizeText(b.kind, 32).toLowerCase();
        const kind = ALLOWED_ANNOUNCEMENT_KINDS.has(kindRaw)
          ? kindRaw
          : 'custom';
        const badgeEn =
          sanitizeText(b.badgeEn, 80) || 'Club Notice';
        const badgeAm =
          sanitizeText(b.badgeAm, 80) || badgeEn;
        const dateLabelEn = sanitizeText(b.dateLabelEn, 80) || null;
        const dateLabelAm = sanitizeText(b.dateLabelAm, 80) || null;
        const titleEn = sanitizeText(b.titleEn, 180);
        const titleAm = sanitizeText(b.titleAm, 180) || titleEn;
        const bodyEn = sanitizeText(b.bodyEn, 2000);
        const bodyAm = sanitizeText(b.bodyAm, 2000) || bodyEn;
        const locationEn = sanitizeText(b.locationEn, 180) || null;
        const locationAm = sanitizeText(b.locationAm, 180) || null;
        const ctaLabelEn = sanitizeText(b.ctaLabelEn, 80) || null;
        const ctaLabelAm = sanitizeText(b.ctaLabelAm, 80) || null;
        const ctaRouteRaw = sanitizeText(b.ctaRoute, 40);
        const ctaRoute =
          ctaRouteRaw && ALLOWED_ANNOUNCEMENT_ROUTES.has(ctaRouteRaw)
            ? ctaRouteRaw
            : null;
        const divisionRaw = sanitizeText(b.division, 24).toLowerCase();
        const division = ALLOWED_ANNOUNCEMENT_DIVISIONS.has(divisionRaw)
          ? divisionRaw
          : 'all';
        const showCountdown = Boolean(b.showCountdown);
        let targetDate: Date | null = null;
        if (b.targetDate) {
          const parsed = new Date(String(b.targetDate));
          if (Number.isNaN(parsed.getTime())) {
            return res
              .status(400)
              .json({ error: 'Valid countdown target date is required.' });
          }
          targetDate = parsed;
        }
        const isPinned = Boolean(b.isPinned);
        const isActive = b.isActive === undefined ? true : Boolean(b.isActive);
        const sortOrder = Number.isFinite(Number(b.sortOrder))
          ? Math.round(Number(b.sortOrder))
          : 0;

        if (!titleEn || !bodyEn) {
          return res.status(400).json({
            error: 'Announcement title and message body are required.',
          });
        }

        const created = await createAnnouncement({
          kind,
          badgeEn,
          badgeAm,
          dateLabelEn,
          dateLabelAm,
          titleEn,
          titleAm,
          bodyEn,
          bodyAm,
          targetDate,
          showCountdown: Boolean(showCountdown && targetDate),
          locationEn,
          locationAm,
          ctaLabelEn,
          ctaLabelAm,
          ctaRoute,
          division,
          isPinned,
          isActive,
          sortOrder,
          createdBy: req.user?.email || 'admin',
        });

        return res.status(201).json({ announcement: created });
      } catch (error) {
        console.error('POST /api/admin/announcements error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to create announcement.' });
      }
    },
  );

  // Protected Owner & Admin: Edit every part of an announcement
  app.patch(
    '/api/admin/announcements/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid announcement ID.' });
        }
        const existing = await getAnnouncementById(id);
        if (!existing) {
          return res.status(404).json({ error: 'Announcement not found.' });
        }

        const b = req.body || {};
        const updates: Parameters<typeof updateAnnouncementById>[1] = {};

        if (b.kind !== undefined) {
          const kindRaw = sanitizeText(b.kind, 32).toLowerCase();
          updates.kind = ALLOWED_ANNOUNCEMENT_KINDS.has(kindRaw)
            ? kindRaw
            : 'custom';
        }
        if (b.badgeEn !== undefined) {
          const val = sanitizeText(b.badgeEn, 80);
          if (!val) {
            return res
              .status(400)
              .json({ error: 'Kind / badge label (EN) cannot be empty.' });
          }
          updates.badgeEn = val;
        }
        if (b.badgeAm !== undefined) {
          const val = sanitizeText(b.badgeAm, 80);
          if (!val) {
            return res
              .status(400)
              .json({ error: 'Kind / badge label (AM) cannot be empty.' });
          }
          updates.badgeAm = val;
        }
        if (b.dateLabelEn !== undefined) {
          updates.dateLabelEn = sanitizeText(b.dateLabelEn, 80) || null;
        }
        if (b.dateLabelAm !== undefined) {
          updates.dateLabelAm = sanitizeText(b.dateLabelAm, 80) || null;
        }
        if (b.titleEn !== undefined) {
          const val = sanitizeText(b.titleEn, 180);
          if (!val) {
            return res.status(400).json({ error: 'Title (EN) cannot be empty.' });
          }
          updates.titleEn = val;
        }
        if (b.titleAm !== undefined) {
          const val = sanitizeText(b.titleAm, 180);
          if (!val) {
            return res.status(400).json({ error: 'Title (AM) cannot be empty.' });
          }
          updates.titleAm = val;
        }
        if (b.bodyEn !== undefined) {
          const val = sanitizeText(b.bodyEn, 2000);
          if (!val) {
            return res.status(400).json({ error: 'Message (EN) cannot be empty.' });
          }
          updates.bodyEn = val;
        }
        if (b.bodyAm !== undefined) {
          const val = sanitizeText(b.bodyAm, 2000);
          if (!val) {
            return res.status(400).json({ error: 'Message (AM) cannot be empty.' });
          }
          updates.bodyAm = val;
        }
        if (b.locationEn !== undefined) {
          updates.locationEn = sanitizeText(b.locationEn, 180) || null;
        }
        if (b.locationAm !== undefined) {
          updates.locationAm = sanitizeText(b.locationAm, 180) || null;
        }
        if (b.ctaLabelEn !== undefined) {
          updates.ctaLabelEn = sanitizeText(b.ctaLabelEn, 80) || null;
        }
        if (b.ctaLabelAm !== undefined) {
          updates.ctaLabelAm = sanitizeText(b.ctaLabelAm, 80) || null;
        }
        if (b.ctaRoute !== undefined) {
          const routeRaw = sanitizeText(b.ctaRoute, 40);
          updates.ctaRoute =
            routeRaw && ALLOWED_ANNOUNCEMENT_ROUTES.has(routeRaw)
              ? routeRaw
              : null;
        }
        if (b.division !== undefined) {
          const divRaw = sanitizeText(b.division, 24).toLowerCase();
          updates.division = ALLOWED_ANNOUNCEMENT_DIVISIONS.has(divRaw)
            ? divRaw
            : 'all';
        }
        if (b.targetDate !== undefined) {
          if (!b.targetDate) {
            updates.targetDate = null;
          } else {
            const parsed = new Date(String(b.targetDate));
            if (Number.isNaN(parsed.getTime())) {
              return res.status(400).json({ error: 'Invalid target date.' });
            }
            updates.targetDate = parsed;
          }
        }
        if (b.showCountdown !== undefined) {
          updates.showCountdown = Boolean(b.showCountdown);
        }
        if (b.isPinned !== undefined) {
          updates.isPinned = Boolean(b.isPinned);
        }
        if (b.isActive !== undefined) {
          updates.isActive = Boolean(b.isActive);
        }
        if (b.sortOrder !== undefined && Number.isFinite(Number(b.sortOrder))) {
          updates.sortOrder = Math.round(Number(b.sortOrder));
        }

        const effectiveTargetDate =
          updates.targetDate !== undefined
            ? updates.targetDate
            : existing.targetDate;
        if (updates.showCountdown && !effectiveTargetDate) {
          updates.showCountdown = false;
        }

        const updated = await updateAnnouncementById(id, updates);
        return res.json({ announcement: updated });
      } catch (error) {
        console.error('PATCH /api/admin/announcements/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to update announcement.' });
      }
    },
  );

  // Protected Owner & Admin: Delete announcement
  app.delete(
    '/api/admin/announcements/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid announcement ID.' });
        }
        const ok = await deleteAnnouncementById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Announcement not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/admin/announcements/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to delete announcement.' });
      }
    },
  );

  // Protected Owner Only: Leadership Directory CRUD
  app.post(
    '/api/admin/leaders',
    requireAuth,
    requireOwner,
    async (req, res) => {
      try {
        const leaderType =
          req.body?.leaderType === 'historical' ? 'historical' : 'current';
        const roleOrTermEn = sanitizeText(req.body?.roleOrTermEn, 120);
        const roleOrTermAm = sanitizeText(req.body?.roleOrTermAm, 120);
        const nameEn = sanitizeText(req.body?.nameEn, 120);
        const nameAm = sanitizeText(req.body?.nameAm, 120);
        const phoneDisplay = sanitizeText(req.body?.phoneDisplay, 40);
        const noteEn = sanitizeText(req.body?.noteEn, 300);
        const noteAm = sanitizeText(req.body?.noteAm, 300);
        const sortOrder = Number.isFinite(Number(req.body?.sortOrder))
          ? Number(req.body.sortOrder)
          : 10;

        if (!roleOrTermEn || !roleOrTermAm || !nameEn || !nameAm || !phoneDisplay) {
          return res.status(400).json({
            error:
              'Role/term, English & Amharic names, and phone number are required.',
          });
        }

        const created = await createLeader({
          leaderType,
          roleOrTermEn,
          roleOrTermAm,
          nameEn,
          nameAm,
          phoneDisplay,
          noteEn: noteEn || null,
          noteAm: noteAm || null,
          sortOrder,
        });
        return res.status(201).json({ leader: created });
      } catch (error) {
        console.error('POST /api/admin/leaders error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to create leadership entry.' });
      }
    },
  );

  app.patch(
    '/api/admin/leaders/:id',
    requireAuth,
    requireOwner,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid leader ID.' });
        }

        const updates: Parameters<typeof updateLeaderById>[1] = {};
        if (req.body?.leaderType !== undefined) {
          updates.leaderType =
            req.body.leaderType === 'historical' ? 'historical' : 'current';
        }
        if (req.body?.roleOrTermEn !== undefined) {
          const v = sanitizeText(req.body.roleOrTermEn, 120);
          if (!v) return res.status(400).json({ error: 'Role/term required.' });
          updates.roleOrTermEn = v;
        }
        if (req.body?.roleOrTermAm !== undefined) {
          const v = sanitizeText(req.body.roleOrTermAm, 120);
          if (!v) return res.status(400).json({ error: 'Role/term required.' });
          updates.roleOrTermAm = v;
        }
        if (req.body?.nameEn !== undefined) {
          const v = sanitizeText(req.body.nameEn, 120);
          if (!v) return res.status(400).json({ error: 'English name required.' });
          updates.nameEn = v;
        }
        if (req.body?.nameAm !== undefined) {
          const v = sanitizeText(req.body.nameAm, 120);
          if (!v) return res.status(400).json({ error: 'Amharic name required.' });
          updates.nameAm = v;
        }
        if (req.body?.phoneDisplay !== undefined) {
          const v = sanitizeText(req.body.phoneDisplay, 40);
          if (!v) return res.status(400).json({ error: 'Phone required.' });
          updates.phoneDisplay = v;
        }
        if (req.body?.noteEn !== undefined) {
          updates.noteEn = sanitizeText(req.body.noteEn, 300) || null;
        }
        if (req.body?.noteAm !== undefined) {
          updates.noteAm = sanitizeText(req.body.noteAm, 300) || null;
        }
        if (req.body?.sortOrder !== undefined && Number.isFinite(Number(req.body.sortOrder))) {
          updates.sortOrder = Number(req.body.sortOrder);
        }

        const updated = await updateLeaderById(id, updates);
        if (!updated) {
          return res.status(404).json({ error: 'Leader entry not found.' });
        }
        return res.json({ leader: updated });
      } catch (error) {
        console.error('PATCH /api/admin/leaders/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to update leadership entry.' });
      }
    },
  );

  app.delete(
    '/api/admin/leaders/:id',
    requireAuth,
    requireOwner,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid leader ID.' });
        }
        const ok = await deleteLeaderById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Leader entry not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/admin/leaders/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to delete leadership entry.' });
      }
    },
  );

  // Protected Admin: manage ALL member profiles (class, health, class status, honors, requirements, photo)
  app.get(
    '/api/admin/member-profiles',
    requireAuth,
    requireAdmin,
    async (_req, res) => {
      try {
        const profiles = await listAllMemberProfiles();
        res.json({ profiles });
      } catch (error) {
        console.error('GET /api/admin/member-profiles error:', error);
        res.status(500).json({ error: 'Unable to load member profiles.' });
      }
    },
  );

  // Protected Admin/Owner: inspect & visit a single member's personal portal
  app.get(
    '/api/admin/member-profiles/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid member profile ID.' });
        }
        const record = await getMemberProfileById(id);
        if (!record) {
          return res.status(404).json({ error: 'Member profile not found.' });
        }
        const linkedReg = record.registrationId
          ? await getRegistrationById(record.registrationId)
          : null;
        return res.json({
          profile: serializeMemberProfile(record),
          linkedRegistration: linkedReg
            ? {
                id: linkedReg.id,
                fullName: linkedReg.fullName,
                assignedClass: linkedReg.assignedClass,
                status: linkedReg.status,
                submittedAt: linkedReg.submittedAt,
              }
            : null,
        });
      } catch (error) {
        console.error('GET /api/admin/member-profiles/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to load member portal.' });
      }
    },
  );

  app.post(
    '/api/admin/member-profiles',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const email = sanitizeText(req.body?.email, 160).toLowerCase();
        const fullName = sanitizeText(req.body?.fullName, 120);
        const assignedClass = sanitizeText(
          req.body?.assignedClass || 'Friend',
          32,
        );
        const classStatus = sanitizeText(
          req.body?.classStatus || 'In Progress',
          32,
        );
        const photoUrl = String(req.body?.photoUrl || '').trim();
        const registrationId =
          req.body?.registrationId && UUID_REGEX.test(String(req.body.registrationId))
            ? String(req.body.registrationId)
            : null;

        if (!email || !EMAIL_REGEX.test(email)) {
          return res
            .status(400)
            .json({ error: 'Valid member email address is required.' });
        }
        if (!fullName || fullName.length < 2) {
          return res
            .status(400)
            .json({ error: 'Member full name is required.' });
        }
        if (!ALLOWED_ALL_CLASSES.has(assignedClass)) {
          return res.status(400).json({ error: 'Invalid club class.' });
        }
        if (!ALLOWED_CLASS_STATUS.has(classStatus)) {
          return res.status(400).json({ error: 'Invalid class status.' });
        }
        if (photoUrl && !isSafeMediaUrl(photoUrl, true)) {
          return res.status(400).json({ error: 'Invalid profile photo URL.' });
        }

        let age: number | null = null;
        if (req.body?.age !== undefined && req.body.age !== null && req.body.age !== '') {
          const n = Number(req.body.age);
          if (!Number.isInteger(n) || n < 1 || n > 120) {
            return res
              .status(400)
              .json({ error: 'Valid age (1–120) is required.' });
          }
          age = n;
        }

        const gender = sanitizeText(req.body?.gender, 16);
        if (gender && gender !== 'Male' && gender !== 'Female') {
          return res.status(400).json({ error: 'Invalid gender value.' });
        }

        const profile = await createMemberProfileByAdmin({
          email,
          fullName,
          age,
          gender: gender || null,
          photoUrl: photoUrl || null,
          assignedClass,
          classStatus,
          earnedHonors: sanitizeStringArray(req.body?.earnedHonors, 50, 80),
          completedRequirements: sanitizeStringArray(
            req.body?.completedRequirements,
            50,
            80,
          ),
          completedCourses: sanitizeStringArray(
            req.body?.completedCourses,
            30,
            64,
          ),
          preferredLanguage:
            req.body?.preferredLanguage === 'am' ? 'am' : 'en',
          studyReminders:
            req.body?.studyReminders !== undefined
              ? safeParseStudyReminders(JSON.stringify(req.body.studyReminders))
              : undefined,
          healthNotes: sanitizeText(req.body?.healthNotes, 600) || null,
          bio: sanitizeText(req.body?.bio, 800) || null,
          parentName: sanitizeText(req.body?.parentName, 120) || null,
          parentPhone: sanitizeText(req.body?.parentPhone, 40) || null,
          emergencyContact:
            sanitizeText(req.body?.emergencyContact, 40) || null,
          uniformSize: sanitizeText(req.body?.uniformSize, 24) || null,
          hasUniform: Boolean(req.body?.hasUniform),
          isPublicInDirectory:
            req.body?.isPublicInDirectory === undefined
              ? false
              : Boolean(req.body.isPublicInDirectory),
          registrationId,
          adminNotes: sanitizeText(req.body?.adminNotes, 600) || null,
        });

        return res.status(201).json({ profile });
      } catch (error) {
        console.error('POST /api/admin/member-profiles error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to save member profile.' });
      }
    },
  );

  app.patch(
    '/api/admin/member-profiles/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid member profile ID.' });
        }

        const updates: Parameters<typeof updateMemberProfileById>[1] = {};

        if (req.body?.fullName !== undefined) {
          const fullName = sanitizeText(req.body.fullName, 120);
          if (!fullName || fullName.length < 2) {
            return res.status(400).json({ error: 'Valid full name required.' });
          }
          updates.fullName = fullName;
        }
        if (req.body?.age !== undefined) {
          if (req.body.age === null || req.body.age === '') {
            updates.age = null;
          } else {
            const n = Number(req.body.age);
            if (!Number.isInteger(n) || n < 1 || n > 120) {
              return res
                .status(400)
                .json({ error: 'Valid age (1–120) is required.' });
            }
            updates.age = n;
          }
        }
        if (req.body?.gender !== undefined) {
          const g = sanitizeText(req.body.gender, 16);
          if (g && g !== 'Male' && g !== 'Female') {
            return res.status(400).json({ error: 'Invalid gender value.' });
          }
          updates.gender = g || null;
        }
        if (req.body?.photoUrl !== undefined) {
          const photoUrl = String(req.body.photoUrl || '').trim();
          if (photoUrl && !isSafeMediaUrl(photoUrl, true)) {
            return res.status(400).json({ error: 'Invalid photo URL.' });
          }
          updates.photoUrl = photoUrl || null;
        }
        if (req.body?.assignedClass !== undefined) {
          const c = sanitizeText(req.body.assignedClass, 32);
          if (!ALLOWED_ALL_CLASSES.has(c)) {
            return res.status(400).json({ error: 'Invalid club class.' });
          }
          updates.assignedClass = c;
        }
        if (req.body?.classStatus !== undefined) {
          const cs = sanitizeText(req.body.classStatus, 32);
          if (!ALLOWED_CLASS_STATUS.has(cs)) {
            return res.status(400).json({ error: 'Invalid class status.' });
          }
          updates.classStatus = cs;
        }
        if (req.body?.earnedHonors !== undefined) {
          updates.earnedHonors = sanitizeStringArray(
            req.body.earnedHonors,
            50,
            80,
          );
        }
        if (req.body?.completedRequirements !== undefined) {
          updates.completedRequirements = sanitizeStringArray(
            req.body.completedRequirements,
            50,
            80,
          );
        }
        if (req.body?.completedCourses !== undefined) {
          updates.completedCourses = sanitizeStringArray(
            req.body.completedCourses,
            30,
            64,
          );
        }
        if (req.body?.courseQuizProgress !== undefined) {
          const parsedProgress = safeParseCourseQuizProgress(
            JSON.stringify(req.body.courseQuizProgress),
          );
          updates.courseQuizProgress = parsedProgress;
          const existing = await getMemberProfileById(id);
          const existingCourses = existing?.completedCourses
            ? JSON.parse(existing.completedCourses)
            : [];
          const baseCompleted = new Set<string>(
            updates.completedCourses ?? (Array.isArray(existingCourses) ? existingCourses : []),
          );
          for (const [cid, entry] of Object.entries(parsedProgress)) {
            if (entry.passed) {
              baseCompleted.add(cid);
            }
          }
          updates.completedCourses = Array.from(baseCompleted);
        }
        if (req.body?.preferredLanguage !== undefined) {
          updates.preferredLanguage =
            req.body.preferredLanguage === 'am' ? 'am' : 'en';
        }
        if (req.body?.studyReminders !== undefined) {
          updates.studyReminders = safeParseStudyReminders(
            JSON.stringify(req.body.studyReminders),
          );
        }
        if (req.body?.healthNotes !== undefined) {
          updates.healthNotes = sanitizeText(req.body.healthNotes, 600) || null;
        }
        if (req.body?.bio !== undefined) {
          updates.bio = sanitizeText(req.body.bio, 800) || null;
        }
        if (req.body?.parentName !== undefined) {
          updates.parentName = sanitizeText(req.body.parentName, 120) || null;
        }
        if (req.body?.parentPhone !== undefined) {
          updates.parentPhone = sanitizeText(req.body.parentPhone, 40) || null;
        }
        if (req.body?.emergencyContact !== undefined) {
          updates.emergencyContact =
            sanitizeText(req.body.emergencyContact, 40) || null;
        }
        if (req.body?.uniformSize !== undefined) {
          updates.uniformSize = sanitizeText(req.body.uniformSize, 24) || null;
        }
        if (req.body?.hasUniform !== undefined) {
          updates.hasUniform = Boolean(req.body.hasUniform);
        }
        if (req.body?.isPublicInDirectory !== undefined) {
          updates.isPublicInDirectory = Boolean(req.body.isPublicInDirectory);
        }
        if (req.body?.adminNotes !== undefined) {
          updates.adminNotes = sanitizeText(req.body.adminNotes, 600) || null;
        }
        if (req.body?.registrationId !== undefined) {
          if (req.body.registrationId === null || req.body.registrationId === '') {
            updates.registrationId = null;
          } else if (UUID_REGEX.test(String(req.body.registrationId))) {
            updates.registrationId = String(req.body.registrationId);
          } else {
            return res.status(400).json({ error: 'Invalid registration ID.' });
          }
        }

        const updated = await updateMemberProfileById(id, updates);
        if (!updated) {
          return res.status(404).json({ error: 'Member profile not found.' });
        }

        if (updated.registrationId && updates.assignedClass) {
          await updateRegistrationById(updated.registrationId, {
            assignedClass: updates.assignedClass,
          });
        }

        return res.json({ profile: updated });
      } catch (error) {
        console.error('PATCH /api/admin/member-profiles/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to update member profile.' });
      }
    },
  );

  app.delete(
    '/api/admin/member-profiles/:id',
    requireAuth,
    requireOwner,
    async (req, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid member profile ID.' });
        }
        const ok = await deleteMemberProfileById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Member profile not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/admin/member-profiles/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to delete member profile.' });
      }
    },
  );

  // Protected Admin/Owner: view Authorized Admin Team; ONLY Primary Owner may authorize or remove admins
  app.get('/api/admin/team', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const admins = await listAuthorizedAdmins();
      res.json({ admins });
    } catch (error) {
      console.error('GET /api/admin/team error:', error);
      res.status(500).json({ error: 'Unable to load authorized admins.' });
    }
  });

  app.post(
    '/api/admin/team',
    requireAuth,
    requireOwner,
    async (req: AuthRequest, res) => {
      try {
        const email = sanitizeText(req.body?.email, 160).toLowerCase();
        const roleLabel =
          sanitizeText(req.body?.roleLabel, 80) || 'Club Leader';

        if (!email || !EMAIL_REGEX.test(email)) {
          return res
            .status(400)
            .json({ error: 'Valid Google email address is required.' });
        }
        if (isOfficialNonAdminEmail(email)) {
          return res.status(400).json({
            error:
              'menorahpathfinders@gmail.com is the official club contact account and can never be granted admin privileges.',
          });
        }

        const added = await addAuthorizedAdmin({
          email,
          roleLabel,
          addedBy: req.user?.email || 'owner',
        });
        return res.status(201).json({ admin: added });
      } catch (error) {
        console.error('POST /api/admin/team error:', error);
        return res.status(400).json({
          error:
            error instanceof Error
              ? error.message
              : 'Unable to authorize admin email.',
        });
      }
    },
  );

  app.delete(
    '/api/admin/team/:id',
    requireAuth,
    requireOwner,
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid admin ID.' });
        }
        const ok = await removeAuthorizedAdminById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Admin entry not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        const msg =
          error instanceof Error
            ? error.message
            : 'Unable to remove admin email.';
        return res.status(400).json({ error: msg });
      }
    },
  );

  // Security violation telemetry from client content protection guard
  app.post('/api/security/report-violation', async (req: AuthRequest, res) => {
    try {
      const violationType = sanitizeText(req.body?.violationType, 64);
      const details = sanitizeText(req.body?.details, 260);
      const allowedTypes = new Set([
        'screenshot_attempt',
        'screen_record_attempt',
        'media_download_attempt',
        'copy_attempt',
        'print_attempt',
        'devtools_or_inspect_attempt',
        'devtools_or_save_attempt',
        'copy_or_download_attempt',
      ]);
      if (!allowedTypes.has(violationType)) {
        return res.status(400).json({ error: 'Invalid violation type.' });
      }
      await recordSecurityIncident({
        ipAddress: getClientIp(req),
        email: req.user?.email || null,
        uid: req.user?.uid || null,
        attackType: 'content_exfiltration',
        requestPath: sanitizeText(req.body?.path, 160) || '/',
        requestMethod: 'CLIENT',
        details: `${violationType}: ${details || 'Restricted content action blocked'}`,
        autoBlocked: false,
      });
      return res.json({ recorded: true });
    } catch {
      return res.status(200).json({ recorded: false });
    }
  });

  // Protected Admin/Owner: View Security Shield Incidents & Permanent Blocklist
  app.get(
    '/api/admin/security',
    requireAuth,
    requireAdmin,
    async (_req, res) => {
      try {
        const [blockedActors, incidents] = await Promise.all([
          listBlockedActors(),
          listSecurityIncidents(80),
        ]);
        return res.json({ blockedActors, incidents });
      } catch (error) {
        console.error('GET /api/admin/security error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to load security shield logs.' });
      }
    },
  );

  // Protected Owner Only: Manually permanently block an IP or email
  app.post(
    '/api/admin/security/block',
    requireAuth,
    requireOwner,
    async (req: AuthRequest, res) => {
      try {
        const identifierType =
          req.body?.identifierType === 'ip' ? 'ip' : 'email';
        const identifierValue = sanitizeText(req.body?.identifierValue, 160).toLowerCase();
        const reason =
          sanitizeText(req.body?.reason, 280) ||
          'Manually blocked by Primary Owner';

        if (!identifierValue) {
          return res
            .status(400)
            .json({ error: 'Target IP or email address is required.' });
        }
        if (identifierType === 'email' && !EMAIL_REGEX.test(identifierValue)) {
          return res
            .status(400)
            .json({ error: 'Valid email address is required.' });
        }
        if (identifierType === 'email' && isPrimaryOwnerEmail(identifierValue, true)) {
          return res.status(400).json({
            error: 'Primary Owner account cannot be blocked.',
          });
        }
        if (identifierType === 'ip' && isLoopbackIp(identifierValue)) {
          return res.status(400).json({
            error: 'Loopback address cannot be added to IP blocklist.',
          });
        }

        await permanentlyBlockActor({
          ip: identifierType === 'ip' ? identifierValue : null,
          email: identifierType === 'email' ? identifierValue : null,
          reason,
          severity: 'critical',
          blockedBy: req.user?.email || 'owner',
        });

        return res.status(201).json({ blocked: true });
      } catch (error) {
        console.error('POST /api/admin/security/block error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to add entry to blocklist.' });
      }
    },
  );

  // Protected Owner Only: Remove a permanent block entry
  app.delete(
    '/api/admin/security/block/:id',
    requireAuth,
    requireOwner,
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid block ID.' });
        }
        const ok = await unblockActorById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Block record not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/admin/security/block/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to unblock entry.' });
      }
    },
  );

  // Protected Admin/Owner: Manage Pathfinder Class Teachers
  app.get(
    '/api/admin/teachers',
    requireAuth,
    requireAdmin,
    async (_req, res) => {
      try {
        const teachers = await listClassTeachers();
        return res.json({ teachers });
      } catch (error) {
        console.error('GET /api/admin/teachers error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to load class teachers.' });
      }
    },
  );

  app.post(
    '/api/admin/teachers',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const email = sanitizeText(req.body?.email, 160).toLowerCase();
        const fullName = sanitizeText(req.body?.fullName, 120);
        const rawClasses: unknown[] = Array.isArray(req.body?.assignedClasses)
          ? req.body.assignedClasses
          : [];
        const assignedClasses: string[] = Array.from(
          new Set<string>(
            rawClasses
              .map((c: unknown) =>
                typeof c === 'string' ? normalizePathfinderClass(c) : null,
              )
              .filter((c): c is string => Boolean(c)),
          ),
        );

        if (!email || !EMAIL_REGEX.test(email)) {
          return res
            .status(400)
            .json({ error: 'Valid Google email address is required.' });
        }
        if (isOfficialNonAdminEmail(email)) {
          return res.status(400).json({
            error:
              'menorahpathfinders@gmail.com is the official club contact account and cannot be assigned teacher privileges.',
          });
        }
        if (!fullName || fullName.length < 2) {
          return res
            .status(400)
            .json({ error: 'Teacher full name is required.' });
        }
        if (assignedClasses.length === 0) {
          return res.status(400).json({
            error: 'Select at least one Pathfinder class for this teacher.',
          });
        }

        const teacher = await upsertClassTeacher({
          email,
          fullName,
          assignedClasses,
          addedBy: req.user?.email || 'admin',
        });
        return res.status(201).json({ teacher });
      } catch (error) {
        console.error('POST /api/admin/teachers error:', error);
        return res.status(400).json({
          error:
            error instanceof Error
              ? error.message
              : 'Unable to assign class teacher.',
        });
      }
    },
  );

  app.delete(
    '/api/admin/teachers/:id',
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid teacher ID.' });
        }
        const ok = await removeClassTeacherById(id);
        if (!ok) {
          return res.status(404).json({ error: 'Class teacher not found.' });
        }
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/admin/teachers/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to remove class teacher.' });
      }
    },
  );

  // Protected Classroom Portal: Class materials, teacher authoring, and student submissions
  app.get(
    '/api/classroom/classes/:classId',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const className = normalizePathfinderClass(req.params.classId || '');
        if (!className) {
          return res
            .status(400)
            .json({ error: 'Invalid Pathfinder class specified.' });
        }

        const email = req.user?.email || '';
        const officialContactOnly = isOfficialNonAdminEmail(email);
        const isOwner =
          !officialContactOnly &&
          isPrimaryOwnerEmail(email, req.user?.email_verified);
        const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
          officialContactOnly
            ? Promise.resolve(false)
            : isAdminEmail(email, req.user?.email_verified),
          getMemberJoinStatusByEmail(email),
          getTeacherAccessInfo(email, req.user?.email_verified),
        ]);

        const canTeach =
          !officialContactOnly &&
          (isOwner ||
            isAdminRaw ||
            teacherInfo.teacherClasses.includes(className));
        const isConfirmedStudentInClass =
          joinStatus.registrationStatus === 'approved' &&
          joinStatus.assignedClass === className;

        if (!canTeach && !isConfirmedStudentInClass) {
          return res.status(403).json({
            error: `Access to the ${className} classroom is restricted to confirmed ${className} students, assigned ${className} teachers, and club administrators.`,
          });
        }

        const [materials, submissions, roster] = await Promise.all([
          listClassroomMaterialsByClass(className),
          canTeach
            ? listAssignmentSubmissionsByClass(className)
            : listAssignmentSubmissionsByClass(className, email),
          canTeach
            ? listConfirmedStudentsByClass(className)
            : Promise.resolve([]),
        ]);

        return res.json({
          targetClass: className,
          canTeach,
          materials,
          submissions,
          roster,
        });
      } catch (error) {
        console.error('GET /api/classroom/classes/:classId error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to load class portal materials.' });
      }
    },
  );

  app.post(
    '/api/classroom/materials',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const targetClass = normalizePathfinderClass(
          String(req.body?.targetClass || ''),
        );
        const materialType = sanitizeText(req.body?.materialType, 24);
        const titleEn = sanitizeText(req.body?.titleEn, 180);
        const titleAm = sanitizeText(req.body?.titleAm, 180) || titleEn;
        const descriptionEn =
          sanitizeText(req.body?.descriptionEn, 3000) || null;
        const descriptionAm =
          sanitizeText(req.body?.descriptionAm, 3000) || null;
        const rawMediaUrl =
          typeof req.body?.mediaUrl === 'string'
            ? req.body.mediaUrl.trim()
            : '';
        const fileName = sanitizeText(req.body?.fileName, 160) || null;
        const rawDueDate = req.body?.dueDate
          ? new Date(String(req.body.dueDate))
          : null;

        if (!targetClass) {
          return res
            .status(400)
            .json({ error: 'Valid Pathfinder class is required.' });
        }
        if (!ALLOWED_MATERIAL_TYPES.has(materialType)) {
          return res.status(400).json({ error: 'Invalid material type.' });
        }
        if (!titleEn || titleEn.length < 2) {
          return res
            .status(400)
            .json({ error: 'Lesson or assignment title is required.' });
        }

        const email = req.user?.email || '';
        const officialContactOnly = isOfficialNonAdminEmail(email);
        const isOwner =
          !officialContactOnly &&
          isPrimaryOwnerEmail(email, req.user?.email_verified);
        const [isAdminRaw, teacherInfo] = await Promise.all([
          officialContactOnly
            ? Promise.resolve(false)
            : isAdminEmail(email, req.user?.email_verified),
          getTeacherAccessInfo(email, req.user?.email_verified),
        ]);

        const canTeach =
          !officialContactOnly &&
          (isOwner ||
            isAdminRaw ||
            teacherInfo.teacherClasses.includes(targetClass));

        if (!canTeach) {
          return res.status(403).json({
            error: `Only assigned ${targetClass} teachers, admins, or the club owner may publish materials to ${targetClass}.`,
          });
        }

        let mediaUrl: string | null = null;
        if (rawMediaUrl) {
          if (!isSafeClassroomMediaUrl(rawMediaUrl, materialType)) {
            return res.status(400).json({
              error:
                'Unsupported or oversized attachment/URL. Use PDF, audio, video, or an HTTPS link under 20MB.',
            });
          }
          mediaUrl = rawMediaUrl;
        } else if (
          materialType === 'pdf' ||
          materialType === 'video' ||
          materialType === 'audio'
        ) {
          return res.status(400).json({
            error: `Please upload or record a ${materialType} file or provide a valid URL.`,
          });
        }

        const dueDate =
          rawDueDate && !Number.isNaN(rawDueDate.getTime()) ? rawDueDate : null;

        const created = await createClassroomMaterial({
          targetClass,
          materialType: materialType as
            | 'pdf'
            | 'video'
            | 'audio'
            | 'assignment'
            | 'note',
          titleEn,
          titleAm,
          descriptionEn,
          descriptionAm,
          mediaUrl,
          fileName,
          dueDate,
          authorEmail: email.toLowerCase(),
          authorName:
            teacherInfo.fullName || req.user?.name || email.split('@')[0],
        });

        return res.status(201).json({ material: created });
      } catch (error) {
        console.error('POST /api/classroom/materials error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to publish classroom material.' });
      }
    },
  );

  app.delete(
    '/api/classroom/materials/:id',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid material ID.' });
        }
        const existing = await getClassroomMaterialById(id);
        if (!existing) {
          return res.status(404).json({ error: 'Material not found.' });
        }

        const email = req.user?.email || '';
        const officialContactOnly = isOfficialNonAdminEmail(email);
        const isOwner =
          !officialContactOnly &&
          isPrimaryOwnerEmail(email, req.user?.email_verified);
        const [isAdminRaw, teacherInfo] = await Promise.all([
          officialContactOnly
            ? Promise.resolve(false)
            : isAdminEmail(email, req.user?.email_verified),
          getTeacherAccessInfo(email, req.user?.email_verified),
        ]);

        const canTeach =
          !officialContactOnly &&
          (isOwner ||
            isAdminRaw ||
            teacherInfo.teacherClasses.includes(existing.targetClass));

        if (!canTeach) {
          return res.status(403).json({
            error: 'Forbidden: Only assigned class teachers or admins can remove this item.',
          });
        }

        await deleteClassroomMaterialById(id);
        return res.json({ deleted: true });
      } catch (error) {
        console.error('DELETE /api/classroom/materials/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to delete classroom material.' });
      }
    },
  );

  app.post(
    '/api/classroom/submissions',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const materialId = sanitizeText(req.body?.materialId, 64);
        const responseText = sanitizeText(req.body?.responseText, 4000);
        const rawAttachmentUrl =
          typeof req.body?.attachmentUrl === 'string'
            ? req.body.attachmentUrl.trim()
            : '';
        const attachmentName =
          sanitizeText(req.body?.attachmentName, 160) || null;

        if (!UUID_REGEX.test(materialId)) {
          return res.status(400).json({ error: 'Invalid assignment ID.' });
        }
        if (!responseText || responseText.length < 3) {
          return res.status(400).json({
            error: 'Please enter your assignment response before submitting.',
          });
        }

        const material = await getClassroomMaterialById(materialId);
        if (!material || material.materialType !== 'assignment') {
          return res.status(404).json({ error: 'Assignment not found.' });
        }

        const email = req.user?.email || '';
        const officialContactOnly = isOfficialNonAdminEmail(email);
        const isOwner =
          !officialContactOnly &&
          isPrimaryOwnerEmail(email, req.user?.email_verified);
        const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
          officialContactOnly
            ? Promise.resolve(false)
            : isAdminEmail(email, req.user?.email_verified),
          getMemberJoinStatusByEmail(email),
          getTeacherAccessInfo(email, req.user?.email_verified),
        ]);

        const canTeach =
          !officialContactOnly &&
          (isOwner ||
            isAdminRaw ||
            teacherInfo.teacherClasses.includes(material.targetClass));
        const isStudentInClass =
          joinStatus.registrationStatus === 'approved' &&
          joinStatus.assignedClass === material.targetClass;

        if (!canTeach && !isStudentInClass) {
          return res.status(403).json({
            error: `Only confirmed students enrolled in ${material.targetClass} may submit this assignment.`,
          });
        }

        let attachmentUrl: string | null = null;
        if (rawAttachmentUrl) {
          if (!isSafeClassroomMediaUrl(rawAttachmentUrl, 'submission')) {
            return res.status(400).json({
              error:
                'Attachment must be a PDF, image, audio file, or HTTPS link under 20MB.',
            });
          }
          attachmentUrl = rawAttachmentUrl;
        }

        const created = await createAssignmentSubmission({
          materialId,
          targetClass: material.targetClass,
          studentUid: req.user?.uid || email,
          studentEmail: email,
          studentName:
            joinStatus.memberFullName || req.user?.name || email.split('@')[0],
          responseText,
          attachmentUrl,
          attachmentName,
        });

        return res.status(201).json({ submission: created });
      } catch (error) {
        console.error('POST /api/classroom/submissions error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to submit assignment.' });
      }
    },
  );

  app.patch(
    '/api/classroom/submissions/:id',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const id = req.params.id;
        if (!UUID_REGEX.test(id)) {
          return res.status(400).json({ error: 'Invalid submission ID.' });
        }
        const existing = await getAssignmentSubmissionById(id);
        if (!existing) {
          return res.status(404).json({ error: 'Submission not found.' });
        }

        const email = req.user?.email || '';
        const officialContactOnly = isOfficialNonAdminEmail(email);
        const isOwner =
          !officialContactOnly &&
          isPrimaryOwnerEmail(email, req.user?.email_verified);
        const [isAdminRaw, teacherInfo] = await Promise.all([
          officialContactOnly
            ? Promise.resolve(false)
            : isAdminEmail(email, req.user?.email_verified),
          getTeacherAccessInfo(email, req.user?.email_verified),
        ]);

        const canTeach =
          !officialContactOnly &&
          (isOwner ||
            isAdminRaw ||
            teacherInfo.teacherClasses.includes(existing.targetClass));

        if (!canTeach) {
          return res.status(403).json({
            error: 'Forbidden: Only assigned class teachers or admins can review submissions.',
          });
        }

        const status = sanitizeText(req.body?.status, 24);
        if (!ALLOWED_SUBMISSION_STATUS.has(status)) {
          return res.status(400).json({ error: 'Invalid review status.' });
        }
        const teacherFeedback =
          sanitizeText(req.body?.teacherFeedback, 1500) || null;

        const updated = await reviewAssignmentSubmissionById(id, {
          status: status as 'submitted' | 'reviewed' | 'completed',
          teacherFeedback,
          reviewedBy: email,
        });
        return res.json({ submission: updated });
      } catch (error) {
        console.error('PATCH /api/classroom/submissions/:id error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to review submission.' });
      }
    },
  );

  async function resolveUserAccessibleClasses(
    req: AuthRequest,
  ): Promise<string[]> {
    const email = req.user?.email || '';
    const officialContactOnly = isOfficialNonAdminEmail(email);
    const isOwner =
      !officialContactOnly &&
      isPrimaryOwnerEmail(email, req.user?.email_verified);
    const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
      officialContactOnly
        ? Promise.resolve(false)
        : isAdminEmail(email, req.user?.email_verified),
      getMemberJoinStatusByEmail(email),
      getTeacherAccessInfo(email, req.user?.email_verified),
    ]);

    if (!officialContactOnly && (isOwner || isAdminRaw)) {
      return Array.from(ALLOWED_CLASSES);
    }

    const set = new Set<string>();
    for (const cls of teacherInfo.teacherClasses) {
      if (ALLOWED_CLASSES.has(cls)) set.add(cls);
    }
    if (
      joinStatus.registrationStatus === 'approved' &&
      joinStatus.assignedClass &&
      ALLOWED_CLASSES.has(joinStatus.assignedClass)
    ) {
      set.add(joinStatus.assignedClass);
    }
    return Array.from(set);
  }

  app.get(
    '/api/classroom/notifications',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const email = req.user?.email || '';
        const accessibleClasses = await resolveUserAccessibleClasses(req);
        if (accessibleClasses.length === 0) {
          return res.json({ notifications: [], unreadCount: 0 });
        }
        const data = await listClassroomNotificationsForUser({
          userEmail: email,
          accessibleClasses,
        });
        return res.json(data);
      } catch (error) {
        console.error('GET /api/classroom/notifications error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to load classroom notifications.' });
      }
    },
  );

  app.post(
    '/api/classroom/notifications/read',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const email = req.user?.email || '';
        const accessibleClasses = await resolveUserAccessibleClasses(req);
        if (accessibleClasses.length === 0) {
          return res.json({ ok: true, unreadCount: 0 });
        }

        const materialId =
          typeof req.body?.materialId === 'string'
            ? req.body.materialId.trim()
            : '';
        const targetClassRaw =
          typeof req.body?.targetClass === 'string'
            ? normalizePathfinderClass(req.body.targetClass)
            : null;
        const markAll = Boolean(req.body?.markAll);

        if (materialId) {
          if (!UUID_REGEX.test(materialId)) {
            return res.status(400).json({ error: 'Invalid material ID.' });
          }
          const mat = await getClassroomMaterialById(materialId);
          if (!mat || !accessibleClasses.includes(mat.targetClass)) {
            return res
              .status(403)
              .json({ error: 'Forbidden: Class access required.' });
          }
          await markClassroomNotificationsRead({
            userEmail: email,
            materialIds: [materialId],
          });
        } else if (markAll || targetClassRaw) {
          const classesToRead = targetClassRaw
            ? accessibleClasses.filter((c) => c === targetClassRaw)
            : accessibleClasses;
          const current = await listClassroomNotificationsForUser({
            userEmail: email,
            accessibleClasses: classesToRead,
          });
          await markClassroomNotificationsRead({
            userEmail: email,
            materialIds: current.notifications.map((n) => n.materialId),
          });
        }

        const updated = await listClassroomNotificationsForUser({
          userEmail: email,
          accessibleClasses,
        });
        return res.json({ ok: true, ...updated });
      } catch (error) {
        console.error('POST /api/classroom/notifications/read error:', error);
        return res
          .status(500)
          .json({ error: 'Unable to update notification status.' });
      }
    },
  );

  // Backend protection guard for direct media/document URLs under /assets and /src/assets
  const PROTECTED_DOCUMENT_EXTS = new Set(['.pdf', '.doc', '.docx', '.zip']);
  const PROTECTED_MEDIA_EXTS = new Set([
    '.jpg',
    '.jpeg',
    '.png',
    '.webp',
    '.gif',
    '.mp4',
    '.webm',
    '.mov',
    '.mp3',
    '.wav',
    '.m4a',
    '.ogg',
  ]);
  const ALLOWED_INLINE_DESTS = new Set(['image', 'video', 'audio']);

  const protectedMediaAssetGuard: express.RequestHandler = async (
    req,
    res,
    next,
  ) => {
    try {
      const ext = path.extname(req.path || '').toLowerCase();
      const isDocument = PROTECTED_DOCUMENT_EXTS.has(ext);
      const isProtectedMedia = PROTECTED_MEDIA_EXTS.has(ext);

      if (!isDocument && !isProtectedMedia) {
        return next();
      }

      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');

      // Check optional Bearer authorization for Admin-approved members, Teachers, Admins, and Owner
      let tokenEmail: string | null = null;
      let tokenUid: string | null = null;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice('Bearer '.length).trim();
        if (token) {
          try {
            const decoded = await adminAuth.verifyIdToken(token);
            tokenEmail = decoded.email || null;
            tokenUid = decoded.uid || null;
            if (tokenEmail) {
              const officialContactOnly = isOfficialNonAdminEmail(tokenEmail);
              const isOwner =
                !officialContactOnly &&
                isPrimaryOwnerEmail(tokenEmail, decoded.email_verified);
              const [isAdminRaw, joinStatus, teacherInfo] = await Promise.all([
                officialContactOnly
                  ? Promise.resolve(false)
                  : isAdminEmail(tokenEmail, decoded.email_verified),
                getMemberJoinStatusByEmail(tokenEmail),
                getTeacherAccessInfo(tokenEmail, decoded.email_verified),
              ]);
              if (
                isOwner ||
                isAdminRaw ||
                teacherInfo.isTeacher ||
                joinStatus.registrationStatus === 'approved'
              ) {
                return next();
              }
            }
          } catch {
            // Fall through to unauthorized handling below
          }
        }
      }

      // Documents/PDFs under protected asset paths are never served without authorized membership
      if (isDocument) {
        void recordSecurityIncident({
          ipAddress: getClientIp(req),
          email: tokenEmail,
          uid: tokenUid,
          attackType: 'media_download_attempt',
          requestPath: req.originalUrl || req.path,
          requestMethod: req.method,
          details: `Unauthorized direct document request blocked (${req.originalUrl})`,
          autoBlocked: false,
        });
        return res.status(tokenEmail ? 403 : 401).json({
          error:
            'Authorized club membership (approved by Admin or Owner) is required to access official documents.',
        });
      }

      // Allow normal public viewing & streaming for images/videos/audio while blocking direct downloads & navigation
      const secFetchDest = String(req.headers['sec-fetch-dest'] || '').toLowerCase();
      const secFetchMode = String(req.headers['sec-fetch-mode'] || '').toLowerCase();
      const secFetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
      const acceptHeader = String(req.headers.accept || '').toLowerCase();
      const referer = String(req.headers.referer || '');
      const hasReferer =
        referer.startsWith('https://') || referer.startsWith('http://');
      const hasRangeHeader = Boolean(req.headers.range);

      const explicitDownloadRequested = req.query.download !== undefined;
      const isDirectNavigation =
        secFetchMode === 'navigate' ||
        secFetchDest === 'document' ||
        acceptHeader.includes('text/html');
      const isPermittedInlineView =
        !explicitDownloadRequested &&
        !isDirectNavigation &&
        (ALLOWED_INLINE_DESTS.has(secFetchDest) ||
          secFetchSite === 'same-origin' ||
          hasReferer ||
          hasRangeHeader);

      if (!isPermittedInlineView) {
        void recordSecurityIncident({
          ipAddress: getClientIp(req),
          email: tokenEmail,
          uid: tokenUid,
          attackType: 'media_download_attempt',
          requestPath: req.originalUrl || req.path,
          requestMethod: req.method,
          details: `Direct media download attempt blocked (${req.originalUrl})`,
          autoBlocked: false,
        });
        return res.status(tokenEmail ? 403 : 401).json({
          error:
            'Direct media downloads are restricted to Admin-approved members and the Club Owner. View permitted media inside the application or sign in to download.',
        });
      }

      if (/\.(jpg|jpeg|png|webp|svg|gif)$/i.test(ext)) {
        res.setHeader('Cache-Control', 'private, max-age=86400');
      }

      return next();
    } catch (err) {
      console.error('protectedMediaAssetGuard error:', err);
      return res.status(403).json({ error: 'Protected media access denied.' });
    }
  };

  app.use(['/assets', '/src/assets'], protectedMediaAssetGuard);

  // Vite middlewares in development, static dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: ['.run.app', 'localhost', '127.0.0.1'],
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          const base = path.basename(filePath);
          if (base === 'sw.js' || base === 'index.html') {
            res.setHeader(
              'Cache-Control',
              'no-store, no-cache, must-revalidate',
            );
          }
        },
      }),
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Menorah Pathfinder Club server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
