import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  PlayCircle,
  ShieldCheck,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import {
  PATHFINDER_CLASS_MANUALS,
  type ClassManualResource,
} from '../../lib/classManualsAndVideos.ts';

interface ClassManualsAndVideosSectionProps {
  lang?: 'en' | 'am';
  defaultClassId?: string;
}

export const ClassManualsAndVideosSection: React.FC<
  ClassManualsAndVideosSectionProps
> = ({ lang, defaultClassId }) => {
  const { locale, navigate } = useRouter();
  const effectiveLang = lang ?? locale;
  const isAm = effectiveLang === 'am';

  const {
    user,
    registrationStatus,
    assignedClass,
    isAdmin,
    isOwner,
    isTeacher,
    signInWithGoogle,
    getIdToken,
  } = useAuth();

  const canDownloadManuals = Boolean(
    user &&
      (registrationStatus === 'approved' || isAdmin || isOwner || isTeacher),
  );

  const [selectedClassId, setSelectedClassId] = useState<string>(() => {
    if (defaultClassId) return defaultClassId.toLowerCase();
    return 'friend';
  });

  useEffect(() => {
    if (defaultClassId) {
      setSelectedClassId(defaultClassId.toLowerCase());
    } else if (assignedClass) {
      const matched = PATHFINDER_CLASS_MANUALS.find(
        (m) => m.className.toLowerCase() === assignedClass.toLowerCase(),
      );
      if (matched) setSelectedClassId(matched.classId);
    }
  }, [defaultClassId, assignedClass]);

  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [previewPdf, setPreviewPdf] = useState<{
    title: string;
    blobUrl: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (previewPdf?.blobUrl) {
        URL.revokeObjectURL(previewPdf.blobUrl);
      }
    };
  }, [previewPdf]);

  const activeManual: ClassManualResource =
    PATHFINDER_CLASS_MANUALS.find((m) => m.classId === selectedClassId) ||
    PATHFINDER_CLASS_MANUALS[0];

  const handleFetchManual = async (
    manual: ClassManualResource,
    mode: 'download' | 'preview',
  ) => {
    setDownloadError(null);
    setDownloadNotice(null);

    if (!user || !canDownloadManuals) {
      setDownloadError(
        isAm
          ? 'ይፋዊ የክፍል PDF መመሪያዎችን ለማውረድ በGoogle ይግቡና በአስተዳዳሪ/ባለቤት ይረጋገጡ።'
          : 'Admin-approved membership is required to download official class PDF manuals. Please sign in and complete club registration.',
      );
      return;
    }

    setDownloadingId(manual.classId);
    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Authentication required.');
      }
      const res = await fetch(
        `/api/class-manuals/${manual.classId}/download${mode === 'preview' ? '?preview=1' : ''}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.error || 'Unable to download class manual PDF.',
        );
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);

      if (mode === 'preview') {
        if (previewPdf?.blobUrl) {
          URL.revokeObjectURL(previewPdf.blobUrl);
        }
        setPreviewPdf({
          title: isAm ? manual.manualTitleAm : manual.manualTitleEn,
          blobUrl,
        });
      } else {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `Pathfinder-${manual.className}-Manual.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
        setDownloadNotice(
          isAm
            ? `የ${manual.classNameAm} (${manual.className}) ክፍል PDF መመሪያ ወርዷል።`
            : `Downloaded ${manual.className} Class Official PDF Manual.`,
        );
      }
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'Unable to access class manual PDF.',
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
            {isAm
              ? 'ይፋዊ የክፍል PDF መመሪያዎች እና የትምህርት ቪዲዮዎች'
              : 'Official Class PDF Manuals & Educational Videos'}
          </p>
          <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
            {isAm
              ? 'ከወዳጅ እስከ መሪ — የክፍል መጻሕፍት እና የቪዲዮ ትምህርቶች'
              : 'Class Manuals (Friend – Guide) & Video Guides'}
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            {isAm
              ? 'እያንዳንዱ የጎዳና ፈላጊ ክፍል የራሱ ይፋዊ የPDF መመሪያ መጽሐፍ እና የክህሎት ቪዲዮዎች አሉት። PDF መመሪያዎችን ማውረድ የሚችሉት በአስተዳዳሪ የተረጋገጡ አባላት ናቸው።'
              : 'Each Pathfinder Achievement Class includes its official PDF manual and topic-matched video guides. PDF downloads unlock automatically once Admins or the Primary Owner confirm your membership.'}
          </p>
        </div>

        <div className="shrink-0">
          {canDownloadManuals ? (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {isAm
                  ? 'የተረጋገጠ አባል · PDF ማውረድ ተከፍቷል'
                  : 'Confirmed Access · PDF Downloads Unlocked'}
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-[#92400E]">
              <Lock className="w-4 h-4 text-[#B45309] shrink-0" />
              <span>
                {isAm
                  ? 'ለተረጋገጡ አባላት ብቻ (PDF)'
                  : 'Confirmed Members Only (PDF)'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 6 Class Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {PATHFINDER_CLASS_MANUALS.map((cls) => {
          const active = cls.classId === activeManual.classId;
          const isUserClass =
            assignedClass?.toLowerCase() === cls.className.toLowerCase();
          return (
            <button
              key={cls.classId}
              type="button"
              onClick={() => {
                setSelectedClassId(cls.classId);
                setDownloadError(null);
                setDownloadNotice(null);
              }}
              className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-[#F8FAFC] text-[#0F172A] border-slate-200 hover:border-amber-400'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: cls.colorHex }}
                  aria-hidden="true"
                />
                <span
                  className={`text-[10px] font-mono-tabular font-semibold ${
                    active ? 'text-amber-300' : 'text-slate-500'
                  }`}
                >
                  {cls.pageCount}p
                </span>
              </div>
              <div className="mt-1.5 text-sm font-bold leading-tight">
                {isAm ? cls.classNameAm : cls.className}
              </div>
              <div
                className={`text-[11px] mt-0.5 ${
                  active ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {isUserClass
                  ? isAm
                    ? 'የእርስዎ ክፍል'
                    : 'Your Class'
                  : isAm
                    ? cls.ageLabelAm
                    : cls.ageLabelEn}
              </div>
            </button>
          );
        })}
      </div>

      {downloadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {downloadError}
        </div>
      )}
      {downloadNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {downloadNotice}
        </div>
      )}

      {/* Selected Class Manual + Class Videos Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Official PDF Manual Card */}
        <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 pb-4">
              <div className="flex items-start gap-3">
                <div
                  className="w-11 h-11 rounded-lg flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: activeManual.colorHex }}
                >
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-mono-tabular font-bold text-slate-500">
                    {activeManual.className} · {activeManual.fileSizeLabel}
                  </p>
                  <h3 className="text-lg font-bold text-[#0F172A] leading-snug">
                    {isAm
                      ? activeManual.manualTitleAm
                      : activeManual.manualTitleEn}
                  </h3>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isAm ? 'በመጽሐፉ ውስጥ የተካተቱ ዋና ርዕሶች' : 'Key Chapters Inside This Manual'}
              </p>
              <ul className="space-y-2">
                {(isAm
                  ? activeManual.highlightsAm
                  : activeManual.highlightsEn
                ).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                  >
                    <BookOpen
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: activeManual.colorHex }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Gated Download / Auth Prompt */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            {canDownloadManuals ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={downloadingId === activeManual.classId}
                  onClick={() => handleFetchManual(activeManual, 'download')}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>
                    {downloadingId === activeManual.classId
                      ? isAm
                        ? 'በማውረድ ላይ...'
                        : 'Downloading PDF...'
                      : isAm
                        ? 'PDF መመሪያውን አውርድ'
                        : 'Download PDF Manual'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={downloadingId === activeManual.classId}
                  onClick={() => handleFetchManual(activeManual, 'preview')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer disabled:opacity-60"
                >
                  <Eye className="w-4 h-4" />
                  <span>{isAm ? 'ውስጥ አንብብ' : 'Read PDF'}</span>
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-white border border-amber-200 p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {!user
                      ? isAm
                        ? 'ይፋዊ የክፍል PDF መመሪያዎችን ለማውረድ በGoogle ይግቡ እና በአስተዳዳሪ የተረጋገጠ አባልነትዎን ያረጋግጡ።'
                        : 'Sign in with your Google account to unlock PDF downloads after your club membership is confirmed by Admins or the Primary Owner.'
                      : registrationStatus === 'pending'
                        ? isAm
                          ? 'ምዝገባዎ ደርሷል እና የአስተዳዳሪ ማረጋገጫ በመጠባበቅ ላይ ነው። አንዴ ከተረጋገጡ ሁሉንም PDF መመሪያዎች ማውረድ ይችላሉ።'
                          : 'Your registration is currently pending Admin/Owner confirmation. Once approved, PDF downloads unlock immediately.'
                        : isAm
                          ? 'PDF መመሪያውን ለማውረድ በመጀመሪያ የአባልነት ምዝገባውን ያጠናቅቁ እና የአስተዳዳሪ ማረጋገጫ ያግኙ።'
                          : 'Complete club registration and receive Admin/Owner confirmation to download official class PDF manuals.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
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
                      <span>
                        {isAm ? 'ክለቡን ይቀላቀሉ' : 'Register as Member'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Class-Specific Educational Videos */}
        <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-[#B45309]" />
              <h3 className="text-base font-bold text-[#0F172A]">
                {isAm
                  ? `የ${activeManual.classNameAm} (${activeManual.className}) ክፍል ቪዲዮዎች`
                  : `${activeManual.className} Class Educational Videos`}
              </h3>
            </div>
            <span className="text-[11px] font-mono-tabular font-semibold text-slate-500">
              {activeManual.videos.length}{' '}
              {isAm ? 'ቪዲዮዎች' : 'Videos'}
            </span>
          </div>

          <div className="space-y-3">
            {activeManual.videos.map((vid) => (
              <div
                key={vid.id}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-[#B45309]">
                      {isAm ? vid.topicAm : vid.topicEn} · {vid.durationLabel}
                    </p>
                    <h4 className="text-sm font-bold text-[#0F172A] leading-snug">
                      {isAm ? vid.titleAm : vid.titleEn}
                    </h4>
                  </div>
                  {vid.sourceType === 'external' && (
                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 shrink-0 whitespace-nowrap"
                    >
                      <PlayCircle className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isAm ? 'ቪዲዮ ክፈት' : 'Watch'}</span>
                      <ExternalLink className="w-3 h-3 opacity-75" />
                    </a>
                  )}
                </div>

                {vid.sourceType === 'local' ? (
                  <video
                    controls
                    data-protected-media={
                      !canDownloadManuals ? 'true' : undefined
                    }
                    controlsList={
                      canDownloadManuals ? undefined : 'nodownload noplaybackrate'
                    }
                    disablePictureInPicture={!canDownloadManuals}
                    onContextMenu={(e) => {
                      if (!canDownloadManuals) {
                        e.preventDefault();
                      }
                    }}
                    preload="metadata"
                    className="w-full rounded-lg border border-slate-200 bg-black max-h-56"
                    src={vid.url}
                  />
                ) : (
                  <div className="text-[11px] text-slate-500 font-mono-tabular truncate">
                    {vid.url}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Embedded Authenticated PDF Reader Modal */}
      {previewPdf && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
            <div className="px-5 py-3.5 bg-[#0F172A] text-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-sm sm:text-base font-bold truncate">
                  {previewPdf.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewPdf.blobUrl);
                  setPreviewPdf(null);
                }}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe
              title={previewPdf.title}
              src={previewPdf.blobUrl}
              className="w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
};
