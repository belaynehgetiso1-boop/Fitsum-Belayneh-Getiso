export type ClubDivision = 'pathfinder' | 'adventurer';

export type EventDivision = 'pathfinder' | 'adventurer' | 'both';

export type EventCategory =
  | 'campout'
  | 'hike'
  | 'workshop'
  | 'sabbath'
  | 'outreach';

export type GalleryCategory =
  | EventCategory
  | 'investiture'
  | 'family-camp'
  | 'crafts-awards';

export interface ClubEvent {
  id: string;
  titleEn: string;
  titleAm: string;
  descriptionEn: string | null;
  descriptionAm: string | null;
  eventDate: string;
  ethiopianDateLabel: string;
  locationEn: string | null;
  locationAm: string | null;
  category: EventCategory;
  division: EventDivision;
  coverImageUrl: string | null;
  createdAt: string;
}

export type RegistrationStatus = 'pending' | 'approved' | 'declined';

export interface MemberRegistration {
  id: string;
  email: string | null;
  fullName: string;
  age: number;
  gender: 'Male' | 'Female';
  assignedClass: string;
  division: ClubDivision;
  parentName: string;
  parentPhone: string;
  emergencyContact: string | null;
  uniformSize: string | null;
  medicalNotes: string | null;
  bio?: string | null;
  pledgeConfirmed?: boolean;
  verificationScore?: number | null;
  hasUniform: boolean;
  status: RegistrationStatus;
  adminNotes: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  submittedAt: string;
}

export type ClassStatus =
  | 'In Progress'
  | 'Ready for Investiture'
  | 'Invested'
  | 'Paused';

export interface StudyRemindersConfig {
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

export interface CourseProgressEntry {
  lastPage: number;
  completedPages: number[];
  bestScore: number;
  totalQuestions: number;
  passed: boolean;
  attempts: number;
  lastAttemptAt: string | null;
}

export interface MemberProfile {
  id: string;
  uid: string;
  email: string;
  registrationId: string | null;
  fullName: string;
  age: number | null;
  gender: 'Male' | 'Female' | null;
  photoUrl: string | null;
  assignedClass: string;
  classStatus: ClassStatus;
  earnedHonors: string[];
  completedRequirements: string[];
  completedCourses: string[];
  courseQuizProgress: Record<string, CourseProgressEntry>;
  preferredLanguage: 'en' | 'am';
  studyReminders: StudyRemindersConfig;
  healthNotes: string | null;
  bio?: string | null;
  parentName: string | null;
  parentPhone: string | null;
  emergencyContact: string | null;
  uniformSize: string | null;
  hasUniform: boolean;
  isPublicInDirectory: boolean;
  adminNotes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicMemberProgressCard {
  id: string;
  fullName: string;
  photoUrl: string | null;
  assignedClass: string;
  classStatus: ClassStatus;
  earnedHonors: string[];
  completedRequirements: string[];
  hasUniform: boolean;
}

export interface GalleryItem {
  id: string;
  captionEn: string;
  captionAm: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  eventYearEc: string;
  category: GalleryCategory;
  division: ClubDivision;
  createdAt: string;
}

export interface LeaderEntry {
  id: string;
  leaderType: 'current' | 'historical';
  roleOrTermEn: string;
  roleOrTermAm: string;
  nameEn: string;
  nameAm: string;
  phoneDisplay: string;
  noteEn: string | null;
  noteAm: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface SiteSettings {
  id: number;
  settingKey: string;
  heroEyebrowEn: string;
  heroEyebrowAm: string;
  heroTitleEn: string;
  heroTitleAm: string;
  heroSubtitleEn: string;
  heroSubtitleAm: string;
  heroTaglineEn: string;
  heroTaglineAm: string;
  announcementHeadingEn: string;
  announcementHeadingAm: string;
  featuredEventId: string | null;
  heroImageUrl: string;
  statHikesCount: string;
  statProgramsCount: string;
  statWorkshopsCount: string;
  statFoundedYear: string;
  clubPhone: string;
  clubEmail: string;
  telegramHandle: string;
  tiktokHandle: string;
  registrationOpen: boolean;
  registrationClosedMessageEn: string | null;
  registrationClosedMessageAm: string | null;
  updatedAt: string;
}

export interface AuthorizedAdminEntry {
  id: number;
  email: string;
  roleLabel: string;
  addedBy: string | null;
  createdAt: string;
}

export type PathfinderClassName =
  | 'Friend'
  | 'Companion'
  | 'Explorer'
  | 'Ranger'
  | 'Voyager'
  | 'Guide';

export type ClassroomMaterialType =
  | 'pdf'
  | 'video'
  | 'audio'
  | 'assignment'
  | 'note';

export interface ClassTeacherEntry {
  id: number;
  email: string;
  fullName: string;
  assignedClasses: PathfinderClassName[];
  addedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClassroomMaterial {
  id: string;
  targetClass: PathfinderClassName;
  materialType: ClassroomMaterialType;
  titleEn: string;
  titleAm: string;
  descriptionEn: string | null;
  descriptionAm: string | null;
  mediaUrl: string | null;
  fileName: string | null;
  dueDate: string | null;
  authorEmail: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentSubmission {
  id: string;
  materialId: string;
  targetClass: PathfinderClassName;
  studentUid: string;
  studentEmail: string;
  studentName: string;
  responseText: string;
  attachmentUrl: string | null;
  attachmentName: string | null;
  status: 'submitted' | 'reviewed' | 'completed';
  teacherFeedback: string | null;
  reviewedBy: string | null;
  submittedAt: string;
  updatedAt: string;
}

export interface ClassRosterStudent {
  id: string;
  fullName: string;
  email: string | null;
  age: number;
  assignedClass: string;
  classStatus?: string;
}

export interface ClassroomNotification {
  materialId: string;
  targetClass: PathfinderClassName;
  materialType: ClassroomMaterialType;
  titleEn: string;
  titleAm: string;
  authorName: string;
  createdAt: string;
  isRead: boolean;
}

export interface BlockedActor {
  id: number;
  identifierKey: string;
  identifierType: 'ip' | 'email' | 'uid';
  identifierValue: string;
  reason: string;
  severity: 'critical' | 'high';
  detectedPath: string | null;
  userAgent: string | null;
  blockedBy: string;
  createdAt: string;
}

export interface SecurityIncident {
  id: number;
  ipAddress: string | null;
  email: string | null;
  uid: string | null;
  attackType: string;
  requestPath: string;
  requestMethod: string;
  details: string | null;
  autoBlocked: boolean;
  createdAt: string;
}

export type AnnouncementKind =
  | 'event'
  | 'general'
  | 'sabbath'
  | 'urgent'
  | 'registration'
  | 'investiture'
  | 'campout'
  | 'custom';

export type AnnouncementDivision = 'all' | 'pathfinder' | 'adventurer';

export interface ClubAnnouncement {
  id: string;
  kind: AnnouncementKind;
  badgeEn: string;
  badgeAm: string;
  dateLabelEn: string | null;
  dateLabelAm: string | null;
  titleEn: string;
  titleAm: string;
  bodyEn: string;
  bodyAm: string;
  targetDate: string | null;
  showCountdown: boolean;
  locationEn: string | null;
  locationAm: string | null;
  ctaLabelEn: string | null;
  ctaLabelAm: string | null;
  ctaRoute: string | null;
  division: AnnouncementDivision;
  isPinned: boolean;
  isActive: boolean;
  sortOrder: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaComment {
  id: string;
  targetType: 'gallery' | 'club';
  targetId: string;
  authorName: string;
  authorRoleLabel: string;
  body: string;
  isEdited: boolean;
  canEdit: boolean;
  canDelete: boolean;
  createdAt: string;
  updatedAt: string;
}

