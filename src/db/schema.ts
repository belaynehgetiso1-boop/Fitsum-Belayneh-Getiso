import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('member'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const authorizedAdmins = pgTable('authorized_admins', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  roleLabel: text('role_label').notNull().default('Club Leader'),
  addedBy: text('added_by'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const events = pgTable('events', {
  id: uuid('id').defaultRandom().primaryKey(),
  titleEn: text('title_en').notNull(),
  titleAm: text('title_am').notNull(),
  descriptionEn: text('description_en'),
  descriptionAm: text('description_am'),
  eventDate: timestamp('event_date', { withTimezone: true }).notNull(),
  ethiopianDateLabel: text('ethiopian_date_label').notNull(),
  locationEn: text('location_en'),
  locationAm: text('location_am'),
  category: text('category').notNull(), // 'campout' | 'hike' | 'workshop' | 'sabbath' | 'outreach'
  division: text('division').default('pathfinder').notNull(), // 'pathfinder' | 'adventurer' | 'both'
  coverImageUrl: text('cover_image_url'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const registrations = pgTable('registrations', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email'),
  fullName: text('full_name').notNull(),
  age: integer('age').notNull(),
  gender: text('gender').notNull(), // 'Male' | 'Female'
  assignedClass: text('assigned_class').notNull(), // Pathfinder: Friend..Guide | Adventurer: Little Lamb..Helping Hand
  division: text('division').default('pathfinder').notNull(), // 'pathfinder' | 'adventurer'
  parentName: text('parent_name').notNull(),
  parentPhone: text('parent_phone').notNull(),
  emergencyContact: text('emergency_contact'),
  uniformSize: text('uniform_size'),
  medicalNotes: text('medical_notes'),
  bio: text('bio'),
  pledgeConfirmed: boolean('pledge_confirmed').default(false).notNull(),
  verificationScore: integer('verification_score'),
  hasUniform: boolean('has_uniform').default(false).notNull(),
  status: text('status').default('pending').notNull(), // 'pending' | 'approved' | 'declined'
  adminNotes: text('admin_notes'),
  reviewedBy: text('reviewed_by'),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  submittedAt: timestamp('submitted_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const memberProfiles = pgTable('member_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  registrationId: uuid('registration_id'),
  fullName: text('full_name').notNull(),
  age: integer('age'),
  gender: text('gender'),
  photoUrl: text('photo_url'),
  assignedClass: text('assigned_class').default('Friend').notNull(),
  classStatus: text('class_status').default('In Progress').notNull(), // 'In Progress' | 'Ready for Investiture' | 'Invested' | 'Paused'
  earnedHonors: text('earned_honors').default('[]').notNull(), // JSON array string
  completedRequirements: text('completed_requirements').default('[]').notNull(), // JSON array string
  healthNotes: text('health_notes'),
  bio: text('bio'),
  parentName: text('parent_name'),
  parentPhone: text('parent_phone'),
  emergencyContact: text('emergency_contact'),
  uniformSize: text('uniform_size'),
  hasUniform: boolean('has_uniform').default(false).notNull(),
  isPublicInDirectory: boolean('is_public_in_directory')
    .default(false)
    .notNull(),
  preferredLanguage: text('preferred_language').default('en').notNull(),
  completedCourses: text('completed_courses').default('[]').notNull(),
  courseQuizProgress: text('course_quiz_progress').default('{}').notNull(),
  studyReminders: text('study_reminders').default('{}').notNull(),
  adminNotes: text('admin_notes'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const galleryItems = pgTable('gallery_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  captionEn: text('caption_en').notNull(),
  captionAm: text('caption_am').notNull(),
  mediaType: text('media_type').default('image').notNull(), // 'image' | 'video'
  mediaUrl: text('media_url').notNull(),
  eventYearEc: text('event_year_ec').notNull(),
  category: text('category').default('campout').notNull(),
  division: text('division').default('pathfinder').notNull(), // 'pathfinder' | 'adventurer'
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const leaders = pgTable('leaders', {
  id: uuid('id').defaultRandom().primaryKey(),
  leaderType: text('leader_type').default('current').notNull(), // 'current' | 'historical'
  roleOrTermEn: text('role_or_term_en').notNull(),
  roleOrTermAm: text('role_or_term_am').notNull(),
  nameEn: text('name_en').notNull(),
  nameAm: text('name_am').notNull(),
  phoneDisplay: text('phone_display').notNull(),
  noteEn: text('note_en'),
  noteAm: text('note_am'),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  settingKey: text('setting_key').notNull().unique(),
  heroEyebrowEn: text('hero_eyebrow_en').notNull(),
  heroEyebrowAm: text('hero_eyebrow_am').notNull(),
  heroTitleEn: text('hero_title_en').notNull(),
  heroTitleAm: text('hero_title_am').notNull(),
  heroSubtitleEn: text('hero_subtitle_en').notNull(),
  heroSubtitleAm: text('hero_subtitle_am').notNull(),
  heroTaglineEn: text('hero_tagline_en').notNull(),
  heroTaglineAm: text('hero_tagline_am').notNull(),
  announcementHeadingEn: text('announcement_heading_en').notNull(),
  announcementHeadingAm: text('announcement_heading_am').notNull(),
  featuredEventId: uuid('featured_event_id'),
  heroImageUrl: text('hero_image_url').notNull(),
  statHikesCount: text('stat_hikes_count').notNull(),
  statProgramsCount: text('stat_programs_count').notNull(),
  statWorkshopsCount: text('stat_workshops_count').notNull(),
  statFoundedYear: text('stat_founded_year').notNull(),
  clubPhone: text('club_phone').notNull(),
  clubEmail: text('club_email').notNull(),
  telegramHandle: text('telegram_handle').notNull(),
  tiktokHandle: text('tiktok_handle').notNull(),
  registrationOpen: boolean('registration_open').default(true).notNull(),
  registrationClosedMessageEn: text('registration_closed_message_en'),
  registrationClosedMessageAm: text('registration_closed_message_am'),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const classTeachers = pgTable('class_teachers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  assignedClasses: text('assigned_classes').default('[]').notNull(),
  addedBy: text('added_by'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const classroomMaterials = pgTable('classroom_materials', {
  id: uuid('id').defaultRandom().primaryKey(),
  targetClass: text('target_class').notNull(), // 'Friend' | 'Companion' | 'Explorer' | 'Ranger' | 'Voyager' | 'Guide'
  materialType: text('material_type').notNull(), // 'pdf' | 'video' | 'audio' | 'assignment' | 'note'
  titleEn: text('title_en').notNull(),
  titleAm: text('title_am').notNull(),
  descriptionEn: text('description_en'),
  descriptionAm: text('description_am'),
  mediaUrl: text('media_url'),
  fileName: text('file_name'),
  dueDate: timestamp('due_date', { withTimezone: true }),
  authorEmail: text('author_email').notNull(),
  authorName: text('author_name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const assignmentSubmissions = pgTable('assignment_submissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  materialId: uuid('material_id').notNull(),
  targetClass: text('target_class').notNull(),
  studentUid: text('student_uid').notNull(),
  studentEmail: text('student_email').notNull(),
  studentName: text('student_name').notNull(),
  responseText: text('response_text').notNull(),
  attachmentUrl: text('attachment_url'),
  attachmentName: text('attachment_name'),
  status: text('status').default('submitted').notNull(), // 'submitted' | 'reviewed' | 'completed'
  teacherFeedback: text('teacher_feedback'),
  reviewedBy: text('reviewed_by'),
  submittedAt: timestamp('submitted_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const classroomNotificationReads = pgTable(
  'classroom_notification_reads',
  {
    id: serial('id').primaryKey(),
    materialId: uuid('material_id').notNull(),
    userEmail: text('user_email').notNull(),
    readAt: timestamp('read_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
);

export const blockedActors = pgTable('blocked_actors', {
  id: serial('id').primaryKey(),
  identifierKey: text('identifier_key').notNull().unique(), // e.g. 'ip:1.2.3.4' | 'email:x@y.com' | 'uid:abc'
  identifierType: text('identifier_type').notNull(), // 'ip' | 'email' | 'uid'
  identifierValue: text('identifier_value').notNull(),
  reason: text('reason').notNull(),
  severity: text('severity').default('critical').notNull(), // 'critical' | 'high'
  detectedPath: text('detected_path'),
  userAgent: text('user_agent'),
  blockedBy: text('blocked_by').default('auto-ids').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const securityIncidents = pgTable('security_incidents', {
  id: serial('id').primaryKey(),
  ipAddress: text('ip_address'),
  email: text('email'),
  uid: text('uid'),
  attackType: text('attack_type').notNull(),
  requestPath: text('request_path').notNull(),
  requestMethod: text('request_method').notNull(),
  details: text('details'),
  autoBlocked: boolean('auto_blocked').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const announcements = pgTable('announcements', {
  id: uuid('id').defaultRandom().primaryKey(),
  kind: text('kind').default('general').notNull(), // 'event' | 'general' | 'sabbath' | 'urgent' | 'registration' | 'investiture' | 'campout' | 'custom'
  badgeEn: text('badge_en').notNull(),
  badgeAm: text('badge_am').notNull(),
  dateLabelEn: text('date_label_en'),
  dateLabelAm: text('date_label_am'),
  titleEn: text('title_en').notNull(),
  titleAm: text('title_am').notNull(),
  bodyEn: text('body_en').notNull(),
  bodyAm: text('body_am').notNull(),
  targetDate: timestamp('target_date', { withTimezone: true }),
  showCountdown: boolean('show_countdown').default(false).notNull(),
  locationEn: text('location_en'),
  locationAm: text('location_am'),
  ctaLabelEn: text('cta_label_en'),
  ctaLabelAm: text('cta_label_am'),
  ctaRoute: text('cta_route'),
  division: text('division').default('all').notNull(), // 'all' | 'pathfinder' | 'adventurer'
  isPinned: boolean('is_pinned').default(false).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdBy: text('created_by'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const mediaComments = pgTable('media_comments', {
  id: uuid('id').defaultRandom().primaryKey(),
  targetType: text('target_type').default('gallery').notNull(), // 'gallery' | 'club'
  targetId: text('target_id').notNull(),
  authorUid: text('author_uid').notNull(),
  authorEmail: text('author_email').notNull(),
  authorName: text('author_name').notNull(),
  authorRoleLabel: text('author_role_label').default('Member').notNull(),
  body: text('body').notNull(),
  isEdited: boolean('is_edited').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type UserRecord = typeof users.$inferSelect;
export type AuthorizedAdminRecord = typeof authorizedAdmins.$inferSelect;
export type EventRecord = typeof events.$inferSelect;
export type RegistrationRecord = typeof registrations.$inferSelect;
export type MemberProfileRecord = typeof memberProfiles.$inferSelect;
export type GalleryItemRecord = typeof galleryItems.$inferSelect;
export type LeaderRecord = typeof leaders.$inferSelect;
export type SiteSettingsRecord = typeof siteSettings.$inferSelect;
export type ClassTeacherRecord = typeof classTeachers.$inferSelect;
export type ClassroomMaterialRecord = typeof classroomMaterials.$inferSelect;
export type AssignmentSubmissionRecord = typeof assignmentSubmissions.$inferSelect;
export type ClassroomNotificationReadRecord =
  typeof classroomNotificationReads.$inferSelect;
export type BlockedActorRecord = typeof blockedActors.$inferSelect;
export type SecurityIncidentRecord = typeof securityIncidents.$inferSelect;
export type AnnouncementRecord = typeof announcements.$inferSelect;
export type MediaCommentRecord = typeof mediaComments.$inferSelect;

