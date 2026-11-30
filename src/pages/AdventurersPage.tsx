import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Crown,
  Download,
  Edit3,
  Film,
  Heart,
  HeartHandshake,
  MapPin,
  Music,
  Play,
  Sparkles,
  Square,
  Star,
  Sun,
  UserPlus,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import type {
  ClubEvent,
  GalleryCategory,
  GalleryItem,
} from '../types/models.ts';
import {
  ADVENTURER_AWARD_GROUPS,
  ADVENTURER_CLASSES,
  ADVENTURER_IDEALS,
  CHILDREN_BIBLE_STORIES,
  CHILDREN_SPIRITUAL_SONGS,
  type AdventurerClassId,
  type ChildrenSpiritualSong,
} from '../lib/adventurerCurriculum.ts';
import { DualCalendarLine } from '../components/DualCalendarLine.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { EditGalleryCaptionModal } from '../components/gallery/EditGalleryCaptionModal.tsx';
import { CommentsSection } from '../components/comments/CommentsSection.tsx';
import { downloadAuthorizedMedia } from '../lib/contentProtection.ts';

interface AdventurersPageProps {
  events: ClubEvent[];
  gallery: GalleryItem[];
  loading: boolean;
  onRefreshPublicData?: () => Promise<void> | void;
}

type AdventurerGalleryFilter =
  | 'all'
  | 'investiture'
  | 'family-camp'
  | 'crafts-awards'
  | 'sabbath'
  | 'workshop';

const CLASS_ICONS: Record<AdventurerClassId, React.ComponentType<{ className?: string }>> = {
  'Little Lamb': Sparkles,
  'Eager Beaver': Star,
  'Busy Bee': Award,
  Sunbeam: Sun,
  Builder: BookOpen,
  'Helping Hand': HeartHandshake,
};

const GALLERY_FILTERS: {
  id: AdventurerGalleryFilter;
  labelEn: string;
  labelAm: string;
}[] = [
  { id: 'all', labelEn: 'All Memories', labelAm: 'ሁሉም ፎቶዎች' },
  { id: 'investiture', labelEn: 'Investiture', labelAm: 'የማዕረግ አሰጣጥ' },
  { id: 'family-camp', labelEn: 'Family Camp', labelAm: 'የቤተሰብ ካምፕ' },
  { id: 'crafts-awards', labelEn: 'Crafts & Awards', labelAm: 'እደ ጥበብ እና ባጆች' },
  { id: 'sabbath', labelEn: 'Sabbath Program', labelAm: 'የሰንበት መርሐ ግብር' },
];

function getAdventurerCategoryLabel(cat: GalleryCategory, isAm: boolean): string {
  const map: Record<GalleryCategory, { en: string; am: string }> = {
    investiture: { en: 'Investiture', am: 'የማዕረግ አሰጣጥ' },
    'family-camp': { en: 'Family Camp', am: 'የቤተሰብ ካምፕ' },
    'crafts-awards': { en: 'Crafts & Awards', am: 'እደ ጥበብ እና ባጆች' },
    campout: { en: 'Campout', am: 'ካምፕ' },
    hike: { en: 'Nature Walk', am: 'የተፈጥሮ ጉዞ' },
    workshop: { en: 'Crafts & Workshop', am: 'ሥልጠና' },
    sabbath: { en: 'Sabbath Program', am: 'የሰንበት መርሐ ግብር' },
    outreach: { en: 'Kindness Outreach', am: 'የደግነት አገልግሎት' },
  };
  const entry = map[cat];
  return entry ? (isAm ? entry.am : entry.en) : cat;
}

export const AdventurersPage: React.FC<AdventurersPageProps> = ({
  events,
  gallery,
  loading,
  onRefreshPublicData,
}) => {
  const { locale, t, navigate } = useRouter();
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
  const isAm = locale === 'am';

  const [selectedClassId, setSelectedClassId] =
    useState<AdventurerClassId>('Little Lamb');
  const [idealMode, setIdealMode] = useState<'active' | 'parallel'>('parallel');
  const [galleryFilter, setGalleryFilter] =
    useState<AdventurerGalleryFilter>('all');
  const [activeLightbox, setActiveLightbox] = useState<GalleryItem | null>(
    null,
  );
  const [editingGalleryItem, setEditingGalleryItem] =
    useState<GalleryItem | null>(null);
  const [captionSavedMsg, setCaptionSavedMsg] = useState<string | null>(null);

  // Spiritual Music Synthesizer State
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);
  const [activeNoteIndex, setActiveNoteIndex] = useState<number>(-1);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const playbackTimersRef = useRef<number[]>([]);

  // Bible Story Theater State
  const [activeStoryId, setActiveStoryId] = useState<string>(
    CHILDREN_BIBLE_STORIES[0].id,
  );
  const [activeStoryStep, setActiveStoryStep] = useState<number>(0);

  const stopSongPlayback = () => {
    for (const timerId of playbackTimersRef.current) {
      window.clearTimeout(timerId);
    }
    playbackTimersRef.current = [];
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => undefined);
    }
    audioCtxRef.current = null;
    setPlayingSongId(null);
    setActiveNoteIndex(-1);
  };

  useEffect(() => {
    return () => {
      stopSongPlayback();
    };
  }, []);

  const playSong = (song: ChildrenSpiritualSong) => {
    if (playingSongId === song.id) {
      stopSongPlayback();
      return;
    }
    stopSongPlayback();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    setPlayingSongId(song.id);

    const beatSec = 60 / song.tempoBpm;
    let offsetSec = 0.08;

    song.notes.forEach((note, idx) => {
      const durationSec = note.beats * beatSec;
      const startAt = ctx.currentTime + offsetSec;

      if (note.freq > 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note.freq, startAt);

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.18, startAt + 0.03);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          startAt + Math.max(0.08, durationSec - 0.03),
        );

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startAt);
        osc.stop(startAt + durationSec);
      }

      const uiTimer = window.setTimeout(
        () => setActiveNoteIndex(idx),
        Math.round(offsetSec * 1000),
      );
      playbackTimersRef.current.push(uiTimer);
      offsetSec += durationSec;
    });

    const endTimer = window.setTimeout(
      () => stopSongPlayback(),
      Math.round((offsetSec + 0.25) * 1000),
    );
    playbackTimersRef.current.push(endTimer);
  };

  const selectedClass = useMemo(
    () =>
      ADVENTURER_CLASSES.find((c) => c.id === selectedClassId) ||
      ADVENTURER_CLASSES[0],
    [selectedClassId],
  );

  // Strict Division Isolation: only show Adventurer or Both events
  const adventurerEvents = useMemo(
    () =>
      events.filter(
        (ev) => ev.division === 'adventurer' || ev.division === 'both',
      ),
    [events],
  );

  // Strict Division Isolation: only show Adventurer gallery media
  const adventurerGallery = useMemo(
    () => gallery.filter((item) => item.division === 'adventurer'),
    [gallery],
  );

  const adventurerVideos = useMemo(
    () => adventurerGallery.filter((item) => item.mediaType === 'video'),
    [adventurerGallery],
  );

  const filteredAdventurerGallery = useMemo(() => {
    if (galleryFilter === 'all') return adventurerGallery;
    return adventurerGallery.filter((item) => item.category === galleryFilter);
  }, [adventurerGallery, galleryFilter]);

  const activeStory =
    CHILDREN_BIBLE_STORIES.find((s) => s.id === activeStoryId) ||
    CHILDREN_BIBLE_STORIES[0];

  return (
    <div className="bg-[#FFFDF8] text-[#0F172A]">
      {/* Breadcrumb & Quick Switch Bar back to Pathfinder Portal */}
      <div className="bg-[#FDF4EC] border-b border-[#800020]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Portal Breadcrumb"
            className="flex items-center gap-2 text-xs font-semibold text-[#5C1A28]"
          >
            <button
              type="button"
              onClick={() => navigate('')}
              className="hover:text-[#800020] hover:underline cursor-pointer"
            >
              {isAm ? 'የሜኖራ ጎዳና ፈላጊ ዋና ገጽ' : 'Menorah Pathfinder Portal'}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#800020]/60" />
            <span className="font-bold text-[#800020]">
              {isAm ? 'አድቬንቸረር ክለብ (ዕድሜ 4–9)' : 'Adventurer Club (Ages 4–9)'}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-[#800020]/25 bg-white text-[#800020] hover:bg-[#800020]/5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {isAm ? 'ወደ ጎዳና ፈላጊ ተመለስ' : 'Switch to Pathfinder Portal'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('adventurers-register')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-[#800020] text-[#FEF3C7] hover:bg-[#660019] transition-colors cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>
                {isAm ? 'አድቬንቸረር አስመዝግብ' : 'Register Adventurer'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section (Warm Burgundy #800020 + Gold & Cream) */}
      <section className="relative bg-[#800020] text-white overflow-hidden border-b-4 border-[#F59E0B]">
        <div className="absolute inset-0">
          <SafeImage
            src="/assets/adventurers/adventurer_hero.jpg"
            alt="Menorah Adventurer Club children ages 4 to 9 smiling in burgundy scarves"
            className="w-full h-full object-cover object-center opacity-30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#590016] via-[#800020]/90 to-[#800020]/60"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3 text-xs font-bold tracking-wide text-[#FDE68A]">
                <Heart className="w-4 h-4 text-[#F59E0B] fill-current shrink-0" />
                <span>
                  {isAm
                    ? 'የዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን · ዕድሜ 4–9'
                    : 'Durame Seventh-day Adventist Church · Ages 4–9'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white text-balance leading-[1.12]">
                {isAm
                  ? 'የሜኖራ አድቬንቸረር ክለብ'
                  : 'Menorah Adventurer Club'}
              </h1>

              <p className="text-base sm:text-lg font-medium text-[#FDE68A] leading-relaxed">
                {isAm
                  ? '«ኢየሱስ ስለሚወደኝ ሁልጊዜ ምርጡን አደርጋለሁ።»'
                  : '“Because Jesus loves me, I will always do my best.”'}
              </p>

              <p className="text-sm sm:text-base text-rose-50/90 max-w-2xl leading-relaxed">
                {isAm
                  ? 'ከ4 እስከ 9 ዓመት ላሉ ሕፃናትና ቤተሰቦቻቸው የተዘጋጀ ደስ የሚል የሰንበት የእምነት፣ የመዝሙር፣ የእደ ጥበብ እና የቤተሰብ ጉዞ ማኅበር — በትንሹ በግ እስከ ረዳት እጅ ድረስ።'
                  : 'A joyful, family-centered Seventh-day Adventist ministry guiding children ages 4–9 from Little Lamb through Helping Hand with Bible stories, spiritual songs, nature crafts, and loving parent fellowship.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('adventurers-register')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-extrabold bg-[#F59E0B] text-[#3B0712] rounded-xl hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {isAm
                      ? 'ልጅዎን በአድቬንቸረር ያስመዝግቡ'
                      : 'Register Your Child (Ages 4–9)'}
                  </span>
                </button>
                <a
                  href="#adventurer-music"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white border border-rose-200/40 rounded-xl hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <Music className="w-4 h-4 text-[#FDE68A]" />
                  <span>
                    {isAm ? 'የሕፃናት መዝሙርና ታሪኮች' : 'Kids Songs & Stories'}
                  </span>
                </a>
              </div>
            </div>

            {/* Right Card: Highlight Feature Frame */}
            <div className="lg:col-span-5">
              <div className="bg-[#FFFBEB] text-[#3B0712] rounded-2xl p-6 border-2 border-[#F59E0B] shadow-xl space-y-4">
                <div className="aspect-[16/10] rounded-xl overflow-hidden border border-amber-200">
                  <SafeImage
                    src="/assets/adventurers/adventurer_hero.jpg"
                    alt="Adventurer children wearing burgundy scarves"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="bg-white border border-amber-200 rounded-lg py-2.5 px-2">
                    <div className="text-lg font-extrabold font-mono-tabular text-[#800020]">
                      6
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600">
                      {isAm ? 'ክፍሎች' : 'Classes'}
                    </div>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-lg py-2.5 px-2">
                    <div className="text-lg font-extrabold font-mono-tabular text-[#800020]">
                      4–9
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600">
                      {isAm ? 'ዕድሜ' : 'Ages'}
                    </div>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-lg py-2.5 px-2">
                    <div className="text-lg font-extrabold font-mono-tabular text-[#800020]">
                      10
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600">
                      {isAm ? 'ሕግጋት' : 'Law Points'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: The 6 Progressive Adventurer Classes */}
      <section className="py-14 lg:py-16 bg-[#FFFDF8] border-b border-amber-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#800020]">
                {isAm ? '6 የአድቬንቸረር ክፍሎች' : 'Progressive Levels · Pre-K to 4th Grade'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                {isAm
                  ? 'ስድስቱ የአድቬንቸረር ክፍሎች'
                  : 'The 6 Adventurer Classes Showcase'}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {isAm
                  ? 'እያንዳንዱን ክፍል በመንካት የዕድሜ ምድቡን፣ ባጆቹንና ልጆች የሚማሯቸውን ዋና ተግባራት ይመልከቱ።'
                  : 'Click any level below to explore its age milestone, badge track, and hands-on learning adventures.'}
              </p>
            </div>
          </div>

          {/* Interactive Class Selector Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ADVENTURER_CLASSES.map((cls) => {
              const Icon = CLASS_ICONS[cls.id];
              const active = cls.id === selectedClass.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClassId(cls.id)}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    active
                      ? 'bg-[#800020] text-white border-[#800020] ring-2 ring-[#F59E0B] shadow-md'
                      : 'bg-white text-[#0F172A] border-amber-200 hover:border-[#800020]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: active ? '#F59E0B' : cls.accentBg,
                        color: active ? '#3B0712' : cls.colorHex,
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span
                      className={`text-[11px] font-mono-tabular font-bold ${
                        active ? 'text-[#FDE68A]' : 'text-[#800020]'
                      }`}
                    >
                      {isAm ? cls.ageLabelAm : cls.ageLabelEn}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold leading-snug">
                      {isAm ? cls.nameAm : cls.nameEn}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        active ? 'text-rose-100' : 'text-slate-500'
                      }`}
                    >
                      {isAm ? cls.gradeAm : cls.gradeEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Class Detail Panel */}
          <div className="bg-[#FFFBEB] border border-amber-300 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                <span
                  className="px-3 py-1 rounded-md text-white"
                  style={{ backgroundColor: selectedClass.colorHex }}
                >
                  {isAm ? selectedClass.nameAm : selectedClass.nameEn}
                </span>
                <span className="font-mono-tabular text-[#800020]">
                  {isAm
                    ? `${selectedClass.ageLabelAm} · ${selectedClass.gradeAm}`
                    : `${selectedClass.ageLabelEn} · ${selectedClass.gradeEn}`}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                {isAm
                  ? selectedClass.badgeTypeAm
                  : selectedClass.badgeTypeEn}
              </h3>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {isAm
                  ? selectedClass.descriptionAm
                  : selectedClass.descriptionEn}
              </p>

              <ul className="space-y-2 pt-1">
                {(isAm
                  ? selectedClass.highlightsAm
                  : selectedClass.highlightsEn
                ).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#0F172A]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#800020] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 bg-white border border-amber-200 rounded-xl p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#800020]">
                  {isAm ? 'ቀጣይ እርምጃ ለወላጆች' : 'Ready to Join This Level?'}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isAm
                    ? `ልጅዎን በ${selectedClass.nameAm} ክፍል ለመመዝገብ የአድቬንቸረር መመዝገቢያ ቅጹን ይሙሉ።`
                    : `Enroll your child into ${selectedClass.nameEn} (${selectedClass.ageLabelEn} · ${selectedClass.gradeEn}) via our quick parent registration form.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('adventurers-register')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-extrabold bg-[#800020] text-white rounded-xl hover:bg-[#660019] transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#FDE68A]" />
                <span>
                  {isAm
                    ? `በ${selectedClass.nameEn} መዝግብ`
                    : `Enroll in ${selectedClass.nameEn}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Adventurer Pledge & 10-Point Law */}
      <section className="py-14 lg:py-16 bg-[#FDF6ED] border-b border-amber-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#800020]">
                {isAm ? 'የአድቬንቸረር ቃል ኪዳንና ሕግ' : 'Adventurer Ideals'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                {isAm
                  ? 'ቃል ኪዳንና 10 የአድቬንቸረር ሕግጋት'
                  : 'Adventurer Pledge & 10-Point Law'}
              </h2>
            </div>

            <div className="inline-flex items-center bg-white border border-amber-200 rounded-lg p-1 self-start">
              <button
                type="button"
                onClick={() => setIdealMode('active')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                  idealMode === 'active'
                    ? 'bg-[#800020] text-white'
                    : 'text-slate-600'
                }`}
              >
                {isAm ? 'አማርኛ ብቻ' : 'English Only'}
              </button>
              <button
                type="button"
                onClick={() => setIdealMode('parallel')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                  idealMode === 'parallel'
                    ? 'bg-[#800020] text-white'
                    : 'text-slate-600'
                }`}
              >
                {isAm ? 'ጎን ለጎን (አማ / EN)' : 'Bilingual (EN / አማ)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#800020] text-white rounded-2xl p-7 space-y-3 shadow-sm">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                  {isAm
                    ? 'የአድቬንቸረር ቃል ኪዳን እና መሪ ቃል'
                    : 'Adventurer Pledge & Motto'}
                </h3>
                <p className="text-xl font-extrabold leading-snug">
                  “{isAm ? ADVENTURER_IDEALS.pledgeAm : ADVENTURER_IDEALS.pledgeEn}”
                </p>
                {idealMode === 'parallel' && (
                  <p className="text-sm text-rose-100 pt-3 border-t border-rose-800/70">
                    “{isAm ? ADVENTURER_IDEALS.pledgeEn : ADVENTURER_IDEALS.pledgeAm}”
                  </p>
                )}
              </div>

              <div className="bg-white border border-amber-200 rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2.5 text-[#800020]">
                  <Users className="w-5 h-5" />
                  <h3 className="text-base font-extrabold">
                    {isAm
                      ? 'የአድቬንቸረር የቤተሰብ ኔትወርክ (AFN)'
                      : 'Adventurer Family Network'}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isAm
                    ? 'ወላጆች ከልጆቻቸው ጋር አብረው በመዝሙር፣ በቤት ውስጥ ፕሮጀክቶች፣ በተፈጥሮ ጉዞዎችና በሰንበት ትምህርት የሚሳተፉበት ሞቅ ያለ ቤተሰባዊ ኅብረት ነው።'
                    : 'Parents walk hand-in-hand with their children! Each activity builds joyful Sabbath habits, home kindness, and loving parent-child memories.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-amber-200 rounded-2xl p-6 sm:p-8">
              <h3 className="text-base font-extrabold text-[#800020] mb-5">
                {isAm
                  ? ADVENTURER_IDEALS.lawIntroAm
                  : ADVENTURER_IDEALS.lawIntroEn}
              </h3>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                {ADVENTURER_IDEALS.lawPoints.map((pt, idx) => (
                  <li
                    key={pt.en}
                    className="flex items-baseline gap-3 py-2 border-b border-amber-100 last:border-b-0"
                  >
                    <span className="text-xs font-extrabold font-mono-tabular text-[#B45309] w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">
                        {isAm ? pt.am : pt.en}
                      </p>
                      {idealMode === 'parallel' && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          {isAm ? pt.en : pt.am}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Awards Overview & Upcoming Adventurer Events */}
      <section className="py-14 lg:py-16 bg-[#FFFDF8] border-b border-amber-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Awards (Chips, Stars, Triangular Patches) */}
          <div className="space-y-6">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#800020]">
                {isAm ? 'ቺፖች፣ ኮከቦችና ባለሦስት ማዕዘን ባጆች' : 'Chips, Stars & Triangular Patches'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                {isAm
                  ? 'የአድቬንቸረር ሽልማቶችና ባጆች'
                  : 'Adventurer Awards & Recognitions'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ADVENTURER_AWARD_GROUPS.map((group) => (
                <div
                  key={group.id}
                  className="bg-white border border-amber-200 rounded-2xl p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#800020]">
                      <Award className="w-4 h-4 text-[#F59E0B]" />
                      <span>{isAm ? group.titleAm : group.titleEn}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isAm ? group.subtitleAm : group.subtitleEn}
                    </p>
                  </div>
                  <ul className="space-y-1.5 pt-2 border-t border-amber-100">
                    {(isAm ? group.itemsAm : group.itemsEn).map((item) => (
                      <li
                        key={item}
                        className="text-xs font-semibold text-[#0F172A] flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#800020] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Adventurer & Family Events */}
          <div className="space-y-6 pt-4 border-t border-amber-200/70">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#800020]">
                  {isAm ? 'የአድቬንቸረር እና የቤተሰብ መርሐ ግብሮች' : 'Adventurer & Family Calendar'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                  {isAm
                    ? 'መጪ የአድቬንቸረር መርሐ ግብሮች'
                    : 'Upcoming Adventurer & Family Events'}
                </h2>
              </div>
              <span className="text-xs font-mono-tabular font-semibold text-[#800020]">
                {adventurerEvents.length}{' '}
                {isAm ? 'የታቀዱ መርሐ ግብሮች' : 'scheduled activities'}
              </span>
            </div>

            {loading ? (
              <div className="bg-white border border-amber-200 rounded-xl p-8 text-center text-sm text-slate-500">
                {t.events.loadingState}
              </div>
            ) : adventurerEvents.length === 0 ? (
              <div className="bg-white border border-amber-200 rounded-xl p-8 text-center text-sm text-slate-500">
                {isAm
                  ? 'ለአድቬንቸረር የተመዘገቡ መጪ መርሐ ግብሮች በቅርቡ ይታተማሉ።'
                  : 'New Adventurer & Family Network events will be published here soon.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {adventurerEvents.map((ev) => (
                  <article
                    key={ev.id}
                    className="bg-white border border-amber-200 rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-amber-50 overflow-hidden">
                        <SafeImage
                          src={
                            ev.coverImageUrl ||
                            '/assets/adventurers/adventurer_family_camp.jpg'
                          }
                          alt={isAm ? ev.titleAm : ev.titleEn}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#800020]">
                          <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span>
                            {ev.division === 'both'
                              ? isAm
                                ? 'የጋራ ክለብ መርሐ ግብር'
                                : 'Joint Pathfinder & Adventurer'
                              : isAm
                                ? 'የአድቬንቸረር መርሐ ግብር'
                                : 'Adventurer Club'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B45309]">
                            {t.events.categories[ev.category] || ev.category}
                          </span>
                        </div>
                        <h3 className="text-lg font-extrabold text-[#0F172A] leading-snug">
                          {isAm ? ev.titleAm : ev.titleEn}
                        </h3>
                        <DualCalendarLine
                          isoDate={ev.eventDate}
                          ethiopianLabel={ev.ethiopianDateLabel}
                          locale={locale}
                        />
                        {(ev.descriptionEn || ev.descriptionAm) && (
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                            {isAm ? ev.descriptionAm : ev.descriptionEn}
                          </p>
                        )}
                      </div>
                    </div>
                    {(ev.locationEn || ev.locationAm) && (
                      <div className="px-5 py-3.5 bg-[#FFFBEB] border-t border-amber-100 flex items-center gap-2 text-xs text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-[#800020] shrink-0" />
                        <span className="truncate">
                          {isAm ? ev.locationAm : ev.locationEn}
                        </span>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Children's Spiritual Music & Bible Stories / Videos Theater */}
      <section
        id="adventurer-music"
        className="py-14 lg:py-16 bg-[#FDF6ED] border-b border-amber-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#800020]">
              {isAm ? 'መንፈሳዊ መዝሙሮችና የመጽሐፍ ቅዱስ ታሪኮች' : 'Kids Spiritual Music & Video Corner'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              {isAm
                ? 'የልጆች መንፈሳዊ መዝሙርና የቪዲዮ መማሪያ'
                : 'Children’s Spiritual Songs & Bible Video Stories'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {isAm
                ? 'አብረው ለመዘመር «አጫውት» የሚለውን ይጫኑ፤ በተጨማሪም የልጆች የመጽሐፍ ቅዱስ ታሪኮችንና የክለብ ቪዲዮዎችን ይመልከቱ።'
                : 'Tap Play on any sing-along chorus to hear the melody and sing with your children at home or Sabbath School, plus explore interactive Bible stories and Adventurer club videos.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Spiritual Sing-Along Songs (Web Audio Melody Synthesizer) */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#800020] flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#F59E0B]" />
                  <span>
                    {isAm ? 'የልጆች መንፈሳዊ መዝሙሮች' : 'Sing-Along Spiritual Songs'}
                  </span>
                </h3>
                {playingSongId && (
                  <button
                    type="button"
                    onClick={stopSongPlayback}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-[#800020] text-white rounded-md cursor-pointer"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    <span>{isAm ? 'አቁም' : 'Stop'}</span>
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {CHILDREN_SPIRITUAL_SONGS.map((song) => {
                  const isPlaying = playingSongId === song.id;
                  const lyrics = isAm ? song.lyricsAm : song.lyricsEn;
                  const progressPct = isPlaying
                    ? Math.min(
                        100,
                        Math.round(
                          ((activeNoteIndex + 1) / song.notes.length) * 100,
                        ),
                      )
                    : 0;

                  return (
                    <div
                      key={song.id}
                      className={`bg-white border rounded-2xl p-5 space-y-3 transition-colors ${
                        isPlaying
                          ? 'border-[#800020] ring-2 ring-[#F59E0B]/60'
                          : 'border-amber-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <span className="text-[11px] font-bold text-[#B45309]">
                            {isAm ? song.themeAm : song.themeEn}
                          </span>
                          <h4 className="text-base font-extrabold text-[#0F172A]">
                            {isAm ? song.titleAm : song.titleEn}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => playSong(song)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-lg transition-colors cursor-pointer shrink-0 ${
                            isPlaying
                              ? 'bg-[#800020] text-white'
                              : 'bg-[#F59E0B] text-[#3B0712] hover:bg-amber-400'
                          }`}
                        >
                          {isPlaying ? (
                            <>
                              <Square className="w-3.5 h-3.5 fill-current" />
                              <span>{isAm ? 'አቁም' : 'Stop Melody'}</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>{isAm ? 'መዝሙር አጫውት' : 'Play Melody'}</span>
                            </>
                          )}
                        </button>
                      </div>

                      {isPlaying && (
                        <div className="w-full h-1.5 bg-amber-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#800020] transition-all duration-200"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      )}

                      <div className="bg-[#FFFDF8] border border-amber-100 rounded-xl p-3.5 space-y-1">
                        {lyrics.map((line) => (
                          <p
                            key={line}
                            className="text-xs sm:text-sm text-slate-700 leading-relaxed"
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Bible Story & Adventurer Video Theater */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-extrabold text-[#800020] flex items-center gap-2">
                <Film className="w-4 h-4 text-[#F59E0B]" />
                <span>
                  {isAm
                    ? 'የሕፃናት የመጽሐፍ ቅዱስ ታሪኮችና ቪዲዮዎች'
                    : 'Bible Story Theater & Club Videos'}
                </span>
              </h3>

              {/* Story Selector Pills (clean tabs) */}
              <div className="flex flex-wrap gap-2">
                {CHILDREN_BIBLE_STORIES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setActiveStoryId(st.id);
                      setActiveStoryStep(0);
                    }}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-colors ${
                      activeStoryId === st.id
                        ? 'bg-[#800020] text-white border-[#800020]'
                        : 'bg-white text-[#0F172A] border-amber-200 hover:border-[#800020]/40'
                    }`}
                  >
                    {isAm ? st.titleAm : st.titleEn}
                  </button>
                ))}
              </div>

              {/* Active Story Interactive Frame */}
              <div className="bg-white border border-amber-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="relative aspect-[16/9] bg-[#3B0712]">
                  <SafeImage
                    src={activeStory.coverImage}
                    alt={isAm ? activeStory.titleAm : activeStory.titleEn}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3B0712]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 text-white space-y-1">
                    <span className="text-[11px] font-mono-tabular font-bold text-[#FDE68A]">
                      {activeStory.scriptureRef} · {activeStory.durationLabel}
                    </span>
                    <h4 className="text-lg font-extrabold leading-snug">
                      {isAm ? activeStory.titleAm : activeStory.titleEn}
                    </h4>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {isAm ? activeStory.summaryAm : activeStory.summaryEn}
                  </p>

                  {/* Scene Stepper */}
                  <div className="bg-[#FFFBEB] border border-amber-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-[#800020]">
                      <span>
                        {isAm ? 'የታሪኩ ክፍል' : 'Story Scene'}{' '}
                        {activeStoryStep + 1} / {activeStory.scenes.length}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {activeStory.scenes.map((_, sIdx) => (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => setActiveStoryStep(sIdx)}
                            className={`px-2 py-0.5 rounded text-[11px] font-mono-tabular cursor-pointer ${
                              activeStoryStep === sIdx
                                ? 'bg-[#800020] text-white'
                                : 'bg-white border border-amber-200 text-slate-600'
                            }`}
                          >
                            {sIdx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm font-bold text-[#0F172A] leading-relaxed">
                      {isAm
                        ? activeStory.scenes[activeStoryStep].stepAm
                        : activeStory.scenes[activeStoryStep].stepEn}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <p className="text-xs font-semibold text-[#800020]">
                      {isAm ? activeStory.takeawayAm : activeStory.takeawayEn}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStoryStep(
                          (prev) => (prev + 1) % activeStory.scenes.length,
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-[#F59E0B] text-[#3B0712] rounded-lg hover:bg-amber-400 cursor-pointer shrink-0"
                    >
                      <span>{isAm ? 'ቀጣይ ክፍል' : 'Next Scene'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Admin-Uploaded Adventurer Spiritual Videos */}
              {adventurerVideos.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-sm font-extrabold text-[#0F172A]">
                    {isAm
                      ? 'በክለቡ የተጫኑ የሕፃናት ቪዲዮዎች'
                      : 'Uploaded Adventurer Club Videos'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {adventurerVideos.map((vid) => (
                      <div
                        key={vid.id}
                        className="bg-white border border-amber-200 rounded-xl overflow-hidden"
                      >
                        <div className="aspect-video bg-slate-950">
                          <video
                            src={vid.mediaUrl}
                            controls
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
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="p-3">
                          <p className="text-xs font-bold text-[#0F172A] line-clamp-2">
                            {isAm ? vid.captionAm : vid.captionEn}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Dedicated & Isolated Adventurer Gallery */}
      <section className="py-14 lg:py-16 bg-[#FFFDF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#800020]">
                {isAm
                  ? 'የአድቬንቸረር ክለብ የግል ማኅደር'
                  : 'Dedicated Adventurer Media Archive'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                {isAm
                  ? 'የአድቬንቸረር ፎቶዎችና ቪዲዮዎች'
                  : 'Adventurer Photo & Video Gallery'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isAm
                  ? 'የአድቬንቸረር ሕፃናት ትውስታዎች ከጎዳና ፈላጊ ፎቶዎች ጋር ሳይደባለቁ በተናጠል የተደራጁበት ማኅደር።'
                  : 'Strictly curated for our Adventurer division (Ages 4–9), completely separate from the senior Pathfinder gallery.'}
              </p>
            </div>

            {/* Category Filter Controls */}
            <div className="flex flex-wrap gap-1.5 bg-white border border-amber-200 p-1 rounded-xl">
              {GALLERY_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setGalleryFilter(f.id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    galleryFilter === f.id
                      ? 'bg-[#800020] text-white'
                      : 'text-slate-600 hover:text-[#800020]'
                  }`}
                >
                  {isAm ? f.labelAm : f.labelEn}
                </button>
              ))}
            </div>
          </div>

          {captionSavedMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center justify-between gap-3">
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
            <div className="bg-white border border-amber-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {t.events.loadingState}
            </div>
          ) : filteredAdventurerGallery.length === 0 ? (
            <div className="bg-white border border-amber-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {isAm
                ? 'በዚህ ምድብ የተጫነ የአድቬንቸረር ፎቶ የለም።'
                : 'No Adventurer photos or videos found for this filter yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredAdventurerGallery.map((item) => (
                <article
                  key={item.id}
                  className="group bg-white border border-amber-200 rounded-2xl overflow-hidden hover:border-[#800020]/50 transition-colors flex flex-col justify-between"
                >
                  <button
                    type="button"
                    onClick={() => setActiveLightbox(item)}
                    className="text-left cursor-pointer flex-1 flex flex-col"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-amber-50">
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
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <span className="w-11 h-11 rounded-full bg-[#F59E0B] text-[#3B0712] flex items-center justify-center shadow-lg">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </span>
                          </div>
                        </>
                      ) : (
                        <SafeImage
                          src={item.mediaUrl}
                          alt={isAm ? item.captionAm : item.captionEn}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      )}
                    </div>
                    <div className="p-4 space-y-1.5 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono-tabular font-bold text-[#800020]">
                        <span>{item.eventYearEc}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#B45309]">
                          {getAdventurerCategoryLabel(item.category, isAm)}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#0F172A] leading-relaxed line-clamp-2">
                        {isAm ? item.captionAm : item.captionEn}
                      </p>
                    </div>
                  </button>

                  {canEditCaptions && (
                    <div className="px-4 py-2 bg-[#FFFBEB] border-t border-amber-100 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-[#800020] inline-flex items-center gap-1">
                        {isOwner && <Crown className="w-3 h-3 text-[#B45309]" />}
                        {isOwner ? 'Owner' : 'Admin'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingGalleryItem(item)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold bg-[#800020] text-white rounded-md hover:bg-[#600018] cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3 text-[#FDE68A]" />
                        <span>{isAm ? 'መግለጫ አስተካክል' : 'Edit Caption'}</span>
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {/* Publicly Readable Adventurer Gallery Comments */}
          <div className="mt-10">
            <CommentsSection
              targetType="club"
              targetId="adventurer-gallery-wall"
            />
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeLightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#1E0810]/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-amber-200">
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#FFFBEB] border-b border-amber-200">
              <div className="text-xs font-mono-tabular font-bold text-[#800020]">
                {activeLightbox.eventYearEc} ·{' '}
                {getAdventurerCategoryLabel(activeLightbox.category, isAm)}
              </div>
              <div className="flex items-center gap-2">
                {isConfirmedMember &&
                  (activeLightbox.mediaUrl.startsWith('/assets/') ||
                    activeLightbox.mediaUrl.startsWith('/src/assets/') ||
                    activeLightbox.mediaUrl.startsWith('data:')) && (
                    <button
                      type="button"
                      onClick={() =>
                        void downloadAuthorizedMedia({
                          mediaUrl: activeLightbox.mediaUrl,
                          getIdToken,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#FDE68A]" />
                      <span>{isAm ? 'አውርድ' : 'Download'}</span>
                    </button>
                  )}
                {canEditCaptions && (
                  <button
                    type="button"
                    onClick={() => setEditingGalleryItem(activeLightbox)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#800020] text-white rounded-lg hover:bg-[#600018] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#FDE68A]" />
                    <span>{isAm ? 'መግለጫ አስተካክል' : 'Edit Caption'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveLightbox(null)}
                  aria-label={t.nav.close}
                  className="p-1.5 rounded-md text-[#800020] hover:bg-amber-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="bg-black max-h-[72vh] flex items-center justify-center overflow-hidden">
              {activeLightbox.mediaType === 'video' ? (
                <video
                  src={activeLightbox.mediaUrl}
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
                  src={activeLightbox.mediaUrl}
                  alt={
                    isAm ? activeLightbox.captionAm : activeLightbox.captionEn
                  }
                  className="max-h-[72vh] w-auto object-contain"
                />
              )}
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#0F172A]">
                  {isAm ? activeLightbox.captionAm : activeLightbox.captionEn}
                </p>
                <p className="text-xs text-slate-500">
                  {isAm ? activeLightbox.captionEn : activeLightbox.captionAm}
                </p>
              </div>
              <CommentsSection
                targetType="gallery"
                targetId={activeLightbox.id}
                compact
              />
            </div>
          </div>
        </div>
      )}

      <EditGalleryCaptionModal
        item={editingGalleryItem}
        events={events}
        locale={locale}
        isOwner={isOwner}
        getIdToken={getIdToken}
        onClose={() => setEditingGalleryItem(null)}
        onSaved={async (updated) => {
          setEditingGalleryItem(null);
          if (activeLightbox?.id === updated.id) {
            setActiveLightbox(updated);
          }
          setCaptionSavedMsg(
            isAm
              ? 'የአድቬንቸረር ምስል መግለጫ በትክክለኛው ክስተት መሠረት ተዘምኗል።'
              : 'Adventurer image caption updated successfully.',
          );
          await onRefreshPublicData?.();
        }}
      />
    </div>
  );
};
