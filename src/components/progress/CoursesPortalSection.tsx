import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Filter,
  HelpCircle,
  Image as ImageIcon,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  PATHFINDER_COURSES,
  type CoursePictureEvidence,
  type PathfinderCourseModule,
} from '../../lib/pathfinderCourses.ts';
import type { CourseProgressEntry } from '../../types/models.ts';
import { SafeImage } from '../SafeImage.tsx';

interface CoursesPortalSectionProps {
  lang: 'en' | 'am';
  completedCourses: string[];
  onToggleCourse?: (courseId: string) => Promise<void>;
  courseQuizProgress?: Record<string, CourseProgressEntry>;
  onSaveCourseProgress?: (
    courseId: string,
    entry: CourseProgressEntry,
  ) => Promise<void>;
  canPersist?: boolean;
  onRequestSignIn?: () => void;
}

const PASSING_SCORE_PCT = 70;

export const CoursesPortalSection: React.FC<CoursesPortalSectionProps> = ({
  lang,
  completedCourses,
  onToggleCourse,
  courseQuizProgress = {},
  onSaveCourseProgress,
  canPersist = true,
  onRequestSignIn,
}) => {
  const isAm = lang === 'am';
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    PATHFINDER_COURSES[0]?.id || 'nature',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'done' | 'todo'>(
    'all',
  );
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [studyMode, setStudyMode] = useState<'pages' | 'quiz' | 'overview'>(
    'pages',
  );
  const [activePageIndex, setActivePageIndex] = useState(0);
  const pendingJumpPageRef = useRef<number | null>(null);
  const [localProgress, setLocalProgress] = useState<
    Record<string, CourseProgressEntry>
  >({});

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] =
    useState<CoursePictureEvidence | null>(null);

  const mergedProgress = useMemo(() => {
    return {
      ...localProgress,
      ...courseQuizProgress,
    };
  }, [localProgress, courseQuizProgress]);

  const topicOptions = useMemo(
    () =>
      PATHFINDER_COURSES.map((c) => ({
        id: c.id,
        labelEn: c.categoryEn,
        labelAm: c.categoryAm,
      })),
    [],
  );

  const matchingPagesByCourse = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map: Record<string, number[]> = {};
    if (!q) return map;
    for (const course of PATHFINDER_COURSES) {
      const indices: number[] = [];
      course.pages.forEach((p, idx) => {
        const hay = [
          p.moduleEn,
          p.moduleAm,
          p.titleEn,
          p.titleAm,
          p.bodyEn,
          p.bodyAm,
          p.takeawayEn,
          p.takeawayAm,
        ]
          .join(' ')
          .toLowerCase();
        if (hay.includes(q)) {
          indices.push(idx);
        }
      });
      if (indices.length > 0) {
        map[course.id] = indices;
      }
    }
    return map;
  }, [searchQuery]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PATHFINDER_COURSES.filter((course) => {
      if (topicFilter !== 'all' && course.id !== topicFilter) return false;
      const entry = mergedProgress[course.id];
      const done =
        completedCourses.includes(course.id) || Boolean(entry?.passed);
      if (statusFilter === 'done' && !done) return false;
      if (statusFilter === 'todo' && done) return false;
      if (!q) return true;
      const courseMatch =
        course.titleEn.toLowerCase().includes(q) ||
        course.titleAm.toLowerCase().includes(q) ||
        course.subtitleEn.toLowerCase().includes(q) ||
        course.subtitleAm.toLowerCase().includes(q) ||
        course.categoryEn.toLowerCase().includes(q) ||
        course.categoryAm.toLowerCase().includes(q) ||
        course.summaryEn.toLowerCase().includes(q) ||
        course.summaryAm.toLowerCase().includes(q) ||
        (course.mandatoryRulesEn || []).some((r) =>
          r.toLowerCase().includes(q),
        ) ||
        (course.mandatoryRulesAm || []).some((r) => r.toLowerCase().includes(q));
      return courseMatch || (matchingPagesByCourse[course.id]?.length || 0) > 0;
    });
  }, [
    searchQuery,
    topicFilter,
    statusFilter,
    completedCourses,
    mergedProgress,
    matchingPagesByCourse,
  ]);

  const flatLessonMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      course: PathfinderCourseModule;
      pageIndex: number;
      page: PathfinderCourseModule['pages'][number];
    }> = [];
    for (const course of filteredCourses) {
      const matchedIndices = matchingPagesByCourse[course.id] || [];
      for (const pageIndex of matchedIndices) {
        const page = course.pages[pageIndex];
        if (page) {
          results.push({ course, pageIndex, page });
        }
      }
    }
    return results;
  }, [searchQuery, filteredCourses, matchingPagesByCourse]);

  const activeCourse: PathfinderCourseModule = useMemo(() => {
    if (
      filteredCourses.length > 0 &&
      !filteredCourses.some((c) => c.id === selectedCourseId)
    ) {
      return filteredCourses[0];
    }
    return (
      PATHFINDER_COURSES.find((c) => c.id === selectedCourseId) ||
      filteredCourses[0] ||
      PATHFINDER_COURSES[0]
    );
  }, [selectedCourseId, filteredCourses]);

  const activeCourseModules = useMemo(() => {
    const seen = new Map<string, { en: string; am: string; firstIndex: number; count: number }>();
    activeCourse.pages.forEach((p, idx) => {
      const existing = seen.get(p.moduleEn);
      if (existing) {
        existing.count += 1;
      } else {
        seen.set(p.moduleEn, {
          en: p.moduleEn,
          am: p.moduleAm,
          firstIndex: idx,
          count: 1,
        });
      }
    });
    return Array.from(seen.values());
  }, [activeCourse.pages]);

  const activeEntry: CourseProgressEntry = useMemo(() => {
    const existing = mergedProgress[activeCourse.id];
    return (
      existing || {
        completedPages: [],
        lastPage: 1,
        bestScore: 0,
        totalQuestions: activeCourse.quiz.length,
        passed: completedCourses.includes(activeCourse.id),
        attempts: 0,
        lastAttemptAt: null,
      }
    );
  }, [mergedProgress, activeCourse.id, activeCourse.quiz.length, completedCourses]);

  // Keep page index synced when switching courses unless jumping to a searched lesson page
  useEffect(() => {
    if (pendingJumpPageRef.current !== null) {
      const jumpIdx = Math.min(
        Math.max(0, pendingJumpPageRef.current),
        Math.max(0, activeCourse.pages.length - 1),
      );
      pendingJumpPageRef.current = null;
      setActivePageIndex(jumpIdx);
    } else {
      const savedLast = activeEntry.lastPage || 1;
      const bounded = Math.min(
        Math.max(0, savedLast - 1),
        Math.max(0, activeCourse.pages.length - 1),
      );
      setActivePageIndex(bounded);
    }
    setModuleFilter('all');
    setSelectedAnswers({});
    setQuizSubmitted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCourse.id]);

  const completedCount = useMemo(() => {
    const validIds = new Set(PATHFINDER_COURSES.map((c) => c.id));
    const passedIds = new Set<string>(
      completedCourses.filter((id) => validIds.has(id)),
    );
    for (const [cid, entry] of Object.entries(mergedProgress)) {
      if (validIds.has(cid) && entry.passed) passedIds.add(cid);
    }
    return passedIds.size;
  }, [completedCourses, mergedProgress]);

  const completionPct = Math.round(
    (completedCount / (PATHFINDER_COURSES.length || 1)) * 100,
  );

  const persistCourseEntry = async (
    courseId: string,
    nextEntry: CourseProgressEntry,
  ) => {
    setLocalProgress((prev) => ({
      ...prev,
      [courseId]: nextEntry,
    }));
    if (onSaveCourseProgress) {
      setSavingProgress(true);
      try {
        await onSaveCourseProgress(courseId, nextEntry);
      } finally {
        setSavingProgress(false);
      }
    }
  };

  const handleSelectPage = async (pageIdx: number) => {
    setActivePageIndex(pageIdx);
    const pageNum = activeCourse.pages[pageIdx]?.pageNumber || pageIdx + 1;
    const nextRead = Array.from(
      new Set([...(activeEntry.completedPages || []), pageNum]),
    ).sort((a, b) => a - b);
    await persistCourseEntry(activeCourse.id, {
      ...activeEntry,
      completedPages: nextRead,
      lastPage: pageNum,
    });
  };

  const handleJumpToLessonMatch = (courseId: string, pageIndex: number) => {
    setStudyMode('pages');
    if (courseId === activeCourse.id) {
      setSelectedCourseId(courseId);
      void handleSelectPage(pageIndex);
    } else {
      pendingJumpPageRef.current = pageIndex;
      setSelectedCourseId(courseId);
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    topicFilter !== 'all' ||
    statusFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setTopicFilter('all');
    setStatusFilter('all');
    setModuleFilter('all');
  };

  const handleMarkReadAndNext = async () => {
    const currentPageNum =
      activeCourse.pages[activePageIndex]?.pageNumber || activePageIndex + 1;
    const nextIdx = Math.min(
      activePageIndex + 1,
      activeCourse.pages.length - 1,
    );
    const nextPageNum = activeCourse.pages[nextIdx]?.pageNumber || nextIdx + 1;
    const nextRead = Array.from(
      new Set([
        ...(activeEntry.completedPages || []),
        currentPageNum,
        nextPageNum,
      ]),
    ).sort((a, b) => a - b);

    setActivePageIndex(nextIdx);
    await persistCourseEntry(activeCourse.id, {
      ...activeEntry,
      completedPages: nextRead,
      lastPage: nextPageNum,
    });
  };

  const handleToggleComplete = async () => {
    if (!onToggleCourse) return;
    setTogglingId(activeCourse.id);
    try {
      await onToggleCourse(activeCourse.id);
    } finally {
      setTogglingId(null);
    }
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = activeCourse.quiz.length || 1;
    let correct = 0;
    for (const q of activeCourse.quiz) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const pct = Math.round((correct / total) * 100);
    const passedNow = pct >= PASSING_SCORE_PCT;
    setQuizSubmitted(true);

    const nextEntry: CourseProgressEntry = {
      completedPages: activeEntry.completedPages || [],
      lastPage: activeEntry.lastPage || activePageIndex + 1,
      bestScore: Math.max(activeEntry.bestScore || 0, pct),
      totalQuestions: total,
      passed: Boolean(activeEntry.passed || passedNow),
      attempts: (activeEntry.attempts || 0) + 1,
      lastAttemptAt: new Date().toISOString(),
    };
    await persistCourseEntry(activeCourse.id, nextEntry);
  };

  const handleRetakeQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const currentPage =
    activeCourse.pages[activePageIndex] || activeCourse.pages[0];
  const currentEvidence =
    activeCourse.pictureEvidences[currentPage?.evidenceIndex ?? 0] ||
    activeCourse.pictureEvidences[0];
  const activeDone =
    completedCourses.includes(activeCourse.id) || Boolean(activeEntry.passed);
  const pagesReadSet = useMemo(
    () => new Set(activeEntry.completedPages || []),
    [activeEntry.completedPages],
  );
  const allQuestionsAnswered = activeCourse.quiz.every(
    (q) => selectedAnswers[q.id] !== undefined,
  );
  const quizCorrectCount = activeCourse.quiz.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex,
  ).length;
  const quizScorePct = Math.round(
    (quizCorrectCount / (activeCourse.quiz.length || 1)) * 100,
  );

  return (
    <div className="space-y-6">
      {/* Portal Top Header & Filter Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
              <Compass className="w-4 h-4" />
              <span>
                {isAm
                  ? 'የሜኖራ ጎዳና ፈላጊ 22-ገጽ ኮርሶች እና ፈተናዎች'
                  : 'Menorah Pathfinder Interactive Curriculum & Quizzes'}
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-[#0F172A]">
              {isAm
                ? 'ልዩ የጎዳና ፈላጊ ኮርሶች (እያንዳንዱ ከ20 በላይ ገጾች)'
                : 'Interactive Courses (22 Brief Pages + Quiz Each)'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              {isAm
                ? 'እያንዳንዱን ኮርስ በ22 አጫጭር ገጾች ይማሩ፣ የምስል ማስረጃዎችን ይመልከቱ እና ፈተናውን (≥70%) በማለፍ የኮርስ ብቃትዎን ያረጋግጡ።'
                : 'Study each topic page-by-page across 22 concise lessons with picture evidences, then take the 6-question quiz (70%+ to pass).'}
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-5 py-3.5 min-w-[240px] space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
              <span>
                {isAm ? 'የተጠናቀቁ ኮርሶች' : 'Courses Completed'}
              </span>
              <span className="font-mono-tabular text-[#B45309]">
                {completedCount}/{PATHFINDER_COURSES.length} ({completionPct}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-md overflow-hidden">
              <div
                className="h-full bg-[#15803D] transition-all"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>

        {!canPersist && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
              <Lock className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
              <span>
                {isAm
                  ? 'ሁሉንም ገጾችና ፈተናዎች እዚህ መለማመድ ይችላሉ፤ ውጤትዎን በግል መገለጫዎ ለማስቀመጥ በGoogle ይግቡ።'
                  : 'You can study all 22 pages and take practice quizzes right away. Sign in with Google to save scores permanently to your profile.'}
              </span>
            </div>
            {onRequestSignIn && (
              <button
                type="button"
                onClick={onRequestSignIn}
                className="px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-md hover:bg-slate-800 cursor-pointer"
              >
                {isAm ? 'በGoogle ይግቡ' : 'Sign In to Save Progress'}
              </button>
            )}
          </div>
        )}

        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[230px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={
                  isAm
                    ? 'ትምህርቶችን በርዕስ ወይም በይዘት ይፈልጉ'
                    : 'Search lesson modules by title or topic'
                }
                placeholder={
                  isAm
                    ? 'በርዕስ፣ በንዑስ ርዕስ ወይም በቁልፍ ቃል ይፈልጉ (ለምሳሌ፦ ገመድ፣ ዋና፣ NEWSTART)...'
                    : 'Search lesson modules by title or topic (e.g. Knots, First Aid, NEWSTART)...'
                }
                className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={isAm ? 'ፍለጋን አጽዳ' : 'Clear search'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0F172A] rounded cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                aria-label={isAm ? 'በርዕስ አጣራ' : 'Filter by topic'}
                className="px-3 py-2.5 text-xs font-semibold bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B] cursor-pointer"
              >
                <option value="all">
                  {isAm ? 'ሁሉም ርዕሶች (11)' : 'All Topics (11)'}
                </option>
                {topicOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {isAm ? opt.labelAm : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 bg-[#F8FAFC] border border-slate-200 p-1 rounded-lg">
              {(
                [
                  {
                    id: 'all',
                    en: `All (${PATHFINDER_COURSES.length})`,
                    am: `ሁሉም (${PATHFINDER_COURSES.length})`,
                  },
                  { id: 'todo', en: 'In Progress', am: 'የቀሩ' },
                  {
                    id: 'done',
                    en: `Passed (${completedCount})`,
                    am: `የተጠናቀቁ (${completedCount})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {isAm ? tab.am : tab.en}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="font-mono-tabular">
              {isAm
                ? `የሚታዩ ኮርሶች: ${filteredCourses.length}/${PATHFINDER_COURSES.length}`
                : `Showing ${filteredCourses.length} of ${PATHFINDER_COURSES.length} courses`}
              {searchQuery.trim() !== '' && (
                <>
                  {' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="font-semibold text-[#B45309]">
                    {isAm
                      ? `${flatLessonMatches.length} ተዛማጅ ገጾች ተገኝተዋል`
                      : `${flatLessonMatches.length} matching lesson pages`}
                  </span>
                </>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isAm ? 'ማጣሪያ አጽዳ' : 'Reset Filters'}</span>
              </button>
            )}
          </div>

          {/* Real-Time Matching Lesson Modules Jump Panel */}
          {searchQuery.trim() !== '' && (
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0F172A]">
                  {isAm
                    ? `በቀጥታ የተገኙ የትምህርት ክፍሎች (${flatLessonMatches.length})`
                    : `Matching Lesson Modules (${flatLessonMatches.length})`}
                </span>
                {flatLessonMatches.length > 10 && (
                  <span className="text-[11px] text-slate-500 font-mono-tabular">
                    {isAm
                      ? 'የመጀመሪያዎቹ 10 ውጤቶች እየታዩ ነው'
                      : 'Showing top 10 matches'}
                  </span>
                )}
              </div>

              {flatLessonMatches.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {isAm
                    ? 'ከፍለጋዎ ጋር የሚዛመድ ገጽ አልተገኘም። ሌላ ቃል ይሞክሩ።'
                    : 'No individual lesson pages match that keyword. Try another title or topic.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {flatLessonMatches.slice(0, 10).map((match) => (
                    <button
                      key={`${match.course.id}-p${match.page.pageNumber}`}
                      type="button"
                      onClick={() =>
                        handleJumpToLessonMatch(
                          match.course.id,
                          match.pageIndex,
                        )
                      }
                      className="text-left p-3 rounded-lg bg-white border border-slate-200 hover:border-[#F59E0B] transition-colors flex items-start justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-[11px] font-semibold text-[#B45309] truncate">
                          {isAm ? match.course.titleAm : match.course.titleEn}{' '}
                          <span aria-hidden="true">·</span>{' '}
                          {isAm ? match.page.moduleAm : match.page.moduleEn}
                        </div>
                        <div className="text-xs font-bold text-[#0F172A] truncate">
                          {isAm ? match.page.titleAm : match.page.titleEn}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono-tabular font-bold text-slate-500 shrink-0">
                        P.{String(match.page.pageNumber).padStart(2, '0')}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Master-Detail Courses Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Course Selector Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
          {filteredCourses.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <p className="text-xs text-slate-500">
                {isAm
                  ? 'ከፍለጋዎ ጋር የሚዛመድ ኮርስ አልተገኘም።'
                  : 'No courses match your current search or filter.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-[#B45309] hover:underline cursor-pointer"
                >
                  {isAm ? 'ሁሉንም ኮርሶች አሳይ' : 'Show all courses'}
                </button>
              )}
            </div>
          ) : (
            filteredCourses.map((course, idx) => {
              const isSelected = course.id === activeCourse.id;
              const entry = mergedProgress[course.id];
              const isDone =
                completedCourses.includes(course.id) || Boolean(entry?.passed);
              const readCount = entry?.completedPages?.length || 0;
              const matchedCount = matchingPagesByCourse[course.id]?.length || 0;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => {
                    const firstMatchIdx = matchingPagesByCourse[course.id]?.[0];
                    if (
                      searchQuery.trim() !== '' &&
                      firstMatchIdx !== undefined
                    ) {
                      pendingJumpPageRef.current = firstMatchIdx;
                      setStudyMode('pages');
                    }
                    setSelectedCourseId(course.id);
                  }}
                  className={`w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F172A] text-white'
                      : 'hover:bg-slate-50 text-[#0F172A]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span
                        className={
                          isSelected ? 'text-amber-400' : 'text-[#B45309]'
                        }
                      >
                        {String(idx + 1).padStart(2, '0')} ·{' '}
                        {isAm ? course.categoryAm : course.categoryEn}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold leading-snug">
                      {isAm ? course.titleAm : course.titleEn}
                    </div>
                    <div
                      className={`text-[11px] font-mono-tabular ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {readCount}/{course.pages.length}{' '}
                      {isAm ? 'ገጾች' : 'pages'}
                      {entry?.bestScore
                        ? ` · ${isAm ? 'ከፍተኛ ውጤት' : 'Best'}: ${entry.bestScore}%`
                        : ''}
                      {matchedCount > 0
                        ? ` · ${matchedCount} ${isAm ? 'ተዛማጅ' : 'matched'}`
                        : ''}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5 pt-1">
                    {isDone && (
                      <CheckCircle2
                        className={`w-4 h-4 ${
                          isSelected ? 'text-emerald-400' : 'text-emerald-600'
                        }`}
                      />
                    )}
                    <ChevronRight
                      className={`w-4 h-4 ${
                        isSelected ? 'text-amber-400' : 'text-slate-400'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Active Course Interactive Workspace */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          {/* Course Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                {isAm ? activeCourse.categoryAm : activeCourse.categoryEn} ·{' '}
                <span className="font-mono-tabular">
                  {activeCourse.pages.length}{' '}
                  {isAm ? 'ገጾች' : 'Pages'}
                </span>
              </p>
              <h4 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                {isAm ? activeCourse.titleAm : activeCourse.titleEn}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600">
                {isAm ? activeCourse.subtitleAm : activeCourse.subtitleEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeEntry.bestScore > 0 && (
                <span
                  className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-mono-tabular font-bold rounded-lg border ${
                    activeEntry.passed
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-[#B45309] border-amber-200'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    {isAm ? 'ፈተና' : 'Quiz'}: {activeEntry.bestScore}%
                  </span>
                </span>
              )}

              {onToggleCourse && canPersist && (
                <button
                  type="button"
                  disabled={togglingId === activeCourse.id}
                  onClick={handleToggleComplete}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                    activeDone
                      ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                      : 'bg-[#F59E0B] text-[#0F172A] border-[#F59E0B] hover:bg-amber-400'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {togglingId === activeCourse.id
                      ? '...'
                      : activeDone
                        ? isAm
                          ? 'ኮርሱ ተጠናቋል ✓'
                          : 'Completed ✓'
                        : isAm
                          ? 'እንደተጠናቀቀ ምልክት አድርግ'
                          : 'Mark Completed'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Mode Selector Bar: 22 Pages Reader | Interactive Quiz | Overview & Evidences */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 bg-[#F8FAFC] border border-slate-200 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setStudyMode('pages')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg cursor-pointer ${
                  studyMode === 'pages'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {isAm
                    ? `ትምህርቱን አንብብ (${activeCourse.pages.length} ገጾች)`
                    : `Study Lessons (${activeCourse.pages.length} Pages)`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStudyMode('quiz')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg cursor-pointer ${
                  studyMode === 'quiz'
                    ? 'bg-[#F59E0B] text-[#0F172A]'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>
                  {isAm
                    ? `ፈተና ውሰድ (${activeCourse.quiz.length} ጥያቄዎች)`
                    : `Take Course Quiz (${activeCourse.quiz.length} Qs)`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStudyMode('overview')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg cursor-pointer ${
                  studyMode === 'overview'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>
                  {isAm
                    ? `ማጠቃለያ እና ማስረጃዎች (${activeCourse.pictureEvidences.length})`
                    : `Overview & Evidences (${activeCourse.pictureEvidences.length})`}
                </span>
              </button>
            </div>

            {savingProgress && (
              <span className="text-[11px] font-medium text-slate-500">
                {isAm ? 'በማስቀመጥ ላይ...' : 'Saving...'}
              </span>
            )}
          </div>

          {/* MODE 1: 22-PAGE INTERACTIVE LESSON READER */}
          {studyMode === 'pages' && currentPage && (
            <div className="space-y-5">
              {/* Page Progress Strip, Module Quick Filter & Clickable 1..22 Grid */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#0F172A]">
                    {isAm
                      ? `የተነበቡ ገጾች: ${pagesReadSet.size}/${activeCourse.pages.length}`
                      : `Pages Studied: ${pagesReadSet.size}/${activeCourse.pages.length}`}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#B45309]">
                    {isAm
                      ? `ገጽ ${currentPage.pageNumber} ከ ${activeCourse.pages.length}`
                      : `Page ${currentPage.pageNumber} of ${activeCourse.pages.length}`}
                  </span>
                </div>

                {/* Module Quick-Filter Buttons inside Active Course */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setModuleFilter('all')}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
                      moduleFilter === 'all'
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {isAm
                      ? `ሁሉም ክፍሎች (${activeCourse.pages.length})`
                      : `All Modules (${activeCourse.pages.length})`}
                  </button>
                  {activeCourseModules.map((mod) => (
                    <button
                      key={mod.en}
                      type="button"
                      onClick={() => {
                        setModuleFilter(mod.en);
                        void handleSelectPage(mod.firstIndex);
                      }}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
                        moduleFilter === mod.en
                          ? 'bg-[#F59E0B] text-[#0F172A] border-[#F59E0B]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-amber-300'
                      }`}
                    >
                      {isAm ? mod.am : mod.en} ({mod.count})
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-11 gap-1.5">
                  {activeCourse.pages.map((p, idx) => {
                    const isCurrent = idx === activePageIndex;
                    const isRead = pagesReadSet.has(p.pageNumber);
                    const inModule =
                      moduleFilter === 'all' || p.moduleEn === moduleFilter;
                    const isSearchMatch = (
                      matchingPagesByCourse[activeCourse.id] || []
                    ).includes(idx);
                    return (
                      <button
                        key={p.pageNumber}
                        type="button"
                        onClick={() => handleSelectPage(idx)}
                        className={`h-8 rounded-md text-xs font-mono-tabular font-bold border transition-colors cursor-pointer flex items-center justify-center ${
                          isCurrent
                            ? 'bg-[#0F172A] text-amber-400 border-[#0F172A]'
                            : isRead
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-amber-400'
                        } ${!inModule ? 'opacity-35' : ''} ${
                          isSearchMatch && !isCurrent
                            ? 'ring-2 ring-[#F59E0B]'
                            : ''
                        }`}
                        title={`${isAm ? p.moduleAm : p.moduleEn} · ${isAm ? p.titleAm : p.titleEn}`}
                      >
                        {p.pageNumber}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Micro-Lesson Card */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="bg-[#0F172A] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {isAm ? currentPage.moduleAm : currentPage.moduleEn}
                  </span>
                  <span className="text-xs font-mono-tabular text-slate-300">
                    {isAm
                      ? `ገጽ ${currentPage.pageNumber}/${activeCourse.pages.length}`
                      : `Page ${currentPage.pageNumber}/${activeCourse.pages.length}`}
                  </span>
                </div>

                <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-7 space-y-4">
                    <h5 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                      {isAm ? currentPage.titleAm : currentPage.titleEn}
                    </h5>
                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                      {isAm ? currentPage.bodyAm : currentPage.bodyEn}
                    </p>
                    <div className="bg-[#FFFBEB] border border-amber-200 rounded-xl p-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          {isAm ? 'ዋና የጎዳና ፈላጊ ትምህርት' : 'Pathfinder Takeaway'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#0F172A]">
                        {isAm ? currentPage.takeawayAm : currentPage.takeawayEn}
                      </p>
                    </div>
                  </div>

                  {currentEvidence && (
                    <div className="md:col-span-5">
                      <button
                        type="button"
                        onClick={() => setLightboxImage(currentEvidence)}
                        className="w-full text-left bg-[#F8FAFC] border border-slate-200 rounded-xl overflow-hidden hover:border-amber-400 transition-colors cursor-pointer group"
                      >
                        <div className="aspect-[4/3] bg-slate-900 overflow-hidden">
                          <SafeImage
                            src={currentEvidence.url}
                            alt={
                              isAm
                                ? currentEvidence.captionAm
                                : currentEvidence.captionEn
                            }
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-3 text-[11px] font-medium text-slate-600 leading-snug">
                          {isAm
                            ? currentEvidence.captionAm
                            : currentEvidence.captionEn}
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                {/* Page Navigation Footer */}
                <div className="px-5 py-4 bg-[#F8FAFC] border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={activePageIndex === 0}
                    onClick={() => handleSelectPage(Math.max(0, activePageIndex - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold border border-slate-300 bg-white text-[#0F172A] rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{isAm ? 'ቀዳሚ ገጽ' : 'Previous Page'}</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {activePageIndex < activeCourse.pages.length - 1 ? (
                      <button
                        type="button"
                        onClick={handleMarkReadAndNext}
                        className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                      >
                        <span>
                          {isAm
                            ? 'ተነቧል · ቀጣይ ገጽ →'
                            : 'Mark Read & Next Page'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-amber-400" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await handleSelectPage(activePageIndex);
                          setStudyMode('quiz');
                        }}
                        className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                      >
                        <HelpCircle className="w-4 h-4" />
                        <span>
                          {isAm
                            ? 'የኮርሱን ፈተና ጀምር'
                            : 'Finish Reading · Take Quiz'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 2: INTERACTIVE BILINGUAL QUIZ */}
          {studyMode === 'quiz' && (
            <form onSubmit={handleSubmitQuiz} className="space-y-5">
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h5 className="text-sm font-extrabold text-[#0F172A]">
                    {isAm
                      ? `${activeCourse.titleAm} — የብቃት ፈተና`
                      : `${activeCourse.titleEn} — Mastery Quiz`}
                  </h5>
                  <p className="text-xs text-slate-600">
                    {isAm
                      ? `ከ${activeCourse.quiz.length} ጥያቄዎች ቢያንስ ${PASSING_SCORE_PCT}% በማምጣት ኮርሱን በብቃት ያጠናቅቁ።`
                      : `Answer all ${activeCourse.quiz.length} questions and score ${PASSING_SCORE_PCT}% or higher to pass this course.`}
                  </p>
                </div>
                {activeEntry.attempts > 0 && (
                  <span className="text-xs font-mono-tabular font-bold text-[#B45309]">
                    {isAm
                      ? `ሙከራዎች: ${activeEntry.attempts} · ከፍተኛ: ${activeEntry.bestScore}%`
                      : `Attempts: ${activeEntry.attempts} · Best: ${activeEntry.bestScore}%`}
                  </span>
                )}
              </div>

              {quizSubmitted && (
                <div
                  className={`rounded-xl p-5 border flex flex-wrap items-center justify-between gap-4 ${
                    quizScorePct >= PASSING_SCORE_PCT
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-[#0F172A]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-base font-extrabold font-mono-tabular">
                      {isAm
                        ? `ውጤትዎ: ${quizCorrectCount}/${activeCourse.quiz.length} (${quizScorePct}%)`
                        : `Your Score: ${quizCorrectCount}/${activeCourse.quiz.length} (${quizScorePct}%)`}
                    </div>
                    <p className="text-xs sm:text-sm font-medium">
                      {quizScorePct >= PASSING_SCORE_PCT
                        ? isAm
                          ? 'እንኳን ደስ አለዎት! ፈተናውን በብቃት አልፈዋል።'
                          : 'Well done! You passed this course assessment.'
                        : isAm
                          ? `ለማለፍ ${PASSING_SCORE_PCT}% ያስፈልጋል። ማብራሪያዎቹን አንብበው እንደገና ይሞክሩ።`
                          : `Score ${PASSING_SCORE_PCT}% or higher to pass. Review the explanations below and try again.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetakeQuiz}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isAm ? 'እንደገና ፈተና ውሰድ' : 'Retake Quiz'}</span>
                  </button>
                </div>
              )}

              <div className="space-y-4">
                {activeCourse.quiz.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const options = isAm ? q.optionsAm : q.optionsEn;
                  return (
                    <div
                      key={q.id}
                      className="border border-slate-200 rounded-xl p-5 space-y-3 bg-white"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-[#0F172A] text-amber-400 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                          {qIdx + 1}
                        </span>
                        <h6 className="text-sm font-bold text-[#0F172A] leading-snug">
                          {isAm ? q.questionAm : q.questionEn}
                        </h6>
                      </div>

                      <div className="grid grid-cols-1 gap-2 pl-8">
                        {options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrectOption = q.correctIndex === optIdx;
                          let styleCls =
                            'bg-[#F8FAFC] border-slate-200 text-[#0F172A] hover:border-amber-400';

                          if (quizSubmitted) {
                            if (isCorrectOption) {
                              styleCls =
                                'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                            } else if (isSelected && !isCorrectOption) {
                              styleCls =
                                'bg-red-50 border-red-300 text-red-900';
                            }
                          } else if (isSelected) {
                            styleCls =
                              'bg-amber-50 border-[#F59E0B] text-[#0F172A] font-semibold';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className={`text-left px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${styleCls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="ml-8 p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700">
                          <strong className="text-[#0F172A]">
                            {isAm ? 'ማብራሪያ: ' : 'Explanation: '}
                          </strong>
                          {isAm ? q.explanationAm : q.explanationEn}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStudyMode('pages')}
                    className="px-4 py-2 text-xs font-bold border border-slate-300 bg-white text-[#0F172A] rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    {isAm ? '← ወደ 22ቱ ገጾች ተመለስ' : '← Back to Lesson Pages'}
                  </button>
                  <button
                    type="submit"
                    disabled={!allQuestionsAnswered || savingProgress}
                    className="px-6 py-2.5 text-xs sm:text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
                  >
                    {isAm ? 'መልሶችን አስገባ እና ውጤት እይ' : 'Submit Quiz Answers'}
                  </button>
                </div>
              )}
            </form>
          )}

          {/* MODE 3: SUMMARY, KEY POINTS, MANDATORY RULES & PICTURE EVIDENCES */}
          {studyMode === 'overview' && (
            <div className="space-y-6">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {isAm ? activeCourse.summaryAm : activeCourse.summaryEn}
              </p>

              <div className="bg-[#FFFBEB] border border-amber-200 rounded-xl p-4 sm:p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  <BookOpen className="w-4 h-4" />
                  <span>
                    {isAm
                      ? activeCourse.scriptureRefAm
                      : activeCourse.scriptureRefEn}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-serif italic text-[#0F172A]">
                  “
                  {isAm
                    ? activeCourse.scriptureTextAm
                    : activeCourse.scriptureTextEn}
                  ”
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Sparkles className="w-4 h-4 text-[#B45309]" />
                  <span>
                    {isAm
                      ? 'ዋና ዋና የትምህርት ነጥቦች'
                      : 'Key Pathfinder Learning Points'}
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {(isAm
                    ? activeCourse.keyPointsAm
                    : activeCourse.keyPointsEn
                  ).map((point, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#0F172A] leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-md bg-[#0F172A] text-amber-400 font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {(activeCourse.mandatoryRulesEn ||
                activeCourse.mandatoryRulesAm) && (
                <div className="bg-red-50/70 border border-red-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-red-800">
                    <AlertTriangle className="w-4 h-4 text-red-700" />
                    <span>
                      {isAm
                        ? 'ግዴታ ሕጎች (በእግር ጉዞ፣ በዋና፣ በኤሌክትሪክ፣ በመንገድ እና በቤተሰብ)'
                        : 'Mandatory Non-Negotiable Rules Checklist'}
                    </span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(isAm
                      ? activeCourse.mandatoryRulesAm || []
                      : activeCourse.mandatoryRulesEn || []
                    ).map((rule, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-lg bg-white border border-red-200 text-xs font-semibold text-[#0F172A] leading-relaxed"
                      >
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <ImageIcon className="w-4 h-4 text-[#B45309]" />
                    <span>
                      {isAm
                        ? `የምስል ማስረጃዎች (${activeCourse.pictureEvidences.length})`
                        : `Picture Evidences & Field Visuals (${activeCourse.pictureEvidences.length})`}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {isAm ? 'ለማስፋት ፎቶውን ይንኩ' : 'Click any photo to enlarge'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {activeCourse.pictureEvidences.map((pic, index) => (
                    <button
                      key={`${pic.url}-${index}`}
                      type="button"
                      onClick={() => setLightboxImage(pic)}
                      className="group text-left bg-[#F8FAFC] border border-slate-200 rounded-xl overflow-hidden hover:border-amber-400 transition-colors cursor-pointer flex flex-col"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                        <SafeImage
                          src={pic.url}
                          alt={isAm ? pic.captionAm : pic.captionEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3 text-[11px] font-medium text-slate-700 leading-snug">
                        {isAm ? pic.captionAm : pic.captionEn}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </article>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0F172A] text-white px-5 py-3 flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400">
                {isAm ? 'የትምህርት ምስል ማስረጃ' : 'Course Picture Evidence'}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1 text-slate-300 hover:text-white rounded-md cursor-pointer"
                aria-label="Close image preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-950 max-h-[70vh] flex items-center justify-center overflow-hidden">
              <SafeImage
                src={lightboxImage.url}
                alt={isAm ? lightboxImage.captionAm : lightboxImage.captionEn}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border-t border-slate-200">
              {isAm ? lightboxImage.captionAm : lightboxImage.captionEn}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
