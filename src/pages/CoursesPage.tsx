import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Award, BookOpen, Compass, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { PATHFINDER_COURSES } from '../lib/pathfinderCourses.ts';
import { PATHFINDER_DOWNLOADS } from '../lib/pathfinderDownloads.ts';
import type { CourseProgressEntry, MemberProfile } from '../types/models.ts';
import { CoursesPortalSection } from '../components/progress/CoursesPortalSection.tsx';
import { ResourceDownloadsSection } from '../components/courses/ResourceDownloadsSection.tsx';

export const CoursesPage: React.FC = () => {
  const { locale, navigate } = useRouter();
  const { user, signInWithGoogle, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'courses' | 'downloads'>('courses');

  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [completedCourses, setCompletedCourses] = useState<string[]>([]);
  const [courseQuizProgress, setCourseQuizProgress] = useState<
    Record<string, CourseProgressEntry>
  >({});
  const [portalLang, setPortalLang] = useState<'en' | 'am'>(locale);

  useEffect(() => {
    setPortalLang(locale);
  }, [locale]);

  const loadMemberCourses = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setCompletedCourses([]);
      setCourseQuizProgress({});
      return;
    }
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/member/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const p = data.profile as MemberProfile;
        setProfile(p);
        setCompletedCourses(p.completedCourses || []);
        setCourseQuizProgress(p.courseQuizProgress || {});
        if (p.preferredLanguage === 'am' || p.preferredLanguage === 'en') {
          setPortalLang(p.preferredLanguage);
        }
      }
    } catch (err) {
      console.error('Failed to load member course progress:', err);
    }
  }, [user, getIdToken]);

  useEffect(() => {
    loadMemberCourses();
  }, [loadMemberCourses]);

  const handleToggleCourse = async (courseId: string) => {
    if (!user) return;
    const next = completedCourses.includes(courseId)
      ? completedCourses.filter((id) => id !== courseId)
      : [...completedCourses, courseId];
    setCompletedCourses(next);

    const token = await getIdToken();
    if (!token) return;
    const res = await fetch('/api/member/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ completedCourses: next }),
    });
    if (res.ok) {
      const data = await res.json();
      setCompletedCourses(data.profile?.completedCourses || next);
    }
  };

  const handleSaveCourseProgress = async (
    courseId: string,
    entry: CourseProgressEntry,
  ) => {
    const nextMap = {
      ...courseQuizProgress,
      [courseId]: entry,
    };
    setCourseQuizProgress(nextMap);

    if (!user) return;
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch('/api/member/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ courseQuizProgress: nextMap }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.profile) {
        setProfile(data.profile);
        setCompletedCourses(data.profile.completedCourses || completedCourses);
        setCourseQuizProgress(data.profile.courseQuizProgress || nextMap);
      }
    }
  };

  const isAm = portalLang === 'am';
  const totalPagesCount = PATHFINDER_COURSES.reduce(
    (sum, c) => sum + c.pages.length,
    0,
  );
  const quizzesPassedCount = Object.values(courseQuizProgress).filter(
    (e) => e.passed,
  ).length;

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      <section className="bg-[#0F172A] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Compass className="w-4 h-4" />
              <span>
                {isAm
                  ? 'የሜኖራ ጎዳና ፈላጊ ራሱን የቻለ የትምህርት ፖርታል'
                  : 'Menorah Pathfinder Independent Learning Portal'}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {isAm
                ? 'የጎዳና ፈላጊ ኮርሶች እና የብቃት ፈተናዎች'
                : 'Pathfinder Courses & Quizzes'}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {isAm
                ? 'በ11 ልዩ ርዕሶች የተዘጋጁ 22 አጫጭር ገጾችን በአማርኛ ወይም በእንግሊዝኛ ይማሩ፣ የምስል ማስረጃዎችን ይመልከቱ እና በየኮርሱ መጨረሻ ፈተና ይውሰዱ።'
                : 'Study 11 specialized Pathfinder subjects inside the app—each structured into 22 concise bilingual pages with field picture evidences and an interactive mastery quiz.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setPortalLang('en')}
                className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer ${
                  portalLang === 'en'
                    ? 'bg-[#F59E0B] text-[#0F172A]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setPortalLang('am')}
                className={`px-3 py-1.5 text-xs font-bold rounded cursor-pointer ${
                  portalLang === 'am'
                    ? 'bg-[#F59E0B] text-[#0F172A]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                አማርኛ
              </button>
            </div>

            {user && (
              <button
                type="button"
                onClick={() => navigate('progress')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-white/10 border border-slate-700 text-white rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <span>
                  {isAm ? 'የግል ፖርታሌን ክፈት' : 'My Private Progress'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Curriculum Metrics Strip & Portal Mode Tabs */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-[#B45309] shrink-0" />
              <div>
                <div className="text-lg font-extrabold font-mono-tabular text-[#0F172A]">
                  {PATHFINDER_COURSES.length}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isAm ? 'ልዩ ኮርሶች' : 'Full Courses'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Compass className="w-5 h-5 text-[#B45309] shrink-0" />
              <div>
                <div className="text-lg font-extrabold font-mono-tabular text-[#0F172A]">
                  {totalPagesCount}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isAm ? 'ጠቅላላ የትምህርት ገጾች' : 'Brief Lesson Pages'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <div className="text-lg font-extrabold font-mono-tabular text-[#0F172A]">
                  {quizzesPassedCount}/{PATHFINDER_COURSES.length}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isAm ? 'ያለፉ ፈተናዎች' : 'Quizzes Passed'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end">
              {profile ? (
                <div className="text-right">
                  <div className="text-xs font-bold text-[#0F172A]">
                    {profile.fullName}
                  </div>
                  <div className="text-[11px] font-semibold text-[#B45309]">
                    {profile.assignedClass}
                  </div>
                </div>
              ) : (
                <span className="text-xs text-slate-500">
                  {isAm ? 'በሁለት ቋንቋ (EN / አማ)' : 'Bilingual EN / አማ'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab('courses')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'courses'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>
                {isAm
                  ? `ኮርሶችና ፈተናዎች (${PATHFINDER_COURSES.length})`
                  : `Interactive Courses & Quizzes (${PATHFINDER_COURSES.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('downloads')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'downloads'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-amber-50 border border-amber-200 text-[#92400E] hover:bg-amber-100'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>
                {isAm
                  ? `መመሪያዎች፣ መዝሙርና ጥናት ማውረጃ (${PATHFINDER_DOWNLOADS.length})`
                  : `Manuals, Songbooks & Study Guides (${PATHFINDER_DOWNLOADS.length})`}
              </span>
            </button>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {activeTab === 'courses' ? (
            <>
              <CoursesPortalSection
                lang={portalLang}
                completedCourses={completedCourses}
                onToggleCourse={user ? handleToggleCourse : undefined}
                courseQuizProgress={courseQuizProgress}
                onSaveCourseProgress={handleSaveCourseProgress}
                canPersist={Boolean(user)}
                onRequestSignIn={signInWithGoogle}
              />
              <ResourceDownloadsSection lang={portalLang} />
            </>
          ) : (
            <ResourceDownloadsSection lang={portalLang} />
          )}
        </div>
      </section>
    </div>
  );
};
