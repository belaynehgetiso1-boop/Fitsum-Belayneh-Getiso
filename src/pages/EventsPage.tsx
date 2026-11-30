import React, { useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { useRouter } from '../context/RouterContext.tsx';
import type { ClubEvent, EventCategory } from '../types/models.ts';
import { DualCalendarLine } from '../components/DualCalendarLine.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { formatGregorianDate, toEthiopianDate } from '../lib/ethiopianDate.ts';

interface EventsPageProps {
  events: ClubEvent[];
  loading: boolean;
  error: string | null;
}

const CATEGORIES: EventCategory[] = [
  'campout',
  'hike',
  'workshop',
  'sabbath',
  'outreach',
];

export const EventsPage: React.FC<EventsPageProps> = ({
  events,
  loading,
  error,
}) => {
  const { locale, t, navigate } = useRouter();
  const [filter, setFilter] = useState<'all' | EventCategory>('all');
  const [checkerDate, setCheckerDate] = useState<string>(() => {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  });

  const filteredEvents =
    filter === 'all' ? events : events.filter((e) => e.category === filter);

  const checkerEc = toEthiopianDate(`${checkerDate}T12:00:00`);
  const checkerGregorian = formatGregorianDate(`${checkerDate}T12:00:00`, locale);

  return (
    <div className="bg-[#F8FAFC]">
      {/* Page Header */}
      <section className="bg-[#0F172A] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold tracking-wide text-amber-400">
              {t.brand.churchName}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              {t.events.pageTitle}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              {t.events.pageSubtitle}
            </p>
          </div>

          {/* Dual Calendar Utility */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-700 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>{t.events.converterTitle}</span>
              </h2>
            </div>
            <p className="text-xs text-slate-400">{t.events.converterSubtitle}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-slate-300">
                  {t.events.pickDateLabel}
                </span>
                <input
                  type="date"
                  value={checkerDate}
                  onChange={(e) => {
                    if (e.target.value) setCheckerDate(e.target.value);
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-xs text-white font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
              </label>
              <div className="bg-slate-800/70 border border-slate-700/80 rounded-md px-3 py-2 flex flex-col justify-center">
                <span className="text-[11px] text-slate-400">
                  {t.events.ethiopianLabel}
                </span>
                <span className="text-xs font-bold text-amber-300 font-mono-tabular mt-0.5">
                  {locale === 'am'
                    ? checkerEc.formattedAm
                    : checkerEc.formattedEn}
                </span>
                <span className="text-[11px] text-slate-400 font-mono-tabular">
                  {checkerGregorian}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar & Event Feed */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {t.events.filterAll}
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    filter === cat
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {t.events.categories[cat]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('register')}
              className="px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.nav.join}
            </button>
          </div>

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {t.events.loadingState}
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center text-sm text-red-700">
              {t.events.errorState}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {t.events.emptyState}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      <SafeImage
                        src={ev.coverImageUrl}
                        alt={locale === 'am' ? ev.titleAm : ev.titleEn}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#DC2626]">
                          {t.events.categories[ev.category] || ev.category}
                        </span>
                      </div>

                      <h2 className="text-lg font-bold text-[#0F172A] leading-snug">
                        {locale === 'am' ? ev.titleAm : ev.titleEn}
                      </h2>

                      <DualCalendarLine
                        isoDate={ev.eventDate}
                        ethiopianLabel={ev.ethiopianDateLabel}
                        locale={locale}
                      />

                      <p className="text-sm text-slate-600 leading-relaxed pt-1">
                        {locale === 'am' ? ev.descriptionAm : ev.descriptionEn}
                      </p>
                    </div>
                  </div>

                  {(ev.locationEn || ev.locationAm) && (
                    <div className="px-6 py-4 bg-[#F8FAFC] border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                      <span className="truncate">
                        {locale === 'am' ? ev.locationAm : ev.locationEn}
                      </span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
