import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  GraduationCap,
  Save,
  Sparkles,
} from 'lucide-react';
import { getDailyBibleVerse } from '../../lib/dailyBibleVerses.ts';
import type { StudyRemindersConfig } from '../../types/models.ts';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isPastScheduledTime(hhmm: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm || '');
  if (!match) return false;
  const targetMins = Number(match[1]) * 60 + Number(match[2]);
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  return currentMins >= targetMins;
}

interface DailyBibleVerseCardProps {
  lang: 'en' | 'am';
  memberName: string;
  onChangeLang?: (nextLang: 'en' | 'am') => Promise<void>;
}

export const DailyBibleVerseCard: React.FC<DailyBibleVerseCardProps> = ({
  lang,
  memberName,
  onChangeLang,
}) => {
  const isAm = lang === 'am';
  const [offset, setOffset] = useState(0);
  const { verse, index, total } = useMemo(
    () => getDailyBibleVerse(offset),
    [offset],
  );

  return (
    <div className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white border border-slate-800 rounded-xl p-6 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <BookOpen className="w-4 h-4" />
          <span>
            {isAm
              ? `ለ${memberName} የዕለቱ የመጽሐፍ ቅዱስ ጥቅስ`
              : `Daily Bible Verse for ${memberName}`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onChangeLang && (
            <div className="flex items-center bg-slate-900/90 border border-slate-700 rounded-md p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-2 py-1 rounded cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#F59E0B] text-[#0F172A]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('am')}
                className={`px-2 py-1 rounded cursor-pointer ${
                  lang === 'am'
                    ? 'bg-[#F59E0B] text-[#0F172A]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                አማ
              </button>
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setOffset((v) => v - 1)}
              className="p-1.5 rounded-md border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Previous Bible verse"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setOffset(0)}
              className="px-2 py-1 text-[11px] font-bold rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer font-mono-tabular"
            >
              {offset === 0
                ? isAm
                  ? 'ዛሬ'
                  : 'Today'
                : `${index + 1}/${total}`}
            </button>
            <button
              type="button"
              onClick={() => setOffset((v) => v + 1)}
              className="p-1.5 rounded-md border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Next Bible verse"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-semibold">
          <span>{isAm ? verse.refAm : verse.refEn}</span>
          <span>·</span>
          <span className="text-slate-300">
            {isAm ? verse.themeAm : verse.themeEn}
          </span>
        </div>
        <blockquote className="text-lg sm:text-xl font-bold leading-relaxed text-white">
          “{isAm ? verse.textAm : verse.textEn}”
        </blockquote>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1">
          <strong className="text-amber-400">
            {isAm ? 'የዕለቱ መልእክት፡ ' : 'Pathfinder Reflection: '}
          </strong>
          {isAm ? verse.reflectionAm : verse.reflectionEn}
        </p>
      </div>
    </div>
  );
};

interface StudyRemindersPanelProps {
  lang: 'en' | 'am';
  reminders: StudyRemindersConfig;
  onSaveReminders: (next: StudyRemindersConfig) => Promise<void>;
}

export const StudyRemindersPanel: React.FC<StudyRemindersPanelProps> = ({
  lang,
  reminders,
  onSaveReminders,
}) => {
  const isAm = lang === 'am';
  const [draft, setDraft] = useState<StudyRemindersConfig>(reminders);
  const [saving, setSaving] = useState(false);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);

  useEffect(() => {
    setDraft(reminders);
  }, [reminders]);

  const todayIso = getTodayIsoDate();
  const yesterdayIso = getYesterdayIsoDate();

  const bibleDoneToday = draft.lastBibleStudyDate === todayIso;
  const academicDoneToday = draft.lastAcademicStudyDate === todayIso;

  const bibleDueNow =
    draft.bibleEnabled && !bibleDoneToday && isPastScheduledTime(draft.bibleTime);
  const academicDueNow =
    draft.academicEnabled &&
    !academicDoneToday &&
    isPastScheduledTime(draft.academicTime);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveReminders(draft);
    } finally {
      setSaving(false);
    }
  };

  const handleCheckIn = async (kind: 'bible' | 'academic') => {
    setSaving(true);
    try {
      let next: StudyRemindersConfig;
      if (kind === 'bible') {
        if (draft.lastBibleStudyDate === todayIso) return;
        const nextStreak =
          draft.lastBibleStudyDate === yesterdayIso
            ? draft.bibleStreak + 1
            : Math.max(1, draft.bibleStreak === 0 ? 1 : 1);
        next = {
          ...draft,
          bibleStreak: nextStreak,
          lastBibleStudyDate: todayIso,
        };
      } else {
        if (draft.lastAcademicStudyDate === todayIso) return;
        const nextStreak =
          draft.lastAcademicStudyDate === yesterdayIso
            ? draft.academicStreak + 1
            : Math.max(1, draft.academicStreak === 0 ? 1 : 1);
        next = {
          ...draft,
          academicStreak: nextStreak,
          lastAcademicStudyDate: todayIso,
        };
      }
      setDraft(next);
      await onSaveReminders(next);
    } finally {
      setSaving(false);
    }
  };

  const handleEnableBrowserNotice = async () => {
    setNotifFeedback(null);
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifFeedback(
        isAm
          ? 'ይህ አሳሽ የማሳወቂያ መልእክትን አይደግፍም። የውስጥ የጊዜ ሰሌዳ ማስታወሻ ግን በንቁነት ይሠራል።'
          : 'Browser notifications are unavailable here; your in-portal study reminders remain active.',
      );
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        new Notification(
          isAm
            ? 'የሜኖራ ጎዳና ፈላጊ ጥናት ማስታወሻ'
            : 'Menorah Study Reminder Enabled',
          {
            body: isAm
              ? `መጽሐፍ ቅዱስ (${draft.bibleTime}) እና ትምህርት (${draft.academicTime}) ተዘጋጅተዋል።`
              : `Bible (${draft.bibleTime}) and Academic (${draft.academicTime}) schedules are active.`,
          },
        );
        setNotifFeedback(
          isAm
            ? 'የአሳሽ ማሳወቂያ ተፈቅዷል!'
            : 'Browser reminder notifications enabled!',
        );
      } else {
        setNotifFeedback(
          isAm
            ? 'ማሳወቂያ አልተፈቀደም፤ በፖርታሉ ውስጥ ያለው ማስታወሻ ግን ይታያል።'
            : 'Browser permission declined; on-page reminder banners remain active.',
        );
      }
    } catch {
      setNotifFeedback(
        isAm
          ? 'በፖርታሉ ውስጥ ያለው የጥናት ማስታወሻ ንቁ ነው።'
          : 'On-page study reminder alerts are active.',
      );
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Due Study Prompt Banner */}
      {(bibleDueNow || academicDueNow) && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-[#0F172A]">
                {isAm ? 'የዛሬ የጥናት ሰዓትዎ ደርሷል!' : 'Scheduled Study Time Reminder'}
              </p>
              <p className="text-xs text-slate-700">
                {bibleDueNow &&
                  (isAm
                    ? `የመጽሐፍ ቅዱስ ጥናት (${draft.bibleTime})`
                    : `Bible study scheduled for ${draft.bibleTime}`)}
                {bibleDueNow && academicDueNow ? ' · ' : ''}
                {academicDueNow &&
                  (isAm
                    ? `የትምህርት ጥናት (${draft.academicTime})`
                    : `Academic study scheduled for ${draft.academicTime}`)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {bibleDueNow && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleCheckIn('bible')}
                className="px-3.5 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                {isAm ? 'መጽሐፍ ቅዱስ ጨረስኩ ✓' : 'Check-in Bible ✓'}
              </button>
            )}
            {academicDueNow && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleCheckIn('academic')}
                className="px-3.5 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
              >
                {isAm ? 'ትምህርት ጨረስኩ ✓' : 'Check-in Academic ✓'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
            <Clock className="w-4 h-4" />
            <span>
              {isAm
                ? 'የግል የትምህርትና የመጽሐፍ ቅዱስ ማስታወሻ'
                : 'Personal Academic & Bible Study Reminders'}
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-[#0F172A]">
            {isAm
              ? 'በየቀኑ ለትምህርትና ለመጽሐፍ ቅዱስ ጥናት ሰዓት ያዘጋጁ'
              : 'Build Daily Consistency in Scripture & School Studies'}
          </h3>
          <p className="text-xs text-slate-600">
            {isAm
              ? 'እነዚህ የግል መርሐ ግብሮች ለእርስዎ እና ለአመራሮች ብቻ የሚታዩ ናቸው።'
              : 'Optional private study schedule visible only to you and Club Leadership.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleEnableBrowserNotice}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 bg-white text-[#0F172A] rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 text-[#B45309]" />
            <span>{isAm ? 'የስልክ/አሳሽ ማሳወቂያ' : 'Browser Alert'}</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>
              {saving
                ? '...'
                : isAm
                  ? 'ማስታወሻዎችን አስቀምጥ'
                  : 'Save Reminders'}
            </span>
          </button>
        </div>
      </div>

      {notifFeedback && (
        <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700">
          {notifFeedback}
        </div>
      )}

      {/* Two Study Cards: Bible Study + Academic Study */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bible Study Reminder */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-[#B45309] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#0F172A]">
                  {isAm ? 'የመጽሐፍ ቅዱስ ጥናት' : 'Daily Bible Study'}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {isAm ? 'የጠዋት ጥናትና የቃል ማሰላሰል' : 'Morning Watch & Scripture focus'}
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.bibleEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, bibleEnabled: e.target.checked }))
                }
                className="w-4 h-4 rounded border-slate-300 text-[#0F172A]"
              />
              <span>{draft.bibleEnabled ? (isAm ? 'ንቁ' : 'On') : isAm ? 'ዝግ' : 'Off'}</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የማስታወሻ ሰዓት' : 'Reminder Time'}
              </span>
              <input
                type="time"
                value={draft.bibleTime}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, bibleTime: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
              />
            </label>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">
                  {isAm ? 'ተከታታይ ቀናት' : 'Study Streak'}
                </p>
                <p className="text-base font-extrabold font-mono-tabular text-[#B45309]">
                  {draft.bibleStreak} {isAm ? 'ቀናት' : 'days'}
                </p>
              </div>
              <Flame className="w-5 h-5 text-[#B45309]" />
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              {isAm ? 'የጥናት ርዕስ / መጽሐፍ' : 'Bible Reading Focus'}
            </span>
            <input
              type="text"
              value={draft.bibleFocus}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, bibleFocus: e.target.value }))
              }
              placeholder={
                isAm
                  ? 'ለምሳሌ፦ መዝሙረ ዳዊት እና የዮሐንስ ወንጌል'
                  : 'e.g. Gospel of John & Daniel 1–6'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </label>

          <button
            type="button"
            disabled={saving || bibleDoneToday}
            onClick={() => handleCheckIn('bible')}
            className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              bibleDoneToday
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-[#0F172A] text-white hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {bibleDoneToday
                ? isAm
                  ? 'የዛሬው የመጽሐፍ ቅዱስ ጥናት ተጠናቋል ✓'
                  : 'Completed Bible Study Today ✓'
                : isAm
                  ? 'ዛሬ አጥንቻለሁ — አስመዝግብ'
                  : 'Mark Today’s Bible Study Done'}
            </span>
          </button>
        </div>

        {/* Academic Study Reminder */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-[#1D4ED8] flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#0F172A]">
                  {isAm ? 'የትምህርት ቤት ጥናት' : 'Academic Study Reminder'}
                </h4>
                <p className="text-[11px] text-slate-500">
                  {isAm
                    ? 'የቤት ሥራ፣ ንባብ እና ለፈተና ዝግጅት'
                    : 'School homework & subject mastery'}
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.academicEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    academicEnabled: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded border-slate-300 text-[#0F172A]"
              />
              <span>
                {draft.academicEnabled ? (isAm ? 'ንቁ' : 'On') : isAm ? 'ዝግ' : 'Off'}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የማስታወሻ ሰዓት' : 'Reminder Time'}
              </span>
              <input
                type="time"
                value={draft.academicTime}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, academicTime: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
              />
            </label>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">
                  {isAm ? 'ተከታታይ ቀናት' : 'Study Streak'}
                </p>
                <p className="text-base font-extrabold font-mono-tabular text-[#1D4ED8]">
                  {draft.academicStreak} {isAm ? 'ቀናት' : 'days'}
                </p>
              </div>
              <Calendar className="w-5 h-5 text-[#1D4ED8]" />
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              {isAm ? 'ትኩረት የሚደረግባቸው ትምህርቶች' : 'Priority Academic Subjects'}
            </span>
            <input
              type="text"
              value={draft.academicSubjects}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  academicSubjects: e.target.value,
                }))
              }
              placeholder={
                isAm
                  ? 'ለምሳሌ፦ ሂሳብ፣ ባዮሎጂ፣ እንግሊዝኛ፣ ፊዚክስ'
                  : 'e.g. Mathematics, Biology, Chemistry, English'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </label>

          <button
            type="button"
            disabled={saving || academicDoneToday}
            onClick={() => handleCheckIn('academic')}
            className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              academicDoneToday
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-[#1D4ED8] text-white hover:bg-blue-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {academicDoneToday
                ? isAm
                  ? 'የዛሬው የትምህርት ጥናት ተጠናቋል ✓'
                  : 'Completed Academic Study Today ✓'
                : isAm
                  ? 'ዛሬ ትምህርቴን አጥንቻለሁ — አስመዝግብ'
                  : 'Mark Today’s Academic Study Done'}
            </span>
          </button>
        </div>
      </div>

      {/* Personal Goal */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
          <Sparkles className="w-4 h-4 text-[#B45309]" />
          <span>
            {isAm
              ? 'የግል የጥናት እና የሕይወት ግብ'
              : 'Personal Study & Character Goal'}
          </span>
        </div>
        <textarea
          rows={2}
          value={draft.personalGoal}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, personalGoal: e.target.value }))
          }
          placeholder={
            isAm
              ? 'ለምሳሌ፦ በዚህ ወር የመዝሙረ ዳዊትን መጽሐፍ መጨረስ እና በሂሳብ 95%+ ውጤት ማምጣት።'
              : 'e.g. Read 2 Bible chapters each morning and practice mathematics 45 minutes daily.'
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs sm:text-sm"
        />
      </div>
    </form>
  );
};
