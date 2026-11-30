import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Check,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  Megaphone,
  Pin,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  AnnouncementDivision,
  AnnouncementKind,
  ClubAnnouncement,
  ClubEvent,
  SiteSettings,
} from '../../types/models.ts';
import type { Locale } from '../../i18n/translations.ts';

interface AnnouncementsTabProps {
  locale: Locale;
  events: ClubEvent[];
  siteSettings: SiteSettings | null;
  getIdToken: () => Promise<string | null>;
  onRefreshPublicData: () => Promise<void>;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}

const KIND_PRESETS: {
  id: AnnouncementKind;
  labelEn: string;
  labelAm: string;
  defaultBadgeEn: string;
  defaultBadgeAm: string;
}[] = [
  {
    id: 'general',
    labelEn: 'General Club Notice',
    labelAm: 'አጠቃላይ የክለብ ማስታወቂያ',
    defaultBadgeEn: 'Club Notice',
    defaultBadgeAm: 'የክለብ ማስታወቂያ',
  },
  {
    id: 'event',
    labelEn: 'Event & Countdown',
    labelAm: 'መርሐ ግብር እና ቆጣሪ',
    defaultBadgeEn: 'Upcoming Event',
    defaultBadgeAm: 'መጪ መርሐ ግብር',
  },
  {
    id: 'sabbath',
    labelEn: 'Sabbath Program',
    labelAm: 'የሰንበት መርሐ ግብር',
    defaultBadgeEn: 'Sabbath Program',
    defaultBadgeAm: 'የሰንበት መርሐ ግብር',
  },
  {
    id: 'urgent',
    labelEn: 'Urgent / Important Alert',
    labelAm: 'አስቸኳይ ማሳሰቢያ',
    defaultBadgeEn: 'Urgent Notice',
    defaultBadgeAm: 'አስቸኳይ ማሳሰቢያ',
  },
  {
    id: 'registration',
    labelEn: 'Registration & Intake',
    labelAm: 'የአባላት ምዝገባ',
    defaultBadgeEn: 'Registration Update',
    defaultBadgeAm: 'የምዝገባ መረጃ',
  },
  {
    id: 'investiture',
    labelEn: 'Investiture & Honors',
    labelAm: 'የማዕረግ እና ክብር ባጅ',
    defaultBadgeEn: 'Investiture & Honors',
    defaultBadgeAm: 'የማዕረግ ሥነ ሥርዓት',
  },
  {
    id: 'campout',
    labelEn: 'Campout & Field Hike',
    labelAm: 'የካምፕ እና የተራራ ጉዞ',
    defaultBadgeEn: 'Campout & Hike',
    defaultBadgeAm: 'የካምፕ እና ጉዞ',
  },
  {
    id: 'custom',
    labelEn: 'Other / Custom Kind',
    labelAm: 'ሌላ / በራስዎ የተሰየመ',
    defaultBadgeEn: 'Special Announcement',
    defaultBadgeAm: 'ልዩ ማስታወቂያ',
  },
];

const ROUTE_OPTIONS = [
  { value: '', labelEn: 'No Action Button', labelAm: 'ቁልፍ የለም' },
  { value: 'events', labelEn: 'Events Page', labelAm: 'የመርሐ ግብሮች ገጽ' },
  { value: 'register', labelEn: 'Pathfinder Registration', labelAm: 'የጎዳና ፈላጊ ምዝገባ' },
  { value: 'adventurers', labelEn: 'Adventurers Portal', labelAm: 'የአድቬንቸረር ፖርታል' },
  { value: 'adventurers-register', labelEn: 'Adventurer Registration', labelAm: 'የአድቬንቸረር ምዝገባ' },
  { value: 'courses', labelEn: 'Courses & Downloads', labelAm: 'ኮርሶች እና ማውረጃ' },
  { value: 'classes', labelEn: 'Achievement Classes', labelAm: 'የእድገት ክፍሎች' },
  { value: 'classroom', labelEn: 'Classrooms Portal', labelAm: 'የመማሪያ ክፍሎች' },
  { value: 'gallery', labelEn: 'Club Gallery', labelAm: 'የፎቶ ማኅደር' },
  { value: 'leadership', labelEn: 'Leadership & Contact', labelAm: 'አመራሮች እና አድራሻ' },
  { value: 'about', labelEn: 'About & History', labelAm: 'ስለ ክለቡ እና ታሪክ' },
];

export const AnnouncementsTab: React.FC<AnnouncementsTabProps> = ({
  locale,
  events,
  siteSettings,
  getIdToken,
  onRefreshPublicData,
  onStatus,
  onError,
}) => {
  const isAm = locale === 'am';

  // Section header settings (editable by BOTH Owner & Admin)
  const [headingEn, setHeadingEn] = useState(
    siteSettings?.announcementHeadingEn || 'Club Announcements',
  );
  const [headingAm, setHeadingAm] = useState(
    siteSettings?.announcementHeadingAm || 'የክለብ ማስታወቂያዎች',
  );
  const [featuredEventId, setFeaturedEventId] = useState(
    siteSettings?.featuredEventId || '',
  );
  const [savingHeader, setSavingHeader] = useState(false);

  // Announcements list
  const [items, setItems] = useState<ClubAnnouncement[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  // Announcement editor form (create or edit any part)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kind, setKind] = useState<AnnouncementKind>('general');
  const [badgeEn, setBadgeEn] = useState('Club Notice');
  const [badgeAm, setBadgeAm] = useState('የክለብ ማስታወቂያ');
  const [dateLabelEn, setDateLabelEn] = useState('');
  const [dateLabelAm, setDateLabelAm] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleAm, setTitleAm] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [bodyAm, setBodyAm] = useState('');
  const [locationEn, setLocationEn] = useState('');
  const [locationAm, setLocationAm] = useState('');
  const [showCountdown, setShowCountdown] = useState(false);
  const [targetDate, setTargetDate] = useState('');
  const [ctaRoute, setCtaRoute] = useState('events');
  const [ctaLabelEn, setCtaLabelEn] = useState('View All Events');
  const [ctaLabelAm, setCtaLabelAm] = useState('ሁሉንም መርሐ ግብሮች ይመልከቱ');
  const [division, setDivision] = useState<AnnouncementDivision>('all');
  const [isPinned, setIsPinned] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState('0');
  const [savingItem, setSavingItem] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!siteSettings) return;
    setHeadingEn(siteSettings.announcementHeadingEn);
    setHeadingAm(siteSettings.announcementHeadingAm);
    setFeaturedEventId(siteSettings.featuredEventId || '');
  }, [siteSettings]);

  const loadAnnouncements = useCallback(async () => {
    setLoadingList(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/admin/announcements', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data.announcements) ? data.announcements : []);
      }
    } catch {
      onError('Unable to load announcements.');
    } finally {
      setLoadingList(false);
    }
  }, [getIdToken, onError]);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  const resetForm = () => {
    setEditingId(null);
    setKind('general');
    setBadgeEn('Club Notice');
    setBadgeAm('የክለብ ማስታወቂያ');
    setDateLabelEn('');
    setDateLabelAm('');
    setTitleEn('');
    setTitleAm('');
    setBodyEn('');
    setBodyAm('');
    setLocationEn('');
    setLocationAm('');
    setShowCountdown(false);
    setTargetDate('');
    setCtaRoute('events');
    setCtaLabelEn('View All Events');
    setCtaLabelAm('ሁሉንም መርሐ ግብሮች ይመልከቱ');
    setDivision('all');
    setIsPinned(false);
    setIsActive(true);
    setSortOrder('0');
  };

  const handleKindChange = (nextKind: AnnouncementKind) => {
    setKind(nextKind);
    const preset = KIND_PRESETS.find((k) => k.id === nextKind);
    if (preset && !editingId) {
      setBadgeEn(preset.defaultBadgeEn);
      setBadgeAm(preset.defaultBadgeAm);
    }
  };

  const handleImportFromEvent = (eventId: string) => {
    const ev = events.find((e) => e.id === eventId);
    if (!ev) return;
    setKind('event');
    setBadgeEn('Upcoming Event');
    setBadgeAm('መጪ መርሐ ግብር');
    setTitleEn(ev.titleEn);
    setTitleAm(ev.titleAm);
    setBodyEn(ev.descriptionEn || '');
    setBodyAm(ev.descriptionAm || '');
    setLocationEn(ev.locationEn || '');
    setLocationAm(ev.locationAm || '');
    const parts = ev.ethiopianDateLabel.split('/');
    setDateLabelEn(parts[0]?.trim() || '');
    setDateLabelAm(parts[1]?.trim() || '');
    setShowCountdown(true);
    setTargetDate(new Date(ev.eventDate).toISOString().slice(0, 16));
    setCtaRoute('events');
    setCtaLabelEn('View All Events');
    setCtaLabelAm('ሁሉንም መርሐ ግብሮች ይመልከቱ');
  };

  const startEdit = (item: ClubAnnouncement) => {
    setEditingId(item.id);
    setKind(item.kind);
    setBadgeEn(item.badgeEn);
    setBadgeAm(item.badgeAm);
    setDateLabelEn(item.dateLabelEn || '');
    setDateLabelAm(item.dateLabelAm || '');
    setTitleEn(item.titleEn);
    setTitleAm(item.titleAm);
    setBodyEn(item.bodyEn);
    setBodyAm(item.bodyAm);
    setLocationEn(item.locationEn || '');
    setLocationAm(item.locationAm || '');
    setShowCountdown(Boolean(item.showCountdown));
    setTargetDate(
      item.targetDate
        ? new Date(item.targetDate).toISOString().slice(0, 16)
        : '',
    );
    setCtaRoute(item.ctaRoute || '');
    setCtaLabelEn(item.ctaLabelEn || '');
    setCtaLabelAm(item.ctaLabelAm || '');
    setDivision(item.division || 'all');
    setIsPinned(Boolean(item.isPinned));
    setIsActive(Boolean(item.isActive));
    setSortOrder(String(item.sortOrder ?? 0));
  };

  const handleSaveHeader = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    onStatus('');
    setSavingHeader(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/announcement-settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          announcementHeadingEn: headingEn.trim(),
          announcementHeadingAm: headingAm.trim(),
          featuredEventId: featuredEventId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Unable to update announcement section header.');
      } else {
        await onRefreshPublicData();
        onStatus(
          isAm
            ? 'የማስታወቂያው ክፍል ርዕስ ተዘምኗል።'
            : 'Announcement section header updated.',
        );
      }
    } catch {
      onError('Network error while saving announcement header.');
    } finally {
      setSavingHeader(false);
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    onStatus('');
    if (showCountdown && !targetDate) {
      onError(
        isAm
          ? 'ቆጣሪ (Countdown) ካበሩ ቀንና ሰዓት መምረጥ ያስፈልጋል።'
          : 'Please select a target date & time when Countdown Timer is enabled.',
      );
      return;
    }

    setSavingItem(true);
    try {
      const token = await getIdToken();
      const url = editingId
        ? `/api/admin/announcements/${editingId}`
        : '/api/admin/announcements';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          kind,
          badgeEn: badgeEn.trim(),
          badgeAm: badgeAm.trim() || badgeEn.trim(),
          dateLabelEn: dateLabelEn.trim() || null,
          dateLabelAm: dateLabelAm.trim() || null,
          titleEn: titleEn.trim(),
          titleAm: titleAm.trim() || titleEn.trim(),
          bodyEn: bodyEn.trim(),
          bodyAm: bodyAm.trim() || bodyEn.trim(),
          locationEn: locationEn.trim() || null,
          locationAm: locationAm.trim() || null,
          showCountdown,
          targetDate: targetDate ? new Date(targetDate).toISOString() : null,
          ctaRoute: ctaRoute || null,
          ctaLabelEn: ctaRoute ? ctaLabelEn.trim() || null : null,
          ctaLabelAm: ctaRoute ? ctaLabelAm.trim() || null : null,
          division,
          isPinned,
          isActive,
          sortOrder: Number(sortOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error || 'Unable to save announcement.');
      } else {
        resetForm();
        await Promise.all([loadAnnouncements(), onRefreshPublicData()]);
        onStatus(
          editingId
            ? isAm
              ? 'ማስታወቂያው ተዘምኗል።'
              : 'Announcement updated live.'
            : isAm
              ? 'አዲስ ማስታወቂያ ታክሏል።'
              : 'New announcement published live.',
        );
      }
    } catch {
      onError('Network error while saving announcement.');
    } finally {
      setSavingItem(false);
    }
  };

  const handleQuickToggle = async (
    item: ClubAnnouncement,
    patch: { isPinned?: boolean; isActive?: boolean },
  ) => {
    onError('');
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/announcements/${item.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        await Promise.all([loadAnnouncements(), onRefreshPublicData()]);
      } else {
        onError('Unable to update announcement status.');
      }
    } catch {
      onError('Network error updating announcement.');
    }
  };

  const handleDelete = async (id: string) => {
    onError('');
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/announcements/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setConfirmDeleteId(null);
        if (editingId === id) resetForm();
        await Promise.all([loadAnnouncements(), onRefreshPublicData()]);
        onStatus(isAm ? 'ማስታወቂያው ተሰርዟል።' : 'Announcement deleted.');
      } else {
        onError('Unable to delete announcement.');
      }
    } catch {
      onError('Network error deleting announcement.');
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Section Header & Fallback Settings (Owner & Admin) */}
      <form
        onSubmit={handleSaveHeader}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <Megaphone className="w-5 h-5 text-[#B45309]" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                {isAm
                  ? 'የማስታወቂያ ክፍል ርዕስ (ባለቤትና አስተዳዳሪ)'
                  : 'Announcement Section Header (Owner & Admin)'}
              </h2>
              <p className="text-xs text-slate-500">
                {isAm
                  ? 'ዋናው ባለቤትም ሆነ የተፈቀደላቸው አስተዳዳሪዎች የማስታወቂያውን እያንዳንዱን ክፍል ማስተካከልና ማንኛውንም ዓይነት አዲስ ማስታወቂያ መጨመር ይችላሉ።'
                  : 'Both the Primary Owner and authorized Admins can edit every part of the announcement section and publish any kind of announcement.'}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingHeader}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {savingHeader
                ? isAm
                  ? 'በማስቀመጥ ላይ...'
                  : 'Saving...'
                : isAm
                  ? 'ርዕሱን አስቀምጥ'
                  : 'Save Section Header'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Section Heading (English) *
            </span>
            <input
              type="text"
              required
              value={headingEn}
              onChange={(e) => setHeadingEn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Section Heading (Amharic) *
            </span>
            <input
              type="text"
              required
              value={headingAm}
              onChange={(e) => setHeadingAm(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Fallback Pinned Event (If No Announcements Active)
            </span>
            <select
              value={featuredEventId}
              onChange={(e) => setFeaturedEventId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option value="">
                {isAm
                  ? 'በራስ-ሰር (ቀጣዩ መርሐ ግብር)'
                  : 'Automatic (Next Upcoming Event)'}
              </option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {isAm ? ev.titleAm : ev.titleEn}
                </option>
              ))}
            </select>
          </label>
        </div>
      </form>

      {/* 2. Create / Edit Announcement of Any Kind + Active Announcements List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSaveAnnouncement}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5 h-fit"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#B45309]" />
              <h3 className="text-base font-extrabold text-[#0F172A]">
                {editingId
                  ? isAm
                    ? 'ማስታወቂያውን በዝርዝር አስተካክል'
                    : 'Edit Every Part of Announcement'
                  : isAm
                    ? 'ማንኛውንም ዓይነት አዲስ ማስታወቂያ ጨምር'
                    : 'Add Any Kind of Announcement'}
              </h3>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {isAm ? 'አዲስ ፍጠር' : 'Cancel Edit'}
              </button>
            )}
          </div>

          {/* Optional 1-click prefill from an existing club event */}
          {!editingId && events.length > 0 && (
            <div className="rounded-lg bg-[#F8FAFC] border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-600">
                {isAm
                  ? 'ከተመዘገበ መርሐ ግብር መረጃ መቅዳት ይፈልጋሉ? (አማራጭ)'
                  : 'Quick-fill from an existing Club Event? (Optional)'}
              </span>
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) handleImportFromEvent(e.target.value);
                }}
                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="">
                  {isAm ? 'መርሐ ግብር ይምረጡ...' : 'Select an event to copy...'}
                </option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {isAm ? ev.titleAm : ev.titleEn}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Kind & Custom Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የማስታወቂያ ዓይነት *' : 'Announcement Kind *'}
              </span>
              <select
                value={kind}
                onChange={(e) =>
                  handleKindChange(e.target.value as AnnouncementKind)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                {KIND_PRESETS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {isAm ? k.labelAm : k.labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የዓይነት መለያ (EN) *' : 'Kind / Badge Label (EN) *'}
              </span>
              <input
                type="text"
                required
                value={badgeEn}
                onChange={(e) => setBadgeEn(e.target.value)}
                placeholder="e.g. Sabbath Notice, Uniform Reminder"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የዓይነት መለያ (አማ) *' : 'Kind / Badge Label (AM) *'}
              </span>
              <input
                type="text"
                required
                value={badgeAm}
                onChange={(e) => setBadgeAm(e.target.value)}
                placeholder="ምሳሌ፡ የሰንበት ማሳሰቢያ"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          {/* Date Label (Top Right) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የቀን / ሰዓት መግለጫ (EN)' : 'Date / Time Label (EN)'}
              </span>
              <input
                type="text"
                value={dateLabelEn}
                onChange={(e) => setDateLabelEn(e.target.value)}
                placeholder="e.g. Every Sabbath · 2:00 PM"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የቀን / ሰዓት መግለጫ (አማ)' : 'Date / Time Label (AM)'}
              </span>
              <input
                type="text"
                value={dateLabelAm}
                onChange={(e) => setDateLabelAm(e.target.value)}
                placeholder="ምሳሌ፡ በየሰንበቱ · 8፡00 ሰዓት"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          {/* Title (EN / AM) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ርዕስ (EN) *' : 'Announcement Title (EN) *'}
              </span>
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ርዕስ (አማ) *' : 'Announcement Title (AM) *'}
              </span>
              <input
                type="text"
                required
                value={titleAm}
                onChange={(e) => setTitleAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          {/* Full Message Body (EN / AM) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ዋና መልዕክት (EN) *' : 'Announcement Message (EN) *'}
              </span>
              <textarea
                rows={3}
                required
                value={bodyEn}
                onChange={(e) => setBodyEn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ዋና መልዕክት (አማ) *' : 'Announcement Message (AM) *'}
              </span>
              <textarea
                rows={3}
                required
                value={bodyAm}
                onChange={(e) => setBodyAm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          {/* Location / Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ቦታ / አድራሻ (EN)' : 'Location / Note (EN)'}
              </span>
              <input
                type="text"
                value={locationEn}
                onChange={(e) => setLocationEn(e.target.value)}
                placeholder="Durame SDA Church Compound"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ቦታ / አድራሻ (አማ)' : 'Location / Note (AM)'}
              </span>
              <input
                type="text"
                value={locationAm}
                onChange={(e) => setLocationAm(e.target.value)}
                placeholder="የዱራሜ ቤተክርስቲያን ግቢ"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          {/* Optional Countdown Timer */}
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCountdown}
                  onChange={(e) => setShowCountdown(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#F59E0B]"
                />
                <Clock className="w-3.5 h-3.5 text-[#B45309]" />
                <span>
                  {isAm
                    ? 'ቀጥታ የሰዓት ቆጣሪ (Countdown) አሳይ'
                    : 'Include Live Countdown Timer & Dual Calendar Date'}
                </span>
              </label>
            </div>
            {showCountdown && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  {isAm ? 'የሚደርስበት ቀንና ሰዓት *' : 'Countdown Target Date & Time *'}
                </span>
                <input
                  type="datetime-local"
                  required={showCountdown}
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full sm:w-72 rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular bg-white"
                />
              </label>
            )}
          </div>

          {/* Action CTA Button & Target Route */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የቁልፍ አቅጣጫ (ገጽ)' : 'Action Button Page'}
              </span>
              <select
                value={ctaRoute}
                onChange={(e) => setCtaRoute(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                {ROUTE_OPTIONS.map((r) => (
                  <option key={r.value || 'none'} value={r.value}>
                    {isAm ? r.labelAm : r.labelEn}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የቁልፍ ጽሑፍ (EN)' : 'Button Label (EN)'}
              </span>
              <input
                type="text"
                disabled={!ctaRoute}
                value={ctaLabelEn}
                onChange={(e) => setCtaLabelEn(e.target.value)}
                placeholder="Open Page"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የቁልፍ ጽሑፍ (አማ)' : 'Button Label (AM)'}
              </span>
              <input
                type="text"
                disabled={!ctaRoute}
                value={ctaLabelAm}
                onChange={(e) => setCtaLabelAm(e.target.value)}
                placeholder="ገጹን ክፈት"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-100"
              />
            </label>
          </div>

          {/* Division, Sort Order, Pin & Active flags */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end pt-1">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Division
              </span>
              <select
                value={division}
                onChange={(e) =>
                  setDivision(e.target.value as AnnouncementDivision)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="all">All Club</option>
                <option value="pathfinder">Pathfinders</option>
                <option value="adventurer">Adventurers</option>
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
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#F59E0B]"
              />
              <span>{isAm ? 'ቀዳሚ (Pin)' : 'Pin First'}</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#F59E0B]"
              />
              <span>{isAm ? 'ይታይ (Active)' : 'Published'}</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={savingItem}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 text-xs sm:text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 disabled:opacity-60 cursor-pointer"
          >
            {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>
              {savingItem
                ? isAm
                  ? 'በማስቀመጥ ላይ...'
                  : 'Saving Announcement...'
                : editingId
                  ? isAm
                    ? 'ማስታወቂያውን አዘምን'
                    : 'Save Announcement Changes'
                  : isAm
                    ? 'ማስታወቂያውን አትም'
                    : 'Publish New Announcement'}
            </span>
          </button>
        </form>

        {/* Published & Draft Announcements Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              {isAm ? 'ሁሉም ማስታወቂያዎች' : 'All Announcements'} ({items.length})
            </h3>
            <button
              type="button"
              onClick={() => void loadAnnouncements()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`}
              />
              <span>{isAm ? 'አድስ' : 'Refresh'}</span>
            </button>
          </div>

          {loadingList ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
              Loading announcements...
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
              {isAm
                ? 'እስካሁን የተጨመረ ማስታወቂያ የለም። በግራ በኩል ባለው ቅጽ አዲስ ይጨምሩ።'
                : 'No announcements yet. Add your first announcement using the form.'}
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white border rounded-xl p-4 space-y-3 transition-all ${
                    editingId === item.id
                      ? 'border-[#F59E0B] ring-2 ring-[#F59E0B]'
                      : !item.isActive
                        ? 'border-slate-200 opacity-70'
                        : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                          item.kind === 'urgent'
                            ? 'bg-red-100 text-red-800'
                            : item.kind === 'sabbath'
                              ? 'bg-indigo-100 text-indigo-800'
                              : item.kind === 'event'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {isAm ? item.badgeAm : item.badgeEn}
                      </span>
                      {item.isPinned && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-[#0F172A] text-amber-300">
                          PINNED
                        </span>
                      )}
                      {!item.isActive && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-200 text-slate-600">
                          HIDDEN
                        </span>
                      )}
                    </div>
                    {(item.dateLabelEn || item.dateLabelAm) && (
                      <span className="text-[11px] font-mono-tabular text-slate-500">
                        {isAm
                          ? item.dateLabelAm || item.dateLabelEn
                          : item.dateLabelEn || item.dateLabelAm}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-[#0F172A]">
                      {isAm ? item.titleAm : item.titleEn}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {isAm ? item.bodyAm : item.bodyEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-[#0F172A] text-white rounded-md hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3 text-[#F59E0B]" />
                        <span>{isAm ? 'አስተካክል' : 'Edit'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickToggle(item, {
                            isPinned: !item.isPinned,
                          })
                        }
                        title="Pin / Unpin"
                        className={`p-1.5 rounded-md border cursor-pointer ${
                          item.isPinned
                            ? 'bg-amber-50 border-amber-300 text-[#B45309]'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickToggle(item, {
                            isActive: !item.isActive,
                          })
                        }
                        title={item.isActive ? 'Hide' : 'Publish'}
                        className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
                      >
                        {item.isActive ? (
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleDelete(item.id)}
                          className="px-2 py-1 text-[11px] font-bold bg-[#DC2626] text-white rounded-md cursor-pointer"
                        >
                          {isAm ? 'አጥፋ' : 'Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-1.5 py-1 text-[11px] text-slate-600 cursor-pointer"
                        >
                          {isAm ? 'ተው' : 'No'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                        aria-label="Delete announcement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
