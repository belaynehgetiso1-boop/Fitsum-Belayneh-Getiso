import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Lock,
  Music,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import {
  PATHFINDER_DOWNLOADS,
  triggerResourceDownload,
  type PathfinderDownloadItem,
  type ResourceCategory,
  type ResourceLanguageEdition,
} from '../../lib/pathfinderDownloads.ts';
import { ClassManualsAndVideosSection } from './ClassManualsAndVideosSection.tsx';

interface ResourceDownloadsSectionProps {
  lang: 'en' | 'am';
}

export const ResourceDownloadsSection: React.FC<
  ResourceDownloadsSectionProps
> = ({ lang }) => {
  const isAm = lang === 'am';
  const { navigate } = useRouter();
  const {
    user,
    registrationStatus,
    isAdmin,
    isOwner,
    isTeacher,
    signInWithGoogle,
  } = useAuth();
  const isConfirmedMember = Boolean(
    user &&
      (registrationStatus === 'approved' || isAdmin || isOwner || isTeacher),
  );

  const [categoryFilter, setCategoryFilter] = useState<'all' | ResourceCategory>(
    'all',
  );
  const [editionFilter, setEditionFilter] =
    useState<ResourceLanguageEdition>('bilingual');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<PathfinderDownloadItem | null>(
    null,
  );
  const [previewEdition, setPreviewEdition] =
    useState<ResourceLanguageEdition>(isAm ? 'am' : 'en');
  const [downloadedNote, setDownloadedNote] = useState<string | null>(null);
  const [lockError, setLockError] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PATHFINDER_DOWNLOADS.filter((item) => {
      const catOk =
        categoryFilter === 'all' || item.category === categoryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.titleEn.toLowerCase().includes(q) ||
        item.titleAm.toLowerCase().includes(q) ||
        item.subtitleEn.toLowerCase().includes(q) ||
        item.subtitleAm.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, searchQuery]);

  const handleDownload = (
    item: PathfinderDownloadItem,
    edition: ResourceLanguageEdition,
    format: 'html' | 'txt' = 'html',
  ) => {
    setLockError(null);
    if (!isConfirmedMember) {
      setLockError(
        isAm
          ? 'ይህን ሰነድ ለማውረድ በGoogle ይግቡና በአስተዳዳሪ/ባለቤት ይረጋገጡ።'
          : 'Downloads are restricted to Admin-approved club members. Please sign in and wait for membership approval.',
      );
      return;
    }
    triggerResourceDownload(item, edition, format);
    setDownloadedNote(
      isAm
        ? `«${item.titleAm}» (${edition.toUpperCase()}) ወርዷል!`
        : `Downloaded "${item.titleEn}" (${edition.toUpperCase()}).`,
    );
    window.setTimeout(() => setDownloadedNote(null), 3500);
  };

  const categoryLabel = (cat: ResourceCategory) => {
    if (cat === 'manuals') return isAm ? 'መመሪያዎች' : 'Manuals';
    if (cat === 'songbooks') return isAm ? 'መዝሙር መጻሕፍት' : 'Songbooks';
    return isAm ? 'የጥናት መጻሕፍት' : 'Study Guides';
  };

  const CategoryIcon = ({ cat }: { cat: ResourceCategory }) => {
    if (cat === 'songbooks') return <Music className="w-4 h-4 text-[#B45309]" />;
    if (cat === 'manuals')
      return <BookMarked className="w-4 h-4 text-[#0F172A]" />;
    return <Sparkles className="w-4 h-4 text-emerald-700" />;
  };

  return (
    <div className="space-y-6">
      <ClassManualsAndVideosSection lang={lang} />

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              {isAm
                ? 'ነፃ የማውረጃ ማዕከል · አማርኛ እና እንግሊዝኛ'
                : 'Offline Resource Library · Amharic & English'}
            </p>
            <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              {isAm
                ? 'የጎዳና ፈላጊ መመሪያዎች፣ መዝሙር መጻሕፍትና የጥናት መጻሕፍት'
                : 'Download Manuals, Songbooks & Study Guides'}
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              {isAm
                ? 'ለክፍል ትምህርት፣ ለሰልፍ፣ ለካምፕ መዝሙርና ለፈተና ዝግጅት የተዘጋጁ ሙሉ ሰነዶችን በአማርኛ፣ በእንግሊዝኛ ወይም በሁለቱም ቋንቋዎች ያውርዱ።'
                : 'Download ready-to-print bilingual handbooks, official Pathfinder & Adventurer songbooks, and study guides in English, Amharic, or both combined.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-slate-200 rounded-lg p-1 self-start">
            {(
              [
                { id: 'bilingual', label: isAm ? 'ሁለቱም (EN+አማ)' : 'Bilingual Pack' },
                { id: 'en', label: 'English' },
                { id: 'am', label: 'አማርኛ' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setEditionFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer whitespace-nowrap ${
                  editionFilter === opt.id
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-[#F8FAFC] border border-slate-200 p-1 rounded-lg">
            {(
              [
                { id: 'all', label: isAm ? 'ሁሉም' : 'All Resources' },
                { id: 'manuals', label: isAm ? 'መመሪያዎች' : 'Manuals' },
                { id: 'songbooks', label: isAm ? 'መዝሙር መጻሕፍት' : 'Songbooks' },
                { id: 'study-guides', label: isAm ? 'የጥናት መጻሕፍት' : 'Study Guides' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                  categoryFilter === tab.id
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAm ? 'መመሪያ ወይም መዝሙር ይፈልጉ...' : 'Search manuals, songs, guides...'
              }
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />
          </div>
        </div>

        {!isConfirmedMember ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                  {isAm
                    ? 'ለተረጋገጡ የክለብ አባላት ብቻ የተጠበቀ ማውረጃ'
                    : 'Protected Resource Library — Approved Members Only'}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {!user
                    ? isAm
                      ? 'ሁሉንም ሰነዶች በነፃ ማንበብ ይችላሉ። ለማውረድ ወይም ለማተም ግን በGoogle ይግቡና በአስተዳዳሪ/ባለቤት ይረጋገጡ።'
                      : 'All handbooks and study guides are readable online by every visitor. Sign in with Google and obtain Admin/Owner approval to unlock offline downloads and printing.'
                    : registrationStatus === 'pending'
                      ? isAm
                        ? 'የአባልነት ጥያቄዎ በአስተዳዳሪዎች እየተገመገመ ነው። ከተረጋገጠ በኋላ ማውረድ በራስ-ሰር ይከፈታል።'
                        : 'Your registration is currently pending Admin/Owner confirmation. Downloads unlock immediately once approved.'
                      : isAm
                        ? 'ማውረዶችን ለመክፈት በGoogle መለያዎ ተመዝግበው በአስተዳዳሪ መረጋገጥ አለብዎት።'
                        : 'Complete club registration with your Google account and obtain Admin/Owner approval to unlock downloads.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!user && (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <span>{isAm ? 'በGoogle ይግቡ' : 'Sign in with Google'}</span>
                </button>
              )}
              {registrationStatus !== 'pending' && (
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{isAm ? 'ክለቡን ይቀላቀሉ' : 'Register with Google'}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isAm
                ? 'የተረጋገጠ አባልነት ተከፍቷል · የአማርኛ እና እንግሊዝኛ ሰነዶችን ማውረድ ይችላሉ'
                : 'Confirmed Member Access · Amharic & English Downloads Unlocked'}
            </span>
          </div>
        )}

        {lockError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {lockError}
          </div>
        )}

        {downloadedNote && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            {downloadedNote}
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 border border-dashed border-slate-300 rounded-xl">
            {isAm
              ? 'በዚህ ፍለጋ የተገኘ ሰነድ የለም።'
              : 'No downloadable resources match your filter.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                      <CategoryIcon cat={item.category} />
                      <span>{categoryLabel(item.category)}</span>
                    </div>
                    <span className="text-[11px] font-mono-tabular font-semibold text-[#B45309]">
                      {item.code}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                      {isAm ? item.titleAm : item.titleEn}
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      {isAm ? item.titleEn : item.titleAm}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isAm ? item.subtitleAm : item.subtitleEn}
                  </p>

                  <div className="text-[11px] text-slate-500 font-medium pt-1">
                    <span>
                      {isAm ? item.targetClassAm : item.targetClassEn}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono-tabular">{item.pagesLabel}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-200/80">
                  {isConfirmedMember ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownload(item, 'en', 'html')}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5 text-amber-400" />
                          <span>English</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload(item, 'am', 'html')}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>አማርኛ</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownload(item, editionFilter, 'txt')}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>
                            {isAm ? 'ጽሑፍ (.txt) አውርድ' : 'Plain Text (.txt)'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewItem(item);
                            setPreviewEdition(editionFilter);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B45309] hover:text-amber-700 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isAm ? 'አንብብ / አትም' : 'Read / Print'}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-amber-200 px-3 py-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewItem(item);
                          setPreviewEdition(editionFilter);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] hover:text-[#B45309] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#B45309]" />
                        <span>{isAm ? 'በመስመር ላይ አንብብ' : 'Read Online'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          !user ? signInWithGoogle() : navigate('register')
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#92400E] hover:text-[#B45309] cursor-pointer"
                      >
                        <Lock className="w-3 h-3 text-[#B45309]" />
                        <span>
                          {!user
                            ? isAm
                              ? 'ለማውረድ ይግቡ'
                              : 'Download (Approved Only)'
                            : isAm
                              ? 'ማረጋገጫ በመጠባበቅ'
                              : 'Approval Required'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Preview Modal (Public Reading Allowed; Download/Print Approved Members Only) */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono-tabular text-amber-400 font-bold">
                  {previewItem.code} · {previewItem.pagesLabel}
                </p>
                <h3 className="text-base sm:text-lg font-bold">
                  {previewEdition === 'am'
                    ? previewItem.titleAm
                    : previewItem.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-3 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {(['en', 'am', 'bilingual'] as const).map((ed) => (
                  <button
                    key={ed}
                    type="button"
                    onClick={() => setPreviewEdition(ed)}
                    className={`px-3 py-1 text-xs font-bold rounded-md cursor-pointer ${
                      previewEdition === ed
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {ed === 'en'
                      ? 'English'
                      : ed === 'am'
                        ? 'አማርኛ'
                        : isAm
                          ? 'ሁለቱም'
                          : 'Bilingual'}
                  </button>
                ))}
              </div>
              {isConfirmedMember ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 bg-white text-slate-700 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{isAm ? 'አትም' : 'Print'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDownload(previewItem, previewEdition, 'html')
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-md hover:bg-amber-400 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isAm ? 'አውርድ' : 'Download File'}</span>
                  </button>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-bold text-[#92400E]">
                  <Lock className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>
                    {isAm
                      ? 'ንባብ ክፍት · ማውረድ/ማተም ለተረጋገጡ አባላት ብቻ'
                      : 'Public Read View · Download & Print Approved Members Only'}
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {previewItem.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-xl p-5 bg-[#F8FAFC] space-y-3"
                >
                  {(previewEdition === 'en' ||
                    previewEdition === 'bilingual') && (
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-[#0F172A]">
                        {sec.headingEn}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                        {sec.bodyEn}
                      </p>
                    </div>
                  )}
                  {(previewEdition === 'am' ||
                    previewEdition === 'bilingual') && (
                    <div
                      className={`space-y-1.5 ${
                        previewEdition === 'bilingual'
                          ? 'pt-3 border-t border-slate-200'
                          : ''
                      }`}
                    >
                      <h4 className="text-sm font-bold text-[#B45309]">
                        {sec.headingAm}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                        {sec.bodyAm}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
