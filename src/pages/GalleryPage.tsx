import React, { useMemo, useState } from 'react';
import { Crown, Download, Edit3, ExternalLink, Play, Send, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type { ClubEvent, EventCategory, GalleryItem } from '../types/models.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { EditGalleryCaptionModal } from '../components/gallery/EditGalleryCaptionModal.tsx';
import { CommentsSection } from '../components/comments/CommentsSection.tsx';
import { downloadAuthorizedMedia } from '../lib/contentProtection.ts';

interface GalleryPageProps {
  items: GalleryItem[];
  events?: ClubEvent[];
  loading: boolean;
  onRefreshPublicData?: () => Promise<void> | void;
}

type PathfinderGalleryCategory =
  | 'sabbath'
  | 'hike'
  | 'workshop'
  | 'campout'
  | 'outreach';

const CATEGORIES: PathfinderGalleryCategory[] = [
  'sabbath',
  'hike',
  'workshop',
  'campout',
  'outreach',
];

export const GalleryPage: React.FC<GalleryPageProps> = ({
  items,
  events = [],
  loading,
  onRefreshPublicData,
}) => {
  const { locale, t } = useRouter();
  const {
    user,
    isAdmin,
    isOwner,
    isTeacher,
    registrationStatus,
    getIdToken,
  } = useAuth();
  const canEditCaptions = Boolean(user && (isAdmin || isOwner));
  const isConfirmedMember = Boolean(
    user &&
      (registrationStatus === 'approved' || isAdmin || isOwner || isTeacher),
  );
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | EventCategory>('all');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [captionSavedMsg, setCaptionSavedMsg] = useState<string | null>(null);

  const pathfinderItems = useMemo(
    () => items.filter((item) => item.division !== 'adventurer'),
    [items],
  );

  const years = useMemo(() => {
    const unique = Array.from(new Set(pathfinderItems.map((item) => item.eventYearEc)));
    return unique.sort((a, b) => b.localeCompare(a));
  }, [pathfinderItems]);

  const filtered = pathfinderItems.filter((item) => {
    const yearMatch =
      selectedYear === 'all' || item.eventYearEc === selectedYear;
    const catMatch =
      selectedCategory === 'all' || item.category === selectedCategory;
    return yearMatch && catMatch;
  });

  return (
    <div className="bg-[#F8FAFC]">
      <section className="bg-[#0F172A] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold tracking-wide text-amber-400">
              {t.brand.fullName}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              {t.gallery.pageTitle}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              {t.gallery.pageSubtitle}
            </p>
          </div>

          {/* Official @brightmenorah Social Channels */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-700 rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-white">
                {t.gallery.socialHeading}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t.gallery.socialBody}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://t.me/brightmenorah"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.gallery.openTelegram}</span>
              </a>
              <a
                href="https://tiktok.com/@brightmenorah"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white border border-slate-600 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t.gallery.openTikTok}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              {locale === 'am' ? 'የክለቡ መረጃ' : 'Pathfinder Heritage'}
            </p>
            <h2 className="text-base font-bold text-[#0F172A]">
              {locale === 'am'
                ? 'ሜኖራ ጎዳና ፈላጊ (ዕድሜ 10–15)'
                : 'Menorah Pathfinders (Ages 10–15)'}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {locale === 'am'
                ? 'ከ2009 ዓ.ም (ቀደም ሲል ሬምናንት) ጀምሮ በዱራሜ ቤተክርስቲያን በወጣቶች ሥነ ምግባርና አገልግሎት ላይ የተመሠረተ።'
                : 'Serving Durame SDA Church since 2009 E.C. (formerly Remnant) through Scripture, honors, and youth leadership.'}
            </p>
          </div>
          <div className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              {locale === 'am' ? 'እንቅስቃሴዎችና ጀብዱዎች' : 'Activities & Adventures'}
            </p>
            <h2 className="text-base font-bold text-[#0F172A]">
              {locale === 'am'
                ? 'የተራራ ጉዞ፣ ካምፕና ሥልጠና'
                : 'Hikes, Campouts & Field Drills'}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {locale === 'am'
                ? 'የአምበርቾና የከምባታ የተራራ ጉዞዎች፣ የእሳት አነዳድና ገመድ ቋጠሮ ልምምድ፣ የሰንበት መርሐ ግብርና የበጎ አድራጎት ሥራዎች።'
                : 'Highland hikes across Kembata, campcraft & knot tying workshops, Sabbath drills, and community outreach.'}
            </p>
          </div>
          <div className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              {locale === 'am' ? 'ፎቶዎችና ቪዲዮዎች' : 'Photos & Video Archive'}
            </p>
            <h2 className="text-base font-bold text-[#0F172A]">
              {locale === 'am'
                ? `${pathfinderItems.length} የክለብ ማስታወሻዎች`
                : `${pathfinderItems.length} Pathfinder Moments`}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {locale === 'am'
                ? 'የጎዳና ፈላጊ ፎቶዎችና ቪዲዮዎች በክፍለ ጊዜና በዘመን ተደራጅተው እዚህ ይገኛሉ።'
                : 'Browse verified Pathfinder photos and videos organized by activity category and Ethiopian Calendar year.'}
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Category Filter */}
            <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'all'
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
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {t.events.categories[cat]}
                </button>
              ))}
            </div>

            {/* Year Filter */}
            <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setSelectedYear('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  selectedYear === 'all'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {t.gallery.allYears}
              </button>
              {years.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1.5 text-xs font-semibold font-mono-tabular rounded-md transition-colors cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          {captionSavedMsg && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center justify-between gap-3">
              <span>{captionSavedMsg}</span>
              <button
                type="button"
                onClick={() => setCaptionSavedMsg(null)}
                className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {t.events.loadingState}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {t.gallery.emptyState}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors flex flex-col justify-between"
                >
                  <button
                    type="button"
                    onClick={() => setActiveItem(item)}
                    className="text-left cursor-pointer flex-1 flex flex-col"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
                      {item.mediaType === 'video' ? (
                        <>
                          <video
                            src={item.mediaUrl}
                            muted
                            playsInline
                            preload="metadata"
                            data-protected-media={
                              !isConfirmedMember ? 'true' : undefined
                            }
                            controlsList={
                              isConfirmedMember
                                ? undefined
                                : 'nodownload noplaybackrate'
                            }
                            disablePictureInPicture={!isConfirmedMember}
                            onContextMenu={(e) => {
                              if (!isConfirmedMember) {
                                e.preventDefault();
                              }
                            }}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                            <span className="w-12 h-12 rounded-full bg-[#F59E0B] text-[#0F172A] flex items-center justify-center shadow-lg">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </span>
                          </div>
                        </>
                      ) : (
                        <SafeImage
                          src={item.mediaUrl}
                          alt={locale === 'am' ? item.captionAm : item.captionEn}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      )}
                    </div>
                    <div className="p-5 space-y-2 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono-tabular">
                        <span className="font-semibold text-[#B45309]">
                          {item.eventYearEc}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {(t.events.categories as Record<string, string>)[
                            item.category
                          ] || item.category}
                        </span>
                        {item.mediaType === 'video' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#DC2626]">
                              {locale === 'am' ? 'ቪዲዮ' : 'Video'}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-medium text-[#0F172A] leading-relaxed">
                        {locale === 'am' ? item.captionAm : item.captionEn}
                      </p>
                    </div>
                  </button>

                  {canEditCaptions && (
                    <div className="px-5 py-2.5 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1">
                        {isOwner && (
                          <Crown className="w-3 h-3 text-[#B45309]" />
                        )}
                        {isOwner ? 'Owner Control' : 'Admin Control'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-[#0F172A] text-white rounded-md hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3 text-[#F59E0B]" />
                        <span>
                          {locale === 'am' ? 'መግለጫ አስተካክል' : 'Edit Caption'}
                        </span>
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {/* Publicly Readable Gallery Comments */}
          <div className="mt-12">
            <CommentsSection targetType="club" targetId="gallery-wall" />
          </div>
        </div>
      </section>

      {/* Lightbox Modal (supports both photos and videos) */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <div className="text-xs font-mono-tabular text-slate-600">
                <span className="font-semibold text-[#B45309]">
                  {activeItem.eventYearEc}
                </span>{' '}
                ·{' '}
                {(t.events.categories as Record<string, string>)[
                  activeItem.category
                ] || activeItem.category}
              </div>
              <div className="flex items-center gap-2">
                {isConfirmedMember &&
                  (activeItem.mediaUrl.startsWith('/assets/') ||
                    activeItem.mediaUrl.startsWith('/src/assets/') ||
                    activeItem.mediaUrl.startsWith('data:')) && (
                    <button
                      type="button"
                      onClick={() =>
                        void downloadAuthorizedMedia({
                          mediaUrl: activeItem.mediaUrl,
                          getIdToken,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span>{locale === 'am' ? 'አውርድ' : 'Download'}</span>
                    </button>
                  )}
                {canEditCaptions && (
                  <button
                    type="button"
                    onClick={() => setEditingItem(activeItem)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>
                      {locale === 'am' ? 'መግለጫ አስተካክል' : 'Edit Caption'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label={t.nav.close}
                  className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="bg-black max-h-[72vh] flex items-center justify-center overflow-hidden">
              {activeItem.mediaType === 'video' ? (
                <video
                  src={activeItem.mediaUrl}
                  controls
                  autoPlay
                  playsInline
                  data-protected-media={!isConfirmedMember ? 'true' : undefined}
                  controlsList={
                    isConfirmedMember ? undefined : 'nodownload noplaybackrate'
                  }
                  disablePictureInPicture={!isConfirmedMember}
                  onContextMenu={(e) => {
                    if (!isConfirmedMember) {
                      e.preventDefault();
                    }
                  }}
                  className="max-h-[72vh] w-full object-contain"
                />
              ) : (
                <SafeImage
                  src={activeItem.mediaUrl}
                  alt={locale === 'am' ? activeItem.captionAm : activeItem.captionEn}
                  className="max-h-[72vh] w-auto object-contain"
                />
              )}
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#0F172A]">
                  {locale === 'am' ? activeItem.captionAm : activeItem.captionEn}
                </p>
                <p className="text-xs text-slate-500">
                  {locale === 'am' ? activeItem.captionEn : activeItem.captionAm}
                </p>
              </div>
              <CommentsSection
                targetType="gallery"
                targetId={activeItem.id}
                compact
              />
            </div>
          </div>
        </div>
      )}

      <EditGalleryCaptionModal
        item={editingItem}
        events={events}
        locale={locale}
        isOwner={isOwner}
        getIdToken={getIdToken}
        onClose={() => setEditingItem(null)}
        onSaved={async (updated) => {
          setEditingItem(null);
          if (activeItem?.id === updated.id) {
            setActiveItem(updated);
          }
          setCaptionSavedMsg(
            locale === 'am'
              ? 'የምስሉ መግለጫ በትክክለኛው ክስተት መሠረት ተዘምኗል።'
              : 'Image caption updated successfully.',
          );
          await onRefreshPublicData?.();
        }}
      />
    </div>
  );
};
