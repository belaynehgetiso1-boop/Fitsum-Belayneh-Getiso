import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import type { MemberProfile } from '../../types/models.ts';
import {
  evaluateMemberVirtualBadges,
  type EvaluatedVirtualBadge,
  type VirtualBadgeIconKey,
} from '../../lib/virtualBadges.ts';

interface VirtualBadgesShowcaseProps {
  profile: MemberProfile;
  lang: 'en' | 'am';
}

export function renderBadgeIcon(
  iconKey: VirtualBadgeIconKey,
  className = 'w-5 h-5',
) {
  switch (iconKey) {
    case 'trophy':
      return <Trophy className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'star':
    default:
      return <Star className={className} />;
  }
}

export const VirtualBadgesShowcase: React.FC<VirtualBadgesShowcaseProps> = ({
  profile,
  lang,
}) => {
  const isAm = lang === 'am';
  const [filter, setFilter] = useState<'all' | 'earned' | 'upcoming'>('all');
  const [celebratingBadge, setCelebratingBadge] =
    useState<EvaluatedVirtualBadge | null>(null);

  const badges = useMemo(
    () => evaluateMemberVirtualBadges(profile),
    [profile],
  );

  const earnedCount = useMemo(
    () => badges.filter((b) => b.earned).length,
    [badges],
  );

  const visibleBadges = useMemo(() => {
    if (filter === 'earned') return badges.filter((b) => b.earned);
    if (filter === 'upcoming') return badges.filter((b) => !b.earned);
    return badges;
  }, [badges, filter]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
            <Sparkles className="w-4 h-4" />
            <span>
              {isAm ? 'ምናባዊ የክብር ባጆች እና ምዕራፎች' : 'Virtual Milestone Badges'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
            {isAm
              ? `ለ${profile.fullName} የተሰጡ የስኬት ባጆች (${earnedCount}/${badges.length})`
              : `Achievement Milestones (${earnedCount} of ${badges.length} Unlocked)`}
          </h3>
          <p className="text-xs text-slate-500">
            {isAm
              ? 'ክፍልዎን ሲያጠናቅቁ፣ በትምህርት ሲበረቱ እና ኮርሶችን ሲጨርሱ በራስ-ሰር የሚከፈቱ የክብር ባጆች።'
              : 'Earned automatically as you complete class requirements, maintain study streaks, and master portal courses.'}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#F8FAFC] border border-slate-200 p-1 rounded-lg w-fit">
          {(
            [
              {
                id: 'all',
                en: `All (${badges.length})`,
                am: `ሁሉም (${badges.length})`,
              },
              {
                id: 'earned',
                en: `Earned (${earnedCount})`,
                am: `የተከፈቱ (${earnedCount})`,
              },
              {
                id: 'upcoming',
                en: `In Progress (${badges.length - earnedCount})`,
                am: `ቀጣይ (${badges.length - earnedCount})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {isAm ? tab.am : tab.en}
            </button>
          ))}
        </div>
      </div>

      {/* Milestone Badges Grid */}
      {visibleBadges.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-200 text-center text-xs text-slate-600">
          {filter === 'earned'
            ? isAm
              ? 'ገና የተከፈተ ምናባዊ ባጅ የለም — የመጀመሪያውን ባጅ ለመክፈት የክፍል መስፈርቶችን ወይም የጥናት ቀናትን ያስመዝግቡ።'
              : 'No virtual badges unlocked yet — complete class requirements, study check-ins, or portal courses to unlock your first milestone.'
            : isAm
              ? 'እንኳን ደስ አለዎት! ሁሉንም ምናባዊ ባጆች ከፍተዋል።'
              : 'Congratulations! You have unlocked every available virtual milestone badge.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleBadges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-xl border p-4 flex flex-col justify-between space-y-3 transition-all ${
                badge.earned
                  ? 'bg-gradient-to-b from-amber-50/70 to-white border-amber-300 shadow-sm'
                  : 'bg-[#F8FAFC] border-slate-200 opacity-90'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  {/* Emblem Medallion */}
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border-2 ${
                      badge.earned
                        ? 'text-white shadow-sm'
                        : 'bg-white text-slate-400 border-slate-200'
                    }`}
                    style={
                      badge.earned
                        ? {
                            backgroundColor: badge.accentHex,
                            borderColor: '#F59E0B',
                          }
                        : undefined
                    }
                  >
                    {renderBadgeIcon(badge.iconKey, 'w-6 h-6')}
                  </div>

                  {badge.earned ? (
                    <button
                      type="button"
                      onClick={() => setCelebratingBadge(badge)}
                      className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider bg-emerald-600 text-white rounded-md hover:bg-emerald-700 cursor-pointer"
                    >
                      {isAm ? 'ተከፍቷል · እይ' : 'Earned · View'}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-white border border-slate-200 text-slate-500 rounded-md">
                      <Lock className="w-3 h-3" />
                      {isAm ? 'በመጠባበቅ' : 'Locked'}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-[#0F172A] leading-snug">
                    {isAm ? badge.titleAm : badge.titleEn}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {badge.earned
                      ? isAm
                        ? badge.descriptionAm
                        : badge.descriptionEn
                      : isAm
                        ? badge.criteriaAm
                        : badge.criteriaEn}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5 pt-2 border-t border-slate-200/70">
                <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                  <span className="text-slate-500">
                    {isAm ? 'ሂደት' : 'Progress'}
                  </span>
                  <span
                    className="font-bold"
                    style={{
                      color: badge.earned ? badge.accentHex : '#475569',
                    }}
                  >
                    {isAm ? badge.progressLabelAm : badge.progressLabelEn}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-md overflow-hidden">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${badge.progressPct}%`,
                      backgroundColor: badge.earned
                        ? badge.accentHex
                        : '#94A3B8',
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Celebratory Milestone Modal */}
      {celebratingBadge && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setCelebratingBadge(null)}
        >
          <div
            className="bg-white border border-amber-300 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {isAm
                  ? 'የሜኖራ ጎዳና ፈላጊ የክብር ምሥክር'
                  : 'Menorah Pathfinder Milestone'}
              </span>
              <button
                type="button"
                onClick={() => setCelebratingBadge(null)}
                className="p-1 text-slate-300 hover:text-white rounded-md cursor-pointer"
                aria-label="Close milestone dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-7 text-center space-y-4">
              <div
                className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center text-white border-4 border-amber-300 shadow-lg"
                style={{ backgroundColor: celebratingBadge.accentHex }}
              >
                {renderBadgeIcon(celebratingBadge.iconKey, 'w-10 h-10')}
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  {profile.fullName} · {profile.assignedClass}
                </p>
                <h4 className="text-2xl font-extrabold text-[#0F172A]">
                  {isAm ? celebratingBadge.titleAm : celebratingBadge.titleEn}
                </h4>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {isAm
                  ? celebratingBadge.descriptionAm
                  : celebratingBadge.descriptionEn}
              </p>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg px-4 py-2.5 text-xs font-mono-tabular font-bold text-[#0F172A]">
                {isAm
                  ? celebratingBadge.progressLabelAm
                  : celebratingBadge.progressLabelEn}
              </div>

              <button
                type="button"
                onClick={() => setCelebratingBadge(null)}
                className="w-full py-2.5 text-xs font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 cursor-pointer"
              >
                {isAm ? 'እንኳን ደስ አለዎት — ዝጋ' : 'Keep Shining — Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
