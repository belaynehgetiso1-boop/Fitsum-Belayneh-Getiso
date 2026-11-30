import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Edit3,
  ExternalLink,
  Filter,
  HeartPulse,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  ClassStatus,
  MemberProfile,
  MemberRegistration,
} from '../../types/models.ts';
import type { Locale } from '../../i18n/translations.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import {
  getClassTrack,
  PATHFINDER_HONORS_CATALOG,
} from '../../lib/pathfinderCurriculum.ts';
import { PATHFINDER_COURSES } from '../../lib/pathfinderCourses.ts';
import { SafeImage } from '../SafeImage.tsx';
import { ProgressCharts } from '../progress/ProgressCharts.tsx';
import {
  ADVENTURER_CLASSES,
  ALL_CLUB_CLASSES,
  compressImageToWebP,
  hasImportantMedicalNotes,
  isAdventurerClass,
  PATHFINDER_CLASSES,
  UNIFORM_SIZES,
} from './AdminUtils.ts';

interface MemberProfilesTabProps {
  locale: Locale;
  registrations: MemberRegistration[];
  getIdToken: () => Promise<string | null>;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}

const CLASS_STATUS_OPTIONS: ClassStatus[] = [
  'In Progress',
  'Ready for Investiture',
  'Invested',
  'Paused',
];

export const MemberProfilesTab: React.FC<MemberProfilesTabProps> = ({
  locale,
  registrations,
  getIdToken,
  onStatus,
  onError,
}) => {
  const isAm = locale === 'am';
  const { isOwner } = useAuth();
  const { visitMemberPortal } = useRouter();
  const [profiles, setProfiles] = useState<MemberProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [divisionFilter, setDivisionFilter] = useState<
    'all' | 'pathfinder' | 'adventurer'
  >('all');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [progressFilter, setProgressFilter] = useState<
    'all' | 'incomplete' | 'complete' | 'not-started'
  >('all');
  const [missingReqFilter, setMissingReqFilter] = useState('all');
  const [expandedReqProfileId, setExpandedReqProfileId] = useState<
    string | null
  >(null);
  const [quickSavingId, setQuickSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grouped' | 'table'>('grouped');

  // Modal state (Create or Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<MemberProfile | null>(
    null,
  );
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | ''>('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [assignedClass, setAssignedClass] = useState('Friend');
  const [classStatus, setClassStatus] = useState<ClassStatus>('In Progress');
  const [earnedHonors, setEarnedHonors] = useState<string[]>([]);
  const [customHonor, setCustomHonor] = useState('');
  const [completedRequirements, setCompletedRequirements] = useState<string[]>(
    [],
  );
  const [completedCourses, setCompletedCourses] = useState<string[]>([]);
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'am'>('en');
  const [bio, setBio] = useState('');
  const [healthNotes, setHealthNotes] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [uniformSize, setUniformSize] = useState('M');
  const [hasUniform, setHasUniform] = useState(false);
  const [isPublicInDirectory, setIsPublicInDirectory] = useState(false);
  const [registrationId, setRegistrationId] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/admin/member-profiles', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setProfiles(data.profiles || []);
      }
    } catch (err) {
      console.error('Failed to load member profiles:', err);
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const openCreateModal = () => {
    setEditingProfile(null);
    setEmail('');
    setFullName('');
    setAge('12');
    setGender('Male');
    setPhotoUrl('');
    setAssignedClass('Explorer');
    setClassStatus('In Progress');
    setEarnedHonors([]);
    setCustomHonor('');
    setCompletedRequirements([]);
    setCompletedCourses([]);
    setPreferredLanguage('en');
    setBio('');
    setHealthNotes('');
    setParentName('');
    setParentPhone('');
    setEmergencyContact('');
    setUniformSize('M');
    setHasUniform(false);
    setIsPublicInDirectory(false);
    setRegistrationId('');
    setAdminNotes('');
    setModalOpen(true);
  };

  const openEditModal = (p: MemberProfile) => {
    setEditingProfile(p);
    setEmail(p.email);
    setFullName(p.fullName);
    setAge(p.age ? String(p.age) : '');
    setGender(p.gender || '');
    setPhotoUrl(p.photoUrl || '');
    setAssignedClass(p.assignedClass);
    setClassStatus(p.classStatus);
    setEarnedHonors(p.earnedHonors || []);
    setCustomHonor('');
    setCompletedRequirements(p.completedRequirements || []);
    setCompletedCourses(p.completedCourses || []);
    setPreferredLanguage(p.preferredLanguage === 'am' ? 'am' : 'en');
    setBio(p.bio || '');
    setHealthNotes(p.healthNotes || '');
    setParentName(p.parentName || '');
    setParentPhone(p.parentPhone || '');
    setEmergencyContact(p.emergencyContact || '');
    setUniformSize(p.uniformSize || 'M');
    setHasUniform(p.hasUniform);
    setIsPublicInDirectory(p.isPublicInDirectory);
    setRegistrationId(p.registrationId || '');
    setAdminNotes(p.adminNotes || '');
    setModalOpen(true);
  };

  const handlePhotoUpload = async (file: File) => {
    try {
      const res = await compressImageToWebP(file);
      setPhotoUrl(res.dataUrl);
    } catch {
      onError('Could not process profile image.');
    }
  };

  const toggleHonor = (honor: string) => {
    setEarnedHonors((prev) =>
      prev.includes(honor) ? prev.filter((h) => h !== honor) : [...prev, honor],
    );
  };

  const handleAddCustomHonor = () => {
    const trimmed = customHonor.trim();
    if (!trimmed) return;
    if (!earnedHonors.includes(trimmed)) {
      setEarnedHonors((prev) => [...prev, trimmed]);
    }
    setCustomHonor('');
  };

  const toggleRequirement = (reqId: string) => {
    setCompletedRequirements((prev) =>
      prev.includes(reqId) ? prev.filter((r) => r !== reqId) : [...prev, reqId],
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    onStatus('');
    setSaving(true);
    try {
      const token = await getIdToken();
      const payload = {
        ...(!editingProfile ? { email: email.trim().toLowerCase() } : {}),
        fullName: fullName.trim(),
        age: age ? Number(age) : null,
        gender: gender || null,
        photoUrl: photoUrl.trim() || null,
        assignedClass,
        classStatus,
        earnedHonors,
        completedRequirements,
        completedCourses,
        preferredLanguage,
        bio: bio.trim() || null,
        healthNotes: healthNotes.trim() || null,
        parentName: parentName.trim() || null,
        parentPhone: parentPhone.trim() || null,
        emergencyContact: emergencyContact.trim() || null,
        uniformSize: uniformSize || null,
        hasUniform,
        isPublicInDirectory,
        registrationId: registrationId || null,
        adminNotes: adminNotes.trim() || null,
      };

      const url = editingProfile
        ? `/api/admin/member-profiles/${editingProfile.id}`
        : '/api/admin/member-profiles';
      const method = editingProfile ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Failed to save member profile.');
      } else {
        setModalOpen(false);
        await loadProfiles();
        onStatus(
          editingProfile
            ? isAm
              ? `የ${fullName} መገለጫ እና ሂደት ተዘምኗል።`
              : `Updated progress & profile for ${fullName}.`
            : isAm
              ? `ለ${email} መገለጫ ተፈጥሯል።`
              : `Created member profile for ${email}.`,
        );
      }
    } catch {
      onError('Network error while saving member profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProfile = async (id: string) => {
    onError('');
    const token = await getIdToken();
    const res = await fetch(`/api/admin/member-profiles/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setConfirmDeleteId(null);
      await loadProfiles();
      onStatus(isAm ? 'መገለጫው ተሰርዟል።' : 'Member profile deleted.');
    } else {
      onError('Unable to delete member profile.');
    }
  };

  const handleQuickUpdateProfile = async (
    profile: MemberProfile,
    updates: Partial<{
      classStatus: ClassStatus;
      completedRequirements: string[];
    }>,
    successMsgEn: string,
    successMsgAm: string,
  ) => {
    onError('');
    setQuickSavingId(profile.id);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch(`/api/admin/member-profiles/${profile.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Failed to update member profile.');
        return;
      }
      setProfiles((prev) =>
        prev.map((item) => (item.id === profile.id ? data.profile : item)),
      );
      onStatus(isAm ? successMsgAm : successMsgEn);
    } catch {
      onError('Network error while updating member profile.');
    } finally {
      setQuickSavingId(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts: Record<ClassStatus, number> = {
      'In Progress': 0,
      'Ready for Investiture': 0,
      Invested: 0,
      Paused: 0,
    };
    for (const p of profiles) {
      if (p.classStatus in counts) counts[p.classStatus] += 1;
    }
    return counts;
  }, [profiles]);

  const requirementFilterOptions = useMemo(() => {
    const allTracks = ALL_CLUB_CLASSES.map((cls) => getClassTrack(cls));
    const tracks =
      classFilter === 'all'
        ? allTracks
        : allTracks.filter((t) => t.id === classFilter);
    return tracks.flatMap((t) =>
      t.requirements.map((r) => ({
        id: r.id,
        classId: t.id,
        label: `${t.id}: ${isAm ? r.titleAm : r.titleEn}`,
      })),
    );
  }, [classFilter, isAm]);

  const hasActiveFilters =
    search.trim() !== '' ||
    divisionFilter !== 'all' ||
    classFilter !== 'all' ||
    statusFilter !== 'all' ||
    progressFilter !== 'all' ||
    missingReqFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setDivisionFilter('all');
    setClassFilter('all');
    setStatusFilter('all');
    setProgressFilter('all');
    setMissingReqFilter('all');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      const isAdv = isAdventurerClass(p.assignedClass);
      if (divisionFilter === 'adventurer' && !isAdv) return false;
      if (divisionFilter === 'pathfinder' && isAdv) return false;
      if (classFilter !== 'all' && p.assignedClass !== classFilter)
        return false;
      if (statusFilter !== 'all' && p.classStatus !== statusFilter)
        return false;

      const track = getClassTrack(p.assignedClass);
      const totalReqs = track.requirements.length || 1;
      const doneReqs = track.requirements.filter((r) =>
        p.completedRequirements.includes(r.id),
      ).length;

      if (progressFilter === 'complete' && doneReqs < totalReqs) return false;
      if (
        progressFilter === 'incomplete' &&
        (doneReqs === totalReqs || totalReqs === 0)
      )
        return false;
      if (progressFilter === 'not-started' && doneReqs > 0) return false;

      if (missingReqFilter !== 'all') {
        const reqBelongsToTrack = track.requirements.some(
          (r) => r.id === missingReqFilter,
        );
        if (
          !reqBelongsToTrack ||
          p.completedRequirements.includes(missingReqFilter)
        ) {
          return false;
        }
      }

      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.assignedClass.toLowerCase().includes(q) ||
        p.classStatus.toLowerCase().includes(q) ||
        (p.bio || '').toLowerCase().includes(q) ||
        (p.parentName || '').toLowerCase().includes(q) ||
        (p.parentPhone || '').toLowerCase().includes(q) ||
        (p.healthNotes || '').toLowerCase().includes(q) ||
        (p.adminNotes || '').toLowerCase().includes(q) ||
        p.earnedHonors.some((h) => h.toLowerCase().includes(q)) ||
        track.requirements.some(
          (r) =>
            r.titleEn.toLowerCase().includes(q) ||
            r.titleAm.toLowerCase().includes(q),
        )
      );
    });
  }, [
    profiles,
    search,
    divisionFilter,
    classFilter,
    statusFilter,
    progressFilter,
    missingReqFilter,
  ]);

  const currentTrack = getClassTrack(assignedClass);

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#B45309]" />
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">
                {isAm
                  ? 'የአባላት መገለጫ መፈለጊያ እና ማጣሪያ'
                  : 'Find Member Profiles, Requirements & Status'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isAm
                  ? `ከ${profiles.length} መገለጫዎች ውስጥ ${filtered.length} እየታየ ነው`
                  : `Showing ${filtered.length} of ${profiles.length} member profiles`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center bg-[#F8FAFC] border border-slate-200 rounded-lg p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                className={`px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${
                  viewMode === 'grouped'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {isAm ? 'በክፍል ተከፍሎ' : 'Grouped by Class'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {isAm ? 'ጠቅላላ ሰንጠረዥ' : 'Table'}
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-[#F8FAFC] border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAm ? 'ማጣሪያ አጽዳ' : 'Reset Filters'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={loadProfiles}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              <span>{isAm ? 'አድስ' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {isAm ? 'አዲስ የአባል መገለጫ ፍጠር' : 'Create Member Profile'}
              </span>
            </button>
          </div>
        </div>

        {/* Division + Status Quick-Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border font-mono-tabular cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {isAm ? 'ሁሉም' : 'All'} ({profiles.length})
            </button>
            {CLASS_STATUS_OPTIONS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() =>
                  setStatusFilter((prev) => (prev === st ? 'all' : st))
                }
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border font-mono-tabular cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {st} ({statusCounts[st]})
              </button>
            ))}
          </div>

          <div className="inline-flex items-center bg-[#F8FAFC] border border-slate-200 rounded-lg p-0.5 text-xs">
            {(
              [
                { id: 'all', label: isAm ? 'ሁሉም ክለቦች' : 'All Divisions' },
                { id: 'pathfinder', label: 'Pathfinders' },
                { id: 'adventurer', label: 'Adventurers' },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDivisionFilter(d.id);
                  setClassFilter('all');
                }}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  divisionFilter === d.id
                    ? d.id === 'adventurer'
                      ? 'bg-[#800020] text-white'
                      : 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Dropdown Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <div className="relative lg:col-span-4">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isAm
                  ? 'ስም፣ ኢሜይል፣ ወላጅ፣ ባጅ ወይም መስፈርት ፈልግ...'
                  : 'Search name, email, parent, honor, requirement...'
              }
              className="w-full pl-8 pr-8 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value);
              setMissingReqFilter('all');
            }}
            aria-label="Filter by club class"
            className="lg:col-span-2 px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
          >
            <option value="all">{isAm ? 'ሁሉም ክፍሎች' : 'All Classes'}</option>
            <optgroup label="Pathfinder Classes (10–15)">
              {PATHFINDER_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
            <optgroup label="Adventurer Classes (4–9)">
              {ADVENTURER_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by class status"
            className="lg:col-span-2 px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
          >
            <option value="all">
              {isAm ? 'ሁሉም የክፍል ሁኔታዎች' : 'All Class Statuses'}
            </option>
            {CLASS_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={progressFilter}
            onChange={(e) =>
              setProgressFilter(
                e.target.value as
                  | 'all'
                  | 'incomplete'
                  | 'complete'
                  | 'not-started',
              )
            }
            aria-label="Filter by requirement completion"
            className="lg:col-span-2 px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
          >
            <option value="all">
              {isAm ? 'ሁሉም የመስፈርት ሂደት' : 'All Progress Levels'}
            </option>
            <option value="incomplete">
              {isAm ? 'መስፈርት የቀራቸው (<100%)' : 'Missing Requirements (<100%)'}
            </option>
            <option value="complete">
              {isAm ? 'ሁሉንም ያጠናቀቁ (100%)' : 'All Requirements Done (100%)'}
            </option>
            <option value="not-started">
              {isAm ? 'ያልጀመሩ (0%)' : 'Not Started (0%)'}
            </option>
          </select>

          <select
            value={missingReqFilter}
            onChange={(e) => setMissingReqFilter(e.target.value)}
            aria-label="Filter members missing a specific requirement"
            className="lg:col-span-2 px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
          >
            <option value="all">
              {isAm ? 'የሚቀር መስፈርት (ሁሉም)' : 'Missing Requirement: Any'}
            </option>
            {requirementFilterOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {isAm ? `ያልተጠናቀቀ: ${opt.label}` : `Needs: ${opt.label}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Profiles: Grouped by Class or Table */}
      {(() => {
        const renderProfileRows = (list: MemberProfile[]) =>
          list.map((p) => {
            const track = getClassTrack(p.assignedClass);
            const doneReqs = track.requirements.filter((r) =>
              p.completedRequirements.includes(r.id),
            ).length;
            const pct = Math.round(
              (doneReqs / (track.requirements.length || 1)) * 100,
            );
            const quizPassedCount = Object.values(
              p.courseQuizProgress || {},
            ).filter((q) => q.passed).length;
            const hasMed = hasImportantMedicalNotes(p.healthNotes);
            const isExpanded = expandedReqProfileId === p.id;
            const isRowSaving = quickSavingId === p.id;

            return (
              <React.Fragment key={p.id}>
                <tr className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {p.photoUrl ? (
                          <SafeImage
                            src={p.photoUrl}
                            alt={p.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          p.fullName.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-[#0F172A]">
                          {p.fullName}
                        </div>
                        <div className="text-[11px] font-mono-tabular text-slate-500">
                          {p.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-xs space-y-1.5">
                    <span
                      className="inline-block px-2 py-0.5 font-bold text-white rounded-md"
                      style={{ backgroundColor: track.colorHex }}
                    >
                      {p.assignedClass}
                    </span>
                    <div>
                      <select
                        value={p.classStatus}
                        disabled={isRowSaving}
                        aria-label={`Change class status for ${p.fullName}`}
                        onChange={(e) =>
                          handleQuickUpdateProfile(
                            p,
                            { classStatus: e.target.value as ClassStatus },
                            `Updated status for ${p.fullName} to ${e.target.value}.`,
                            `የ${p.fullName} የክፍል ሁኔታ ወደ ${e.target.value} ተቀይሯል።`,
                          )
                        }
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#B45309] cursor-pointer disabled:opacity-60"
                      >
                        {CLASS_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-xs space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular font-semibold text-[#0F172A]">
                        {pct}% ({doneReqs}/{track.requirements.length} reqs)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedReqProfileId((prev) =>
                            prev === p.id ? null : p.id,
                          )
                        }
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded border cursor-pointer ${
                          isExpanded
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-[#F8FAFC] text-[#0F172A] border-slate-200 hover:border-amber-400'
                        }`}
                      >
                        <ClipboardCheck className="w-3 h-3 text-[#B45309]" />
                        <span>{isAm ? 'መስፈርቶች' : 'Edit Reqs'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 font-mono-tabular">
                      <span className="inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-[#B45309]" />
                        {p.earnedHonors.length} honors
                      </span>
                      <span>·</span>
                      <span>
                        {(p.completedCourses || []).length}/
                        {PATHFINDER_COURSES.length} courses
                      </span>
                      <span>·</span>
                      <span>
                        {quizPassedCount}/{PATHFINDER_COURSES.length} quizzes
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-xs max-w-[240px]">
                    {hasMed && (
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md mb-1">
                        <HeartPulse className="w-3 h-3" />
                        <span className="line-clamp-1">{p.healthNotes}</span>
                      </div>
                    )}
                    {p.parentPhone ? (
                      <div className="text-[11px] font-mono-tabular text-slate-600">
                        {p.parentName || 'Parent'}: {p.parentPhone}
                      </div>
                    ) : !hasMed ? (
                      <span className="text-slate-400">—</span>
                    ) : null}
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => visitMemberPortal(p.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-md hover:bg-amber-400 cursor-pointer"
                        title={
                          isAm
                            ? 'የአባሉን የግል ፖርታል ክፈት'
                            : 'Open this member’s full personal portal'
                        }
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isAm ? 'ፖርታል ጎብኝ' : 'Visit Portal'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-md hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                        <span>
                          {isAm ? 'አርትዕ' : 'Manage'}
                        </span>
                      </button>

                      {isOwner &&
                        (confirmDeleteId === p.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteProfile(p.id)}
                              className="px-2 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-1 text-[11px] text-slate-600 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                            aria-label="Delete member profile"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ))}
                    </div>
                  </td>
                </tr>

                {/* Expandable Inline Requirements Checklist Row */}
                {isExpanded && (
                  <tr className="bg-[#F8FAFC]">
                    <td colSpan={5} className="px-4 py-4 border-t border-slate-200">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-bold text-[#0F172A]">
                            {isAm
                              ? `${p.fullName} — የ${track.nameAm} መስፈርቶች (በቀጥታ ያዘምኑ)`
                              : `${p.fullName} — Quick Edit ${track.id} Class Requirements`}
                          </div>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="text-[11px] font-bold text-[#B45309] hover:underline cursor-pointer"
                          >
                            {isAm
                              ? 'ባጆችን፣ ግራፎችን እና ጤናን ይክፈቱ →'
                              : 'Open Full Charts, Honors & Health →'}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {track.requirements.map((req) => {
                            const done = p.completedRequirements.includes(
                              req.id,
                            );
                            return (
                              <label
                                key={req.id}
                                className={`flex items-start gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                                  done
                                    ? 'bg-emerald-50 border-emerald-200 text-[#0F172A]'
                                    : 'bg-white border-slate-200 text-slate-700 hover:border-amber-300'
                                } ${isRowSaving ? 'opacity-60 pointer-events-none' : ''}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={done}
                                  disabled={isRowSaving}
                                  onChange={() => {
                                    const nextReqs = done
                                      ? p.completedRequirements.filter(
                                          (id) => id !== req.id,
                                        )
                                      : [...p.completedRequirements, req.id];
                                    handleQuickUpdateProfile(
                                      p,
                                      { completedRequirements: nextReqs },
                                      `Updated requirements for ${p.fullName}.`,
                                      `የ${p.fullName} የክፍል መስፈርቶች ተዘምነዋል።`,
                                    );
                                  }}
                                  className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300"
                                />
                                <div className="space-y-0.5">
                                  <div className="font-medium leading-snug">
                                    {isAm ? req.titleAm : req.titleEn}
                                  </div>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                                    {req.pillar}
                                  </span>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          });

        if (viewMode === 'grouped') {
          const classesToRender = ALL_CLUB_CLASSES.filter((cls) => {
            const isAdv = isAdventurerClass(cls);
            if (divisionFilter === 'adventurer' && !isAdv) return false;
            if (divisionFilter === 'pathfinder' && isAdv) return false;
            if (classFilter !== 'all' && cls !== classFilter) return false;
            if (!hasActiveFilters && !isAdv) return true;
            return filtered.some((p) => p.assignedClass === cls);
          });
          return (
            <div className="space-y-4">
              {classesToRender.map((cls) => {
                const track = getClassTrack(cls);
                const groupProfiles = filtered.filter(
                  (p) => p.assignedClass === cls,
                );
                return (
                  <div
                    key={cls}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <div className="px-4 py-3 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="px-2.5 py-0.5 text-xs font-bold text-white rounded-md"
                          style={{ backgroundColor: track.colorHex }}
                        >
                          {isAm ? track.nameAm : cls}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {isAm ? `${cls} ክፍል` : `${track.ageRange} yrs track`}
                        </span>
                      </div>
                      <span className="text-xs font-bold font-mono-tabular text-[#0F172A]">
                        {groupProfiles.length} {isAm ? 'መገለጫዎች' : 'profiles'}
                      </span>
                    </div>
                    {groupProfiles.length === 0 ? (
                      <div className="px-4 py-5 text-xs text-slate-400 text-center">
                        {isAm
                          ? 'በዚህ ክፍል የአባል መገለጫ የለም።'
                          : `No member profiles in ${cls} yet.`}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <tbody className="divide-y divide-slate-100 text-sm">
                            {renderProfileRows(groupProfiles)}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
              {filtered.length === 0 && profiles.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-xl py-8 text-center text-slate-500 text-xs">
                  No member profiles match your filters.
                </div>
              )}
            </div>
          );
        }

        return (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Member & Email</th>
                  <th className="py-3 px-4">Class & Status</th>
                  <th className="py-3 px-4">Progress & Honors</th>
                  <th className="py-3 px-4">Health / Contacts (Private)</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-slate-500 text-xs"
                    >
                      {profiles.length === 0
                        ? 'No signed-in member profiles yet. Profiles are automatically created when members sign in on Pathfinder Progress, or you can create one here.'
                        : 'No member profiles match your filters.'}
                    </td>
                  </tr>
                ) : (
                  renderProfileRows(filtered)
                )}
              </tbody>
            </table>
          </div>
        );
      })()}

      {/* Manage Member Progress & Profile Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto"
          >
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <UserCheck className="w-5 h-5 text-amber-400" />
                <h2 className="text-base font-extrabold">
                  {editingProfile
                    ? `Manage Profile & Progress · ${editingProfile.fullName}`
                    : 'Create Member Profile'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {editingProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      visitMemberPortal(editingProfile.id);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-md hover:bg-amber-400 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{isAm ? 'ፖርታል ጎብኝ' : 'Visit Portal'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 text-slate-300 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Identity & Photo */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#0F172A] text-white font-bold flex items-center justify-center shrink-0">
                  {photoUrl ? (
                    <SafeImage
                      src={photoUrl}
                      alt={fullName || 'Avatar'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (fullName || 'MP').slice(0, 2).toUpperCase()
                  )}
                </div>
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Member Google Email *
                    </span>
                    <input
                      type="email"
                      required
                      disabled={Boolean(editingProfile)}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular disabled:bg-slate-100"
                    />
                  </label>
                  <div className="flex items-end gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#B45309]" />
                      <span>Upload Photo</span>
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
                    {photoUrl && (
                      <button
                        type="button"
                        onClick={() => setPhotoUrl('')}
                        className="px-2.5 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Core Profile & Standing */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Club Class *
                  </span>
                  <select
                    value={assignedClass}
                    onChange={(e) => setAssignedClass(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
                  >
                    <optgroup label="Pathfinder (10–15)">
                      {PATHFINDER_CLASSES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Adventurer (4–9)">
                      {ADVENTURER_CLASSES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Class Status *
                  </span>
                  <select
                    value={classStatus}
                    onChange={(e) =>
                      setClassStatus(e.target.value as ClassStatus)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
                  >
                    {CLASS_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Age
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Gender
                  </span>
                  <select
                    value={gender}
                    onChange={(e) =>
                      setGender(
                        e.target.value === 'Male' || e.target.value === 'Female'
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
                    Portal Language
                  </span>
                  <select
                    value={preferredLanguage}
                    onChange={(e) =>
                      setPreferredLanguage(
                        e.target.value === 'am' ? 'am' : 'en',
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                  >
                    <option value="en">English</option>
                    <option value="am">Amharic (አማርኛ)</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Link to Registration Record
                  </span>
                  <select
                    value={registrationId}
                    onChange={(e) => setRegistrationId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                  >
                    <option value="">Not linked</option>
                    {registrations.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.fullName} ({r.assignedClass} · {r.status})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Admin Recharts Member Progress Overview */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Member Completion Analytics (Admin & Owner View)
                </span>
                <ProgressCharts
                  assignedClass={assignedClass}
                  earnedHonors={earnedHonors}
                  completedRequirements={completedRequirements}
                  completedCourses={completedCourses}
                  lang={isAm ? 'am' : 'en'}
                  compact
                />
                {editingProfile?.studyReminders && (
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Study Reminders: Bible ({editingProfile.studyReminders.bibleTime} ·{' '}
                      {editingProfile.studyReminders.bibleStreak}d streak) · Academic (
                      {editingProfile.studyReminders.academicTime} ·{' '}
                      {editingProfile.studyReminders.academicStreak}d streak)
                    </span>
                    {editingProfile.studyReminders.personalGoal && (
                      <span className="text-[#0F172A] font-medium">
                        Goal: {editingProfile.studyReminders.personalGoal}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Class Requirements Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  {currentTrack.id} Class Requirements Completed
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentTrack.requirements.map((req) => {
                    const checked = completedRequirements.includes(req.id);
                    return (
                      <label
                        key={req.id}
                        className={`flex items-start gap-2 p-2.5 rounded-lg border text-xs cursor-pointer ${
                          checked
                            ? 'bg-emerald-50/70 border-emerald-200 text-[#0F172A]'
                            : 'bg-[#F8FAFC] border-slate-200 text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRequirement(req.id)}
                          className="mt-0.5 w-3.5 h-3.5 rounded"
                        />
                        <span>{req.titleEn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Earned Honors Selector */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Awarded Honors ({earnedHonors.length})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={customHonor}
                      onChange={(e) => setCustomHonor(e.target.value)}
                      placeholder="Add custom honor..."
                      className="rounded-md border border-slate-300 px-2.5 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomHonor}
                      className="px-2.5 py-1 text-xs font-bold bg-[#0F172A] text-white rounded-md cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-[#F8FAFC] border border-slate-200 rounded-lg">
                  {Array.from(
                    new Set([...PATHFINDER_HONORS_CATALOG, ...earnedHonors]),
                  ).map((honor) => {
                    const selected = earnedHonors.includes(honor);
                    return (
                      <button
                        key={honor}
                        type="button"
                        onClick={() => toggleHonor(honor)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border cursor-pointer ${
                          selected
                            ? 'bg-[#F59E0B] text-[#0F172A] border-[#F59E0B]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {selected && <Award className="w-3 h-3" />}
                        <span>{honor}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Private Health, Contacts & Uniform */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Parent Name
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
                    Parent Phone
                  </span>
                  <input
                    type="tel"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Uniform Size & Issued
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={uniformSize}
                      onChange={(e) => setUniformSize(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white"
                    >
                      {UNIFORM_SIZES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasUniform}
                        onChange={(e) => setHasUniform(e.target.checked)}
                      />
                      <span>Has Uniform</span>
                    </label>
                  </div>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  Member Short Bio (Private)
                </span>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Member short biography, testimony, or interests..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Health / Allergy Notes (Private)
                  </span>
                  <textarea
                    rows={2}
                    value={healthNotes}
                    onChange={(e) => setHealthNotes(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Admin Notes (Leadership Only)
                  </span>
                  <textarea
                    rows={2}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </label>
              </div>

              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-600">
                <strong className="text-[#0F172A]">
                  {isAm ? 'የግላዊነት ጥበቃ:' : 'Strict Privacy:'}
                </strong>{' '}
                {isAm
                  ? 'የአባሉ መረጃ፣ ጤና፣ ውጤቶች እና መገለጫ ለባለቤቱ እና ለክለብ አስተዳዳሪዎች ብቻ ይታያሉ።'
                  : 'Member records, health notes, quiz scores, and progress are strictly private to the signed-in member and Club Admins only.'}
              </div>
            </div>

            <div className="bg-[#F8FAFC] border-t border-slate-200 px-6 py-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-slate-300 bg-white text-slate-700 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Member Profile'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
