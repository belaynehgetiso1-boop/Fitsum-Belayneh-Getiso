import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calendar,
  Check,
  Crown,
  Download,
  Edit3,
  Eye,
  Globe,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Megaphone,
  Phone,
  Pin,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type {
  ClubDivision,
  ClubEvent,
  EventCategory,
  EventDivision,
  GalleryCategory,
  GalleryItem,
  LeaderEntry,
  MemberRegistration,
  RegistrationStatus,
  SiteSettings,
} from '../types/models.ts';
import { toEthiopianDate } from '../lib/ethiopianDate.ts';
import { getClassTrack } from '../lib/pathfinderCurriculum.ts';
import { DualCalendarLine } from '../components/DualCalendarLine.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import {
  extractEthYearEc,
  mapEventCategoryToGalleryCategory,
} from '../components/gallery/EditGalleryCaptionModal.tsx';
import {
  ADVENTURER_CLASSES,
  ALL_CLUB_CLASSES,
  compressImageToWebP,
  exportRegistrationsCsv,
  hasImportantMedicalNotes,
  isAdventurerClass,
  PATHFINDER_CLASSES,
  PRESET_COVERS,
} from '../components/admin/AdminUtils.ts';
import {
  MemberFormModal,
  type MemberFormPayload,
  ReviewRequestModal,
} from '../components/admin/RegistrationModals.tsx';
import { SiteAndLeadershipTab } from '../components/admin/SiteAndLeadershipTab.tsx';
import { MemberProfilesTab } from '../components/admin/MemberProfilesTab.tsx';
import { SecurityShieldTab } from '../components/admin/SecurityShieldTab.tsx';
import { AnnouncementsTab } from '../components/admin/AnnouncementsTab.tsx';
import { PWAInstallButton } from '../components/PWAInstallButton.tsx';

interface AdminPageProps {
  events: ClubEvent[];
  gallery: GalleryItem[];
  leaders: LeaderEntry[];
  siteSettings: SiteSettings | null;
  onRefreshPublicData: () => Promise<void>;
}

type AdminTab =
  | 'requests'
  | 'members'
  | 'profiles'
  | 'announcements'
  | 'events'
  | 'gallery'
  | 'site'
  | 'security';

export const AdminPage: React.FC<AdminPageProps> = ({
  events,
  gallery,
  leaders,
  siteSettings,
  onRefreshPublicData,
}) => {
  const { locale, t, navigate } = useRouter();
  const isAm = locale === 'am';
  const {
    user,
    loading: authLoading,
    isAdmin,
    isOwner,
    adminChecked,
    error: authError,
    signInWithGoogle,
    logout,
    getIdToken,
  } = useAuth();

  const [tab, setTab] = useState<AdminTab>(() => {
    try {
      const requested = window.sessionStorage.getItem('adminInitialTab');
      if (requested === 'announcements') {
        window.sessionStorage.removeItem('adminInitialTab');
        return 'announcements';
      }
    } catch {
      // ignore storage errors
    }
    return 'requests';
  });
  const [registrations, setRegistrations] = useState<MemberRegistration[]>([]);
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Registration Requests tab state
  const [requestFilter, setRequestFilter] = useState<
    'pending' | 'declined' | 'all'
  >('pending');
  const [requestDivisionFilter, setRequestDivisionFilter] = useState<
    'all' | 'pathfinder' | 'adventurer'
  >('all');
  const [requestSearch, setRequestSearch] = useState('');
  const [reviewingRequest, setReviewingRequest] =
    useState<MemberRegistration | null>(null);
  const [savingRegAction, setSavingRegAction] = useState(false);

  // Confirmed Registered Persons List tab state
  const [memberSearch, setMemberSearch] = useState('');
  const [memberDivisionFilter, setMemberDivisionFilter] = useState<
    'all' | 'pathfinder' | 'adventurer'
  >('all');
  const [memberClassFilter, setMemberClassFilter] = useState('all');
  const [memberGenderFilter, setMemberGenderFilter] = useState('all');
  const [memberUniformFilter, setMemberUniformFilter] = useState<
    'all' | 'has' | 'needs'
  >('all');
  const [memberViewMode, setMemberViewMode] = useState<'grouped' | 'table'>(
    'grouped',
  );
  const [memberModalMode, setMemberModalMode] = useState<
    'create' | 'edit' | null
  >(null);
  const [editingMember, setEditingMember] = useState<MemberRegistration | null>(
    null,
  );
  const [memberModalError, setMemberModalError] = useState<string | null>(null);
  const [confirmDeleteRegId, setConfirmDeleteRegId] = useState<string | null>(
    null,
  );

  // Events tab state (Create + Edit)
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventDivisionFilter, setEventDivisionFilter] = useState<
    'all' | EventDivision
  >('all');
  const [eventDivision, setEventDivision] =
    useState<EventDivision>('pathfinder');
  const [titleEn, setTitleEn] = useState('');
  const [titleAm, setTitleAm] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionAm, setDescriptionAm] = useState('');
  const [eventDate, setEventDate] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
  );
  const [ethiopianDateLabel, setEthiopianDateLabel] = useState(() => {
    const ec = toEthiopianDate(new Date(Date.now() + 7 * 86400000));
    return `${ec.formattedEn} / ${ec.formattedAm}`;
  });
  const [locationEn, setLocationEn] = useState('Durame SDA Church');
  const [locationAm, setLocationAm] = useState(
    'ዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን',
  );
  const [category, setCategory] = useState<EventCategory>('sabbath');
  const [coverImageUrl, setCoverImageUrl] = useState<string>(
    PRESET_COVERS[0].url,
  );
  const [savingEvent, setSavingEvent] = useState(false);
  const [confirmDeleteEventId, setConfirmDeleteEventId] = useState<
    string | null
  >(null);

  // Gallery tab state (Create + Edit + Image/Video)
  const galleryFormRef = useRef<HTMLFormElement | null>(null);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryDivisionFilter, setGalleryDivisionFilter] = useState<
    'all' | ClubDivision
  >('all');
  const [gallerySearch, setGallerySearch] = useState('');
  const [gallerySelectedEventId, setGallerySelectedEventId] = useState('');
  const [galleryDivision, setGalleryDivision] =
    useState<ClubDivision>('pathfinder');
  const [captionEn, setCaptionEn] = useState('');
  const [captionAm, setCaptionAm] = useState('');
  const [eventYearEc, setEventYearEc] = useState('2019 E.C.');
  const [galleryCategory, setGalleryCategory] =
    useState<GalleryCategory>('campout');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [compressionStats, setCompressionStats] = useState<{
    originalKb: number;
    compressedKb: number;
  } | null>(null);
  const [savingGallery, setSavingGallery] = useState(false);
  const [confirmDeleteGalleryId, setConfirmDeleteGalleryId] = useState<
    string | null
  >(null);

  const loadRegistrations = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingRegs(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/admin/registrations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setRegistrations(data.registrations || []);
      }
    } catch (err) {
      console.error('Failed to load registrations:', err);
    } finally {
      setLoadingRegs(false);
    }
  }, [getIdToken, isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadRegistrations();
    }
  }, [isAdmin, loadRegistrations]);

  // Derived lists & stats
  const pendingRequests = useMemo(
    () => registrations.filter((r) => r.status === 'pending'),
    [registrations],
  );
  const declinedRequests = useMemo(
    () => registrations.filter((r) => r.status === 'declined'),
    [registrations],
  );
  const approvedMembers = useMemo(
    () => registrations.filter((r) => r.status === 'approved'),
    [registrations],
  );

  const visibleRequests = useMemo(() => {
    const base =
      requestFilter === 'pending'
        ? pendingRequests
        : requestFilter === 'declined'
          ? declinedRequests
          : registrations.filter((r) => r.status !== 'approved');
    const divFiltered = base.filter((r) => {
      const div: ClubDivision =
        r.division === 'adventurer' || isAdventurerClass(r.assignedClass)
          ? 'adventurer'
          : 'pathfinder';
      if (requestDivisionFilter !== 'all' && div !== requestDivisionFilter)
        return false;
      return true;
    });
    const q = requestSearch.trim().toLowerCase();
    if (!q) return divFiltered;
    return divFiltered.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        r.parentName.toLowerCase().includes(q) ||
        r.parentPhone.toLowerCase().includes(q) ||
        r.assignedClass.toLowerCase().includes(q) ||
        (r.bio || '').toLowerCase().includes(q),
    );
  }, [
    pendingRequests,
    declinedRequests,
    registrations,
    requestFilter,
    requestDivisionFilter,
    requestSearch,
  ]);

  const visibleMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return approvedMembers.filter((m) => {
      const div: ClubDivision =
        m.division === 'adventurer' || isAdventurerClass(m.assignedClass)
          ? 'adventurer'
          : 'pathfinder';
      if (memberDivisionFilter !== 'all' && div !== memberDivisionFilter)
        return false;
      if (memberClassFilter !== 'all' && m.assignedClass !== memberClassFilter)
        return false;
      if (memberGenderFilter !== 'all' && m.gender !== memberGenderFilter)
        return false;
      if (memberUniformFilter === 'has' && !m.hasUniform) return false;
      if (memberUniformFilter === 'needs' && m.hasUniform) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.parentName.toLowerCase().includes(q) ||
        m.parentPhone.toLowerCase().includes(q) ||
        (m.adminNotes || '').toLowerCase().includes(q) ||
        (m.bio || '').toLowerCase().includes(q)
      );
    });
  }, [
    approvedMembers,
    memberDivisionFilter,
    memberSearch,
    memberClassFilter,
    memberGenderFilter,
    memberUniformFilter,
  ]);

  const memberStats = useMemo(() => {
    const byClass: Record<string, number> = {};
    for (const c of ALL_CLUB_CLASSES) byClass[c] = 0;
    let needsUniform = 0;
    let adventurerCount = 0;
    let pathfinderCount = 0;
    for (const m of approvedMembers) {
      byClass[m.assignedClass] = (byClass[m.assignedClass] || 0) + 1;
      if (!m.hasUniform) needsUniform += 1;
      if (m.division === 'adventurer' || isAdventurerClass(m.assignedClass)) {
        adventurerCount += 1;
      } else {
        pathfinderCount += 1;
      }
    }
    return { byClass, needsUniform, adventurerCount, pathfinderCount };
  }, [approvedMembers]);

  // Registration & Member handlers
  const patchRegistration = async (
    id: string,
    payload: Partial<{
      status: RegistrationStatus;
      assignedClass: string;
      hasUniform: boolean;
      uniformSize: string | null;
      adminNotes: string | null;
    }> &
      Record<string, unknown>,
  ) => {
    setErrorBanner(null);
    setStatusMessage(null);
    setSavingRegAction(true);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/registrations/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Unable to update registration.');
        return false;
      }
      await loadRegistrations();
      return true;
    } catch {
      setErrorBanner('Network error while updating registration.');
      return false;
    } finally {
      setSavingRegAction(false);
    }
  };

  const handleReviewModalAction = async (
    id: string,
    payload: {
      status: RegistrationStatus;
      assignedClass: string;
      division: ClubDivision;
      hasUniform: boolean;
      uniformSize: string | null;
      adminNotes: string | null;
    },
  ) => {
    const ok = await patchRegistration(id, payload);
    if (ok) {
      setReviewingRequest(null);
      setStatusMessage(
        payload.status === 'approved'
          ? isAm
            ? 'አባሉ ተረጋግጦ ወደ የተመዘገቡ አባላት ዝርዝር ገብቷል።'
            : 'Registration confirmed and moved to the Registered Persons list.'
          : isAm
            ? 'የምዝገባ ጥያቄው ሁኔታ ተዘምኗል።'
            : 'Registration request status updated.',
      );
    }
  };

  const handleQuickConfirmRequest = async (reg: MemberRegistration) => {
    const ok = await patchRegistration(reg.id, { status: 'approved' });
    if (ok) {
      setStatusMessage(
        isAm
          ? `${reg.fullName} ተረጋግጦ ወደ የተመዘገቡ አባላት ዝርዝር ገብቷል።`
          : `${reg.fullName} confirmed and added to the Registered Persons list.`,
      );
    }
  };

  const handleMemberModalSubmit = async (payload: MemberFormPayload) => {
    setMemberModalError(null);
    setSavingRegAction(true);
    try {
      const token = await getIdToken();
      if (memberModalMode === 'create') {
        const res = await fetch('/api/admin/registrations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setMemberModalError(data.error || 'Unable to register member.');
          return;
        }
        setStatusMessage(
          isAm
            ? `${payload.fullName} በአባላት ዝርዝር ውስጥ ተመዝግቧል።`
            : `${payload.fullName} added to the Registered Persons list.`,
        );
      } else if (memberModalMode === 'edit' && editingMember) {
        const res = await fetch(
          `/api/admin/registrations/${editingMember.id}`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          },
        );
        const data = await res.json();
        if (!res.ok) {
          setMemberModalError(data.error || 'Unable to update member.');
          return;
        }
        setStatusMessage(
          isAm
            ? `የ${payload.fullName} መረጃ ተዘምኗል።`
            : `Updated member record for ${payload.fullName}.`,
        );
      }
      setMemberModalMode(null);
      setEditingMember(null);
      await loadRegistrations();
    } catch {
      setMemberModalError('Network error while saving member record.');
    } finally {
      setSavingRegAction(false);
    }
  };

  const handleDeleteRegistration = async (id: string) => {
    setErrorBanner(null);
    setSavingRegAction(true);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/registrations/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setConfirmDeleteRegId(null);
        setReviewingRequest(null);
        await loadRegistrations();
        setStatusMessage(
          isAm ? 'መረጃው ተሰርዟል።' : 'Registration record deleted.',
        );
      } else {
        setErrorBanner('Unable to delete registration.');
      }
    } finally {
      setSavingRegAction(false);
    }
  };

  // Events handlers
  const handleDateInputChange = (val: string) => {
    setEventDate(val);
    if (val) {
      const ec = toEthiopianDate(val);
      setEthiopianDateLabel(`${ec.formattedEn} / ${ec.formattedAm}`);
    }
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventDivision('pathfinder');
    setTitleEn('');
    setTitleAm('');
    setDescriptionEn('');
    setDescriptionAm('');
    const nextWeek = new Date(Date.now() + 7 * 86400000);
    setEventDate(nextWeek.toISOString().slice(0, 16));
    const ec = toEthiopianDate(nextWeek);
    setEthiopianDateLabel(`${ec.formattedEn} / ${ec.formattedAm}`);
    setLocationEn('Durame SDA Church');
    setLocationAm('ዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን');
    setCategory('sabbath');
    setCoverImageUrl(PRESET_COVERS[0].url);
  };

  const startEditEvent = (ev: ClubEvent) => {
    setEditingEventId(ev.id);
    setEventDivision(ev.division || 'pathfinder');
    setTitleEn(ev.titleEn);
    setTitleAm(ev.titleAm);
    setDescriptionEn(ev.descriptionEn || '');
    setDescriptionAm(ev.descriptionAm || '');
    const dt = new Date(ev.eventDate);
    if (!Number.isNaN(dt.getTime())) {
      const localIso = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setEventDate(localIso);
    }
    setEthiopianDateLabel(ev.ethiopianDateLabel);
    setLocationEn(ev.locationEn || '');
    setLocationAm(ev.locationAm || '');
    setCategory(ev.category);
    setCoverImageUrl(ev.coverImageUrl || PRESET_COVERS[0].url);
  };

  const handleEventCoverFile = async (file: File) => {
    setErrorBanner(null);
    try {
      const res = await compressImageToWebP(file);
      setCoverImageUrl(res.dataUrl);
    } catch {
      setErrorBanner('Could not process event cover image.');
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setStatusMessage(null);
    setSavingEvent(true);
    try {
      const token = await getIdToken();
      const url = editingEventId
        ? `/api/admin/events/${editingEventId}`
        : '/api/admin/events';
      const method = editingEventId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          titleEn,
          titleAm,
          descriptionEn,
          descriptionAm,
          eventDate: new Date(eventDate).toISOString(),
          ethiopianDateLabel,
          locationEn,
          locationAm,
          category,
          division: eventDivision,
          coverImageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Failed to save event.');
      } else {
        const wasEdit = Boolean(editingEventId);
        resetEventForm();
        setStatusMessage(
          wasEdit
            ? isAm
              ? 'መርሐ ግብሩ ተዘምኗል።'
              : 'Event updated successfully.'
            : isAm
              ? 'አዲስ መርሐ ግብር ታትሟል።'
              : 'Event published successfully.',
        );
        await onRefreshPublicData();
      }
    } catch {
      setErrorBanner('Network error while saving event.');
    } finally {
      setSavingEvent(false);
    }
  };

  const handlePinEventToHome = async (eventId: string) => {
    setErrorBanner(null);
    setStatusMessage(null);
    const token = await getIdToken();
    const nextPinned =
      siteSettings?.featuredEventId === eventId ? null : eventId;
    const res = await fetch('/api/admin/site-settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ featuredEventId: nextPinned }),
    });
    if (res.ok) {
      await onRefreshPublicData();
      setStatusMessage(
        nextPinned
          ? isAm
            ? 'መርሐ ግብሩ በመነሻ ገጽ ማስታወቂያ ላይ ተሰክቷል።'
            : 'Event pinned to the Home Page announcement card.'
          : isAm
            ? 'ከመነሻ ገጽ መሰኪያ ተነስቷል።'
            : 'Event unpinned from Home Page (reverted to automatic next event).',
      );
    } else {
      setErrorBanner('Could not update Home Page featured announcement.');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    setErrorBanner(null);
    const token = await getIdToken();
    const res = await fetch(`/api/admin/events/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setConfirmDeleteEventId(null);
      if (editingEventId === id) resetEventForm();
      await onRefreshPublicData();
      setStatusMessage(isAm ? 'መርሐ ግብሩ ተሰርዟል።' : 'Event deleted.');
    } else {
      setErrorBanner('Failed to delete event.');
    }
  };

  // Gallery handlers
  const handlePhotoFile = async (file: File) => {
    setErrorBanner(null);
    setCompressing(true);
    setCompressionStats(null);
    try {
      const result = await compressImageToWebP(file);
      setMediaType('image');
      setMediaUrl(result.dataUrl);
      setCompressionStats({
        originalKb: result.originalKb,
        compressedKb: result.compressedKb,
      });
    } catch {
      setErrorBanner(
        'Could not process image file. Please select a JPG, PNG, or WebP photo.',
      );
    } finally {
      setCompressing(false);
    }
  };

  const resetGalleryForm = () => {
    setEditingGalleryId(null);
    setGallerySelectedEventId('');
    setGalleryDivision('pathfinder');
    setCaptionEn('');
    setCaptionAm('');
    setEventYearEc('2019 E.C.');
    setGalleryCategory('campout');
    setMediaType('image');
    setMediaUrl('');
    setCompressionStats(null);
  };

  const startEditGallery = (item: GalleryItem) => {
    setEditingGalleryId(item.id);
    setGallerySelectedEventId('');
    setGalleryDivision(
      item.division === 'adventurer' ? 'adventurer' : 'pathfinder',
    );
    setCaptionEn(item.captionEn);
    setCaptionAm(item.captionAm);
    setEventYearEc(item.eventYearEc);
    setGalleryCategory(item.category);
    setMediaType(item.mediaType);
    setMediaUrl(item.mediaUrl);
    setCompressionStats(null);
    galleryFormRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleApplyRealEventToGallery = (evId: string) => {
    setGallerySelectedEventId(evId);
    const ev = events.find((e) => e.id === evId);
    if (!ev) return;
    const nextDiv: ClubDivision =
      ev.division === 'adventurer'
        ? 'adventurer'
        : ev.division === 'pathfinder'
          ? 'pathfinder'
          : galleryDivision;
    setGalleryDivision(nextDiv);
    setGalleryCategory(mapEventCategoryToGalleryCategory(ev.category, nextDiv));
    setEventYearEc(extractEthYearEc(ev.ethiopianDateLabel));
    const locEn = ev.locationEn ? ` — ${ev.locationEn}` : '';
    const locAm = ev.locationAm ? ` — ${ev.locationAm}` : '';
    setCaptionEn(`${ev.titleEn}${locEn}`);
    setCaptionAm(`${ev.titleAm}${locAm}`);
  };

  const handleSaveGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setStatusMessage(null);
    if (!editingGalleryId && !mediaUrl.trim()) {
      setErrorBanner('Please upload an image or provide a media URL.');
      return;
    }
    setSavingGallery(true);
    try {
      const token = await getIdToken();
      if (editingGalleryId) {
        const res = await fetch(`/api/admin/gallery/${editingGalleryId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            captionEn,
            captionAm,
            eventYearEc,
            category: galleryCategory,
            division: galleryDivision,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorBanner(data.error || 'Failed to update gallery item.');
        } else {
          resetGalleryForm();
          setStatusMessage(
            isAm ? 'የፎቶ መግለጫ ተዘምኗል።' : 'Gallery item updated.',
          );
          await onRefreshPublicData();
        }
      } else {
        const res = await fetch('/api/admin/gallery', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            captionEn,
            captionAm,
            mediaType,
            mediaUrl: mediaUrl.trim(),
            eventYearEc,
            category: galleryCategory,
            division: galleryDivision,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorBanner(data.error || 'Failed to upload gallery item.');
        } else {
          resetGalleryForm();
          setStatusMessage(
            isAm ? 'ሚዲያው ወደ ማኅደር ተጨምሯል።' : 'Media added to gallery.',
          );
          await onRefreshPublicData();
        }
      }
    } catch {
      setErrorBanner('Network error while saving gallery item.');
    } finally {
      setSavingGallery(false);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    setErrorBanner(null);
    const token = await getIdToken();
    const res = await fetch(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setConfirmDeleteGalleryId(null);
      if (editingGalleryId === id) resetGalleryForm();
      await onRefreshPublicData();
      setStatusMessage(isAm ? 'ከማኅደር ተሰርዟል።' : 'Gallery item deleted.');
    } else {
      setErrorBanner('Failed to delete gallery item.');
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      <section className="bg-[#0F172A] text-white py-10 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.admin.pageTitle}
            </h1>
            <p className="text-sm text-slate-300">{t.admin.pageSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton variant="navbar" />
            {user && (
              <>
                {isAdmin && (
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-md border ${
                      isOwner
                        ? 'bg-[#F59E0B] text-[#0F172A] border-[#F59E0B]'
                        : 'bg-slate-800 text-slate-200 border-slate-700'
                    }`}
                  >
                    {isOwner && <Crown className="w-3.5 h-3.5" />}
                    <span>
                      {isOwner
                        ? isAm
                          ? 'ዋናው ባለቤት (ያልተገደበ)'
                          : 'Primary Owner · Unlimited'
                        : isAm
                          ? 'አስተዳዳሪ'
                          : 'Authorized Admin'}
                    </span>
                  </span>
                )}
                <span className="text-xs text-slate-300 font-mono-tabular">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-700 rounded-lg text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.admin.signOutButton}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {authLoading || (user && !adminChecked) ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {t.events.loadingState}
            </div>
          ) : !user ? (
            <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.admin.signInPrompt}
              </p>
              {authError && <p className="text-xs text-red-600">{authError}</p>}
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
              >
                {t.admin.signInButton}
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-lg mx-auto bg-white border border-red-200 rounded-xl p-8 space-y-5">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 text-[#DC2626] shrink-0" />
                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    {t.admin.notAuthorizedTitle}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isAm
                      ? 'ይህ የአመራር መቆጣጠሪያ ገጽ ለተፈቀደላቸው የክለብ አመራሮች ብቻ የተገደበ ነው። መደበኛ የክለብ አባል ከሆኑ የራስዎን መገለጫ እና የክፍል ሂደት በፓዝፋይንደር ሂደት ገጽ ላይ ማየትና ማስተዳደር ይችላሉ።'
                      : 'Access to the Club Leadership Admin Portal is strictly restricted to authorized club directors. As a signed-in member, you can view and manage your personal class standing, honors, and profile on the Pathfinder Progress page.'}
                  </p>
                  <p className="text-xs font-mono-tabular text-slate-500 pt-1">
                    {user.email}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('progress')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    {isAm ? 'የፓዝፋይንደር ሂደቴን ክፈት' : 'Open Pathfinder Progress'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="px-4 py-2 text-xs font-semibold bg-[#0F172A] text-white rounded-lg cursor-pointer"
                >
                  {t.admin.signOutButton}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-7">
              {/* KPI Summary Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setTab('requests')}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    tab === 'requests'
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#0F172A] border-slate-200 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold opacity-80">
                      {isAm ? 'በመጠባበቅ ላይ ያሉ ጥያቄዎች' : 'Pending Requests'}
                    </span>
                    <Inbox
                      className={`w-4 h-4 ${
                        pendingRequests.length > 0
                          ? 'text-amber-400'
                          : 'opacity-50'
                      }`}
                    />
                  </div>
                  <div className="mt-2 text-2xl font-extrabold font-mono-tabular">
                    {pendingRequests.length}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('members')}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    tab === 'members'
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#0F172A] border-slate-200 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold opacity-80">
                      {isAm ? 'የተረጋገጡ አባላት' : 'Confirmed Members'}
                    </span>
                    <UserCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="mt-2 text-2xl font-extrabold font-mono-tabular">
                    {approvedMembers.length}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('events')}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    tab === 'events'
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#0F172A] border-slate-200 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold opacity-80">
                      {isAm ? 'የታተሙ መርሐ ግብሮች' : 'Published Events'}
                    </span>
                    <Calendar className="w-4 h-4 text-[#F59E0B]" />
                  </div>
                  <div className="mt-2 text-2xl font-extrabold font-mono-tabular">
                    {events.length}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('site')}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    tab === 'site'
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#0F172A] border-slate-200 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold opacity-80">
                      {isAm ? 'ማኅደር እና አመራሮች' : 'Gallery & Leaders'}
                    </span>
                    <Globe className="w-4 h-4 text-[#F59E0B]" />
                  </div>
                  <div className="mt-2 text-2xl font-extrabold font-mono-tabular">
                    {gallery.length} / {leaders.length}
                  </div>
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1 rounded-lg w-fit">
                {(
                  [
                    {
                      id: 'requests',
                      icon: Inbox,
                      label: isAm
                        ? `የምዝገባ ጥያቄዎች (${pendingRequests.length})`
                        : `Registration Requests (${pendingRequests.length})`,
                    },
                    {
                      id: 'members',
                      icon: Users,
                      label: isAm
                        ? `የተመዘገቡ አባላት (${approvedMembers.length})`
                        : `Registered Persons (${approvedMembers.length})`,
                    },
                    {
                      id: 'profiles',
                      icon: Award,
                      label: isAm
                        ? 'የአባላት መገለጫ እና ሂደት'
                        : 'Member Profiles & Progress',
                    },
                    {
                      id: 'announcements',
                      icon: Megaphone,
                      label: isAm ? 'ማስታወቂያዎች' : 'Announcements',
                    },
                    {
                      id: 'events',
                      icon: Calendar,
                      label: isAm ? 'መርሐ ግብሮች' : 'Events Control',
                    },
                    {
                      id: 'gallery',
                      icon: ImageIcon,
                      label: isAm ? 'ፎቶና ቪዲዮ' : 'Gallery & Media',
                    },
                    {
                      id: 'site',
                      icon: Globe,
                      label: isAm ? 'ድረ-ገጽ እና አመራሮች' : 'Website & Leadership',
                    },
                    {
                      id: 'security',
                      icon: ShieldAlert,
                      label: isAm ? 'የደህንነት መከላከያ' : 'Security Shield',
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setErrorBanner(null);
                        setStatusMessage(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        tab === item.id
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {errorBanner && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {errorBanner}
                </div>
              )}
              {statusMessage && (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                  {statusMessage}
                </div>
              )}

              {/* TAB 1: REGISTRATION REQUESTS QUEUE */}
              {tab === 'requests' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-lg">
                        {(
                          [
                            {
                              id: 'pending',
                              label: isAm
                                ? `በመጠባበቅ ላይ (${pendingRequests.length})`
                                : `Pending (${pendingRequests.length})`,
                            },
                            {
                              id: 'declined',
                              label: isAm
                                ? `ውድቅ የተደረጉ (${declinedRequests.length})`
                                : `Declined (${declinedRequests.length})`,
                            },
                            {
                              id: 'all',
                              label: isAm ? 'ሁሉም ጥያቄዎች' : 'All Requests',
                            },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setRequestFilter(f.id)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                              requestFilter === f.id
                                ? 'bg-[#0F172A] text-white'
                                : 'text-slate-600 hover:text-[#0F172A]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-lg">
                        {(
                          [
                            { id: 'all', label: isAm ? 'ሁሉም ክለቦች' : 'All Clubs' },
                            { id: 'pathfinder', label: 'Pathfinders' },
                            { id: 'adventurer', label: 'Adventurers' },
                          ] as const
                        ).map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => setRequestDivisionFilter(d.id)}
                            className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                              requestDivisionFilter === d.id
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

                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={requestSearch}
                          onChange={(e) => setRequestSearch(e.target.value)}
                          placeholder={
                            isAm
                              ? 'በስም ወይም በስልክ ይፈልጉ...'
                              : 'Search name, parent, phone...'
                          }
                          className="pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg w-52"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={loadRegistrations}
                      disabled={loadingRegs}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${loadingRegs ? 'animate-spin' : ''}`}
                      />
                      <span>{isAm ? 'አድስ' : 'Refresh'}</span>
                    </button>
                  </div>

                  {/* Requested Class Breakdown */}
                  <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#0F172A] mr-1">
                      {isAm ? 'በክፍል የቀረቡ ጥያቄዎች:' : 'Requests by Class:'}
                    </span>
                    {(requestDivisionFilter === 'adventurer'
                      ? ADVENTURER_CLASSES
                      : requestDivisionFilter === 'pathfinder'
                        ? PATHFINDER_CLASSES
                        : ALL_CLUB_CLASSES.filter(
                            (cls) =>
                              !isAdventurerClass(cls) ||
                              visibleRequests.some((r) => r.assignedClass === cls),
                          )
                    ).map((cls) => {
                      const track = getClassTrack(cls);
                      const count = visibleRequests.filter(
                        (r) => r.assignedClass === cls,
                      ).length;
                      return (
                        <span
                          key={cls}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-[#F8FAFC] font-mono-tabular text-xs text-slate-700"
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: track.colorHex }}
                          />
                          <span>{isAm ? track.nameAm : cls}:</span>
                          <strong>{count}</strong>
                        </span>
                      );
                    })}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                          <th className="py-3 px-4">
                            {isAm ? 'የወጣቱ ስም' : 'Applicant'}
                          </th>
                          <th className="py-3 px-4">
                            {isAm ? 'ዕድሜ / ክፍል' : 'Age / Requested Class'}
                          </th>
                          <th className="py-3 px-4">
                            {isAm ? 'ወላጅ እና ስልክ' : 'Parent & Phone'}
                          </th>
                          <th className="py-3 px-4">
                            {isAm ? 'ዩኒፎርም / ጤና / ፈተና' : 'Uniform, Health & Quiz'}
                          </th>
                          <th className="py-3 px-4">
                            {isAm ? 'ሁኔታ' : 'Status'}
                          </th>
                          <th className="py-3 px-4 text-right">
                            {isAm ? 'እርምጃ' : 'Review & Confirm'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {visibleRequests.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="py-10 text-center text-slate-500 text-xs"
                            >
                              {isAm
                                ? 'በዚህ ምድብ የቀረበ የምዝገባ ጥያቄ የለም።'
                                : 'No registration requests waiting in this view.'}
                            </td>
                          </tr>
                        ) : (
                          visibleRequests.map((reg) => {
                            const hasMed = hasImportantMedicalNotes(
                              reg.medicalNotes,
                            );
                            const isAdv =
                              reg.division === 'adventurer' ||
                              isAdventurerClass(reg.assignedClass);
                            return (
                              <tr key={reg.id} className="hover:bg-slate-50/70">
                                <td className="py-3.5 px-4">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-bold text-[#0F172A]">
                                      {reg.fullName}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                                        isAdv
                                          ? 'bg-[#800020]/10 text-[#800020]'
                                          : 'bg-slate-100 text-slate-700'
                                      }`}
                                    >
                                      {isAdv ? 'Adventurer' : 'Pathfinder'}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-500 font-mono-tabular">
                                    {reg.gender} ·{' '}
                                    {new Date(
                                      reg.submittedAt,
                                    ).toLocaleDateString()}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-xs">
                                  <div className="font-mono-tabular font-semibold text-[#0F172A]">
                                    {reg.age} yrs
                                  </div>
                                  <div
                                    className={`font-semibold ${isAdv ? 'text-[#800020]' : 'text-[#B45309]'}`}
                                  >
                                    {reg.assignedClass}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-xs">
                                  <div className="font-semibold text-[#0F172A]">
                                    {reg.parentName}
                                  </div>
                                  <a
                                    href={`tel:${reg.parentPhone}`}
                                    className="inline-flex items-center gap-1 font-mono-tabular text-[#B45309] hover:underline"
                                  >
                                    <Phone className="w-3 h-3" />
                                    {reg.parentPhone}
                                  </a>
                                </td>
                                <td className="py-3.5 px-4 text-xs space-y-1">
                                  <div className="text-slate-700">
                                    {reg.hasUniform
                                      ? 'Has Uniform'
                                      : `Needs Size ${reg.uniformSize || 'M'}`}
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {reg.verificationScore != null && (
                                      <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono-tabular font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                                        Quiz {reg.verificationScore}%
                                      </span>
                                    )}
                                    {hasMed && (
                                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md">
                                        <AlertTriangle className="w-3 h-3" />
                                        <span>Medical note</span>
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-xs">
                                  <span
                                    className={`inline-block px-2 py-0.5 font-bold rounded-md capitalize ${
                                      reg.status === 'declined'
                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                        : 'bg-amber-50 text-[#B45309] border border-amber-200'
                                    }`}
                                  >
                                    {reg.status}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                                  <button
                                    type="button"
                                    onClick={() => setReviewingRequest(reg)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-md hover:bg-slate-800 cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-amber-400" />
                                    <span>
                                      {isAm ? 'አንብብና አጽድቅ' : 'Read & Confirm'}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={savingRegAction}
                                    onClick={() =>
                                      handleQuickConfirmRequest(reg)
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-emerald-600 text-white rounded-md hover:bg-emerald-700 cursor-pointer"
                                    title="Confirm immediately"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{isAm ? 'አጽድቅ' : 'Confirm'}</span>
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: CONFIRMED REGISTERED PERSONS LIST */}
              {tab === 'members' && (
                <div className="space-y-5">
                  {/* Class Breakdown Summary */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[#0F172A] mr-1">
                          {isAm ? 'የክለብ ክፍፍል:' : 'Divisions:'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setMemberDivisionFilter('all');
                            setMemberClassFilter('all');
                          }}
                          className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                            memberDivisionFilter === 'all'
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                          }`}
                        >
                          All ({approvedMembers.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMemberDivisionFilter('pathfinder');
                            setMemberClassFilter('all');
                          }}
                          className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                            memberDivisionFilter === 'pathfinder'
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                          }`}
                        >
                          Pathfinders ({memberStats.pathfinderCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMemberDivisionFilter('adventurer');
                            setMemberClassFilter('all');
                          }}
                          className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                            memberDivisionFilter === 'adventurer'
                              ? 'bg-[#800020] text-white border-[#800020]'
                              : 'bg-[#FDFBF7] text-[#800020] border-[#800020]/30'
                          }`}
                        >
                          Adventurers ({memberStats.adventurerCount})
                        </button>
                      </div>

                      <div className="text-xs font-semibold text-[#B45309] bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-md font-mono-tabular">
                        {isAm
                          ? `ዩኒፎርም የሚፈልጉ: ${memberStats.needsUniform}`
                          : `Needs Uniform: ${memberStats.needsUniform}`}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs pt-2 border-t border-slate-100">
                      <span className="font-bold text-[#0F172A] mr-1">
                        {isAm ? 'በክፍል ብዛት:' : 'By Class:'}
                      </span>
                      {(memberDivisionFilter === 'adventurer'
                        ? ADVENTURER_CLASSES
                        : memberDivisionFilter === 'pathfinder'
                          ? PATHFINDER_CLASSES
                          : ALL_CLUB_CLASSES.filter(
                              (c) =>
                                !isAdventurerClass(c) ||
                                (memberStats.byClass[c] || 0) > 0,
                            )
                      ).map((cls) => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() =>
                            setMemberClassFilter((prev) =>
                              prev === cls ? 'all' : cls,
                            )
                          }
                          className={`px-2.5 py-1 rounded-md border font-mono-tabular text-xs cursor-pointer ${
                            memberClassFilter === cls
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {cls}: <strong>{memberStats.byClass[cls] || 0}</strong>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Filters & Actions Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          placeholder={
                            isAm
                              ? 'አባል፣ ወላጅ ወይም ስልክ ይፈልጉ...'
                              : 'Search member, parent, notes...'
                          }
                          className="pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg w-56"
                        />
                      </div>

                      <select
                        value={memberClassFilter}
                        onChange={(e) => setMemberClassFilter(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="all">All Classes</option>
                        <optgroup label="Pathfinder Classes (10–15)">
                          {PATHFINDER_CLASSES.map((cls) => (
                            <option key={cls} value={cls}>
                              {cls}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Adventurer Classes (4–9)">
                          {ADVENTURER_CLASSES.map((cls) => (
                            <option key={cls} value={cls}>
                              {cls}
                            </option>
                          ))}
                        </optgroup>
                      </select>

                      <select
                        value={memberGenderFilter}
                        onChange={(e) => setMemberGenderFilter(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="all">All Genders</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>

                      <select
                        value={memberUniformFilter}
                        onChange={(e) =>
                          setMemberUniformFilter(
                            e.target.value as 'all' | 'has' | 'needs',
                          )
                        }
                        className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="all">All Uniforms</option>
                        <option value="needs">Needs Uniform</option>
                        <option value="has">Has Uniform</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setMemberViewMode('grouped')}
                          className={`px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${
                            memberViewMode === 'grouped'
                              ? 'bg-[#0F172A] text-white'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          {isAm ? 'በክፍል ተከፍሎ' : 'Grouped by Class'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMemberViewMode('table')}
                          className={`px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${
                            memberViewMode === 'table'
                              ? 'bg-[#0F172A] text-white'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          {isAm ? 'ጠቅላላ ሰንጠረዥ' : 'Table'}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          exportRegistrationsCsv(
                            visibleMembers,
                            'menorah-confirmed-members',
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-400" />
                        <span>{t.admin.exportCsv}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMemberModalError(null);
                          setEditingMember(null);
                          setMemberModalMode('create');
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>
                          {isAm ? '+ አዲስ አባል መዝግብ' : 'Add Registered Person'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Roster: Class-Grouped View or Flat Table */}
                  {memberViewMode === 'grouped' ? (
                    <div className="space-y-4">
                      {ALL_CLUB_CLASSES.filter((cls) => {
                        const isAdv = isAdventurerClass(cls);
                        if (memberDivisionFilter === 'adventurer' && !isAdv)
                          return false;
                        if (memberDivisionFilter === 'pathfinder' && isAdv)
                          return false;
                        if (
                          memberClassFilter !== 'all' &&
                          cls !== memberClassFilter
                        ) {
                          return false;
                        }
                        const hasAnyFilter =
                          memberSearch.trim() !== '' ||
                          memberGenderFilter !== 'all' ||
                          memberUniformFilter !== 'all' ||
                          memberClassFilter !== 'all';
                        if (!hasAnyFilter && (!isAdv || memberDivisionFilter === 'adventurer'))
                          return true;
                        return visibleMembers.some(
                          (m) => m.assignedClass === cls,
                        );
                      }).map((cls) => {
                        const track = getClassTrack(cls);
                        const classMembers = visibleMembers.filter(
                          (m) => m.assignedClass === cls,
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
                                  {isAm
                                    ? `${cls} ክፍል`
                                    : `${track.ageRange} yrs track`}
                                </span>
                              </div>
                              <span className="text-xs font-bold font-mono-tabular text-[#0F172A]">
                                {classMembers.length}{' '}
                                {isAm ? 'አባላት' : 'members'}
                              </span>
                            </div>

                            {classMembers.length === 0 ? (
                              <div className="px-4 py-5 text-xs text-slate-400 text-center">
                                {isAm
                                  ? 'በዚህ ክፍል የተመዘገበ አባል የለም።'
                                  : `No confirmed members in ${cls} yet.`}
                              </div>
                            ) : (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                  <tbody className="divide-y divide-slate-100 text-sm">
                                    {classMembers.map((member) => {
                                      const isMemberAdv =
                                        member.division === 'adventurer' ||
                                        isAdventurerClass(member.assignedClass);
                                      const rowClassOptions = isMemberAdv
                                        ? ADVENTURER_CLASSES
                                        : PATHFINDER_CLASSES;
                                      return (
                                        <tr
                                          key={member.id}
                                          className="hover:bg-slate-50/70"
                                        >
                                          <td className="py-3 px-4">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                              <span className="font-bold text-[#0F172A]">
                                                {member.fullName}
                                              </span>
                                              <span
                                                className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                                                  isMemberAdv
                                                    ? 'bg-[#800020]/10 text-[#800020]'
                                                    : 'bg-slate-100 text-slate-700'
                                                }`}
                                              >
                                                {isMemberAdv
                                                  ? 'Adventurer'
                                                  : 'Pathfinder'}
                                              </span>
                                            </div>
                                            <div className="text-[11px] font-mono-tabular text-slate-500">
                                              {member.age} yrs · {member.gender}
                                            </div>
                                          </td>
                                          <td className="py-3 px-4">
                                            <select
                                              value={member.assignedClass}
                                              disabled={savingRegAction}
                                              onChange={(e) =>
                                                patchRegistration(member.id, {
                                                  assignedClass: e.target.value,
                                                })
                                              }
                                              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0F172A] cursor-pointer"
                                            >
                                              {rowClassOptions.map((c) => (
                                                <option key={c} value={c}>
                                                  {c}
                                                </option>
                                              ))}
                                            </select>
                                          </td>
                                          <td className="py-3 px-4 text-xs">
                                            <div className="font-semibold text-[#0F172A]">
                                              {member.parentName}
                                            </div>
                                            <a
                                              href={`tel:${member.parentPhone}`}
                                              className="font-mono-tabular text-[#B45309] hover:underline"
                                            >
                                              {member.parentPhone}
                                            </a>
                                          </td>
                                          <td className="py-3 px-4 text-xs">
                                            <button
                                              type="button"
                                              disabled={savingRegAction}
                                              onClick={() =>
                                                patchRegistration(member.id, {
                                                  hasUniform: !member.hasUniform,
                                                })
                                              }
                                              className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                                                member.hasUniform
                                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                                  : 'bg-amber-50 text-[#B45309] border-amber-200 hover:bg-amber-100'
                                              }`}
                                            >
                                              {member.hasUniform
                                                ? 'Has Uniform'
                                                : `Needs (${member.uniformSize || 'M'})`}
                                            </button>
                                          </td>
                                          <td className="py-3 px-4 text-xs text-slate-600 max-w-[200px]">
                                            {hasImportantMedicalNotes(
                                              member.medicalNotes,
                                            ) && (
                                              <div className="text-amber-800 font-semibold line-clamp-1">
                                                Med: {member.medicalNotes}
                                              </div>
                                            )}
                                            {member.adminNotes ? (
                                              <div className="text-slate-500 line-clamp-1">
                                                {member.adminNotes}
                                              </div>
                                            ) : !hasImportantMedicalNotes(
                                                member.medicalNotes,
                                              ) ? (
                                              '—'
                                            ) : null}
                                          </td>
                                          <td className="py-3 px-4 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1.5">
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setMemberModalError(null);
                                                  setEditingMember(member);
                                                  setMemberModalMode('edit');
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer"
                                              >
                                                <Edit3 className="w-3.5 h-3.5" />
                                                <span>
                                                  {isAm ? 'አስተካክል' : 'Edit'}
                                                </span>
                                              </button>
                                              {isOwner &&
                                                (confirmDeleteRegId ===
                                                member.id ? (
                                                  <div className="inline-flex items-center gap-1">
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        handleDeleteRegistration(
                                                          member.id,
                                                        )
                                                      }
                                                      className="px-2 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                                                    >
                                                      Confirm
                                                    </button>
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        setConfirmDeleteRegId(
                                                          null,
                                                        )
                                                      }
                                                      className="px-1.5 py-1 text-[11px] text-slate-600 cursor-pointer"
                                                    >
                                                      Cancel
                                                    </button>
                                                  </div>
                                                ) : (
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      setConfirmDeleteRegId(
                                                        member.id,
                                                      )
                                                    }
                                                    aria-label={t.admin.delete}
                                                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                                                  >
                                                    <Trash2 className="w-4 h-4" />
                                                  </button>
                                                ))}
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {visibleMembers.length === 0 &&
                        approvedMembers.length > 0 && (
                          <div className="bg-white border border-slate-200 rounded-xl py-8 text-center text-slate-500 text-xs">
                            {isAm
                              ? 'ከፍለጋዎ ጋር የሚመሳሰል አባል አልተገኘም።'
                              : 'No registered members match your current filters.'}
                          </div>
                        )}
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                            <th className="py-3 px-4">
                              {isAm ? 'የአባሉ ስም' : 'Registered Member'}
                            </th>
                            <th className="py-3 px-4">
                              {isAm ? 'ክፍል (ፈጣን ለውጥ)' : 'Pathfinder Class'}
                            </th>
                            <th className="py-3 px-4">
                              {isAm ? 'ወላጅ እና ስልክ' : 'Parent & Contact'}
                            </th>
                            <th className="py-3 px-4">
                              {isAm ? 'ዩኒፎርም' : 'Uniform'}
                            </th>
                            <th className="py-3 px-4">
                              {isAm ? 'ማስታወሻ' : 'Health / Notes'}
                            </th>
                            <th className="py-3 px-4 text-right">
                              {isAm ? 'ማስተዳደር' : 'Manage'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                          {visibleMembers.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-10 text-center text-slate-500 text-xs"
                              >
                                {approvedMembers.length === 0
                                  ? isAm
                                    ? 'እስካሁን የተረጋገጠ አባል የለም። በምዝገባ ጥያቄዎች ትር አባላትን ያጽድቁ ወይም አዲስ አባል ይጨምሩ።'
                                    : 'No confirmed members yet. Confirm pending requests or click "Add Registered Person" above.'
                                  : isAm
                                    ? 'ከፍለጋዎ ጋር የሚመሳሰል አባል አልተገኘም።'
                                    : 'No registered members match your current filters.'}
                              </td>
                            </tr>
                          ) : (
                            visibleMembers.map((member) => {
                              const isMemberAdv =
                                member.division === 'adventurer' ||
                                isAdventurerClass(member.assignedClass);
                              const rowClassOptions = isMemberAdv
                                ? ADVENTURER_CLASSES
                                : PATHFINDER_CLASSES;
                              return (
                                <tr key={member.id} className="hover:bg-slate-50/70">
                                  <td className="py-3.5 px-4">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-bold text-[#0F172A]">
                                        {member.fullName}
                                      </span>
                                      <span
                                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                                          isMemberAdv
                                            ? 'bg-[#800020]/10 text-[#800020]'
                                            : 'bg-slate-100 text-slate-700'
                                        }`}
                                      >
                                        {isMemberAdv
                                          ? 'Adventurer'
                                          : 'Pathfinder'}
                                      </span>
                                    </div>
                                    <div className="text-[11px] font-mono-tabular text-slate-500">
                                      {member.age} yrs · {member.gender}
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4">
                                    <select
                                      value={member.assignedClass}
                                      disabled={savingRegAction}
                                      onChange={(e) =>
                                        patchRegistration(member.id, {
                                          assignedClass: e.target.value,
                                        })
                                      }
                                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#0F172A] cursor-pointer"
                                    >
                                      {rowClassOptions.map((cls) => (
                                        <option key={cls} value={cls}>
                                          {cls}
                                        </option>
                                      ))}
                                    </select>
                                  </td>

                                  <td className="py-3.5 px-4 text-xs">
                                    <div className="font-semibold text-[#0F172A]">
                                      {member.parentName}
                                    </div>
                                    <a
                                      href={`tel:${member.parentPhone}`}
                                      className="font-mono-tabular text-[#B45309] hover:underline"
                                    >
                                      {member.parentPhone}
                                    </a>
                                  </td>

                                  <td className="py-3.5 px-4 text-xs">
                                    <button
                                      type="button"
                                      disabled={savingRegAction}
                                      onClick={() =>
                                        patchRegistration(member.id, {
                                          hasUniform: !member.hasUniform,
                                        })
                                      }
                                      className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                                        member.hasUniform
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                          : 'bg-amber-50 text-[#B45309] border-amber-200 hover:bg-amber-100'
                                      }`}
                                      title="Click to toggle uniform issued"
                                    >
                                      {member.hasUniform
                                        ? 'Has Uniform'
                                        : `Needs (${member.uniformSize || 'M'})`}
                                    </button>
                                  </td>

                                  <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[220px]">
                                    {hasImportantMedicalNotes(
                                      member.medicalNotes,
                                    ) && (
                                      <div className="text-amber-800 font-semibold line-clamp-1">
                                        Med: {member.medicalNotes}
                                      </div>
                                    )}
                                    {member.adminNotes ? (
                                      <div className="text-slate-500 line-clamp-1">
                                        {member.adminNotes}
                                      </div>
                                    ) : !hasImportantMedicalNotes(
                                        member.medicalNotes,
                                      ) ? (
                                      '—'
                                    ) : null}
                                  </td>

                                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setMemberModalError(null);
                                          setEditingMember(member);
                                          setMemberModalMode('edit');
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                        <span>{isAm ? 'አስተካክል' : 'Edit'}</span>
                                      </button>

                                      {isOwner &&
                                        (confirmDeleteRegId === member.id ? (
                                          <div className="inline-flex items-center gap-1">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleDeleteRegistration(
                                                  member.id,
                                                )
                                              }
                                              className="px-2 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                                            >
                                              Confirm
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setConfirmDeleteRegId(null)
                                              }
                                              className="px-1.5 py-1 text-[11px] text-slate-600 cursor-pointer"
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setConfirmDeleteRegId(member.id)
                                            }
                                            aria-label={t.admin.delete}
                                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        ))}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2B: MEMBER PROFILES, HEALTH, CLASS STATUS & HONORS */}
              {tab === 'profiles' && (
                <MemberProfilesTab
                  locale={locale}
                  registrations={registrations}
                  getIdToken={getIdToken}
                  onStatus={(msg) => setStatusMessage(msg || null)}
                  onError={(msg) => setErrorBanner(msg || null)}
                />
              )}

              {/* TAB 3: EVENTS CONTROL (CREATE, EDIT, PIN TO HOME, DELETE) */}
              {tab === 'events' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <form
                    onSubmit={handleSaveEvent}
                    className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold text-[#0F172A]">
                        {editingEventId
                          ? isAm
                            ? 'መርሐ ግብር አስተካክል'
                            : 'Edit Event'
                          : t.admin.createEventTitle}
                      </h2>
                      {editingEventId && (
                        <button
                          type="button"
                          onClick={resetEventForm}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        {isAm ? 'የሚታይበት ክለብ (Division) *' : 'Club Division *'}
                      </span>
                      <select
                        value={eventDivision}
                        onChange={(e) => {
                          const nextDiv = e.target.value as EventDivision;
                          setEventDivision(nextDiv);
                          if (
                            !editingEventId &&
                            nextDiv === 'adventurer' &&
                            coverImageUrl === PRESET_COVERS[0].url
                          ) {
                            setCoverImageUrl(
                              '/assets/adventurers/adventurer_family_camp.jpg',
                            );
                          }
                        }}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
                      >
                        <option value="pathfinder">
                          Pathfinder Club (Ages 10–15)
                        </option>
                        <option value="adventurer">
                          Adventurer Club (Ages 4–9)
                        </option>
                        <option value="both">
                          Both Pathfinder & Adventurer Portals
                        </option>
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Title (English) *
                      </span>
                      <input
                        type="text"
                        required
                        value={titleEn}
                        onChange={(e) => setTitleEn(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Title (Amharic / አማርኛ) *
                      </span>
                      <input
                        type="text"
                        required
                        value={titleAm}
                        onChange={(e) => setTitleAm(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Date & Time *
                        </span>
                        <input
                          type="datetime-local"
                          required
                          value={eventDate}
                          onChange={(e) => handleDateInputChange(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Category *
                        </span>
                        <select
                          value={category}
                          onChange={(e) =>
                            setCategory(e.target.value as EventCategory)
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                        >
                          <option value="sabbath">Sabbath Program</option>
                          <option value="hike">Hike</option>
                          <option value="campout">Campout</option>
                          <option value="workshop">Workshop</option>
                          <option value="outreach">Outreach</option>
                        </select>
                      </label>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Ethiopian Calendar Label *
                      </span>
                      <input
                        type="text"
                        required
                        value={ethiopianDateLabel}
                        onChange={(e) => setEthiopianDateLabel(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Location (EN)
                        </span>
                        <input
                          type="text"
                          value={locationEn}
                          onChange={(e) => setLocationEn(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Location (AM)
                        </span>
                        <input
                          type="text"
                          value={locationAm}
                          onChange={(e) => setLocationAm(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </label>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Description (English)
                      </span>
                      <textarea
                        rows={2}
                        value={descriptionEn}
                        onChange={(e) => setDescriptionEn(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Description (Amharic)
                      </span>
                      <textarea
                        rows={2}
                        value={descriptionAm}
                        onChange={(e) => setDescriptionAm(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </label>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-slate-700">
                        Cover Photo (Preset or Upload WebP)
                      </span>
                      <div className="flex gap-2">
                        <select
                          value={
                            PRESET_COVERS.some((c) => c.url === coverImageUrl)
                              ? coverImageUrl
                              : ''
                          }
                          onChange={(e) => {
                            if (e.target.value) setCoverImageUrl(e.target.value);
                          }}
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                        >
                          <option value="">Custom uploaded / URL</option>
                          {PRESET_COVERS.map((c) => (
                            <option key={c.url} value={c.url}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 cursor-pointer shrink-0">
                          <Upload className="w-3.5 h-3.5 text-[#B45309]" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleEventCoverFile(f);
                            }}
                          />
                        </label>
                      </div>
                      {coverImageUrl && (
                        <div className="aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                          <SafeImage
                            src={coverImageUrl}
                            alt="Event cover preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={savingEvent}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {savingEvent
                          ? 'Saving...'
                          : editingEventId
                            ? 'Save Event Changes'
                            : 'Publish Event'}
                      </span>
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-lg w-fit text-xs">
                      {(
                        [
                          { id: 'all', label: `All (${events.length})` },
                          { id: 'pathfinder', label: 'Pathfinders' },
                          { id: 'adventurer', label: 'Adventurers' },
                          { id: 'both', label: 'Shared (Both)' },
                        ] as const
                      ).map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setEventDivisionFilter(d.id)}
                          className={`px-2.5 py-1.5 font-semibold rounded-md cursor-pointer ${
                            eventDivisionFilter === d.id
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

                    {events
                      .filter(
                        (ev) =>
                          eventDivisionFilter === 'all' ||
                          (ev.division || 'pathfinder') === eventDivisionFilter,
                      )
                      .map((ev) => {
                      const isPinned = siteSettings?.featuredEventId === ev.id;
                      return (
                        <div
                          key={ev.id}
                          className={`bg-white border rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                            isPinned ? 'border-amber-400' : 'border-slate-200'
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            {ev.coverImageUrl && (
                              <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0 hidden sm:block">
                                <SafeImage
                                  src={ev.coverImageUrl}
                                  alt={ev.titleEn}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                                    ev.division === 'adventurer'
                                      ? 'bg-[#800020] text-white'
                                      : ev.division === 'both'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-slate-100 text-[#0F172A]'
                                  }`}
                                >
                                  {ev.division === 'adventurer'
                                    ? 'Adventurer'
                                    : ev.division === 'both'
                                      ? 'Both Clubs'
                                      : 'Pathfinder'}
                                </span>
                                <span className="text-xs font-semibold text-[#DC2626]">
                                  {t.events.categories[ev.category] ||
                                    ev.category}
                                </span>
                                {isPinned && (
                                  <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-50 text-[#B45309] border border-amber-200 rounded-md">
                                    Pinned on Home
                                  </span>
                                )}
                              </div>
                              <h3 className="text-base font-bold text-[#0F172A]">
                                {locale === 'am' ? ev.titleAm : ev.titleEn}
                              </h3>
                              <DualCalendarLine
                                isoDate={ev.eventDate}
                                ethiopianLabel={ev.ethiopianDateLabel}
                                locale={locale}
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handlePinEventToHome(ev.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                                isPinned
                                  ? 'bg-[#F59E0B] text-[#0F172A] border-[#F59E0B]'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                              title="Pin this event to the Home Page hero announcement card"
                            >
                              <Pin className="w-3.5 h-3.5" />
                              <span>{isPinned ? 'Pinned' : 'Pin Home'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => startEditEvent(ev)}
                              className="p-2 text-slate-500 hover:text-[#0F172A] rounded-md hover:bg-slate-100 cursor-pointer"
                              aria-label="Edit event"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            {confirmDeleteEventId === ev.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEvent(ev.id)}
                                  className="px-2 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteEventId(null)}
                                  className="px-1.5 py-1 text-[11px] text-slate-600 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteEventId(ev.id)}
                                aria-label={t.admin.delete}
                                className="p-2 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 4: GALLERY & MEDIA CONTROL */}
              {tab === 'gallery' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <form
                    ref={galleryFormRef}
                    onSubmit={handleSaveGalleryItem}
                    className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit lg:sticky lg:top-24"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold text-[#0F172A]">
                          {editingGalleryId
                            ? isAm
                              ? 'የፎቶ መግለጫ አስተካክል'
                              : 'Edit Image Caption & Event'
                            : t.admin.uploadPhotoTitle}
                        </h2>
                        <p className="text-[11px] font-semibold text-[#B45309] inline-flex items-center gap-1">
                          {isOwner && <Crown className="w-3 h-3" />}
                          <span>
                            {isOwner
                              ? 'Primary Owner Caption Control'
                              : 'Admin Caption Editor'}
                          </span>
                        </p>
                      </div>
                      {editingGalleryId && (
                        <button
                          type="button"
                          onClick={resetGalleryForm}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    {editingGalleryId && mediaUrl && (
                      <div className="rounded-xl overflow-hidden border border-amber-200 bg-slate-900 aspect-[16/9]">
                        {mediaType === 'video' ? (
                          <video
                            src={mediaUrl}
                            controls
                            preload="metadata"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <SafeImage
                            src={mediaUrl}
                            alt={captionEn || 'Selected gallery item'}
                            className="w-full h-full object-cover object-top"
                          />
                        )}
                      </div>
                    )}

                    {/* Club Division Selector for Gallery Isolation */}
                    <div className="grid grid-cols-2 gap-2 bg-[#F8FAFC] p-1 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          setGalleryDivision('pathfinder');
                          if (
                            galleryCategory === 'investiture' ||
                            galleryCategory === 'family-camp' ||
                            galleryCategory === 'crafts-awards'
                          ) {
                            setGalleryCategory('campout');
                          }
                        }}
                        className={`py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                          galleryDivision === 'pathfinder'
                            ? 'bg-[#0F172A] text-white'
                            : 'text-slate-600'
                        }`}
                      >
                        Pathfinder Gallery
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setGalleryDivision('adventurer');
                          if (
                            galleryCategory !== 'investiture' &&
                            galleryCategory !== 'family-camp' &&
                            galleryCategory !== 'crafts-awards'
                          ) {
                            setGalleryCategory('investiture');
                          }
                        }}
                        className={`py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                          galleryDivision === 'adventurer'
                            ? 'bg-[#800020] text-white'
                            : 'text-slate-600'
                        }`}
                      >
                        Adventurer Gallery
                      </button>
                    </div>

                    {!editingGalleryId && (
                      <>
                        <div className="grid grid-cols-2 gap-2 bg-[#F8FAFC] p-1 rounded-lg border border-slate-200">
                          <button
                            type="button"
                            onClick={() => setMediaType('image')}
                            className={`py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                              mediaType === 'image'
                                ? 'bg-[#0F172A] text-white'
                                : 'text-slate-600'
                            }`}
                          >
                            Photo (WebP / URL)
                          </button>
                          <button
                            type="button"
                            onClick={() => setMediaType('video')}
                            className={`py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                              mediaType === 'video'
                                ? 'bg-[#0F172A] text-white'
                                : 'text-slate-600'
                            }`}
                          >
                            Video URL (.mp4)
                          </button>
                        </div>

                        {mediaType === 'image' && (
                          <label
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              const file = e.dataTransfer.files?.[0];
                              if (file) handlePhotoFile(file);
                            }}
                            className="block border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:border-[#F59E0B] transition-colors bg-[#F8FAFC]"
                          >
                            <Upload className="w-6 h-6 text-[#B45309] mx-auto mb-2" />
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {compressing
                                ? t.admin.compressingLabel
                                : t.admin.dropzoneText}
                            </p>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handlePhotoFile(file);
                              }}
                            />
                          </label>
                        )}

                        {compressionStats && (
                          <p className="text-xs font-mono-tabular text-emerald-700">
                            {t.admin.compressionDone}:{' '}
                            {compressionStats.originalKb}KB →{' '}
                            {compressionStats.compressedKb}KB WebP
                          </p>
                        )}

                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-slate-700">
                            {mediaType === 'video'
                              ? 'Video URL (/assets/...mp4 or https://...) *'
                              : 'Or paste image URL / path'}
                          </span>
                          <input
                            type="text"
                            value={mediaUrl}
                            onChange={(e) => setMediaUrl(e.target.value)}
                            placeholder={
                              mediaType === 'video'
                                ? '/assets/aistudio/video.mp4'
                                : 'https://... or upload above'
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                          />
                        </label>
                      </>
                    )}

                    <label className="block space-y-1 bg-[#F8FAFC] border border-slate-200 rounded-lg p-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                        <Calendar className="w-3.5 h-3.5 text-[#B45309]" />
                        <span>
                          {isAm
                            ? 'ከትክክለኛ የክለብ ክስተት ጋር አዛምድ (አማራጭ)'
                            : 'Match Caption to a Real Club Event (Optional)'}
                        </span>
                      </span>
                      <select
                        value={gallerySelectedEventId}
                        onChange={(e) =>
                          handleApplyRealEventToGallery(e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-medium"
                      >
                        <option value="">
                          {isAm
                            ? '— ክስተት ይምረጡ እና መግለጫውን ይሙሉ —'
                            : '— Pick a real event to auto-fill caption & year —'}
                        </option>
                        {[...events]
                          .sort(
                            (a, b) =>
                              new Date(b.eventDate).getTime() -
                              new Date(a.eventDate).getTime(),
                          )
                          .map((ev) => (
                            <option key={ev.id} value={ev.id}>
                              [{ev.division === 'adventurer' ? 'ADV' : ev.division === 'both' ? 'BOTH' : 'PF'}] {isAm ? ev.titleAm : ev.titleEn} ({extractEthYearEc(ev.ethiopianDateLabel)})
                            </option>
                          ))}
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Caption (English) *
                      </span>
                      <input
                        type="text"
                        required
                        value={captionEn}
                        onChange={(e) => setCaptionEn(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Caption (Amharic / አማርኛ) *
                      </span>
                      <input
                        type="text"
                        required
                        value={captionAm}
                        onChange={(e) => setCaptionAm(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Year (E.C.) *
                        </span>
                        <input
                          type="text"
                          required
                          value={eventYearEc}
                          onChange={(e) => setEventYearEc(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Category
                        </span>
                        <select
                          value={galleryCategory}
                          onChange={(e) =>
                            setGalleryCategory(e.target.value as GalleryCategory)
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                        >
                          {galleryDivision === 'adventurer' ? (
                            <>
                              <option value="investiture">Investiture</option>
                              <option value="family-camp">Family Camp</option>
                              <option value="crafts-awards">
                                Crafts & Awards
                              </option>
                              <option value="sabbath">Sabbath Program</option>
                              <option value="outreach">Outreach</option>
                            </>
                          ) : (
                            <>
                              <option value="campout">Campout</option>
                              <option value="hike">Hike</option>
                              <option value="workshop">Workshop</option>
                              <option value="sabbath">Sabbath</option>
                              <option value="outreach">Outreach</option>
                            </>
                          )}
                        </select>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={savingGallery || compressing}
                      className="w-full py-2.5 px-4 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
                    >
                      {savingGallery
                        ? 'Saving...'
                        : editingGalleryId
                          ? 'Save Gallery Changes'
                          : 'Publish to Gallery'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-lg w-fit text-xs">
                        {(
                          [
                            { id: 'all', label: `All Media (${gallery.length})` },
                            {
                              id: 'pathfinder',
                              label: `Pathfinders (${gallery.filter((g) => g.division !== 'adventurer').length})`,
                            },
                            {
                              id: 'adventurer',
                              label: `Adventurers (${gallery.filter((g) => g.division === 'adventurer').length})`,
                            },
                          ] as const
                        ).map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => setGalleryDivisionFilter(d.id)}
                            className={`px-2.5 py-1.5 font-semibold rounded-md cursor-pointer ${
                              galleryDivisionFilter === d.id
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

                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={gallerySearch}
                          onChange={(e) => setGallerySearch(e.target.value)}
                          placeholder={
                            isAm
                              ? 'መግለጫ፣ ዓመት ወይም ምድብ ፈልግ...'
                              : 'Search caption, year, category...'
                          }
                          className="pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg w-56"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {gallery
                        .filter((item) => {
                          if (
                            galleryDivisionFilter !== 'all' &&
                            (item.division || 'pathfinder') !==
                              galleryDivisionFilter
                          ) {
                            return false;
                          }
                          const q = gallerySearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            item.captionEn.toLowerCase().includes(q) ||
                            item.captionAm.toLowerCase().includes(q) ||
                            item.eventYearEc.toLowerCase().includes(q) ||
                            item.category.toLowerCase().includes(q)
                          );
                        })
                        .map((item) => (
                        <div
                          key={item.id}
                          className={`bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-all ${
                            editingGalleryId === item.id
                              ? 'border-[#F59E0B] ring-2 ring-[#F59E0B]'
                              : 'border-slate-200'
                          }`}
                        >
                          <div className="aspect-[4/3] bg-slate-100">
                            {item.mediaType === 'video' ? (
                              <video
                                src={item.mediaUrl}
                                controls
                                preload="metadata"
                                className="w-full h-full object-cover bg-slate-950"
                              />
                            ) : (
                              <SafeImage
                                src={item.mediaUrl}
                                alt={item.captionEn}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="p-4 space-y-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                                    item.division === 'adventurer'
                                      ? 'bg-[#800020] text-white'
                                      : 'bg-slate-100 text-[#0F172A]'
                                  }`}
                                >
                                  {item.division === 'adventurer'
                                    ? 'Adventurer'
                                    : 'Pathfinder'}
                                </span>
                                <span className="text-xs font-mono-tabular text-[#B45309] font-semibold">
                                  {item.eventYearEc} · {item.category}
                                </span>
                              </div>
                              <p className="text-xs font-medium text-slate-800 line-clamp-2">
                                {locale === 'am' ? item.captionAm : item.captionEn}
                              </p>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => startEditGallery(item)}
                                aria-label="Edit gallery item caption"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold bg-[#0F172A] text-white rounded-md hover:bg-slate-800 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-[#F59E0B]" />
                                <span>
                                  {isAm ? 'መግለጫ አስተካክል' : 'Edit Caption'}
                                </span>
                              </button>
                              {confirmDeleteGalleryId === item.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteGalleryItem(item.id)
                                    }
                                    className="px-2 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteGalleryId(null)
                                    }
                                    className="px-1.5 py-1 text-[11px] text-slate-600 cursor-pointer"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteGalleryId(item.id)
                                  }
                                  aria-label={t.admin.delete}
                                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: FULL WEBSITE & LEADERSHIP CONTROL */}
              {tab === 'site' && (
                <SiteAndLeadershipTab
                  locale={locale}
                  events={events}
                  leaders={leaders}
                  siteSettings={siteSettings}
                  getIdToken={getIdToken}
                  onRefreshPublicData={onRefreshPublicData}
                  onStatus={(msg) => setStatusMessage(msg || null)}
                  onError={(msg) => setErrorBanner(msg || null)}
                />
              )}

              {/* TAB 6: SECURITY SHIELD & INTRUSION FIREWALL */}
              {tab === 'security' && (
                <SecurityShieldTab
                  locale={locale}
                  isOwner={isOwner}
                  getIdToken={getIdToken}
                  onStatus={(msg) => setStatusMessage(msg || null)}
                  onError={(msg) => setErrorBanner(msg || null)}
                />
              )}

              {/* TAB 7: ANNOUNCEMENTS EDITOR (OWNER & ADMIN) */}
              {tab === 'announcements' && (
                <AnnouncementsTab
                  locale={locale}
                  events={events}
                  siteSettings={siteSettings}
                  getIdToken={getIdToken}
                  onRefreshPublicData={onRefreshPublicData}
                  onStatus={(msg) => setStatusMessage(msg || null)}
                  onError={(msg) => setErrorBanner(msg || null)}
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* Read & Confirm Registration Request Modal */}
      {reviewingRequest && (
        <ReviewRequestModal
          registration={reviewingRequest}
          locale={locale}
          saving={savingRegAction}
          isOwner={isOwner}
          onClose={() => setReviewingRequest(null)}
          onConfirmAction={handleReviewModalAction}
          onDelete={handleDeleteRegistration}
        />
      )}

      {/* Add / Edit Registered Member Modal */}
      {memberModalMode && (
        <MemberFormModal
          mode={memberModalMode}
          initial={editingMember}
          locale={locale}
          saving={savingRegAction}
          errorMsg={memberModalError}
          onClose={() => {
            setMemberModalMode(null);
            setEditingMember(null);
          }}
          onSubmit={handleMemberModalSubmit}
        />
      )}
    </div>
  );
};
