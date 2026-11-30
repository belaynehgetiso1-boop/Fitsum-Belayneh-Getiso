import { and, asc, desc, eq, inArray, ne, or } from 'drizzle-orm';
import { db } from './index.ts';
import {
  announcements,
  assignmentSubmissions,
  authorizedAdmins,
  blockedActors,
  classTeachers,
  classroomMaterials,
  classroomNotificationReads,
  events,
  galleryItems,
  leaders,
  mediaComments,
  memberProfiles,
  registrations,
  securityIncidents,
  siteSettings,
  users,
  type AnnouncementRecord,
  type AssignmentSubmissionRecord,
  type AuthorizedAdminRecord,
  type BlockedActorRecord,
  type ClassTeacherRecord,
  type ClassroomMaterialRecord,
  type EventRecord,
  type GalleryItemRecord,
  type LeaderRecord,
  type MediaCommentRecord,
  type MemberProfileRecord,
  type RegistrationRecord,
  type SecurityIncidentRecord,
  type SiteSettingsRecord,
  type UserRecord,
} from './schema.ts';

const DEFAULT_LEADERS_SEED = [
  {
    leaderType: 'current',
    roleOrTermEn: 'Club Director',
    roleOrTermAm: 'የክለብ ዳይሬክተር',
    nameEn: 'Mulugeta Tadiwos',
    nameAm: 'ሙሉጌታ ታዲዎስ',
    phoneDisplay: '+251 928 886 400',
    noteEn: null,
    noteAm: null,
    sortOrder: 1,
  },
  {
    leaderType: 'current',
    roleOrTermEn: 'Club Secretary',
    roleOrTermAm: 'የክለብ ጸሐፊ',
    nameEn: 'Fitsum Belayneh',
    nameAm: 'ፍጹም በላይነህ',
    phoneDisplay: '+251 978 711 046',
    noteEn: null,
    noteAm: null,
    sortOrder: 2,
  },
  {
    leaderType: 'current',
    roleOrTermEn: 'Club Treasurer',
    roleOrTermAm: 'የክለብ ገንዘብ ያዥ',
    nameEn: 'Tamirat Tadesse',
    nameAm: 'ታምራት ታደሰ',
    phoneDisplay: '+251 916 405 440',
    noteEn: null,
    noteAm: null,
    sortOrder: 3,
  },
  {
    leaderType: 'current',
    roleOrTermEn: 'Church Pastor',
    roleOrTermAm: 'የቤተክርስቲያን ፓስተር',
    nameEn: 'Pastor Asaminew Anshebo',
    nameAm: 'ፓስተር አሳምነው አንሼቦ',
    phoneDisplay: '+251 910 504 583',
    noteEn: null,
    noteAm: null,
    sortOrder: 4,
  },
  {
    leaderType: 'current',
    roleOrTermEn: 'Church Elder',
    roleOrTermAm: 'የቤተክርስቲያን ሽማግሌ',
    nameEn: 'Elder Handamo Desta',
    nameAm: 'ሽማግሌ ሃንዳሞ ደስታ',
    phoneDisplay: '+251 913 451 833',
    noteEn: null,
    noteAm: null,
    sortOrder: 5,
  },
  {
    leaderType: 'historical',
    roleOrTermEn: '2009 – 2012 E.C.',
    roleOrTermAm: '2009 – 2012 ዓ.ም',
    nameEn: 'Mulugeta Tadiwos',
    nameAm: 'ሙሉጌታ ታዲዎስ',
    phoneDisplay: '0928 886 400',
    noteEn:
      'Founding Club Director · Established local program at Durame SDA Church',
    noteAm: 'መሥራች ዳይሬክተር · በዱራሜ ቤተክርስቲያን የመጀመሪያውን ክለብ አቋቋሙ',
    sortOrder: 1,
  },
  {
    leaderType: 'historical',
    roleOrTermEn: '2012 – 2014 E.C.',
    roleOrTermAm: '2012 – 2014 ዓ.ም',
    nameEn: 'Dr. Alazar Daniel',
    nameAm: 'ዶ/ር አላዛር ዳንኤል',
    phoneDisplay: '0909 411 185',
    noteEn:
      'Expanded youth classes, practical outdoor workshops, and community fellowship',
    noteAm: 'የክፍል ትምህርቶችንና የውጪ ሥልጠናዎችን አስፋፉ',
    sortOrder: 2,
  },
  {
    leaderType: 'historical',
    roleOrTermEn: '2014 – 2016 E.C.',
    roleOrTermAm: '2014 – 2016 ዓ.ም',
    nameEn: 'Tamirat Tadesse',
    nameAm: 'ታምራት ታደሰ',
    phoneDisplay: '0916 405 440',
    noteEn: 'Led regional hikes, sticker uniform drives, and stewardship initiatives',
    noteAm: 'የእግር ጉዞዎችንና የዩኒፎርም ማሟያ እንቅስቃሴዎችን መሩ',
    sortOrder: 3,
  },
];

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string,
  forcedRole?: string,
): Promise<UserRecord> {
  try {
    const updatePayload: Partial<typeof users.$inferInsert> = {
      email,
      ...(displayName ? { displayName } : {}),
      ...(forcedRole ? { role: forcedRole } : {}),
    };

    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
        role: forcedRole || 'member',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: updatePayload,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export async function ensureDefaultAuthorizedAdmins(): Promise<void> {
  // Always ensure official contact email is never treated as an authorized admin
  await db
    .delete(authorizedAdmins)
    .where(eq(authorizedAdmins.email, 'menorahpathfinders@gmail.com'));

  await db
    .insert(authorizedAdmins)
    .values([
      {
        email: 'belaynehgetiso1@gmail.com',
        roleLabel: 'Primary Club Owner & Admin',
        addedBy: 'system',
      },
    ])
    .onConflictDoNothing();
}

export async function listAuthorizedAdmins(): Promise<AuthorizedAdminRecord[]> {
  try {
    await ensureDefaultAuthorizedAdmins();
    return await db
      .select()
      .from(authorizedAdmins)
      .orderBy(asc(authorizedAdmins.createdAt));
  } catch (error) {
    console.error('Database query failed in listAuthorizedAdmins:', error);
    throw new Error('Failed to load authorized administrators.', {
      cause: error,
    });
  }
}

export async function isEmailAuthorizedAdmin(email: string): Promise<boolean> {
  try {
    await ensureDefaultAuthorizedAdmins();
    const normalized = email.trim().toLowerCase();
    if (normalized === 'menorahpathfinders@gmail.com') return false;
    const rows = await db
      .select({ id: authorizedAdmins.id })
      .from(authorizedAdmins)
      .where(eq(authorizedAdmins.email, normalized))
      .limit(1);
    return rows.length > 0;
  } catch (error) {
    console.error('Database query failed in isEmailAuthorizedAdmin:', error);
    return false;
  }
}

export async function addAuthorizedAdmin(input: {
  email: string;
  roleLabel: string;
  addedBy: string;
}): Promise<AuthorizedAdminRecord> {
  try {
    await ensureDefaultAuthorizedAdmins();
    const normalized = input.email.trim().toLowerCase();
    if (normalized === 'menorahpathfinders@gmail.com') {
      throw new Error(
        'menorahpathfinders@gmail.com is the official club contact account and cannot be granted admin privileges.',
      );
    }
    const inserted = await db
      .insert(authorizedAdmins)
      .values({
        email: normalized,
        roleLabel: input.roleLabel || 'Club Leader',
        addedBy: input.addedBy,
      })
      .onConflictDoUpdate({
        target: authorizedAdmins.email,
        set: {
          roleLabel: input.roleLabel || 'Club Leader',
          addedBy: input.addedBy,
        },
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed in addAuthorizedAdmin:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to add authorized administrator.', {
          cause: error,
        });
  }
}

export async function removeAuthorizedAdminById(id: number): Promise<boolean> {
  try {
    const existing = await db
      .select()
      .from(authorizedAdmins)
      .where(eq(authorizedAdmins.id, id))
      .limit(1);
    if (!existing.length) return false;
    if (existing[0].email.toLowerCase() === 'belaynehgetiso1@gmail.com') {
      throw new Error('Primary administrator cannot be removed.');
    }
    const deleted = await db
      .delete(authorizedAdmins)
      .where(eq(authorizedAdmins.id, id))
      .returning({ id: authorizedAdmins.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in removeAuthorizedAdminById:', error);
    throw error;
  }
}

export async function listEvents(): Promise<EventRecord[]> {
  try {
    return await db.select().from(events).orderBy(asc(events.eventDate));
  } catch (error) {
    console.error('Database query failed in listEvents:', error);
    throw new Error('Failed to load events.', { cause: error });
  }
}

export async function createEvent(input: {
  titleEn: string;
  titleAm: string;
  descriptionEn?: string | null;
  descriptionAm?: string | null;
  eventDate: Date;
  ethiopianDateLabel: string;
  locationEn?: string | null;
  locationAm?: string | null;
  category: string;
  division?: 'pathfinder' | 'adventurer' | 'both';
  coverImageUrl?: string | null;
}): Promise<EventRecord> {
  try {
    const inserted = await db
      .insert(events)
      .values({
        titleEn: input.titleEn,
        titleAm: input.titleAm,
        descriptionEn: input.descriptionEn ?? null,
        descriptionAm: input.descriptionAm ?? null,
        eventDate: input.eventDate,
        ethiopianDateLabel: input.ethiopianDateLabel,
        locationEn: input.locationEn ?? null,
        locationAm: input.locationAm ?? null,
        category: input.category,
        division: input.division ?? 'pathfinder',
        coverImageUrl: input.coverImageUrl ?? null,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed in createEvent:', error);
    throw new Error('Failed to create event.', { cause: error });
  }
}

export async function updateEventById(
  id: string,
  input: {
    titleEn?: string;
    titleAm?: string;
    descriptionEn?: string | null;
    descriptionAm?: string | null;
    eventDate?: Date;
    ethiopianDateLabel?: string;
    locationEn?: string | null;
    locationAm?: string | null;
    category?: string;
    division?: 'pathfinder' | 'adventurer' | 'both';
    coverImageUrl?: string | null;
  },
): Promise<EventRecord | null> {
  try {
    const updated = await db
      .update(events)
      .set(input)
      .where(eq(events.id, id))
      .returning();
    return updated[0] || null;
  } catch (error) {
    console.error('Database query failed in updateEventById:', error);
    throw new Error('Failed to update event.', { cause: error });
  }
}

export async function deleteEventById(id: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(events)
      .where(eq(events.id, id))
      .returning({ id: events.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteEventById:', error);
    throw new Error('Failed to delete event.', { cause: error });
  }
}

export async function createRegistration(input: {
  email?: string | null;
  fullName: string;
  age: number;
  gender: string;
  assignedClass: string;
  division?: 'pathfinder' | 'adventurer';
  parentName: string;
  parentPhone: string;
  emergencyContact?: string | null;
  uniformSize?: string | null;
  medicalNotes?: string | null;
  bio?: string | null;
  pledgeConfirmed?: boolean;
  verificationScore?: number | null;
  hasUniform: boolean;
  status?: 'pending' | 'approved' | 'declined';
  adminNotes?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: Date | null;
}): Promise<RegistrationRecord> {
  try {
    const inserted = await db
      .insert(registrations)
      .values({
        email: input.email ? input.email.trim().toLowerCase() : null,
        fullName: input.fullName,
        age: input.age,
        gender: input.gender,
        assignedClass: input.assignedClass,
        division: input.division ?? 'pathfinder',
        parentName: input.parentName,
        parentPhone: input.parentPhone,
        emergencyContact: input.emergencyContact ?? null,
        uniformSize: input.uniformSize ?? null,
        medicalNotes: input.medicalNotes ?? null,
        bio: input.bio ?? null,
        pledgeConfirmed: input.pledgeConfirmed ?? false,
        verificationScore: input.verificationScore ?? null,
        hasUniform: input.hasUniform,
        status: input.status ?? 'pending',
        adminNotes: input.adminNotes ?? null,
        reviewedBy: input.reviewedBy ?? null,
        reviewedAt: input.reviewedAt ?? null,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed in createRegistration:', error);
    throw new Error('Failed to submit registration.', { cause: error });
  }
}

export async function listRegistrations(): Promise<RegistrationRecord[]> {
  try {
    return await db
      .select()
      .from(registrations)
      .orderBy(desc(registrations.submittedAt));
  } catch (error) {
    console.error('Database query failed in listRegistrations:', error);
    throw new Error('Failed to load registrations.', { cause: error });
  }
}

export async function getRegistrationById(
  id: string,
): Promise<RegistrationRecord | null> {
  try {
    const rows = await db
      .select()
      .from(registrations)
      .where(eq(registrations.id, id))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getRegistrationById:', error);
    return null;
  }
}

export async function findRegistrationByEmail(
  email: string,
): Promise<RegistrationRecord | null> {
  try {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return null;
    const rows = await db
      .select()
      .from(registrations)
      .where(eq(registrations.email, normalized))
      .orderBy(desc(registrations.submittedAt))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in findRegistrationByEmail:', error);
    return null;
  }
}

export async function updateRegistrationById(
  id: string,
  input: {
    email?: string | null;
    fullName?: string;
    age?: number;
    gender?: string;
    assignedClass?: string;
    division?: 'pathfinder' | 'adventurer';
    parentName?: string;
    parentPhone?: string;
    emergencyContact?: string | null;
    uniformSize?: string | null;
    medicalNotes?: string | null;
    bio?: string | null;
    pledgeConfirmed?: boolean;
    verificationScore?: number | null;
    hasUniform?: boolean;
    status?: 'pending' | 'approved' | 'declined';
    adminNotes?: string | null;
    reviewedBy?: string | null;
    reviewedAt?: Date | null;
  },
): Promise<RegistrationRecord | null> {
  try {
    const updated = await db
      .update(registrations)
      .set(input)
      .where(eq(registrations.id, id))
      .returning();
    return updated[0] || null;
  } catch (error) {
    console.error('Database query failed in updateRegistrationById:', error);
    throw new Error('Failed to update registration record.', { cause: error });
  }
}

export async function deleteRegistrationById(id: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(registrations)
      .where(eq(registrations.id, id))
      .returning({ id: registrations.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteRegistrationById:', error);
    throw new Error('Failed to delete registration.', { cause: error });
  }
}

export async function listGalleryItems(): Promise<GalleryItemRecord[]> {
  try {
    return await db
      .select()
      .from(galleryItems)
      .orderBy(desc(galleryItems.createdAt));
  } catch (error) {
    console.error('Database query failed in listGalleryItems:', error);
    throw new Error('Failed to load gallery items.', { cause: error });
  }
}

export async function createGalleryItem(input: {
  captionEn: string;
  captionAm: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  eventYearEc: string;
  category: string;
  division?: 'pathfinder' | 'adventurer';
}): Promise<GalleryItemRecord> {
  try {
    const inserted = await db
      .insert(galleryItems)
      .values({
        captionEn: input.captionEn,
        captionAm: input.captionAm,
        mediaType: input.mediaType,
        mediaUrl: input.mediaUrl,
        eventYearEc: input.eventYearEc,
        category: input.category,
        division: input.division ?? 'pathfinder',
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed in createGalleryItem:', error);
    throw new Error('Failed to save gallery item.', { cause: error });
  }
}

export async function updateGalleryItemById(
  id: string,
  input: {
    captionEn?: string;
    captionAm?: string;
    eventYearEc?: string;
    category?: string;
    division?: 'pathfinder' | 'adventurer';
  },
): Promise<GalleryItemRecord | null> {
  try {
    const updated = await db
      .update(galleryItems)
      .set(input)
      .where(eq(galleryItems.id, id))
      .returning();
    return updated[0] || null;
  } catch (error) {
    console.error('Database query failed in updateGalleryItemById:', error);
    throw new Error('Failed to update gallery item.', { cause: error });
  }
}

export async function deleteGalleryItemById(id: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(galleryItems)
      .where(eq(galleryItems.id, id))
      .returning({ id: galleryItems.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteGalleryItemById:', error);
    throw new Error('Failed to delete gallery item.', { cause: error });
  }
}

export async function listLeaders(): Promise<LeaderRecord[]> {
  try {
    const rows = await db
      .select()
      .from(leaders)
      .orderBy(asc(leaders.leaderType), asc(leaders.sortOrder), asc(leaders.createdAt));

    if (rows.length > 0) return rows;

    await db.insert(leaders).values(DEFAULT_LEADERS_SEED);
    return await db
      .select()
      .from(leaders)
      .orderBy(asc(leaders.leaderType), asc(leaders.sortOrder), asc(leaders.createdAt));
  } catch (error) {
    console.error('Database query failed in listLeaders:', error);
    throw new Error('Failed to load leadership directory.', { cause: error });
  }
}

export async function createLeader(input: {
  leaderType: 'current' | 'historical';
  roleOrTermEn: string;
  roleOrTermAm: string;
  nameEn: string;
  nameAm: string;
  phoneDisplay: string;
  noteEn?: string | null;
  noteAm?: string | null;
  sortOrder?: number;
}): Promise<LeaderRecord> {
  try {
    const inserted = await db
      .insert(leaders)
      .values({
        leaderType: input.leaderType,
        roleOrTermEn: input.roleOrTermEn,
        roleOrTermAm: input.roleOrTermAm,
        nameEn: input.nameEn,
        nameAm: input.nameAm,
        phoneDisplay: input.phoneDisplay,
        noteEn: input.noteEn ?? null,
        noteAm: input.noteAm ?? null,
        sortOrder: input.sortOrder ?? 10,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed in createLeader:', error);
    throw new Error('Failed to add leadership entry.', { cause: error });
  }
}

export async function updateLeaderById(
  id: string,
  input: {
    leaderType?: 'current' | 'historical';
    roleOrTermEn?: string;
    roleOrTermAm?: string;
    nameEn?: string;
    nameAm?: string;
    phoneDisplay?: string;
    noteEn?: string | null;
    noteAm?: string | null;
    sortOrder?: number;
  },
): Promise<LeaderRecord | null> {
  try {
    const updated = await db
      .update(leaders)
      .set(input)
      .where(eq(leaders.id, id))
      .returning();
    return updated[0] || null;
  } catch (error) {
    console.error('Database query failed in updateLeaderById:', error);
    throw new Error('Failed to update leadership entry.', { cause: error });
  }
}

export async function deleteLeaderById(id: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(leaders)
      .where(eq(leaders.id, id))
      .returning({ id: leaders.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteLeaderById:', error);
    throw new Error('Failed to delete leadership entry.', { cause: error });
  }
}

export async function getSiteSettings(): Promise<SiteSettingsRecord> {
  try {
    const existing = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.settingKey, 'main'))
      .limit(1);

    if (existing.length > 0) return existing[0];

    const inserted = await db
      .insert(siteSettings)
      .values({
        settingKey: 'main',
        heroEyebrowEn: 'Durame Seventh-day Adventist Church · Est. 2009 E.C.',
        heroEyebrowAm: 'በዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን · የተመሠረተው 2009 ዓ.ም',
        heroTitleEn: 'Menorah Pathfinder Club',
        heroTitleAm: 'የሜኖራ ጎዳና ፈላጊ ክለብ',
        heroSubtitleEn: 'የሜኖራ ጎዳና ፈላጊ ክለብ — Shining Light from Durame',
        heroSubtitleAm: 'Menorah Pathfinder Club — ከዱራሜ የሚያበራ ብርሃን',
        heroTaglineEn:
          'Mentoring youth ages 10–15 in Scripture, outdoor adventure, practical honors, and community service across Kembata Zone.',
        heroTaglineAm:
          'ታዳጊ ወጣቶችን (ዕድሜ 10–15) በአእምሮ፣ በአካልና በመንፈሳዊ ሕይወት ብርሃን እንዲሆኑ በመጽሐፍ ቅዱስ፣ በተፈጥሮ ጉዞና በበጎ አድራጎት ማዘጋጀት።',
        announcementHeadingEn: 'Club Announcement · January Great Program',
        announcementHeadingAm: 'የክለብ ማስታወቂያ · የጥር ታላቅ መርሐ ግብር',
        featuredEventId: null,
        heroImageUrl: '/assets/aistudio/photo_2026-11-24_06-58-51_98550a8d.jpg',
        statHikesCount: '6+',
        statProgramsCount: '6+',
        statWorkshopsCount: '2+',
        statFoundedYear: '2009 E.C.',
        clubPhone: '+251 954 274 584',
        clubEmail: 'menorahpathfinders@gmail.com',
        telegramHandle: '@brightmenorah',
        tiktokHandle: '@brightmenorah',
        registrationOpen: true,
        registrationClosedMessageEn:
          'Youth registration is temporarily paused between club terms. Contact our Club Secretary for assistance.',
        registrationClosedMessageAm:
          'የአባልነት ምዝገባ ለጊዜው ተዘግቷል። ለበለጠ መረጃ የክለቡን ጸሐፊ ያግኙ።',
      })
      .onConflictDoNothing()
      .returning();

    if (inserted.length > 0) return inserted[0];

    const fallback = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.settingKey, 'main'))
      .limit(1);
    return fallback[0];
  } catch (error) {
    console.error('Database query failed in getSiteSettings:', error);
    throw new Error('Failed to load site settings.', { cause: error });
  }
}

export async function updateSiteSettings(
  input: Partial<Omit<typeof siteSettings.$inferInsert, 'id' | 'settingKey'>>,
): Promise<SiteSettingsRecord> {
  try {
    await getSiteSettings();
    const updated = await db
      .update(siteSettings)
      .set({
        ...input,
        updatedAt: new Date(),
      })
      .where(eq(siteSettings.settingKey, 'main'))
      .returning();
    return updated[0];
  } catch (error) {
    console.error('Database query failed in updateSiteSettings:', error);
    throw new Error('Failed to update site settings.', { cause: error });
  }
}

function safeParseStringArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export interface StudyRemindersData {
  bibleEnabled: boolean;
  bibleTime: string;
  bibleFocus: string;
  bibleStreak: number;
  lastBibleStudyDate: string | null;
  academicEnabled: boolean;
  academicTime: string;
  academicSubjects: string;
  academicStreak: number;
  lastAcademicStudyDate: string | null;
  personalGoal: string;
}

export const DEFAULT_STUDY_REMINDERS: StudyRemindersData = {
  bibleEnabled: true,
  bibleTime: '06:00',
  bibleFocus: 'Morning Watch & Proverbs',
  bibleStreak: 0,
  lastBibleStudyDate: null,
  academicEnabled: true,
  academicTime: '17:30',
  academicSubjects: 'Mathematics, Science & Reading',
  academicStreak: 0,
  lastAcademicStudyDate: null,
  personalGoal: '',
};

export function safeParseStudyReminders(
  raw: string | null | undefined,
): StudyRemindersData {
  if (!raw) return { ...DEFAULT_STUDY_REMINDERS };
  try {
    const p = JSON.parse(raw) as Record<string, unknown>;
    return {
      bibleEnabled:
        typeof p.bibleEnabled === 'boolean'
          ? p.bibleEnabled
          : DEFAULT_STUDY_REMINDERS.bibleEnabled,
      bibleTime:
        typeof p.bibleTime === 'string' && /^\d{2}:\d{2}$/.test(p.bibleTime)
          ? p.bibleTime
          : DEFAULT_STUDY_REMINDERS.bibleTime,
      bibleFocus:
        typeof p.bibleFocus === 'string'
          ? p.bibleFocus.slice(0, 160)
          : DEFAULT_STUDY_REMINDERS.bibleFocus,
      bibleStreak:
        typeof p.bibleStreak === 'number' && Number.isFinite(p.bibleStreak)
          ? Math.max(0, Math.floor(p.bibleStreak))
          : 0,
      lastBibleStudyDate:
        typeof p.lastBibleStudyDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(p.lastBibleStudyDate)
          ? p.lastBibleStudyDate
          : null,
      academicEnabled:
        typeof p.academicEnabled === 'boolean'
          ? p.academicEnabled
          : DEFAULT_STUDY_REMINDERS.academicEnabled,
      academicTime:
        typeof p.academicTime === 'string' &&
        /^\d{2}:\d{2}$/.test(p.academicTime)
          ? p.academicTime
          : DEFAULT_STUDY_REMINDERS.academicTime,
      academicSubjects:
        typeof p.academicSubjects === 'string'
          ? p.academicSubjects.slice(0, 200)
          : DEFAULT_STUDY_REMINDERS.academicSubjects,
      academicStreak:
        typeof p.academicStreak === 'number' &&
        Number.isFinite(p.academicStreak)
          ? Math.max(0, Math.floor(p.academicStreak))
          : 0,
      lastAcademicStudyDate:
        typeof p.lastAcademicStudyDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(p.lastAcademicStudyDate)
          ? p.lastAcademicStudyDate
          : null,
      personalGoal:
        typeof p.personalGoal === 'string'
          ? p.personalGoal.slice(0, 300)
          : '',
    };
  } catch {
    return { ...DEFAULT_STUDY_REMINDERS };
  }
}

export interface CourseProgressEntryData {
  lastPage: number;
  completedPages: number[];
  bestScore: number;
  totalQuestions: number;
  passed: boolean;
  attempts: number;
  lastAttemptAt: string | null;
}

export function safeParseCourseQuizProgress(
  raw: string | null | undefined,
): Record<string, CourseProgressEntryData> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, CourseProgressEntryData> = {};
    for (const [courseId, val] of Object.entries(parsed).slice(0, 30)) {
      const key = courseId.trim().slice(0, 48);
      if (!key || !val || typeof val !== 'object' || Array.isArray(val)) {
        continue;
      }
      const entry = val as Record<string, unknown>;
      const rawPages = Array.isArray(entry.completedPages)
        ? entry.completedPages
        : [];
      const completedPages = Array.from(
        new Set(
          rawPages
            .map((n) => Number(n))
            .filter((n) => Number.isInteger(n) && n >= 1 && n <= 60),
        ),
      ).sort((a, b) => a - b);

      const lastPageNum = Number(entry.lastPage);
      const lastPage =
        Number.isInteger(lastPageNum) && lastPageNum >= 1 && lastPageNum <= 60
          ? lastPageNum
          : 1;
      const bestScoreNum = Number(entry.bestScore);
      const totalQNum = Number(entry.totalQuestions);
      const attemptsNum = Number(entry.attempts);

      clean[key] = {
        lastPage,
        completedPages,
        bestScore:
          Number.isFinite(bestScoreNum) && bestScoreNum >= 0
            ? Math.min(100, Math.floor(bestScoreNum))
            : 0,
        totalQuestions:
          Number.isFinite(totalQNum) && totalQNum > 0
            ? Math.min(50, Math.floor(totalQNum))
            : 6,
        passed: Boolean(entry.passed),
        attempts:
          Number.isFinite(attemptsNum) && attemptsNum >= 0
            ? Math.min(1000, Math.floor(attemptsNum))
            : 0,
        lastAttemptAt:
          typeof entry.lastAttemptAt === 'string'
            ? entry.lastAttemptAt.slice(0, 40)
            : null,
      };
    }
    return clean;
  } catch {
    return {};
  }
}

export interface SerializedMemberProfile {
  id: string;
  uid: string;
  email: string;
  registrationId: string | null;
  fullName: string;
  age: number | null;
  gender: 'Male' | 'Female' | null;
  photoUrl: string | null;
  assignedClass: string;
  classStatus: 'In Progress' | 'Ready for Investiture' | 'Invested' | 'Paused';
  earnedHonors: string[];
  completedRequirements: string[];
  completedCourses: string[];
  courseQuizProgress: Record<string, CourseProgressEntryData>;
  preferredLanguage: 'en' | 'am';
  studyReminders: StudyRemindersData;
  healthNotes: string | null;
  bio: string | null;
  parentName: string | null;
  parentPhone: string | null;
  emergencyContact: string | null;
  uniformSize: string | null;
  hasUniform: boolean;
  isPublicInDirectory: boolean;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export function serializeMemberProfile(
  row: MemberProfileRecord,
): SerializedMemberProfile {
  return {
    id: row.id,
    uid: row.uid,
    email: row.email,
    registrationId: row.registrationId,
    fullName: row.fullName,
    age: row.age,
    gender:
      row.gender === 'Male' || row.gender === 'Female' ? row.gender : null,
    photoUrl: row.photoUrl,
    assignedClass: row.assignedClass,
    classStatus: (row.classStatus ||
      'In Progress') as SerializedMemberProfile['classStatus'],
    earnedHonors: safeParseStringArray(row.earnedHonors),
    completedRequirements: safeParseStringArray(row.completedRequirements),
    completedCourses: safeParseStringArray(row.completedCourses),
    courseQuizProgress: safeParseCourseQuizProgress(row.courseQuizProgress),
    preferredLanguage: row.preferredLanguage === 'am' ? 'am' : 'en',
    studyReminders: safeParseStudyReminders(row.studyReminders),
    healthNotes: row.healthNotes,
    bio: row.bio ?? null,
    parentName: row.parentName,
    parentPhone: row.parentPhone,
    emergencyContact: row.emergencyContact,
    uniformSize: row.uniformSize,
    hasUniform: row.hasUniform,
    isPublicInDirectory: row.isPublicInDirectory,
    adminNotes: row.adminNotes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getOrCreateMemberProfile(input: {
  uid: string;
  email: string;
  displayName?: string | null;
  photoUrl?: string | null;
}): Promise<{
  profile: SerializedMemberProfile;
  linkedRegistration: RegistrationRecord | null;
}> {
  try {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existingRows = await db
      .select()
      .from(memberProfiles)
      .where(
        or(
          eq(memberProfiles.uid, input.uid),
          eq(memberProfiles.email, normalizedEmail),
        ),
      )
      .limit(1);

    let record = existingRows[0];
    const matchedReg = await findRegistrationByEmail(normalizedEmail);

    if (!record) {
      const inserted = await db
        .insert(memberProfiles)
        .values({
          uid: input.uid,
          email: normalizedEmail,
          registrationId: matchedReg?.id ?? null,
          fullName:
            matchedReg?.fullName ||
            input.displayName?.trim() ||
            normalizedEmail.split('@')[0],
          age: matchedReg?.age ?? null,
          gender: matchedReg?.gender ?? null,
          photoUrl: input.photoUrl || null,
          assignedClass: matchedReg?.assignedClass || 'Friend',
          classStatus: 'In Progress',
          earnedHonors: '[]',
          completedRequirements: '[]',
          completedCourses: '[]',
          courseQuizProgress: '{}',
          preferredLanguage: 'en',
          studyReminders: JSON.stringify(DEFAULT_STUDY_REMINDERS),
          healthNotes: matchedReg?.medicalNotes ?? null,
          bio: matchedReg?.bio ?? null,
          parentName: matchedReg?.parentName ?? null,
          parentPhone: matchedReg?.parentPhone ?? null,
          emergencyContact: matchedReg?.emergencyContact ?? null,
          uniformSize: matchedReg?.uniformSize ?? null,
          hasUniform: matchedReg?.hasUniform ?? false,
          isPublicInDirectory: false,
        })
        .returning();
      record = inserted[0];
    } else {
      // Keep uid/email synchronized and link matching registration if not yet linked
      const needsUidSync =
        record.uid !== input.uid || record.email !== normalizedEmail;
      const needsRegLink = !record.registrationId && matchedReg;
      const needsPhotoSync = !record.photoUrl && Boolean(input.photoUrl);

      if (needsUidSync || needsRegLink || needsPhotoSync) {
        const updated = await db
          .update(memberProfiles)
          .set({
            uid: input.uid,
            email: normalizedEmail,
            ...(needsPhotoSync ? { photoUrl: input.photoUrl || null } : {}),
            ...(needsRegLink && matchedReg
              ? {
                  registrationId: matchedReg.id,
                  assignedClass: matchedReg.assignedClass,
                  age: record.age ?? matchedReg.age,
                  gender: record.gender ?? matchedReg.gender,
                  healthNotes: record.healthNotes ?? matchedReg.medicalNotes,
                  bio: record.bio ?? matchedReg.bio,
                  parentName: record.parentName ?? matchedReg.parentName,
                  parentPhone: record.parentPhone ?? matchedReg.parentPhone,
                  emergencyContact:
                    record.emergencyContact ?? matchedReg.emergencyContact,
                  uniformSize: record.uniformSize ?? matchedReg.uniformSize,
                  hasUniform: record.hasUniform || matchedReg.hasUniform,
                }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(memberProfiles.id, record.id))
          .returning();
        record = updated[0];
      }
    }

    const linkedRegistration = record.registrationId
      ? await getRegistrationById(record.registrationId)
      : matchedReg;

    return {
      profile: serializeMemberProfile(record),
      linkedRegistration,
    };
  } catch (error) {
    console.error('Database query failed in getOrCreateMemberProfile:', error);
    throw new Error('Failed to load or create member profile.', {
      cause: error,
    });
  }
}

export async function getMemberProfileById(
  id: string,
): Promise<MemberProfileRecord | null> {
  try {
    const rows = await db
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.id, id))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getMemberProfileById:', error);
    return null;
  }
}

export async function listAllMemberProfiles(): Promise<
  SerializedMemberProfile[]
> {
  try {
    const rows = await db
      .select()
      .from(memberProfiles)
      .orderBy(desc(memberProfiles.updatedAt));
    return rows.map(serializeMemberProfile);
  } catch (error) {
    console.error('Database query failed in listAllMemberProfiles:', error);
    throw new Error('Failed to load member profiles.', { cause: error });
  }
}

export async function listPublicMemberDirectory() {
  try {
    const rows = await db
      .select({
        id: memberProfiles.id,
        fullName: memberProfiles.fullName,
        photoUrl: memberProfiles.photoUrl,
        assignedClass: memberProfiles.assignedClass,
        classStatus: memberProfiles.classStatus,
        earnedHonors: memberProfiles.earnedHonors,
        completedRequirements: memberProfiles.completedRequirements,
        hasUniform: memberProfiles.hasUniform,
      })
      .from(memberProfiles)
      .where(eq(memberProfiles.isPublicInDirectory, true))
      .orderBy(asc(memberProfiles.fullName));

    return rows.map((r) => ({
      id: r.id,
      fullName: r.fullName,
      photoUrl: r.photoUrl,
      assignedClass: r.assignedClass,
      classStatus: (r.classStatus || 'In Progress') as
        | 'In Progress'
        | 'Ready for Investiture'
        | 'Invested'
        | 'Paused',
      earnedHonors: safeParseStringArray(r.earnedHonors),
      completedRequirements: safeParseStringArray(r.completedRequirements),
      hasUniform: r.hasUniform,
    }));
  } catch (error) {
    console.error('Database query failed in listPublicMemberDirectory:', error);
    throw new Error('Failed to load club progress directory.', {
      cause: error,
    });
  }
}

export async function createMemberProfileByAdmin(input: {
  email: string;
  fullName: string;
  age?: number | null;
  gender?: string | null;
  photoUrl?: string | null;
  assignedClass: string;
  classStatus: string;
  earnedHonors?: string[];
  completedRequirements?: string[];
  completedCourses?: string[];
  courseQuizProgress?: Record<string, CourseProgressEntryData>;
  preferredLanguage?: 'en' | 'am';
  studyReminders?: StudyRemindersData;
  healthNotes?: string | null;
  bio?: string | null;
  parentName?: string | null;
  parentPhone?: string | null;
  emergencyContact?: string | null;
  uniformSize?: string | null;
  hasUniform?: boolean;
  isPublicInDirectory?: boolean;
  registrationId?: string | null;
  adminNotes?: string | null;
}): Promise<SerializedMemberProfile> {
  try {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await db
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.email, normalizedEmail))
      .limit(1);

    if (existing.length > 0) {
      const updated = await updateMemberProfileById(existing[0].id, input);
      if (!updated) throw new Error('Unable to update existing profile.');
      return updated;
    }

    const inserted = await db
      .insert(memberProfiles)
      .values({
        uid: `pending:${normalizedEmail}`,
        email: normalizedEmail,
        registrationId: input.registrationId ?? null,
        fullName: input.fullName,
        age: input.age ?? null,
        gender: input.gender ?? null,
        photoUrl: input.photoUrl ?? null,
        assignedClass: input.assignedClass,
        classStatus: input.classStatus,
        earnedHonors: JSON.stringify(input.earnedHonors ?? []),
        completedRequirements: JSON.stringify(
          input.completedRequirements ?? [],
        ),
        completedCourses: JSON.stringify(input.completedCourses ?? []),
        courseQuizProgress: JSON.stringify(input.courseQuizProgress ?? {}),
        preferredLanguage: input.preferredLanguage === 'am' ? 'am' : 'en',
        studyReminders: JSON.stringify(
          input.studyReminders ?? DEFAULT_STUDY_REMINDERS,
        ),
        healthNotes: input.healthNotes ?? null,
        bio: input.bio ?? null,
        parentName: input.parentName ?? null,
        parentPhone: input.parentPhone ?? null,
        emergencyContact: input.emergencyContact ?? null,
        uniformSize: input.uniformSize ?? null,
        hasUniform: input.hasUniform ?? false,
        isPublicInDirectory: input.isPublicInDirectory ?? false,
        adminNotes: input.adminNotes ?? null,
      })
      .returning();

    return serializeMemberProfile(inserted[0]);
  } catch (error) {
    console.error('Database query failed in createMemberProfileByAdmin:', error);
    throw new Error('Failed to create member profile.', { cause: error });
  }
}

export async function updateMemberProfileById(
  id: string,
  input: {
    fullName?: string;
    age?: number | null;
    gender?: string | null;
    photoUrl?: string | null;
    assignedClass?: string;
    classStatus?: string;
    earnedHonors?: string[];
    completedRequirements?: string[];
    completedCourses?: string[];
    courseQuizProgress?: Record<string, CourseProgressEntryData>;
    preferredLanguage?: 'en' | 'am';
    studyReminders?: StudyRemindersData;
    healthNotes?: string | null;
    bio?: string | null;
    parentName?: string | null;
    parentPhone?: string | null;
    emergencyContact?: string | null;
    uniformSize?: string | null;
    hasUniform?: boolean;
    isPublicInDirectory?: boolean;
    registrationId?: string | null;
    adminNotes?: string | null;
  },
): Promise<SerializedMemberProfile | null> {
  try {
    const patch: Partial<typeof memberProfiles.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (input.fullName !== undefined) patch.fullName = input.fullName;
    if (input.age !== undefined) patch.age = input.age;
    if (input.gender !== undefined) patch.gender = input.gender;
    if (input.photoUrl !== undefined) patch.photoUrl = input.photoUrl;
    if (input.assignedClass !== undefined)
      patch.assignedClass = input.assignedClass;
    if (input.classStatus !== undefined) patch.classStatus = input.classStatus;
    if (input.earnedHonors !== undefined)
      patch.earnedHonors = JSON.stringify(input.earnedHonors);
    if (input.completedRequirements !== undefined)
      patch.completedRequirements = JSON.stringify(input.completedRequirements);
    if (input.completedCourses !== undefined)
      patch.completedCourses = JSON.stringify(input.completedCourses);
    if (input.courseQuizProgress !== undefined)
      patch.courseQuizProgress = JSON.stringify(input.courseQuizProgress);
    if (input.preferredLanguage !== undefined)
      patch.preferredLanguage = input.preferredLanguage === 'am' ? 'am' : 'en';
    if (input.studyReminders !== undefined)
      patch.studyReminders = JSON.stringify(input.studyReminders);
    if (input.healthNotes !== undefined) patch.healthNotes = input.healthNotes;
    if (input.bio !== undefined) patch.bio = input.bio;
    if (input.parentName !== undefined) patch.parentName = input.parentName;
    if (input.parentPhone !== undefined) patch.parentPhone = input.parentPhone;
    if (input.emergencyContact !== undefined)
      patch.emergencyContact = input.emergencyContact;
    if (input.uniformSize !== undefined) patch.uniformSize = input.uniformSize;
    if (input.hasUniform !== undefined) patch.hasUniform = input.hasUniform;
    if (input.isPublicInDirectory !== undefined)
      patch.isPublicInDirectory = input.isPublicInDirectory;
    if (input.registrationId !== undefined)
      patch.registrationId = input.registrationId;
    if (input.adminNotes !== undefined) patch.adminNotes = input.adminNotes;

    const updated = await db
      .update(memberProfiles)
      .set(patch)
      .where(eq(memberProfiles.id, id))
      .returning();

    return updated[0] ? serializeMemberProfile(updated[0]) : null;
  } catch (error) {
    console.error('Database query failed in updateMemberProfileById:', error);
    throw new Error('Failed to update member profile.', { cause: error });
  }
}

export async function deleteMemberProfileById(id: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(memberProfiles)
      .where(eq(memberProfiles.id, id))
      .returning({ id: memberProfiles.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteMemberProfileById:', error);
    throw new Error('Failed to delete member profile.', { cause: error });
  }
}

export async function syncRegistrationToMemberProfile(
  reg: RegistrationRecord,
): Promise<void> {
  try {
    const normalizedEmail = reg.email ? reg.email.trim().toLowerCase() : null;
    const rows = await db
      .select()
      .from(memberProfiles)
      .where(
        normalizedEmail
          ? or(
              eq(memberProfiles.registrationId, reg.id),
              eq(memberProfiles.email, normalizedEmail),
            )
          : eq(memberProfiles.registrationId, reg.id),
      );

    if (rows.length === 0) return;

    for (const row of rows) {
      await db
        .update(memberProfiles)
        .set({
          registrationId: reg.id,
          assignedClass: reg.assignedClass,
          fullName: reg.fullName,
          age: reg.age,
          gender: reg.gender,
          healthNotes: reg.medicalNotes ?? row.healthNotes,
          bio: reg.bio ?? row.bio,
          parentName: reg.parentName,
          parentPhone: reg.parentPhone,
          emergencyContact: reg.emergencyContact ?? row.emergencyContact,
          uniformSize: reg.uniformSize ?? row.uniformSize,
          hasUniform: reg.hasUniform,
          updatedAt: new Date(),
        })
        .where(eq(memberProfiles.id, row.id));
    }
  } catch (error) {
    console.error(
      'Database query failed in syncRegistrationToMemberProfile:',
      error,
    );
  }
}

export async function getMemberJoinStatusByEmail(email: string): Promise<{
  hasJoined: boolean;
  registrationStatus: 'pending' | 'approved' | 'declined' | null;
  assignedClass: string | null;
  memberFullName: string | null;
}> {
  try {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      return {
        hasJoined: false,
        registrationStatus: null,
        assignedClass: null,
        memberFullName: null,
      };
    }

    const [reg, profileRows] = await Promise.all([
      findRegistrationByEmail(normalized),
      db
        .select()
        .from(memberProfiles)
        .where(eq(memberProfiles.email, normalized))
        .limit(1),
    ]);

    const profile = profileRows[0] || null;
    const linkedReg =
      reg ||
      (profile?.registrationId
        ? await getRegistrationById(profile.registrationId)
        : null);

    const hasJoined = Boolean(
      (linkedReg && linkedReg.status !== 'declined') || profile?.registrationId,
    );

    return {
      hasJoined,
      registrationStatus: (linkedReg?.status as
        | 'pending'
        | 'approved'
        | 'declined'
        | undefined) ?? null,
      assignedClass:
        linkedReg?.assignedClass ?? profile?.assignedClass ?? null,
      memberFullName: linkedReg?.fullName ?? profile?.fullName ?? null,
    };
  } catch (error) {
    console.error(
      'Database query failed in getMemberJoinStatusByEmail:',
      error,
    );
    return {
      hasJoined: false,
      registrationStatus: null,
      assignedClass: null,
      memberFullName: null,
    };
  }
}

const VALID_PATHFINDER_CLASSES = [
  'Friend',
  'Companion',
  'Explorer',
  'Ranger',
  'Voyager',
  'Guide',
] as const;

export interface SerializedClassTeacher {
  id: number;
  email: string;
  fullName: string;
  assignedClasses: string[];
  addedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

function serializeClassTeacher(row: ClassTeacherRecord): SerializedClassTeacher {
  const parsed = safeParseStringArray(row.assignedClasses).filter((c) =>
    (VALID_PATHFINDER_CLASSES as readonly string[]).includes(c),
  );
  return {
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    assignedClasses: parsed,
    addedBy: row.addedBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listClassTeachers(): Promise<SerializedClassTeacher[]> {
  try {
    const rows = await db
      .select()
      .from(classTeachers)
      .orderBy(asc(classTeachers.createdAt));
    return rows.map(serializeClassTeacher);
  } catch (error) {
    console.error('Database query failed in listClassTeachers:', error);
    throw new Error('Failed to load class teachers.', { cause: error });
  }
}

export async function getClassTeacherByEmail(
  email: string,
): Promise<SerializedClassTeacher | null> {
  try {
    const normalized = email.trim().toLowerCase();
    if (!normalized || normalized === 'menorahpathfinders@gmail.com') {
      return null;
    }
    const rows = await db
      .select()
      .from(classTeachers)
      .where(eq(classTeachers.email, normalized))
      .limit(1);
    return rows[0] ? serializeClassTeacher(rows[0]) : null;
  } catch (error) {
    console.error('Database query failed in getClassTeacherByEmail:', error);
    return null;
  }
}

export async function upsertClassTeacher(input: {
  email: string;
  fullName: string;
  assignedClasses: string[];
  addedBy: string;
}): Promise<SerializedClassTeacher> {
  try {
    const normalized = input.email.trim().toLowerCase();
    if (normalized === 'menorahpathfinders@gmail.com') {
      throw new Error(
        'menorahpathfinders@gmail.com is the official club contact account and cannot be assigned teacher or admin privileges.',
      );
    }
    const cleanClasses = Array.from(
      new Set(
        input.assignedClasses.filter((c) =>
          (VALID_PATHFINDER_CLASSES as readonly string[]).includes(c),
        ),
      ),
    );
    const inserted = await db
      .insert(classTeachers)
      .values({
        email: normalized,
        fullName: input.fullName.trim(),
        assignedClasses: JSON.stringify(cleanClasses),
        addedBy: input.addedBy,
      })
      .onConflictDoUpdate({
        target: classTeachers.email,
        set: {
          fullName: input.fullName.trim(),
          assignedClasses: JSON.stringify(cleanClasses),
          addedBy: input.addedBy,
          updatedAt: new Date(),
        },
      })
      .returning();
    return serializeClassTeacher(inserted[0]);
  } catch (error) {
    console.error('Database query failed in upsertClassTeacher:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to save class teacher.', { cause: error });
  }
}

export async function removeClassTeacherById(id: number): Promise<boolean> {
  try {
    const deleted = await db
      .delete(classTeachers)
      .where(eq(classTeachers.id, id))
      .returning({ id: classTeachers.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in removeClassTeacherById:', error);
    throw new Error('Failed to remove class teacher.', { cause: error });
  }
}

export async function listClassroomMaterialsByClass(
  targetClass: string,
): Promise<ClassroomMaterialRecord[]> {
  try {
    return await db
      .select()
      .from(classroomMaterials)
      .where(eq(classroomMaterials.targetClass, targetClass))
      .orderBy(desc(classroomMaterials.createdAt));
  } catch (error) {
    console.error(
      'Database query failed in listClassroomMaterialsByClass:',
      error,
    );
    throw new Error('Failed to load classroom materials.', { cause: error });
  }
}

export async function getClassroomMaterialById(
  id: string,
): Promise<ClassroomMaterialRecord | null> {
  try {
    const rows = await db
      .select()
      .from(classroomMaterials)
      .where(eq(classroomMaterials.id, id))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getClassroomMaterialById:', error);
    return null;
  }
}

export async function createClassroomMaterial(input: {
  targetClass: string;
  materialType: 'pdf' | 'video' | 'audio' | 'assignment' | 'note';
  titleEn: string;
  titleAm: string;
  descriptionEn?: string | null;
  descriptionAm?: string | null;
  mediaUrl?: string | null;
  fileName?: string | null;
  dueDate?: Date | null;
  authorEmail: string;
  authorName: string;
}): Promise<ClassroomMaterialRecord> {
  try {
    const inserted = await db
      .insert(classroomMaterials)
      .values({
        targetClass: input.targetClass,
        materialType: input.materialType,
        titleEn: input.titleEn,
        titleAm: input.titleAm,
        descriptionEn: input.descriptionEn ?? null,
        descriptionAm: input.descriptionAm ?? null,
        mediaUrl: input.mediaUrl ?? null,
        fileName: input.fileName ?? null,
        dueDate: input.dueDate ?? null,
        authorEmail: input.authorEmail,
        authorName: input.authorName,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed in createClassroomMaterial:', error);
    throw new Error('Failed to publish classroom material.', { cause: error });
  }
}

export async function deleteClassroomMaterialById(
  id: string,
): Promise<boolean> {
  try {
    await db
      .delete(classroomNotificationReads)
      .where(eq(classroomNotificationReads.materialId, id));
    await db
      .delete(assignmentSubmissions)
      .where(eq(assignmentSubmissions.materialId, id));
    const deleted = await db
      .delete(classroomMaterials)
      .where(eq(classroomMaterials.id, id))
      .returning({ id: classroomMaterials.id });
    return deleted.length > 0;
  } catch (error) {
    console.error(
      'Database query failed in deleteClassroomMaterialById:',
      error,
    );
    throw new Error('Failed to delete classroom material.', { cause: error });
  }
}

export async function listAssignmentSubmissionsByClass(
  targetClass: string,
  studentEmailOnly?: string,
): Promise<AssignmentSubmissionRecord[]> {
  try {
    if (studentEmailOnly) {
      const normalized = studentEmailOnly.trim().toLowerCase();
      return await db
        .select()
        .from(assignmentSubmissions)
        .where(
          and(
            eq(assignmentSubmissions.targetClass, targetClass),
            eq(assignmentSubmissions.studentEmail, normalized),
          ),
        )
        .orderBy(desc(assignmentSubmissions.submittedAt));
    }
    return await db
      .select()
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.targetClass, targetClass))
      .orderBy(desc(assignmentSubmissions.submittedAt));
  } catch (error) {
    console.error(
      'Database query failed in listAssignmentSubmissionsByClass:',
      error,
    );
    throw new Error('Failed to load assignment submissions.', { cause: error });
  }
}

export async function getAssignmentSubmissionById(
  id: string,
): Promise<AssignmentSubmissionRecord | null> {
  try {
    const rows = await db
      .select()
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.id, id))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error(
      'Database query failed in getAssignmentSubmissionById:',
      error,
    );
    return null;
  }
}

export async function createAssignmentSubmission(input: {
  materialId: string;
  targetClass: string;
  studentUid: string;
  studentEmail: string;
  studentName: string;
  responseText: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
}): Promise<AssignmentSubmissionRecord> {
  try {
    const inserted = await db
      .insert(assignmentSubmissions)
      .values({
        materialId: input.materialId,
        targetClass: input.targetClass,
        studentUid: input.studentUid,
        studentEmail: input.studentEmail.trim().toLowerCase(),
        studentName: input.studentName,
        responseText: input.responseText,
        attachmentUrl: input.attachmentUrl ?? null,
        attachmentName: input.attachmentName ?? null,
        status: 'submitted',
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error(
      'Database query failed in createAssignmentSubmission:',
      error,
    );
    throw new Error('Failed to submit assignment.', { cause: error });
  }
}

export async function reviewAssignmentSubmissionById(
  id: string,
  input: {
    status: 'submitted' | 'reviewed' | 'completed';
    teacherFeedback?: string | null;
    reviewedBy: string;
  },
): Promise<AssignmentSubmissionRecord | null> {
  try {
    const updated = await db
      .update(assignmentSubmissions)
      .set({
        status: input.status,
        teacherFeedback: input.teacherFeedback ?? null,
        reviewedBy: input.reviewedBy,
        updatedAt: new Date(),
      })
      .where(eq(assignmentSubmissions.id, id))
      .returning();
    return updated[0] || null;
  } catch (error) {
    console.error(
      'Database query failed in reviewAssignmentSubmissionById:',
      error,
    );
    throw new Error('Failed to review submission.', { cause: error });
  }
}

export async function listConfirmedStudentsByClass(targetClass: string) {
  try {
    const rows = await db
      .select({
        id: registrations.id,
        fullName: registrations.fullName,
        email: registrations.email,
        age: registrations.age,
        assignedClass: registrations.assignedClass,
      })
      .from(registrations)
      .where(
        and(
          eq(registrations.assignedClass, targetClass),
          eq(registrations.status, 'approved'),
        ),
      )
      .orderBy(asc(registrations.fullName));
    return rows;
  } catch (error) {
    console.error(
      'Database query failed in listConfirmedStudentsByClass:',
      error,
    );
    throw new Error('Failed to load class student roster.', { cause: error });
  }
}

export interface SerializedClassroomNotification {
  materialId: string;
  targetClass: string;
  materialType: string;
  titleEn: string;
  titleAm: string;
  authorName: string;
  createdAt: string;
  isRead: boolean;
}

export async function listClassroomNotificationsForUser(input: {
  userEmail: string;
  accessibleClasses: string[];
}): Promise<{
  notifications: SerializedClassroomNotification[];
  unreadCount: number;
}> {
  try {
    const normalizedEmail = input.userEmail.trim().toLowerCase();
    const classes = Array.from(new Set(input.accessibleClasses.filter(Boolean)));
    if (!normalizedEmail || classes.length === 0) {
      return { notifications: [], unreadCount: 0 };
    }

    const recentMaterials = await db
      .select({
        id: classroomMaterials.id,
        targetClass: classroomMaterials.targetClass,
        materialType: classroomMaterials.materialType,
        titleEn: classroomMaterials.titleEn,
        titleAm: classroomMaterials.titleAm,
        authorName: classroomMaterials.authorName,
        createdAt: classroomMaterials.createdAt,
      })
      .from(classroomMaterials)
      .where(
        and(
          inArray(classroomMaterials.targetClass, classes),
          ne(classroomMaterials.authorEmail, normalizedEmail),
        ),
      )
      .orderBy(desc(classroomMaterials.createdAt))
      .limit(25);

    if (recentMaterials.length === 0) {
      return { notifications: [], unreadCount: 0 };
    }

    const matIds = recentMaterials.map((m) => m.id);
    const readRows = await db
      .select({ materialId: classroomNotificationReads.materialId })
      .from(classroomNotificationReads)
      .where(
        and(
          eq(classroomNotificationReads.userEmail, normalizedEmail),
          inArray(classroomNotificationReads.materialId, matIds),
        ),
      );

    const readSet = new Set(readRows.map((r) => r.materialId));
    const notifications: SerializedClassroomNotification[] = recentMaterials.map(
      (m) => ({
        materialId: m.id,
        targetClass: m.targetClass,
        materialType: m.materialType,
        titleEn: m.titleEn,
        titleAm: m.titleAm,
        authorName: m.authorName,
        createdAt: m.createdAt.toISOString(),
        isRead: readSet.has(m.id),
      }),
    );

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return { notifications, unreadCount };
  } catch (error) {
    console.error(
      'Database query failed in listClassroomNotificationsForUser:',
      error,
    );
    return { notifications: [], unreadCount: 0 };
  }
}

export async function markClassroomNotificationsRead(input: {
  userEmail: string;
  materialIds: string[];
}): Promise<void> {
  try {
    const normalizedEmail = input.userEmail.trim().toLowerCase();
    const ids = Array.from(new Set(input.materialIds.filter(Boolean)));
    if (!normalizedEmail || ids.length === 0) return;

    const existing = await db
      .select({ materialId: classroomNotificationReads.materialId })
      .from(classroomNotificationReads)
      .where(
        and(
          eq(classroomNotificationReads.userEmail, normalizedEmail),
          inArray(classroomNotificationReads.materialId, ids),
        ),
      );

    const alreadySet = new Set(existing.map((e) => e.materialId));
    const missing = ids.filter((id) => !alreadySet.has(id));
    if (missing.length === 0) return;

    await db.insert(classroomNotificationReads).values(
      missing.map((materialId) => ({
        materialId,
        userEmail: normalizedEmail,
      })),
    );
  } catch (error) {
    console.error(
      'Database query failed in markClassroomNotificationsRead:',
      error,
    );
    throw new Error('Failed to mark classroom notifications as read.', {
      cause: error,
    });
  }
}

export async function listBlockedActors(): Promise<BlockedActorRecord[]> {
  try {
    return await db
      .select()
      .from(blockedActors)
      .orderBy(desc(blockedActors.createdAt));
  } catch (error) {
    console.error('Database query failed in listBlockedActors:', error);
    return [];
  }
}

export async function upsertBlockedActor(input: {
  identifierType: 'ip' | 'email' | 'uid';
  identifierValue: string;
  reason: string;
  severity?: 'critical' | 'high';
  detectedPath?: string | null;
  userAgent?: string | null;
  blockedBy?: string;
}): Promise<BlockedActorRecord> {
  const normalizedValue = input.identifierValue.trim().toLowerCase();
  const identifierKey = `${input.identifierType}:${normalizedValue}`;
  const existing = await db
    .select()
    .from(blockedActors)
    .where(eq(blockedActors.identifierKey, identifierKey))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const inserted = await db
    .insert(blockedActors)
    .values({
      identifierKey,
      identifierType: input.identifierType,
      identifierValue: normalizedValue,
      reason: input.reason.slice(0, 300),
      severity: input.severity === 'high' ? 'high' : 'critical',
      detectedPath: input.detectedPath ? input.detectedPath.slice(0, 240) : null,
      userAgent: input.userAgent ? input.userAgent.slice(0, 240) : null,
      blockedBy: (input.blockedBy || 'auto-ids').slice(0, 120),
    })
    .returning();

  return inserted[0];
}

export async function removeBlockedActorById(id: number): Promise<boolean> {
  const deleted = await db
    .delete(blockedActors)
    .where(eq(blockedActors.id, id))
    .returning({ id: blockedActors.id });
  return deleted.length > 0;
}

export async function recordSecurityIncident(input: {
  ipAddress?: string | null;
  email?: string | null;
  uid?: string | null;
  attackType: string;
  requestPath: string;
  requestMethod: string;
  details?: string | null;
  autoBlocked: boolean;
}): Promise<SecurityIncidentRecord | null> {
  try {
    const inserted = await db
      .insert(securityIncidents)
      .values({
        ipAddress: input.ipAddress ? input.ipAddress.slice(0, 100) : null,
        email: input.email ? input.email.trim().toLowerCase().slice(0, 160) : null,
        uid: input.uid ? input.uid.slice(0, 128) : null,
        attackType: input.attackType.slice(0, 80),
        requestPath: input.requestPath.slice(0, 240),
        requestMethod: input.requestMethod.slice(0, 16),
        details: input.details ? input.details.slice(0, 500) : null,
        autoBlocked: Boolean(input.autoBlocked),
      })
      .returning();
    return inserted[0] || null;
  } catch (error) {
    console.error('Database query failed in recordSecurityIncident:', error);
    return null;
  }
}

export async function listSecurityIncidents(
  maxRows = 80,
): Promise<SecurityIncidentRecord[]> {
  try {
    return await db
      .select()
      .from(securityIncidents)
      .orderBy(desc(securityIncidents.createdAt))
      .limit(maxRows);
  } catch (error) {
    console.error('Database query failed in listSecurityIncidents:', error);
    return [];
  }
}

export async function ensureDefaultAnnouncements(): Promise<void> {
  try {
    const existing = await db
      .select({ id: announcements.id })
      .from(announcements)
      .limit(1);
    if (existing.length > 0) return;

    const existingEvents = await listEvents();
    const greatProgram =
      existingEvents.find(
        (ev) =>
          ev.titleEn.toLowerCase().includes('great program') ||
          ev.titleEn.toLowerCase().includes('january'),
      ) || existingEvents[0];

    await db.insert(announcements).values({
      kind: 'event',
      badgeEn: 'Great Program · Youth Event',
      badgeAm: 'ታላቅ መርሐ ግብር',
      dateLabelEn: greatProgram
        ? greatProgram.ethiopianDateLabel.split('/')[0]?.trim() || 'January 2027'
        : 'January 2027',
      dateLabelAm: greatProgram
        ? greatProgram.ethiopianDateLabel.split('/')[1]?.trim() || 'ጥር 2019 ዓ.ም'
        : 'ጥር 2019 ዓ.ም',
      titleEn: greatProgram
        ? greatProgram.titleEn
        : 'January Great Program & Investiture Rally',
      titleAm: greatProgram
        ? greatProgram.titleAm
        : 'የጥር ታላቅ የጎዳና ፈላጊ መርሐ ግብር',
      bodyEn:
        greatProgram?.descriptionEn ||
        'Join Menorah Pathfinder & Adventurer Clubs at Durame Seventh-day Adventist Church for Scripture drills, honors showcase, and community fellowship.',
      bodyAm:
        greatProgram?.descriptionAm ||
        'በዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን ለሚካሄደው የጥር ታላቅ መርሐ ግብር፣ የቃል ኪዳንና የክብር ባጅ ሥነ ሥርዓት ይዘጋጁ።',
      targetDate: greatProgram
        ? new Date(greatProgram.eventDate)
        : new Date('2027-01-23T09:00:00Z'),
      showCountdown: true,
      locationEn:
        greatProgram?.locationEn || 'Durame Seventh-day Adventist Church Compound',
      locationAm:
        greatProgram?.locationAm || 'የዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን ግቢ',
      ctaLabelEn: 'View All Events',
      ctaLabelAm: 'ሁሉንም መርሐ ግብሮች ይመልከቱ',
      ctaRoute: 'events',
      division: 'all',
      isPinned: true,
      isActive: true,
      sortOrder: 1,
      createdBy: 'system',
    });
  } catch (error) {
    console.error('Database query failed in ensureDefaultAnnouncements:', error);
  }
}

export async function listAnnouncements(
  activeOnly = true,
): Promise<AnnouncementRecord[]> {
  try {
    const query = db.select().from(announcements);
    if (activeOnly) {
      return await query
        .where(eq(announcements.isActive, true))
        .orderBy(
          desc(announcements.isPinned),
          asc(announcements.sortOrder),
          desc(announcements.createdAt),
        );
    }
    return await query.orderBy(
      desc(announcements.isPinned),
      asc(announcements.sortOrder),
      desc(announcements.createdAt),
    );
  } catch (error) {
    console.error('Database query failed in listAnnouncements:', error);
    return [];
  }
}

export async function getAnnouncementById(
  id: string,
): Promise<AnnouncementRecord | null> {
  const rows = await db
    .select()
    .from(announcements)
    .where(eq(announcements.id, id))
    .limit(1);
  return rows[0] || null;
}

export async function createAnnouncement(input: {
  kind: string;
  badgeEn: string;
  badgeAm: string;
  dateLabelEn?: string | null;
  dateLabelAm?: string | null;
  titleEn: string;
  titleAm: string;
  bodyEn: string;
  bodyAm: string;
  targetDate?: Date | null;
  showCountdown: boolean;
  locationEn?: string | null;
  locationAm?: string | null;
  ctaLabelEn?: string | null;
  ctaLabelAm?: string | null;
  ctaRoute?: string | null;
  division: string;
  isPinned: boolean;
  isActive: boolean;
  sortOrder: number;
  createdBy?: string | null;
}): Promise<AnnouncementRecord> {
  const inserted = await db
    .insert(announcements)
    .values({
      kind: input.kind,
      badgeEn: input.badgeEn,
      badgeAm: input.badgeAm,
      dateLabelEn: input.dateLabelEn || null,
      dateLabelAm: input.dateLabelAm || null,
      titleEn: input.titleEn,
      titleAm: input.titleAm,
      bodyEn: input.bodyEn,
      bodyAm: input.bodyAm,
      targetDate: input.targetDate || null,
      showCountdown: input.showCountdown,
      locationEn: input.locationEn || null,
      locationAm: input.locationAm || null,
      ctaLabelEn: input.ctaLabelEn || null,
      ctaLabelAm: input.ctaLabelAm || null,
      ctaRoute: input.ctaRoute || null,
      division: input.division,
      isPinned: input.isPinned,
      isActive: input.isActive,
      sortOrder: input.sortOrder,
      createdBy: input.createdBy || null,
    })
    .returning();
  return inserted[0];
}

export async function updateAnnouncementById(
  id: string,
  input: Partial<typeof announcements.$inferInsert>,
): Promise<AnnouncementRecord | null> {
  const updated = await db
    .update(announcements)
    .set({
      ...input,
      updatedAt: new Date(),
    })
    .where(eq(announcements.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteAnnouncementById(id: string): Promise<boolean> {
  const deleted = await db
    .delete(announcements)
    .where(eq(announcements.id, id))
    .returning({ id: announcements.id });
  return deleted.length > 0;
}

export async function listMediaComments(input: {
  targetType: string;
  targetId: string;
}): Promise<MediaCommentRecord[]> {
  try {
    return await db
      .select()
      .from(mediaComments)
      .where(
        and(
          eq(mediaComments.targetType, input.targetType),
          eq(mediaComments.targetId, input.targetId),
        ),
      )
      .orderBy(desc(mediaComments.createdAt))
      .limit(100);
  } catch (error) {
    console.error('Database query failed in listMediaComments:', error);
    return [];
  }
}

export async function getMediaCommentById(
  id: string,
): Promise<MediaCommentRecord | null> {
  try {
    const rows = await db
      .select()
      .from(mediaComments)
      .where(eq(mediaComments.id, id))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getMediaCommentById:', error);
    return null;
  }
}

export async function createMediaComment(input: {
  targetType: 'gallery' | 'club';
  targetId: string;
  authorUid: string;
  authorEmail: string;
  authorName: string;
  authorRoleLabel: string;
  body: string;
}): Promise<MediaCommentRecord> {
  const inserted = await db
    .insert(mediaComments)
    .values({
      targetType: input.targetType,
      targetId: input.targetId,
      authorUid: input.authorUid,
      authorEmail: input.authorEmail.trim().toLowerCase(),
      authorName: input.authorName,
      authorRoleLabel: input.authorRoleLabel,
      body: input.body,
      isEdited: false,
    })
    .returning();
  return inserted[0];
}

export async function updateMediaCommentById(
  id: string,
  body: string,
): Promise<MediaCommentRecord | null> {
  const updated = await db
    .update(mediaComments)
    .set({
      body,
      isEdited: true,
      updatedAt: new Date(),
    })
    .where(eq(mediaComments.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteMediaCommentById(id: string): Promise<boolean> {
  const deleted = await db
    .delete(mediaComments)
    .where(eq(mediaComments.id, id))
    .returning({ id: mediaComments.id });
  return deleted.length > 0;
}

