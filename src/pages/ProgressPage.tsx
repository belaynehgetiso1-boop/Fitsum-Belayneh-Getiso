import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Compass,
  Crown,
  Eye,
  Flame,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  Lock,
  LogOut,
  Save,
  ShieldCheck,
  Trophy,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type {
  CourseProgressEntry,
  MemberProfile,
  RegistrationStatus,
  SiteSettings,
  StudyRemindersConfig,
} from '../types/models.ts';
import {
  getClassTrack,
  getNextClassTrack,
  PATHFINDER_HONORS_CATALOG,
} from '../lib/pathfinderCurriculum.ts';
import { PATHFINDER_COURSES } from '../lib/pathfinderCourses.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import {
  ADVENTURER_CLASSES,
  compressImageToWebP,
  PATHFINDER_CLASSES,
  UNIFORM_SIZES,
} from '../components/admin/AdminUtils.ts';
import { ProgressCharts } from '../components/progress/ProgressCharts.tsx';
import { CoursesPortalSection } from '../components/progress/CoursesPortalSection.tsx';
import {
  DailyBibleVerseCard,
  StudyRemindersPanel,
} from '../components/progress/DailyBibleAndReminders.tsx';
import { evaluateMemberVirtualBadges } from '../lib/virtualBadges.ts';
import { VirtualBadgesShowcase } from '../components/progress/VirtualBadgesShowcase.tsx';
import { PWAInstallButton } from '../components/PWAInstallButton.tsx';

interface LinkedRegSummary {
  id: string;
  fullName: string;
  assignedClass: string;
  status: RegistrationStatus;
  submittedAt: string;
}

interface ProgressPageProps {
  siteSettings?: SiteSettings | null;
}

const DEFAULT_REMINDERS: StudyRemindersConfig = {
  bibleEnabled: true,
  bibleTime: '06:30',
  bibleFocus: 'Morning Watch & Daily Chapter',
  bibleStreak: 0,
  lastBibleStudyDate: null,
  academicEnabled: true,
  academicTime: '17:00',
  academicSubjects: 'Mathematics, Science & Reading',
  academicStreak: 0,
  lastAcademicStudyDate: null,
  personalGoal: '',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function isPastTime(hhmm: string): boolean {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm || '');
  if (!m) return false;
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() >= Number(m[1]) * 60 + Number(m[2]);
}

export const ProgressPage: React.FC<ProgressPageProps> = ({ siteSettings }) => {
  const { locale, navigate, inspectedMemberId } = useRouter();
  const {
    user,
    loading: authLoading,
    isAdmin,
    isOwner,
    adminChecked,
    hasJoined,
    error: authError,
    signInWithGoogle,
    logout,
    getIdToken,
    refreshMemberStatus,
  } = useAuth();

  const [portalTab, setPortalTab] = useState<
    'overview' | 'courses' | 'reminders' | 'profile'
  >('overview');
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [linkedReg, setLinkedReg] = useState<LinkedRegSummary | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Personal portal state
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'am'>(
    locale,
  );
  const [completedCourses, setCompletedCourses] = useState<string[]>([]);
  const [courseQuizProgress, setCourseQuizProgress] = useState<
    Record<string, CourseProgressEntry>
  >({});
  const [studyReminders, setStudyReminders] =
    useState<StudyRemindersConfig>(DEFAULT_REMINDERS);

  // Editable personal fields
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | ''>('');
  const [assignedClass, setAssignedClass] = useState('Friend');
  const [photoUrl, setPhotoUrl] = useState('');
  const [healthNotes, setHealthNotes] = useState('');
  const [bio, setBio] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [uniformSize, setUniformSize] = useState('M');
  const [hasUniform, setHasUniform] = useState(false);
  const [completedRequirements, setCompletedRequirements] = useState<string[]>(
    [],
  );

  const [savingProfile, setSavingProfile] = useState(false);
  const [linkingReg, setLinkingReg] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isAdminInspecting = Boolean(user && isAdmin && inspectedMemberId);
  const portalLang: 'en' | 'am' = profile ? preferredLanguage : locale;
  const isAm = portalLang === 'am';

  const syncFormFromProfile = (p: MemberProfile) => {
    setFullName(p.fullName);
    setAge(p.age ? String(p.age) : '');
    setGender(p.gender || '');
    setAssignedClass(p.assignedClass || 'Friend');
    setPhotoUrl(p.photoUrl || '');
    setHealthNotes(p.healthNotes || '');
    setBio(p.bio || '');
    setParentName(p.parentName || '');
    setParentPhone(p.parentPhone || '');
    setEmergencyContact(p.emergencyContact || '');
    setUniformSize(p.uniformSize || 'M');
    setHasUniform(p.hasUniform);
    setCompletedRequirements(p.completedRequirements || []);
    setCompletedCourses(p.completedCourses || []);
    setCourseQuizProgress(p.courseQuizProgress || {});
    setPreferredLanguage(p.preferredLanguage === 'am' ? 'am' : 'en');
    setStudyReminders(p.studyReminders || DEFAULT_REMINDERS);
  };

  const loadMyProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLinkedReg(null);
      return;
    }
    if (inspectedMemberId && !adminChecked) {
      return;
    }
    if (inspectedMemberId && adminChecked && !isAdmin) {
      setProfile(null);
      setLinkedReg(null);
      setErrorMessage(
        'Only Club Admins and the Primary Owner may inspect another member’s personal portal.',
      );
      return;
    }
    setLoadingProfile(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const endpoint = isAdminInspecting
        ? `/api/admin/member-profiles/${encodeURIComponent(inspectedMemberId!)}`
        : '/api/member/profile';
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Unable to load member profile.');
        setProfile(null);
        setLinkedReg(null);
      } else {
        setProfile(data.profile);
        setLinkedReg(data.linkedRegistration || null);
        syncFormFromProfile(data.profile);
      }
    } catch {
      setErrorMessage('Network error while loading profile.');
    } finally {
      setLoadingProfile(false);
    }
  }, [
    user,
    getIdToken,
    inspectedMemberId,
    adminChecked,
    isAdmin,
    isAdminInspecting,
  ]);

  useEffect(() => {
    loadMyProfile();
  }, [loadMyProfile]);

  const patchMemberProfile = async (
    payload: Record<string, unknown>,
  ): Promise<MemberProfile | null> => {
    const token = await getIdToken();
    if (!token) return null;
    const endpoint = isAdminInspecting
      ? `/api/admin/member-profiles/${encodeURIComponent(inspectedMemberId!)}`
      : '/api/member/profile';
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMessage(data.error || 'Unable to save changes.');
      return null;
    }
    setProfile(data.profile);
    return data.profile as MemberProfile;
  };

  const handlePhotoUpload = async (file: File) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageToWebP(file);
      const updated = await patchMemberProfile({ photoUrl: compressed.dataUrl });
      if (updated) {
        setPhotoUrl(updated.photoUrl || '');
        setStatusMessage(
          isAm
            ? 'የመገለጫ ፎቶዎ ተዘምኗል።'
            : 'Profile picture updated successfully.',
        );
      }
    } catch {
      setErrorMessage('Please choose a valid JPG, PNG, or WebP image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleChangeLanguage = async (nextLang: 'en' | 'am') => {
    setPreferredLanguage(nextLang);
    setErrorMessage(null);
    const updated = await patchMemberProfile({ preferredLanguage: nextLang });
    if (updated) {
      setStatusMessage(
        nextLang === 'am'
          ? 'የግል ፖርታል ቋንቋዎ ወደ አማርኛ ተቀይሯል።'
          : 'Your personal portal language is now set to English.',
      );
    }
  };

  const handleToggleRequirement = async (reqId: string) => {
    if (!profile) return;
    const next = completedRequirements.includes(reqId)
      ? completedRequirements.filter((id) => id !== reqId)
      : [...completedRequirements, reqId];
    setCompletedRequirements(next);
    await patchMemberProfile({ completedRequirements: next });
  };

  const handleToggleCourse = async (courseId: string) => {
    if (!profile) return;
    const next = completedCourses.includes(courseId)
      ? completedCourses.filter((id) => id !== courseId)
      : [...completedCourses, courseId];
    setCompletedCourses(next);
    const updated = await patchMemberProfile({ completedCourses: next });
    if (updated) {
      setCompletedCourses(updated.completedCourses || next);
    }
  };

  const handleSaveCourseProgress = async (
    courseId: string,
    entry: CourseProgressEntry,
  ) => {
    if (!profile) return;
    const nextMap = {
      ...courseQuizProgress,
      [courseId]: entry,
    };
    setCourseQuizProgress(nextMap);
    const updated = await patchMemberProfile({ courseQuizProgress: nextMap });
    if (updated) {
      setCourseQuizProgress(updated.courseQuizProgress || nextMap);
      setCompletedCourses(updated.completedCourses || completedCourses);
    }
  };

  const handleSaveReminders = async (nextReminders: StudyRemindersConfig) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setStudyReminders(nextReminders);
    const updated = await patchMemberProfile({ studyReminders: nextReminders });
    if (updated) {
      setStudyReminders(updated.studyReminders || nextReminders);
      setStatusMessage(
        isAm
          ? 'የመጽሐፍ ቅዱስና የትምህርት ጥናት ማስታወሻዎ ተቀምጧል።'
          : 'Your Bible & academic study reminders have been saved.',
      );
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setSavingProfile(true);
    try {
      const updated = await patchMemberProfile({
        fullName: fullName.trim(),
        age: age ? Number(age) : null,
        gender: gender || null,
        assignedClass,
        preferredLanguage,
        healthNotes: healthNotes.trim() || null,
        bio: bio.trim() || null,
        parentName: parentName.trim() || null,
        parentPhone: parentPhone.trim() || null,
        emergencyContact: emergencyContact.trim() || null,
        uniformSize: uniformSize || null,
        hasUniform,
      });
      if (updated) {
        syncFormFromProfile(updated);
        setStatusMessage(
          isAm
            ? 'የግል መገለጫዎ እና የጤና መረጃዎ ተቀምጠዋል።'
            : 'Your personal profile & progress settings have been saved.',
        );
      }
    } catch {
      setErrorMessage('Network error while saving profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLinkRegistration = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setLinkingReg(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/member/link-registration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          age: age ? Number(age) : undefined,
          gender: gender || undefined,
          assignedClass,
          parentName: parentName.trim(),
          parentPhone: parentPhone.trim(),
          emergencyContact: emergencyContact.trim(),
          uniformSize,
          hasUniform,
          healthNotes: healthNotes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(
          data.error ||
            'Please fill in your Age, Gender, Parent Name, and Parent Phone under Private Profile before submitting registration.',
        );
      } else {
        setProfile(data.profile);
        setLinkedReg(data.linkedRegistration);
        await refreshMemberStatus();
        setStatusMessage(
          isAm
            ? 'የክለብ ምዝገባዎ ከመገለጫዎ ጋር ተያይዞ ለአመራሮች ተልኳል።'
            : 'Your club registration has been submitted and linked to your profile for leadership review.',
        );
      }
    } catch {
      setErrorMessage('Network error while submitting registration.');
    } finally {
      setLinkingReg(false);
    }
  };

  const currentTrack = useMemo(
    () => getClassTrack(profile?.assignedClass || assignedClass),
    [profile?.assignedClass, assignedClass],
  );
  const nextTrack = useMemo(
    () => getNextClassTrack(profile?.assignedClass || assignedClass),
    [profile?.assignedClass, assignedClass],
  );

  const classCompletionPct = useMemo(() => {
    const total = currentTrack.requirements.length || 1;
    const done = currentTrack.requirements.filter((r) =>
      completedRequirements.includes(r.id),
    ).length;
    return Math.round((done / total) * 100);
  }, [currentTrack, completedRequirements]);

  const coursesCompletionCount = useMemo(() => {
    const valid = new Set(PATHFINDER_COURSES.map((c) => c.id));
    return completedCourses.filter((id) => valid.has(id)).length;
  }, [completedCourses]);

  const liveProfileForBadges = useMemo<MemberProfile | null>(() => {
    if (!profile) return null;
    return {
      ...profile,
      assignedClass,
      completedRequirements,
      completedCourses,
      studyReminders,
    };
  }, [
    profile,
    assignedClass,
    completedRequirements,
    completedCourses,
    studyReminders,
  ]);

  const virtualBadgesSummary = useMemo(() => {
    if (!liveProfileForBadges) return { earned: 0, total: 7 };
    const evaluated = evaluateMemberVirtualBadges(liveProfileForBadges);
    return {
      earned: evaluated.filter((b) => b.earned).length,
      total: evaluated.length,
    };
  }, [liveProfileForBadges]);

  const todayIso = getTodayIso();
  const hasDueStudyReminder =
    Boolean(profile) &&
    ((studyReminders.bibleEnabled &&
      studyReminders.lastBibleStudyDate !== todayIso &&
      isPastTime(studyReminders.bibleTime)) ||
      (studyReminders.academicEnabled &&
        studyReminders.lastAcademicStudyDate !== todayIso &&
        isPastTime(studyReminders.academicTime)));

  const isAlreadyJoined = Boolean(linkedReg || hasJoined);

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      {/* Header Banner */}
      <section className="bg-[#0F172A] text-white py-10 sm:py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-amber-400">
              {isAdminInspecting
                ? isOwner
                  ? 'Primary Owner Monitoring Mode · Full Member Portal Access'
                  : 'Admin Monitoring Mode · Member Progress Inspection'
                : isAm
                  ? 'የሜኖራ ጎዳና ፈላጊ ክለብ · የግል አባላት ፖርታል (ምስጢራዊ)'
                  : 'Menorah Pathfinder Club · Strictly Private Member Portal'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {isAdminInspecting && profile
                ? isAm
                  ? `${profile.fullName} — የግል ፖርታል`
                  : `${profile.fullName} — Member Portal`
                : isAm
                  ? 'የእኔ የጎዳና ፈላጊ ሂደት'
                  : 'My Pathfinder Progress'}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {isAdminInspecting && profile
                ? isAm
                  ? 'የአባሉን የዕድገት ግራፎች፣ ኮርሶች፣ ባጆች እና የግል መረጃ በአመራር እይታ እየተከታተሉ ነው።'
                  : 'Monitoring this member’s personal progress charts, milestones, completed courses, reminders, and private record.'
                : isAm
                  ? 'የእርስዎ መረጃ ለእርስዎ እና ለክለቡ አመራሮች ብቻ የሚታይ ነው — የዕድገት ግራፎች፣ ዕለታዊ ጥቅስ፣ ኮርሶች እና የጥናት ማስታወሻዎች።'
                  : 'Your profile, progress charts, health record, daily Bible verse, courses, and study reminders stay strictly private to you and Club Admins.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton variant="navbar" />
            {user && (
              <>
                <div className="text-right">
                  <div className="text-xs font-bold text-white">
                    {profile?.fullName || user.displayName}
                  </div>
                  <div className="text-[11px] font-mono-tabular text-slate-400">
                    {user.email}
                  </div>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isAm ? 'የአመራር አስተዳደር' : 'Admin Roster'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-700 rounded-lg text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isAm ? 'ውጣ' : 'Sign Out'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {isAdminInspecting && profile && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0F172A] text-amber-400 flex items-center justify-center shrink-0">
                  {isOwner ? (
                    <Crown className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                    {isOwner
                      ? 'Primary Owner Monitoring Mode'
                      : 'Admin Monitoring Mode'}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[#0F172A]">
                    Viewing {profile.fullName} ({profile.email}) ·{' '}
                    {profile.assignedClass}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {isAm ? 'ወደ አመራር ዝርዝር ተመለስ' : 'Back to Admin Roster'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('progress')}
                  className="px-3.5 py-2 text-xs font-bold border border-amber-400 bg-white text-[#0F172A] rounded-lg hover:bg-amber-100 cursor-pointer"
                >
                  {isAm ? 'የራሴ ፖርታል' : 'My Own Portal'}
                </button>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {errorMessage}
            </div>
          )}
          {statusMessage && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              {statusMessage}
            </div>
          )}

          {authLoading || loadingProfile ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {isAm
                ? 'የግል ፖርታልዎ በመጫን ላይ ነው...'
                : 'Loading your private Pathfinder portal...'}
            </div>
          ) : !user ? (
            <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
              <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-[#B45309] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#0F172A]">
                  {locale === 'am'
                    ? 'የግል የጎዳና ፈላጊ ፖርታልዎን ይክፈቱ'
                    : 'Sign In to Open Your Private Pathfinder Portal'}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {locale === 'am'
                    ? 'የአባላት መረጃ በሙሉ በምስጢር ይጠበቃል፤ በGoogle ኢሜይልዎ ሲገቡ ለእርስዎ ብቻ የሚታየው የግል ፖርታልዎ ይከፈታል።'
                    : 'Every member record is private to the member and Club Admins only. Sign in with your Google email to view your own progress charts, daily Bible verse, courses, and health details.'}
                </p>
              </div>
              {authError && <p className="text-xs text-red-600">{authError}</p>}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="px-6 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  {locale === 'am'
                    ? 'በGoogle ኢሜይል ይግቡ'
                    : 'Sign in with Google Email'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('courses')}
                  className="inline-flex items-center gap-1.5 px-5 py-3 text-sm font-semibold border border-slate-300 bg-white text-[#0F172A] rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#B45309]" />
                  <span>
                    {locale === 'am' ? 'ኮርሶችን ተማር' : 'Browse Courses'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            profile && (
              <div className="space-y-6">
                {/* ATTRACTIVE PRIVATE PORTAL HERO WITH TOP-RIGHT CORNER PROFILE PHOTO */}
                <div className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white border border-slate-800 rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-6">
                    {/* Left Side: Personalized Greeting, Track, Streaks & Language Preference */}
                    <div className="space-y-4 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="px-2.5 py-1 text-xs font-extrabold text-white rounded-md"
                          style={{ backgroundColor: currentTrack.colorHex }}
                        >
                          {isAm ? currentTrack.nameAm : currentTrack.id}
                        </span>
                        <span className="px-2.5 py-1 text-xs font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30 rounded-md">
                          {profile.classStatus}
                        </span>
                        {linkedReg ? (
                          <span
                            className={`px-2.5 py-1 text-xs font-bold rounded-md border ${
                              linkedReg.status === 'approved'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                                : linkedReg.status === 'declined'
                                  ? 'bg-red-500/20 text-red-300 border-red-400/40'
                                  : 'bg-slate-800 text-slate-200 border-slate-600'
                            }`}
                          >
                            {linkedReg.status === 'approved'
                              ? isAm
                                ? 'የተረጋገጠ አባል'
                                : 'Confirmed Member'
                              : linkedReg.status === 'declined'
                                ? 'Registration Declined'
                                : isAm
                                  ? 'ምዝገባ በመታየት ላይ'
                                  : 'Pending Review'}
                          </span>
                        ) : !isAdminInspecting && hasJoined ? (
                          <span className="px-2.5 py-1 text-xs font-bold rounded-md border bg-emerald-500/20 text-emerald-300 border-emerald-400/40">
                            {isAm ? 'የክለብ አባል' : 'Registered Member'}
                          </span>
                        ) : null}
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-amber-400 inline-flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          <span>
                            {isAm
                              ? 'የግል የጎዳና ፈላጊ ፖርታል · ለእርስዎ እና ለአመራሮች ብቻ'
                              : 'Private Member Space · Accessible Only to Member & Club Admins'}
                          </span>
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                          {isAdminInspecting
                            ? profile.fullName
                            : isAm
                              ? `ሰላም፣ ${profile.fullName}`
                              : `Welcome, ${profile.fullName}`}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                          {isAm ? currentTrack.focusAm : currentTrack.focusEn}
                        </p>
                        {profile.bio && (
                          <p className="text-xs text-amber-200/90 italic leading-relaxed max-w-2xl pt-0.5">
                            “{profile.bio}”
                          </p>
                        )}
                      </div>

                      {/* Quick Metric Strip & Individual Portal Language Switcher */}
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/70 border border-slate-700 text-xs font-mono-tabular">
                          <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>
                            {classCompletionPct}% {isAm ? 'ክፍል' : 'Class'}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/70 border border-slate-700 text-xs font-mono-tabular">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          <span>
                            {profile.earnedHonors.length}{' '}
                            {isAm ? 'ባጆች' : 'Honors'}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/70 border border-slate-700 text-xs font-mono-tabular">
                          <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                          <span>
                            {coursesCompletionCount}/{PATHFINDER_COURSES.length}{' '}
                            {isAm ? 'ኮርሶች' : 'Courses'}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/70 border border-slate-700 text-xs font-mono-tabular">
                          <Trophy className="w-3.5 h-3.5 text-amber-300" />
                          <span>
                            {virtualBadgesSummary.earned}/
                            {virtualBadgesSummary.total}{' '}
                            {isAm ? 'ምዕራፎች' : 'Milestones'}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/70 border border-slate-700 text-xs font-mono-tabular">
                          <Flame className="w-3.5 h-3.5 text-orange-400" />
                          <span>
                            {studyReminders.bibleStreak}d Bible ·{' '}
                            {studyReminders.academicStreak}d Study
                          </span>
                        </div>

                        {/* Individual User Portal Language Preference Toggle */}
                        <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg p-1 ml-auto sm:ml-0">
                          <span className="text-[11px] text-slate-400 px-1.5 font-semibold">
                            {isAm ? 'ቋንቋ:' : 'Portal:'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleChangeLanguage('en')}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded cursor-pointer ${
                              preferredLanguage === 'en'
                                ? 'bg-[#F59E0B] text-[#0F172A]'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            English
                          </button>
                          <button
                            type="button"
                            onClick={() => handleChangeLanguage('am')}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded cursor-pointer ${
                              preferredLanguage === 'am'
                                ? 'bg-[#F59E0B] text-[#0F172A]'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            አማርኛ
                          </button>
                        </div>
                      </div>

                      {!isAdminInspecting &&
                        !isAlreadyJoined &&
                        siteSettings?.registrationOpen !== false && (
                          <div className="pt-1">
                            <button
                              type="button"
                              disabled={linkingReg}
                              onClick={handleLinkRegistration}
                              className="inline-flex items-center gap-2 py-2 px-4 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                            >
                              {linkingReg
                                ? 'Submitting...'
                                : isAm
                                  ? 'ይፋዊ የክለብ ምዝገባ ከመገለጫዬ ጋር አያይዝ'
                                  : 'Submit & Link Club Registration'}
                            </button>
                          </div>
                        )}
                    </div>

                    {/* TOP-RIGHT CORNER MEMBER PORTRAIT CARD */}
                    <div className="shrink-0 flex sm:flex-col items-center sm:items-end gap-3 self-end sm:self-start">
                      <div className="relative">
                        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-slate-900 border-2 border-amber-400 shadow-xl flex items-center justify-center text-white text-3xl font-extrabold">
                          {photoUrl ? (
                            <SafeImage
                              src={photoUrl}
                              alt={profile.fullName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{getInitials(profile.fullName)}</span>
                          )}
                        </div>
                        <span className="mt-2 block text-center text-[11px] font-mono-tabular text-slate-300">
                          {profile.hasUniform
                            ? isAm
                              ? 'ዩኒፎርም ✓'
                              : `Uniform ${profile.uniformSize || ''}`
                            : isAm
                              ? 'ዩኒፎርም በመጠባበቅ'
                              : 'Uniform Pending'}
                        </span>
                      </div>
                      <label
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-bold bg-slate-800 border border-slate-600 rounded-lg text-white hover:bg-slate-700 cursor-pointer"
                        title="Upload profile picture"
                      >
                        <Upload className="w-3.5 h-3.5 text-amber-400" />
                        <span>
                          {uploadingPhoto
                            ? '...'
                            : isAm
                              ? 'ፎቶ ቀይር'
                              : 'Change Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handlePhotoUpload(f);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Active Study Reminder Alert Strip */}
                {hasDueStudyReminder && portalTab !== 'reminders' && (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#0F172A]">
                      <Bell className="w-4 h-4 text-[#B45309] shrink-0" />
                      <span>
                        {isAm
                          ? 'የዛሬው የመጽሐፍ ቅዱስ ወይም የትምህርት ጥናት ሰዓትዎ ደርሷል!'
                          : 'You have an active Bible or Academic study reminder waiting for today.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPortalTab('reminders')}
                      className="px-3.5 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      {isAm ? 'ማስታወሻውን ክፈት' : 'Open Study Reminders'}
                    </button>
                  </div>
                )}

                {/* Inner Private Portal Sub-Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 p-1.5 rounded-xl">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        {
                          id: 'overview',
                          icon: LayoutDashboard,
                          en: 'Overview & Progress Charts',
                          am: 'አጠቃላይ እይታ እና ግራፎች',
                        },
                        {
                          id: 'courses',
                          icon: Compass,
                          en: `Courses & Quizzes (${coursesCompletionCount}/${PATHFINDER_COURSES.length})`,
                          am: `ኮርሶች እና ፈተናዎች (${coursesCompletionCount}/${PATHFINDER_COURSES.length})`,
                        },
                        {
                          id: 'reminders',
                          icon: GraduationCap,
                          en: 'Bible & Academic Reminders',
                          am: 'የመጽሐፍ ቅዱስና ትምህርት ማስታወሻ',
                        },
                        {
                          id: 'profile',
                          icon: Lock,
                          en: 'Private Profile & Health',
                          am: 'የግል መረጃ እና ጤና',
                        },
                      ] as const
                    ).map((tab) => {
                      const Icon = tab.icon;
                      const active = portalTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPortalTab(tab.id)}
                          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#F59E0B] text-[#0F172A]'
                              : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{isAm ? tab.am : tab.en}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('courses')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#B45309] hover:text-[#0F172A] cursor-pointer"
                  >
                    <span>
                      {isAm ? 'ራሱን የቻለ የኮርስ ገጽ' : 'Full Courses Portal'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* SUB-TAB 1: OVERVIEW + DAILY VERSE + VIRTUAL BADGES + RECHARTS + REQUIREMENTS & HONORS */}
                {portalTab === 'overview' && (
                  <div className="space-y-8">
                    <DailyBibleVerseCard
                      lang={portalLang}
                      memberName={profile.fullName}
                      onChangeLang={handleChangeLanguage}
                    />

                    {liveProfileForBadges && (
                      <VirtualBadgesShowcase
                        profile={liveProfileForBadges}
                        lang={portalLang}
                      />
                    )}

                    {/* Recharts Analytics (Private to Signed-In Owner & Admin Only) */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-base font-bold text-[#0F172A]">
                            {isAm
                              ? 'የግል የዕድገት መለኪያ ግራፎች'
                              : 'Personal Completion Analytics'}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {isAm
                              ? 'ለእርስዎ እና ለአመራሮች ብቻ የሚታይ — የባጅ ዘርፎች እና የክፍል መስፈርቶች።'
                              : 'Private breakdown of your Honor Categories and Class Requirements — visible only to you and Club Admins.'}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <Lock className="w-3.5 h-3.5 text-[#B45309]" />
                          {isAm ? 'የግል እይታ' : 'Private View'}
                        </span>
                      </div>

                      <ProgressCharts
                        assignedClass={profile.assignedClass}
                        earnedHonors={profile.earnedHonors}
                        completedRequirements={completedRequirements}
                        completedCourses={completedCourses}
                        lang={portalLang}
                      />
                    </div>

                    {/* Requirements + Earned Honors Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Upcoming & Completed Requirements */}
                      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <ClipboardCheck className="w-5 h-5 text-[#B45309]" />
                            <div>
                              <h3 className="text-base font-bold text-[#0F172A]">
                                {isAm
                                  ? `${currentTrack.nameAm} — መስፈርቶች`
                                  : `${currentTrack.id} Class Requirements`}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {isAm
                                  ? 'ያጠናቀቁትን እና ቀጣይ የሚጠበቅብዎትን መስፈርቶች ይከታተሉ።'
                                  : 'Check off milestones as you prepare for club investiture review.'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <ul className="divide-y divide-slate-100">
                          {currentTrack.requirements.map((req) => {
                            const done = completedRequirements.includes(req.id);
                            return (
                              <li
                                key={req.id}
                                className="py-3 first:pt-0 last:pb-0"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleRequirement(req.id)
                                  }
                                  className="w-full flex items-start gap-3 text-left group cursor-pointer"
                                >
                                  {done ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-slate-300 group-hover:text-[#F59E0B] shrink-0 mt-0.5" />
                                  )}
                                  <div className="flex-1 space-y-0.5">
                                    <div
                                      className={`text-sm font-medium ${
                                        done
                                          ? 'text-slate-500 line-through'
                                          : 'text-[#0F172A]'
                                      }`}
                                    >
                                      {isAm ? req.titleAm : req.titleEn}
                                    </div>
                                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                                      {req.pillar} ·{' '}
                                      {done
                                        ? isAm
                                          ? 'ተጠናቋል'
                                          : 'Completed'
                                        : isAm
                                          ? 'ቀጣይ መስፈርት'
                                          : 'Upcoming'}
                                    </span>
                                  </div>
                                </button>
                              </li>
                            );
                          })}
                        </ul>

                        {nextTrack && (
                          <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4 space-y-1.5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              {isAm ? 'ቀጣይ የክፍል ደረጃ' : 'Next Class Horizon'}
                            </p>
                            <div className="text-sm font-bold text-[#0F172A]">
                              {isAm ? nextTrack.nameAm : nextTrack.id} (
                              {isAm ? 'ዕድሜ' : 'Age'} {nextTrack.ageRange})
                            </div>
                            <p className="text-xs text-slate-600">
                              {isAm ? nextTrack.focusAm : nextTrack.focusEn}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Earned Honors */}
                      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5 h-fit">
                        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                          <Award className="w-5 h-5 text-[#B45309]" />
                          <div>
                            <h3 className="text-base font-bold text-[#0F172A]">
                              {isAm ? 'ያገኙት የክህሎት ባጆች' : 'Earned Honors'}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {isAm
                                ? 'በክለብ አመራሮች የተረጋገጡ የክህሎት ባጆች።'
                                : 'Verified by club counselors and leadership.'}
                            </p>
                          </div>
                        </div>

                        {profile.earnedHonors.length === 0 ? (
                          <div className="p-5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-600 leading-relaxed">
                            {isAm
                              ? 'እስካሁን የተመዘገበ የክህሎት ባጅ የለም። በሰንበትና በካምፕ ሥልጠናዎች ሲያጠናቅቁ አመራሮች እዚህ ይጨምሩልዎታል።'
                              : 'No earned honors recorded yet. Complete practical workshops and camp skills with your counselors to earn embroidered patches.'}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {profile.earnedHonors.map((honor) => (
                              <div
                                key={honor}
                                className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-amber-50/70 border border-amber-200 text-xs font-bold text-[#0F172A]"
                              >
                                <Award className="w-4 h-4 text-[#B45309] shrink-0" />
                                <span>{honor}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <p className="text-xs font-semibold text-slate-500">
                            {isAm
                              ? 'ሊማሯቸው የሚችሉ ባጆች'
                              : 'Available Club Honors'}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {PATHFINDER_HONORS_CATALOG.filter(
                              (h) => !profile.earnedHonors.includes(h),
                            )
                              .slice(0, 10)
                              .map((h) => (
                                <span
                                  key={h}
                                  className="px-2 py-1 text-[11px] bg-[#F8FAFC] border border-slate-200 rounded-md text-slate-600"
                                >
                                  {h}
                                </span>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 2: SPECIALIZED 22-PAGE COURSES & QUIZZES */}
                {portalTab === 'courses' && (
                  <CoursesPortalSection
                    lang={portalLang}
                    completedCourses={completedCourses}
                    onToggleCourse={handleToggleCourse}
                    courseQuizProgress={courseQuizProgress}
                    onSaveCourseProgress={handleSaveCourseProgress}
                    canPersist={Boolean(user)}
                  />
                )}

                {/* SUB-TAB 3: ACADEMIC & BIBLE STUDY REMINDERS */}
                {portalTab === 'reminders' && (
                  <StudyRemindersPanel
                    lang={portalLang}
                    reminders={studyReminders}
                    onSaveReminders={handleSaveReminders}
                  />
                )}

                {/* SUB-TAB 4: PRIVATE PROFILE & HEALTH RECORD (OWNER + ADMIN ONLY) */}
                {portalTab === 'profile' && (
                  <form
                    onSubmit={handleSaveProfile}
                    className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div className="flex items-start gap-3">
                        <Lock className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-base font-bold text-[#0F172A]">
                            {isAm
                              ? 'የግል መረጃ፣ ጤና እና የወላጅ አድራሻ (ለእርስዎ እና ለአመራሮች ብቻ)'
                              : 'Private Profile & Health Record (Owner & Club Admins Only)'}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {isAm
                              ? 'ሙሉ መረጃዎ በጥብቅ ምስጢር ተጠብቆ ለእርስዎና ለተፈቀደላቸው የክለብ አመራሮች ብቻ ይታያል።'
                              : 'All personal details, health notes, contacts, and study records are kept strictly private and visible only to you and authorized Club Admins.'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>
                          {savingProfile
                            ? isAm
                              ? 'በማስቀመጥ ላይ...'
                              : 'Saving...'
                            : isAdminInspecting
                              ? isAm
                                ? 'የአባሉን መገለጫ አስቀምጥ'
                                : 'Save Member Profile'
                              : isAm
                                ? 'መገለጫዬን አስቀምጥ'
                                : 'Save My Profile'}
                        </span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <label className="sm:col-span-2 block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm ? 'ሙሉ ስም *' : 'Full Name *'}
                        </span>
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm ? 'ዕድሜ' : 'Age'}
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-tabular"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm ? 'ጾታ' : 'Gender'}
                        </span>
                        <select
                          value={gender}
                          onChange={(e) =>
                            setGender(
                              e.target.value === 'Male' ||
                                e.target.value === 'Female'
                                ? e.target.value
                                : '',
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                        >
                          <option value="">Select...</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm ? 'የክለብ ክፍል' : 'Club Class'}
                        </span>
                        <select
                          value={assignedClass}
                          onChange={(e) => setAssignedClass(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
                        >
                          <optgroup label="Pathfinder Classes (Ages 10–15+)">
                            {PATHFINDER_CLASSES.map((cls) => (
                              <option key={cls} value={cls}>
                                {cls}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Adventurer Classes (Ages 4–9)">
                            {ADVENTURER_CLASSES.map((cls) => (
                              <option key={cls} value={cls}>
                                {cls}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm ? 'የዩኒፎርም መጠን' : 'Uniform Size'}
                        </span>
                        <select
                          value={uniformSize}
                          onChange={(e) => setUniformSize(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                        >
                          {UNIFORM_SIZES.map((sz) => (
                            <option key={sz} value={sz}>
                              {sz}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm ? 'የወላጅ ስም' : 'Parent / Guardian Name'}
                        </span>
                        <input
                          type="text"
                          value={parentName}
                          onChange={(e) => setParentName(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm ? 'የወላጅ ስልክ' : 'Parent Phone'}
                        </span>
                        <input
                          type="tel"
                          placeholder="+251 9..."
                          value={parentPhone}
                          onChange={(e) => setParentPhone(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                        />
                      </label>

                      <label className="sm:col-span-2 block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm ? 'ተጨማሪ የአደጋ ጊዜ ስልክ' : 'Emergency Contact'}
                        </span>
                        <input
                          type="tel"
                          placeholder="+251 9..."
                          value={emergencyContact}
                          onChange={(e) => setEmergencyContact(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                        />
                      </label>

                      <label className="sm:col-span-2 flex items-center gap-2 pt-4 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasUniform}
                          onChange={(e) => setHasUniform(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 text-[#0F172A]"
                        />
                        <span className="text-xs font-semibold text-slate-700">
                          {isAm
                            ? 'የጎዳና ፈላጊ ዩኒፎርም / ስካርፍ አለኝ'
                            : 'I already have an official uniform / scarf'}
                        </span>
                      </label>
                    </div>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        {isAm
                          ? 'አጭር የግል ታሪክ (Bio)'
                          : 'Short Bio / Personal Introduction'}
                      </span>
                      <textarea
                        rows={2}
                        maxLength={800}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder={
                          isAm
                            ? 'ስለ እምነት ጉዞዎ፣ ስለሚወዱት የክህሎት ዘርፍ እና ግቦችዎ አጭር ማስታወሻ ይጻፉ።'
                            : 'Share your faith journey, favorite Pathfinder/Adventurer skills, and personal goals.'
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <HeartPulse className="w-4 h-4 text-[#DC2626]" />
                        <span>
                          {isAm
                            ? 'የጤና፣ አለርጂና ምግብ ማስታወሻ (ምስጢራዊ)'
                            : 'Health, Allergy & Medical Notes (Private)'}
                        </span>
                      </span>
                      <textarea
                        rows={2}
                        value={healthNotes}
                        onChange={(e) => setHealthNotes(e.target.value)}
                        placeholder={
                          isAm
                            ? 'አለርጂ ወይም ልዩ የጤና ሁኔታ ካለ ይጻፉ፤ ከሌለ «የለም» ይበሉ።'
                            : 'List any allergies, asthma, medications, or write "None".'
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </label>
                  </form>
                )}
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
};
