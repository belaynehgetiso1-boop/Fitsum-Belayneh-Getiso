import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Crown,
  Edit3,
  Globe,
  Lock,
  Plus,
  Save,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  AuthorizedAdminEntry,
  ClassTeacherEntry,
  ClubEvent,
  LeaderEntry,
  PathfinderClassName,
  SiteSettings,
} from '../../types/models.ts';
import type { Locale } from '../../i18n/translations.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { SafeImage } from '../SafeImage.tsx';
import {
  compressImageToWebP,
  OFFICIAL_NON_ADMIN_EMAIL,
  PATHFINDER_CLASSES,
  PRESET_COVERS,
  PRIMARY_ADMIN_EMAIL,
} from './AdminUtils.ts';

interface SiteAndLeadershipTabProps {
  locale: Locale;
  events: ClubEvent[];
  leaders: LeaderEntry[];
  siteSettings: SiteSettings | null;
  getIdToken: () => Promise<string | null>;
  onRefreshPublicData: () => Promise<void>;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}

export const SiteAndLeadershipTab: React.FC<SiteAndLeadershipTabProps> = ({
  locale,
  events,
  leaders,
  siteSettings,
  getIdToken,
  onRefreshPublicData,
  onStatus,
  onError,
}) => {
  const isAm = locale === 'am';
  const { isOwner } = useAuth();

  // Site Settings form state
  const [heroEyebrowEn, setHeroEyebrowEn] = useState('');
  const [heroEyebrowAm, setHeroEyebrowAm] = useState('');
  const [heroTitleEn, setHeroTitleEn] = useState('');
  const [heroTitleAm, setHeroTitleAm] = useState('');
  const [heroSubtitleEn, setHeroSubtitleEn] = useState('');
  const [heroSubtitleAm, setHeroSubtitleAm] = useState('');
  const [heroTaglineEn, setHeroTaglineEn] = useState('');
  const [heroTaglineAm, setHeroTaglineAm] = useState('');
  const [announcementHeadingEn, setAnnouncementHeadingEn] = useState('');
  const [announcementHeadingAm, setAnnouncementHeadingAm] = useState('');
  const [featuredEventId, setFeaturedEventId] = useState<string>('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [statHikesCount, setStatHikesCount] = useState('');
  const [statProgramsCount, setStatProgramsCount] = useState('');
  const [statWorkshopsCount, setStatWorkshopsCount] = useState('');
  const [statFoundedYear, setStatFoundedYear] = useState('');
  const [clubPhone, setClubPhone] = useState('');
  const [clubEmail, setClubEmail] = useState('');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [tiktokHandle, setTiktokHandle] = useState('');
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [regClosedEn, setRegClosedEn] = useState('');
  const [regClosedAm, setRegClosedAm] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  // Leaders form state
  const [editingLeaderId, setEditingLeaderId] = useState<string | null>(null);
  const [leaderType, setLeaderType] = useState<'current' | 'historical'>(
    'current',
  );
  const [roleOrTermEn, setRoleOrTermEn] = useState('');
  const [roleOrTermAm, setRoleOrTermAm] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameAm, setNameAm] = useState('');
  const [phoneDisplay, setPhoneDisplay] = useState('');
  const [noteEn, setNoteEn] = useState('');
  const [noteAm, setNoteAm] = useState('');
  const [sortOrder, setSortOrder] = useState('10');
  const [savingLeader, setSavingLeader] = useState(false);
  const [confirmDeleteLeaderId, setConfirmDeleteLeaderId] = useState<
    string | null
  >(null);

  // Authorized Admin Team state
  const [admins, setAdmins] = useState<AuthorizedAdminEntry[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('Club Director / Secretary');
  const [savingTeam, setSavingTeam] = useState(false);
  const [confirmRemoveAdminId, setConfirmRemoveAdminId] = useState<
    number | null
  >(null);

  // Class Teachers management state
  const [teachers, setTeachers] = useState<ClassTeacherEntry[]>([]);
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherFullName, setTeacherFullName] = useState('');
  const [teacherAssignedClasses, setTeacherAssignedClasses] = useState<
    PathfinderClassName[]
  >(['Friend']);
  const [savingTeacher, setSavingTeacher] = useState(false);

  useEffect(() => {
    if (!siteSettings) return;
    setHeroEyebrowEn(siteSettings.heroEyebrowEn);
    setHeroEyebrowAm(siteSettings.heroEyebrowAm);
    setHeroTitleEn(siteSettings.heroTitleEn);
    setHeroTitleAm(siteSettings.heroTitleAm);
    setHeroSubtitleEn(siteSettings.heroSubtitleEn);
    setHeroSubtitleAm(siteSettings.heroSubtitleAm);
    setHeroTaglineEn(siteSettings.heroTaglineEn);
    setHeroTaglineAm(siteSettings.heroTaglineAm);
    setAnnouncementHeadingEn(siteSettings.announcementHeadingEn);
    setAnnouncementHeadingAm(siteSettings.announcementHeadingAm);
    setFeaturedEventId(siteSettings.featuredEventId || '');
    setHeroImageUrl(siteSettings.heroImageUrl);
    setStatHikesCount(siteSettings.statHikesCount);
    setStatProgramsCount(siteSettings.statProgramsCount);
    setStatWorkshopsCount(siteSettings.statWorkshopsCount);
    setStatFoundedYear(siteSettings.statFoundedYear);
    setClubPhone(siteSettings.clubPhone);
    setClubEmail(siteSettings.clubEmail);
    setTelegramHandle(siteSettings.telegramHandle);
    setTiktokHandle(siteSettings.tiktokHandle);
    setRegistrationOpen(siteSettings.registrationOpen);
    setRegClosedEn(siteSettings.registrationClosedMessageEn || '');
    setRegClosedAm(siteSettings.registrationClosedMessageAm || '');
  }, [siteSettings]);

  const loadAdminTeam = useCallback(async () => {
    try {
      const token = await getIdToken();
      if (!token) return;
      const [teamRes, teacherRes] = await Promise.all([
        fetch('/api/admin/team', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/admin/teachers', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (teamRes.ok) {
        const data = await teamRes.json();
        setAdmins(data.admins || []);
      }
      if (teacherRes.ok) {
        const tData = await teacherRes.json();
        setTeachers(tData.teachers || []);
      }
    } catch (err) {
      console.error('Failed to load admin team:', err);
    }
  }, [getIdToken]);

  useEffect(() => {
    loadAdminTeam();
  }, [loadAdminTeam]);

  const toggleTeacherClass = (cls: PathfinderClassName) => {
    setTeacherAssignedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls],
    );
  };

  const handleSaveClassTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    onStatus('');
    if (teacherAssignedClasses.length === 0) {
      onError('Select at least one Pathfinder class for the teacher.');
      return;
    }
    setSavingTeacher(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/teachers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: teacherEmail,
          fullName: teacherFullName,
          assignedClasses: teacherAssignedClasses,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Unable to assign class teacher.');
      } else {
        setTeacherEmail('');
        setTeacherFullName('');
        setTeacherAssignedClasses(['Friend']);
        await loadAdminTeam();
        onStatus(
          isAm
            ? 'የክፍል መምህሩ በተሳካ ሁኔታ ተመድቧል።'
            : 'Class teacher assigned successfully.',
        );
      }
    } catch {
      onError('Network error while saving class teacher.');
    } finally {
      setSavingTeacher(false);
    }
  };

  const handleRemoveClassTeacher = async (id: number) => {
    onError('');
    onStatus('');
    const token = await getIdToken();
    const res = await fetch(`/api/admin/teachers/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await loadAdminTeam();
      onStatus(
        isAm ? 'የክፍል መምህሩ ተነስቷል።' : 'Class teacher assignment removed.',
      );
    } else {
      onError('Unable to remove class teacher.');
    }
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    onStatus('');
    setSavingSettings(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/site-settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          heroEyebrowEn,
          heroEyebrowAm,
          heroTitleEn,
          heroTitleAm,
          heroSubtitleEn,
          heroSubtitleAm,
          heroTaglineEn,
          heroTaglineAm,
          announcementHeadingEn,
          announcementHeadingAm,
          featuredEventId: featuredEventId || null,
          heroImageUrl,
          statHikesCount,
          statProgramsCount,
          statWorkshopsCount,
          statFoundedYear,
          clubPhone,
          clubEmail,
          telegramHandle,
          tiktokHandle,
          registrationOpen,
          registrationClosedMessageEn: regClosedEn,
          registrationClosedMessageAm: regClosedAm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Failed to save website settings.');
      } else {
        await onRefreshPublicData();
        onStatus(
          isAm
            ? 'የድረ-ገጹ ቅንብሮች በተሳካ ሁኔታ ተዘምነዋል።'
            : 'Website settings updated and published live.',
        );
      }
    } catch {
      onError('Network error while saving site settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleHeroImageUpload = async (file: File) => {
    try {
      const result = await compressImageToWebP(file);
      setHeroImageUrl(result.dataUrl);
    } catch {
      onError('Could not process hero image. Please select a JPG, PNG, or WebP file.');
    }
  };

  const resetLeaderForm = () => {
    setEditingLeaderId(null);
    setLeaderType('current');
    setRoleOrTermEn('');
    setRoleOrTermAm('');
    setNameEn('');
    setNameAm('');
    setPhoneDisplay('');
    setNoteEn('');
    setNoteAm('');
    setSortOrder('10');
  };

  const startEditLeader = (leader: LeaderEntry) => {
    setEditingLeaderId(leader.id);
    setLeaderType(leader.leaderType);
    setRoleOrTermEn(leader.roleOrTermEn);
    setRoleOrTermAm(leader.roleOrTermAm);
    setNameEn(leader.nameEn);
    setNameAm(leader.nameAm);
    setPhoneDisplay(leader.phoneDisplay);
    setNoteEn(leader.noteEn || '');
    setNoteAm(leader.noteAm || '');
    setSortOrder(String(leader.sortOrder));
  };

  const handleSaveLeader = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    onStatus('');
    setSavingLeader(true);
    try {
      const token = await getIdToken();
      const url = editingLeaderId
        ? `/api/admin/leaders/${editingLeaderId}`
        : '/api/admin/leaders';
      const method = editingLeaderId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          leaderType,
          roleOrTermEn,
          roleOrTermAm,
          nameEn,
          nameAm,
          phoneDisplay,
          noteEn,
          noteAm,
          sortOrder: Number(sortOrder) || 10,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Failed to save leadership entry.');
      } else {
        resetLeaderForm();
        await onRefreshPublicData();
        onStatus(
          editingLeaderId
            ? isAm
              ? 'የአመራር መረጃ ተስተካክሏል።'
              : 'Leadership entry updated.'
            : isAm
              ? 'አዲስ አመራር ተጨምሯል።'
              : 'Leadership entry added.',
        );
      }
    } catch {
      onError('Network error while saving leadership entry.');
    } finally {
      setSavingLeader(false);
    }
  };

  const handleDeleteLeader = async (id: string) => {
    onError('');
    const token = await getIdToken();
    const res = await fetch(`/api/admin/leaders/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setConfirmDeleteLeaderId(null);
      if (editingLeaderId === id) resetLeaderForm();
      await onRefreshPublicData();
      onStatus(isAm ? 'የአመራር መረጃ ተሰርዟል።' : 'Leadership entry removed.');
    } else {
      onError('Failed to remove leadership entry.');
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    onStatus('');
    setSavingTeam(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: newAdminEmail.trim().toLowerCase(),
          roleLabel: newAdminRole.trim() || 'Club Leader',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Unable to authorize email.');
      } else {
        setNewAdminEmail('');
        await loadAdminTeam();
        onStatus(
          isAm
            ? 'አዲስ የአስተዳዳሪ ኢሜይል ተፈቅዷል።'
            : 'Admin access granted to Google email.',
        );
      }
    } catch {
      onError('Network error while authorizing email.');
    } finally {
      setSavingTeam(false);
    }
  };

  const handleRemoveAdmin = async (id: number) => {
    onError('');
    const token = await getIdToken();
    const res = await fetch(`/api/admin/team/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      setConfirmRemoveAdminId(null);
      await loadAdminTeam();
      onStatus(isAm ? 'የአስተዳዳሪ ፈቃድ ተነስቷል።' : 'Admin access revoked.');
    } else {
      onError(data.error || 'Unable to remove admin.');
    }
  };

  const currentLeaders = leaders.filter((l) => l.leaderType === 'current');
  const historicalLeaders = leaders.filter(
    (l) => l.leaderType === 'historical',
  );

  return (
    <div className="space-y-10">
      {/* Owner Authority Status Banner (Rule 1 & Rule 6) */}
      <div
        className={`rounded-xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
          isOwner
            ? 'bg-amber-50/70 border-amber-300 text-[#0F172A]'
            : 'bg-slate-100 border-slate-300 text-[#0F172A]'
        }`}
      >
        <div className="flex items-start gap-3">
          {isOwner ? (
            <Crown className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
          ) : (
            <Lock className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <h3 className="text-sm font-extrabold">
              {isOwner
                ? isAm
                  ? `ያልተገደበ የዋናው ባለቤት ፈቃድ (${PRIMARY_ADMIN_EMAIL})`
                  : `Unlimited Primary Owner Mode (${PRIMARY_ADMIN_EMAIL})`
                : isAm
                  ? `ለዋናው ባለቤት ብቻ የተወሰነ (${PRIMARY_ADMIN_EMAIL})`
                  : `Primary Owner Only (${PRIMARY_ADMIN_EMAIL})`}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isOwner
                ? isAm
                  ? 'እንደ ዋናው ባለቤት/ገንቢ፣ የድረ-ገጽ ቅንብሮችን፣ የአመራር ዝርዝርን እና የአስተዳዳሪ አካውንቶችን ያለገደብ የመጨመር፣ የመቀየር እና የመሰረዝ ሙሉ ስልጣን አልዎት።'
                  : 'You hold unlimited Primary Owner/developer permissions to edit website settings, leadership roster, and authorize or revoke secondary administrators.'
                : isAm
                  ? 'የድረ-ገጹን ዋና ቅንብሮች፣ የአመራር ዝርዝርን እና አዲስ አስተዳዳሪ መፍቀድ ወይም ማንሳት የሚችለው ዋናው ባለቤት ብቻ ነው።'
                  : 'Site-wide configuration, Leadership roster edits, and authorizing or revoking administrators are strictly locked to the Primary Owner account only.'}
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Public Website & Home Page Control */}
      <form
        onSubmit={handleSaveSiteSettings}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-[#B45309]" />
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                {isAm
                  ? 'የመነሻ ገጽ፣ ማስታወቂያ እና የምዝገባ ቁጥጥር'
                  : 'Website Hero, Announcement & Registration Control'}
              </h2>
              <p className="text-xs text-slate-500">
                {isAm
                  ? 'እዚህ የሚደረጉ ለውጦች በመላው ድረ-ገጽ ላይ ወዲያውኑ ይታያሉ።'
                  : 'Changes saved here update the live Home, Leadership, Footer, and Registration pages immediately.'}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings || !isOwner}
            title={
              !isOwner
                ? `Primary Owner Only (${PRIMARY_ADMIN_EMAIL})`
                : undefined
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isOwner ? <Save className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              {!isOwner
                ? isAm
                  ? 'የባለቤት ፈቃድ ብቻ'
                  : 'Primary Owner Only'
                : savingSettings
                  ? isAm
                    ? 'በማስቀመጥ ላይ...'
                    : 'Saving...'
                  : isAm
                    ? 'ሁሉንም የድረ-ገጽ ቅንብሮች አስቀምጥ'
                    : 'Save Website Changes'}
            </span>
          </button>
        </div>

        {/* Public Registration Open/Paused Switch */}
        <div
          className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            registrationOpen
              ? 'bg-emerald-50/50 border-emerald-200'
              : 'bg-amber-50/70 border-amber-300'
          }`}
        >
          <div className="space-y-1">
            <div className="text-sm font-bold text-[#0F172A]">
              {isAm ? 'የወጣቶች የመስመር ላይ ምዝገባ' : 'Public Youth Registration Status'}
            </div>
            <p className="text-xs text-slate-600">
              {registrationOpen
                ? isAm
                  ? 'ክፍት ነው — ወላጆች በምዝገባ ገጹ አዲስ ጥያቄ መላክ ይችላሉ።'
                  : 'Open — Parents and youth can submit new registration requests online.'
                : isAm
                  ? 'ታግዷል — የምዝገባ ቅጹ ለሕዝብ ተዘግቷል (አስተዳዳሪ ግን አባላትን መጨመር ይችላል)።'
                  : 'Paused — Public registration form displays your notice below.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRegistrationOpen((v) => !v)}
            className={`px-4 py-2 text-xs font-bold rounded-lg border cursor-pointer shrink-0 ${
              registrationOpen
                ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                : 'bg-[#0F172A] text-white border-[#0F172A] hover:bg-slate-800'
            }`}
          >
            {registrationOpen
              ? isAm
                ? 'ክፍት ነው (ለማገድ ይጫኑ)'
                : 'Registration Open (Click to Pause)'
              : isAm
                ? 'ታግዷል (ለመክፈት ይጫኑ)'
                : 'Registration Paused (Click to Reopen)'}
          </button>
        </div>

        {!registrationOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Paused Notice (English)
              </span>
              <input
                type="text"
                value={regClosedEn}
                onChange={(e) => setRegClosedEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Paused Notice (Amharic)
              </span>
              <input
                type="text"
                value={regClosedAm}
                onChange={(e) => setRegClosedAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>
        )}

        {/* Home Announcement & Pinned Event */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isAm ? 'የመነሻ ገጽ ማስታወቂያና ዋና መርሐ ግብር' : 'Home Announcement Card'}
            </h3>
            <span className="text-[11px] font-medium text-[#B45309]">
              {isAm
                ? 'ባለቤትና አስተዳዳሪዎች ማንኛውንም ዓይነት ማስታወቂያ በ«ማስታወቂያዎች» ትር ማስተካከል ይችላሉ።'
                : 'Owner & Admins can add any kind of announcement and edit every part in the Announcements tab.'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Announcement Heading (EN)
              </span>
              <input
                type="text"
                required
                value={announcementHeadingEn}
                onChange={(e) => setAnnouncementHeadingEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Announcement Heading (AM)
              </span>
              <input
                type="text"
                required
                value={announcementHeadingAm}
                onChange={(e) => setAnnouncementHeadingAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Pinned Home Announcement Event
              </span>
              <select
                value={featuredEventId}
                onChange={(e) => setFeaturedEventId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="">
                  {isAm
                    ? 'በራስ-ሰር (የጥር ወይም ቀጣዩ መርሐ ግብር)'
                    : 'Automatic (January Program / Next Event)'}
                </option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {isAm ? ev.titleAm : ev.titleEn}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Hero Copy & Banner Image */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isAm ? 'የመነሻ ገጽ ዋና ጽሑፍና ምስል' : 'Home Hero Text & Background Banner'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Hero Eyebrow (EN)
              </span>
              <input
                type="text"
                required
                value={heroEyebrowEn}
                onChange={(e) => setHeroEyebrowEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Hero Eyebrow (AM)
              </span>
              <input
                type="text"
                required
                value={heroEyebrowAm}
                onChange={(e) => setHeroEyebrowAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Main Club Title (EN)
              </span>
              <input
                type="text"
                required
                value={heroTitleEn}
                onChange={(e) => setHeroTitleEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Main Club Title (AM)
              </span>
              <input
                type="text"
                required
                value={heroTitleAm}
                onChange={(e) => setHeroTitleAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Subtitle (EN)
              </span>
              <input
                type="text"
                required
                value={heroSubtitleEn}
                onChange={(e) => setHeroSubtitleEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Subtitle (AM)
              </span>
              <input
                type="text"
                required
                value={heroSubtitleAm}
                onChange={(e) => setHeroSubtitleAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Tagline (EN)
              </span>
              <textarea
                rows={2}
                required
                value={heroTaglineEn}
                onChange={(e) => setHeroTaglineEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Tagline (AM)
              </span>
              <textarea
                rows={2}
                required
                value={heroTaglineAm}
                onChange={(e) => setHeroTaglineAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2">
            <div className="md:col-span-3 aspect-video rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
              {heroImageUrl && (
                <SafeImage
                  src={heroImageUrl}
                  alt="Hero preview"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="md:col-span-9 space-y-2">
              <div className="flex flex-wrap gap-2">
                <select
                  value={
                    PRESET_COVERS.some((c) => c.url === heroImageUrl)
                      ? heroImageUrl
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) setHeroImageUrl(e.target.value);
                  }}
                  className="flex-1 min-w-[200px] rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  <option value="">Select preset banner photo...</option>
                  {PRESET_COVERS.map((c) => (
                    <option key={c.url} value={c.url}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>{isAm ? 'አዲስ ፎቶ ጫን' : 'Upload Custom Banner'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleHeroImageUpload(f);
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={heroImageUrl}
                onChange={(e) => setHeroImageUrl(e.target.value)}
                placeholder="/assets/..."
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono-tabular"
              />
            </div>
          </div>
        </div>

        {/* Stats & Official Channels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isAm ? 'የክለብ ስታቲስቲክስ' : 'Home Quick Stats'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Hikes
                </span>
                <input
                  type="text"
                  required
                  value={statHikesCount}
                  onChange={(e) => setStatHikesCount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular font-bold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Campouts
                </span>
                <input
                  type="text"
                  required
                  value={statProgramsCount}
                  onChange={(e) => setStatProgramsCount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular font-bold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Workshops
                </span>
                <input
                  type="text"
                  required
                  value={statWorkshopsCount}
                  onChange={(e) => setStatWorkshopsCount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular font-bold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Founded
                </span>
                <input
                  type="text"
                  required
                  value={statFoundedYear}
                  onChange={(e) => setStatFoundedYear(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular font-bold"
                />
              </label>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isAm ? 'ይፋዊ መገናኛ አድራሻዎች' : 'Official Contact Channels'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Club Phone
                </span>
                <input
                  type="text"
                  required
                  value={clubPhone}
                  onChange={(e) => setClubPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Club Email
                </span>
                <input
                  type="email"
                  required
                  value={clubEmail}
                  onChange={(e) => setClubEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Telegram Handle
                </span>
                <input
                  type="text"
                  required
                  value={telegramHandle}
                  onChange={(e) => setTelegramHandle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  TikTok Handle
                </span>
                <input
                  type="text"
                  required
                  value={tiktokHandle}
                  onChange={(e) => setTiktokHandle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                />
              </label>
            </div>
          </div>
        </div>
      </form>

      {/* Section 2: Leadership Directory & Historical Directors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSaveLeader}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#B45309]" />
              <h2 className="text-base font-bold text-[#0F172A]">
                {editingLeaderId
                  ? isAm
                    ? 'የአመራር መረጃ አስተካክል'
                    : 'Edit Leader Entry'
                  : isAm
                    ? 'አዲስ አመራር ጨምር'
                    : 'Add Club Leader or Director'}
              </h2>
            </div>
            {editingLeaderId && (
              <button
                type="button"
                onClick={resetLeaderForm}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {isAm ? 'ተመለስ' : 'Cancel Edit'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Section *
              </span>
              <select
                value={leaderType}
                onChange={(e) =>
                  setLeaderType(e.target.value as 'current' | 'historical')
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="current">Current Leadership</option>
                <option value="historical">Historical Director</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Sort Order
              </span>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {leaderType === 'current' ? 'Role (EN) *' : 'Term (EN) *'}
              </span>
              <input
                type="text"
                required
                value={roleOrTermEn}
                onChange={(e) => setRoleOrTermEn(e.target.value)}
                placeholder={
                  leaderType === 'current' ? 'Club Director' : '2016–2018 E.C.'
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {leaderType === 'current' ? 'Role (AM) *' : 'Term (AM) *'}
              </span>
              <input
                type="text"
                required
                value={roleOrTermAm}
                onChange={(e) => setRoleOrTermAm(e.target.value)}
                placeholder={
                  leaderType === 'current' ? 'የክለቡ ዳይሬክተር' : '2016–2018 ዓ.ም'
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Full Name (EN) *
              </span>
              <input
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Full Name (AM) *
              </span>
              <input
                type="text"
                required
                value={nameAm}
                onChange={(e) => setNameAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Phone Display *
            </span>
            <input
              type="text"
              required
              value={phoneDisplay}
              onChange={(e) => setPhoneDisplay(e.target.value)}
              placeholder="+251 9..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Note (EN)
              </span>
              <input
                type="text"
                value={noteEn}
                onChange={(e) => setNoteEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Note (AM)
              </span>
              <input
                type="text"
                value={noteAm}
                onChange={(e) => setNoteAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={savingLeader || !isOwner}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isOwner ? <Plus className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              {!isOwner
                ? `Primary Owner Only (${PRIMARY_ADMIN_EMAIL})`
                : savingLeader
                  ? 'Saving...'
                  : editingLeaderId
                    ? 'Update Leader'
                    : 'Add Leader'}
            </span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Current Leadership ({currentLeaders.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {currentLeaders.map((leader) => (
                <div
                  key={leader.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                      {isAm ? leader.roleOrTermAm : leader.roleOrTermEn}
                    </div>
                    <div className="text-sm font-bold text-[#0F172A]">
                      {isAm ? leader.nameAm : leader.nameEn}
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-500">
                      {leader.phoneDisplay}
                    </div>
                  </div>
                  {isOwner && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditLeader(leader)}
                        className="p-1.5 text-slate-500 hover:text-[#0F172A] rounded-md hover:bg-slate-100 cursor-pointer"
                        aria-label="Edit leader"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {confirmDeleteLeaderId === leader.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteLeader(leader.id)}
                            className="px-2 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteLeaderId(null)}
                            className="px-2 py-1 text-[11px] text-slate-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteLeaderId(leader.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                          aria-label="Delete leader"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Historical Directors ({historicalLeaders.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {historicalLeaders.map((leader) => (
                <div
                  key={leader.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-bold font-mono-tabular text-[#B45309]">
                      {isAm ? leader.roleOrTermAm : leader.roleOrTermEn}
                    </div>
                    <div className="text-sm font-bold text-[#0F172A]">
                      {isAm ? leader.nameAm : leader.nameEn}
                    </div>
                    <div className="text-xs text-slate-500">
                      {isAm ? leader.noteAm : leader.noteEn}
                    </div>
                  </div>
                  {isOwner && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditLeader(leader)}
                        className="p-1.5 text-slate-500 hover:text-[#0F172A] rounded-md hover:bg-slate-100 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {confirmDeleteLeaderId === leader.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteLeader(leader.id)}
                            className="px-2 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteLeaderId(null)}
                            className="px-2 py-1 text-[11px] text-slate-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteLeaderId(leader.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2.5: Pathfinder Class Teachers Assignment */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#B45309]" />
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {isAm
                  ? 'የጎዳና ፈላጊ ክፍል መምህራን (Class Teachers)'
                  : 'Pathfinder Class Teachers Assignment'}
              </h2>
              <p className="text-xs text-slate-500">
                {isAm
                  ? 'ለእያንዳንዱ ክፍል (ወዳጅ እስከ መሪ) የPDF ማስታወሻ፣ ቪዲዮ፣ ድምፅና የቤት ሥራ የሚጭኑ መምህራንን ይመድቡ።'
                  : 'Assign Google accounts as Class Teachers for specific Pathfinder classes (Friend–Guide) to upload PDF notes, videos, voice recordings, and assignments.'}
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSaveClassTeacher}
          className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የመምህሩ Google ኢሜይል *' : 'Teacher Google Email *'}
              </span>
              <input
                type="email"
                required
                value={teacherEmail}
                onChange={(e) => setTeacherEmail(e.target.value)}
                placeholder="teacher@gmail.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular bg-white"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የመምህሩ ሙሉ ስም *' : 'Teacher Full Name *'}
              </span>
              <input
                type="text"
                required
                value={teacherFullName}
                onChange={(e) => setTeacherFullName(e.target.value)}
                placeholder="e.g. Counselor Samuel"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              />
            </label>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">
              {isAm ? 'የሚያስተምሯቸው ክፍሎች' : 'Assigned Pathfinder Classes'}
            </span>
            <div className="flex flex-wrap gap-2">
              {PATHFINDER_CLASSES.map((cls) => {
                const checked = teacherAssignedClasses.includes(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => toggleTeacherClass(cls)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer ${
                      checked
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingTeacher}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>
              {savingTeacher
                ? isAm
                  ? 'በማስቀመጥ ላይ...'
                  : 'Saving...'
                : isAm
                  ? 'የክፍል መምህር መድብ'
                  : 'Assign Class Teacher'}
            </span>
          </button>
        </form>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {teachers.length === 0 ? (
            <div className="px-4 py-4 text-xs text-slate-500">
              {isAm
                ? 'እስካሁን የተመደበ ልዩ የክፍል መምህር የለም (አስተዳዳሪዎችና ባለቤቱ ሁሉንም ክፍሎች ማስተማር ይችላሉ)።'
                : 'No separate class teachers assigned yet (Club Admins and Primary Owner automatically have teaching access to all classes).'}
            </div>
          ) : (
            teachers.map((tr) => (
              <div
                key={tr.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-[#0F172A]">
                    {tr.fullName}{' '}
                    <span className="font-mono-tabular font-normal text-slate-500">
                      ({tr.email})
                    </span>
                  </div>
                  <div className="text-[#B45309] font-semibold">
                    {isAm ? 'ክፍሎች፦' : 'Classes:'} {tr.assignedClasses.join(' · ')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveClassTeacher(tr.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-red-200 text-red-700 rounded-md hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{isAm ? 'አንሳ' : 'Remove'}</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Section 3: Authorized Admin Team */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[#B45309]" />
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {isAm
                  ? 'የተፈቀደላቸው የአስተዳዳሪ አካውንቶች'
                  : 'Authorized Admin Team (Primary Owner Control)'}
              </h2>
              <p className="text-xs text-slate-500">
                {isAm
                  ? `አዲስ አስተዳዳሪ መጨመር ወይም መሰረዝ የሚችለው ዋናው ባለቤት (${PRIMARY_ADMIN_EMAIL}) ብቻ ነው።`
                  : `Only the Primary Owner (${PRIMARY_ADMIN_EMAIL}) can authorize or revoke secondary administrators. Secondary admins cannot add other admins.`}
              </p>
            </div>
          </div>
          {!isOwner && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 rounded-md">
              <Lock className="w-3.5 h-3.5 text-[#B45309]" />
              <span>Read-Only (Primary Owner Only)</span>
            </span>
          )}
        </div>

        {/* Rule 2 Explicit Official Contact Account Policy */}
        <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 flex items-start gap-2.5 text-xs text-slate-700">
          <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[#0F172A]">
              {isAm ? 'ይፋዊ የክለብ ኢሜይል ፖሊሲ:' : 'Official Contact Email Policy:'}
            </strong>{' '}
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              {OFFICIAL_NON_ADMIN_EMAIL}
            </span>{' '}
            {isAm
              ? 'ይፋዊ የክለብ መገናኛ ኢሜይል ብቻ ነው፤ በፍጹም የአስተዳዳሪ ወይም የባለቤት ፈቃድ ሊሰጠው አይችልም።'
              : 'is strictly the club’s official public Google contact account and is permanently blocked from admin or owner privileges.'}
          </div>
        </div>

        {isOwner && (
          <form
            onSubmit={handleAddAdmin}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <label className="sm:col-span-5 block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Leader Google Email *
              </span>
              <input
                type="email"
                required
                placeholder="leader@gmail.com"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
              />
            </label>
            <label className="sm:col-span-4 block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Role Label
              </span>
              <input
                type="text"
                value={newAdminRole}
                onChange={(e) => setNewAdminRole(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <button
              type="submit"
              disabled={savingTeam}
              className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer h-[34px]"
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-400" />
              <span>{savingTeam ? 'Adding...' : 'Authorize Admin'}</span>
            </button>
          </form>
        )}

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {admins.map((adm) => {
            const isProtected =
              adm.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
            return (
              <div
                key={adm.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-mono-tabular font-bold text-[#0F172A] flex items-center gap-2">
                    <span>{adm.email}</span>
                    {isProtected && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-amber-50 text-[#B45309] border border-amber-200 rounded-md">
                        <Crown className="w-3 h-3" />
                        Primary Owner
                      </span>
                    )}
                  </div>
                  <div className="text-slate-500">
                    {adm.roleLabel}
                    {adm.addedBy ? ` · Added by ${adm.addedBy}` : ''}
                  </div>
                </div>

                {!isProtected && isOwner && (
                  <div>
                    {confirmRemoveAdminId === adm.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRemoveAdmin(adm.id)}
                          className="px-2.5 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                        >
                          Confirm Revoke
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveAdminId(null)}
                          className="px-2 py-1 text-[11px] text-slate-600 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveAdminId(adm.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-red-200 text-red-700 rounded-md hover:bg-red-50 cursor-pointer"
                      >
                        <Check className="w-3 h-3 hidden" />
                        <Trash2 className="w-3 h-3" />
                        <span>Revoke</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
