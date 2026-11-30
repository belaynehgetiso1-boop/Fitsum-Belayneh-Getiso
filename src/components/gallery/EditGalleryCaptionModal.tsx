import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Crown, Edit3, Save, Sparkles, X } from 'lucide-react';
import type { ClubEvent, GalleryCategory, GalleryItem } from '../../types/models.ts';
import type { Locale } from '../../i18n/translations.ts';
import { SafeImage } from '../SafeImage.tsx';

interface EditGalleryCaptionModalProps {
  item: GalleryItem | null;
  events: ClubEvent[];
  locale: Locale;
  isOwner: boolean;
  getIdToken: () => Promise<string | null>;
  onClose: () => void;
  onSaved: (updated: GalleryItem) => void;
}

export function extractEthYearEc(ethLabel?: string | null): string {
  const match = /(20\d{2})\s*(?:E\.?C\.?|ዓ\.?ም)?/i.exec(ethLabel || '');
  return match ? `${match[1]} E.C.` : '2019 E.C.';
}

export function mapEventCategoryToGalleryCategory(
  evCategory: string,
  division: 'pathfinder' | 'adventurer',
): GalleryCategory {
  if (division === 'adventurer') {
    if (evCategory === 'sabbath') return 'investiture';
    if (evCategory === 'campout' || evCategory === 'hike') return 'family-camp';
    if (evCategory === 'workshop') return 'crafts-awards';
    if (evCategory === 'outreach') return 'outreach';
    return 'investiture';
  }
  if (
    evCategory === 'campout' ||
    evCategory === 'hike' ||
    evCategory === 'workshop' ||
    evCategory === 'sabbath' ||
    evCategory === 'outreach'
  ) {
    return evCategory;
  }
  return 'campout';
}

export const EditGalleryCaptionModal: React.FC<EditGalleryCaptionModalProps> = ({
  item,
  events,
  locale,
  isOwner,
  getIdToken,
  onClose,
  onSaved,
}) => {
  const isAm = locale === 'am';
  const [division, setDivision] = useState<'pathfinder' | 'adventurer'>('pathfinder');
  const [category, setCategory] = useState<GalleryCategory>('campout');
  const [eventYearEc, setEventYearEc] = useState('2019 E.C.');
  const [captionEn, setCaptionEn] = useState('');
  const [captionAm, setCaptionAm] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!item) return;
    setDivision(item.division === 'adventurer' ? 'adventurer' : 'pathfinder');
    setCategory(item.category);
    setEventYearEc(item.eventYearEc || '2019 E.C.');
    setCaptionEn(item.captionEn || '');
    setCaptionAm(item.captionAm || '');
    setSelectedEventId('');
    setError(null);
  }, [item]);

  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) =>
          new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime(),
      ),
    [events],
  );

  if (!item) return null;

  const handleApplyRealEvent = (evId: string) => {
    setSelectedEventId(evId);
    const ev = sortedEvents.find((e) => e.id === evId);
    if (!ev) return;

    const nextDiv: 'pathfinder' | 'adventurer' =
      ev.division === 'adventurer'
        ? 'adventurer'
        : ev.division === 'pathfinder'
          ? 'pathfinder'
          : division;
    setDivision(nextDiv);
    setCategory(mapEventCategoryToGalleryCategory(ev.category, nextDiv));
    setEventYearEc(extractEthYearEc(ev.ethiopianDateLabel));

    const locEn = ev.locationEn ? ` — ${ev.locationEn}` : '';
    const locAm = ev.locationAm ? ` — ${ev.locationAm}` : '';
    setCaptionEn(`${ev.titleEn}${locEn}`);
    setCaptionAm(`${ev.titleAm}${locAm}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!captionEn.trim() || !captionAm.trim()) {
      setError(
        isAm
          ? 'እባክዎ የእንግሊዝኛ እና የአማርኛ መግለጫዎችን ያስገቡ።'
          : 'Both English and Amharic captions are required.',
      );
      return;
    }

    setSaving(true);
    try {
      const token = await getIdToken();
      if (!token) {
        setError('Authentication session expired. Please sign in again.');
        setSaving(false);
        return;
      }

      const res = await fetch(`/api/admin/gallery/${item.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          captionEn: captionEn.trim(),
          captionAm: captionAm.trim(),
          eventYearEc: eventYearEc.trim() || '2019 E.C.',
          category,
          division,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to update caption.');
      } else {
        onSaved(data.item as GalleryItem);
      }
    } catch {
      setError('Network error while saving updated caption.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 my-auto">
        <div className="flex items-center justify-between px-5 py-4 bg-[#0F172A] text-white">
          <div className="flex items-center gap-2.5">
            {isOwner ? (
              <Crown className="w-4 h-4 text-[#F59E0B]" />
            ) : (
              <Edit3 className="w-4 h-4 text-[#F59E0B]" />
            )}
            <div>
              <h3 className="text-sm font-extrabold">
                {isAm
                  ? 'የምስል መግለጫ እና ትክክለኛ ክስተት አስተካክል'
                  : 'Edit Image Caption Based on Real Event'}
              </h3>
              <p className="text-[11px] text-amber-300">
                {isOwner
                  ? 'Primary Owner Full Permission'
                  : 'Authorized Club Admin Permission'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Visual Preview + Real Event Matcher */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5">
            <div className="sm:col-span-5 aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 border border-slate-200">
              {item.mediaType === 'video' ? (
                <video
                  src={item.mediaUrl}
                  controls
                  preload="metadata"
                  className="w-full h-full object-contain"
                />
              ) : (
                <SafeImage
                  src={item.mediaUrl}
                  alt={item.captionEn}
                  className="w-full h-full object-cover object-top"
                />
              )}
            </div>
            <div className="sm:col-span-7 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                <Calendar className="w-3.5 h-3.5 text-[#B45309]" />
                <span>
                  {isAm
                    ? 'ከትክክለኛ የክለብ ክስተት ጋር አዛምድ'
                    : 'Match Caption to a Real Club Event'}
                </span>
              </div>
              <select
                value={selectedEventId}
                onChange={(e) => handleApplyRealEvent(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-medium"
              >
                <option value="">
                  {isAm
                    ? '— ትክክለኛውን ክስተት ይምረጡ (አማራጭ) —'
                    : '— Select a real club event to auto-fill —'}
                </option>
                {sortedEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    [{ev.division === 'adventurer' ? 'ADV' : ev.division === 'both' ? 'BOTH' : 'PF'}] {isAm ? ev.titleAm : ev.titleEn} ({extractEthYearEc(ev.ethiopianDateLabel)})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-0.5" />
                <span>
                  {isAm
                    ? 'ክስተት ሲመርጡ ዓመቱ፣ ምድቡና መግለጫው በቀጥታ ይሞላሉ፤ ከዚያ ከታች ማስተካከል ይችላሉ።'
                    : 'Choosing a real event auto-fills the year, category, and bilingual caption below, which you can refine before saving.'}
                </span>
              </p>
            </div>
          </div>

          {/* Division, Year & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'የክለብ ክፍል' : 'Club Division'}
              </span>
              <select
                value={division}
                onChange={(e) => {
                  const nextDiv =
                    e.target.value === 'adventurer' ? 'adventurer' : 'pathfinder';
                  setDivision(nextDiv);
                  if (
                    nextDiv === 'adventurer' &&
                    category !== 'investiture' &&
                    category !== 'family-camp' &&
                    category !== 'crafts-awards' &&
                    category !== 'sabbath' &&
                    category !== 'outreach'
                  ) {
                    setCategory('investiture');
                  } else if (
                    nextDiv === 'pathfinder' &&
                    (category === 'investiture' ||
                      category === 'family-camp' ||
                      category === 'crafts-awards')
                  ) {
                    setCategory('campout');
                  }
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
              >
                <option value="pathfinder">Pathfinder Gallery</option>
                <option value="adventurer">Adventurer Gallery</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ምድብ' : 'Event Category'}
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white font-semibold"
              >
                {division === 'adventurer' ? (
                  <>
                    <option value="investiture">Investiture</option>
                    <option value="family-camp">Family Camp</option>
                    <option value="crafts-awards">Crafts & Awards</option>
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

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                {isAm ? 'ዓመት (ዓ.ም)' : 'Year (E.C.)'}
              </span>
              <input
                type="text"
                required
                value={eventYearEc}
                onChange={(e) => setEventYearEc(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono-tabular"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Caption (English) *
            </span>
            <textarea
              rows={2}
              required
              maxLength={300}
              value={captionEn}
              onChange={(e) => setCaptionEn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Caption (Amharic / አማርኛ) *
            </span>
            <textarea
              rows={2}
              required
              maxLength={300}
              value={captionAm}
              onChange={(e) => setCaptionAm(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              {isAm ? 'ይቅር' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-extrabold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {saving
                  ? isAm
                    ? 'በማስቀመጥ ላይ...'
                    : 'Saving...'
                  : isAm
                    ? 'ትክክለኛውን መግለጫ አስቀምጥ'
                    : 'Save Updated Caption'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
