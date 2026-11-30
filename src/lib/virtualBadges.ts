import type {
  MemberProfile,
  PublicMemberProgressCard,
} from '../types/models.ts';
import { getClassTrack } from './pathfinderCurriculum.ts';

export type VirtualBadgeIconKey =
  | 'trophy'
  | 'graduation'
  | 'book'
  | 'award'
  | 'compass'
  | 'shield'
  | 'star';

export interface EvaluatedVirtualBadge {
  id: string;
  titleEn: string;
  titleAm: string;
  descriptionEn: string;
  descriptionAm: string;
  criteriaEn: string;
  criteriaAm: string;
  iconKey: VirtualBadgeIconKey;
  accentHex: string;
  earned: boolean;
  progressPct: number;
  progressLabelEn: string;
  progressLabelAm: string;
  isPublicSafe: boolean;
}

export function evaluateMemberVirtualBadges(
  profile: MemberProfile,
): EvaluatedVirtualBadge[] {
  const track = getClassTrack(profile.assignedClass);
  const totalReqs = track.requirements.length || 1;
  const doneReqs = track.requirements.filter((r) =>
    profile.completedRequirements.includes(r.id),
  ).length;
  const reqPct = Math.round((doneReqs / totalReqs) * 100);

  const classCompleted =
    profile.classStatus === 'Invested' ||
    profile.classStatus === 'Ready for Investiture' ||
    doneReqs >= totalReqs;

  const academicStreak = profile.studyReminders?.academicStreak ?? 0;
  const bibleStreak = profile.studyReminders?.bibleStreak ?? 0;
  const honorsCount = profile.earnedHonors?.length ?? 0;
  const courses = profile.completedCourses ?? [];

  const academicTarget = 3;
  const bibleTarget = 3;
  const honorsTarget = 3;
  const coursesTarget = 3;

  const hasSafetyCourses =
    courses.includes('first-aid') && courses.includes('mandatory-rules');
  const safetyCount =
    (courses.includes('first-aid') ? 1 : 0) +
    (courses.includes('mandatory-rules') ? 1 : 0);

  const trailblazerDone =
    (doneReqs >= 1 ? 1 : 0) +
    (honorsCount >= 1 || courses.length >= 1 ? 1 : 0);

  return [
    {
      id: 'completed-class',
      titleEn: 'Completed Class',
      titleAm: 'ክፍሉን ያጠናቀቀ',
      descriptionEn: `Mastered ${track.id} class milestones and ready to shine for investiture.`,
      descriptionAm: `የ${track.nameAm} ክፍል መስፈርቶችን በሙሉ በብቃት አጠናቅቋል።`,
      criteriaEn: `Complete all ${totalReqs} class requirements or reach Invested status`,
      criteriaAm: `ሁሉንም ${totalReqs} የክፍል መስፈርቶች ማጠናቀቅ ወይም ለምረቃ መድረስ`,
      iconKey: 'trophy',
      accentHex: '#B45309',
      earned: classCompleted,
      progressPct: classCompleted ? 100 : reqPct,
      progressLabelEn: classCompleted
        ? `${profile.classStatus} · 100%`
        : `${doneReqs}/${totalReqs} reqs`,
      progressLabelAm: classCompleted
        ? `${profile.classStatus} · 100%`
        : `${doneReqs}/${totalReqs} መስፈርቶች`,
      isPublicSafe: true,
    },
    {
      id: 'top-academic',
      titleEn: 'Top Academic Performer',
      titleAm: 'የትምህርት ጎበዝ',
      descriptionEn:
        'Demonstrated disciplined excellence in school subjects and daily academic study.',
      descriptionAm: 'በትምህርት ቤት ትምህርቶችና በዕለታዊ ጥናት ላቅ ያለ ትጋት አሳይቷል።',
      criteriaEn: `Reach a ${academicTarget}-day Academic Study streak`,
      criteriaAm: `ለ${academicTarget} ተከታታይ ቀናት የትምህርት ጥናት ማስመዝገብ`,
      iconKey: 'graduation',
      accentHex: '#1D4ED8',
      earned: academicStreak >= academicTarget,
      progressPct: Math.min(
        100,
        Math.round((academicStreak / academicTarget) * 100),
      ),
      progressLabelEn: `${Math.min(academicStreak, academicTarget)}/${academicTarget} days (${academicStreak}d streak)`,
      progressLabelAm: `${Math.min(academicStreak, academicTarget)}/${academicTarget} ቀናት (${academicStreak} ቀን)`,
      isPublicSafe: false,
    },
    {
      id: 'faithful-morning-watch',
      titleEn: 'Faithful Morning Watch',
      titleAm: 'የጠዋት ቃል ጠባቂ',
      descriptionEn:
        'Keeps the first Pathfinder Law by anchoring each day in Scripture and prayer.',
      descriptionAm: 'በየዕለቱ በመጽሐፍ ቅዱስ ጥናትና ጸሎት የመጀመሪያውን የጎዳና ፈላጊ ሕግ ይጠብቃል።',
      criteriaEn: `Reach a ${bibleTarget}-day Bible Study streak`,
      criteriaAm: `ለ${bibleTarget} ተከታታይ ቀናት የመጽሐፍ ቅዱስ ጥናት ማስመዝገብ`,
      iconKey: 'book',
      accentHex: '#D97706',
      earned: bibleStreak >= bibleTarget,
      progressPct: Math.min(100, Math.round((bibleStreak / bibleTarget) * 100)),
      progressLabelEn: `${Math.min(bibleStreak, bibleTarget)}/${bibleTarget} days (${bibleStreak}d streak)`,
      progressLabelAm: `${Math.min(bibleStreak, bibleTarget)}/${bibleTarget} ቀናት (${bibleStreak} ቀን)`,
      isPublicSafe: false,
    },
    {
      id: 'honor-achiever',
      titleEn: 'Honor Achiever',
      titleAm: 'የክህሎት ባጅ አሸናፊ',
      descriptionEn:
        'Earned multiple practical specialty patches through hands-on club training.',
      descriptionAm: 'በተግባራዊ የክለብ ሥልጠናዎች በርካታ የክህሎት ባጆችን አግኝቷል።',
      criteriaEn: `Earn ${honorsTarget} or more Pathfinder Honors`,
      criteriaAm: `${honorsTarget} ወይም ከዚያ በላይ የክህሎት ባጆችን ማግኘት`,
      iconKey: 'award',
      accentHex: '#7C3AED',
      earned: honorsCount >= honorsTarget,
      progressPct: Math.min(100, Math.round((honorsCount / honorsTarget) * 100)),
      progressLabelEn: `${Math.min(honorsCount, honorsTarget)}/${honorsTarget} honors`,
      progressLabelAm: `${Math.min(honorsCount, honorsTarget)}/${honorsTarget} ባጆች`,
      isPublicSafe: true,
    },
    {
      id: 'academy-scholar',
      titleEn: 'Pathfinder Academy Scholar',
      titleAm: 'የኮርሶች ተመራማሪ',
      descriptionEn:
        'Completed multiple heritage, nature, and lifestyle courses in the Learning Portal.',
      descriptionAm: 'በትምህርት ፖርታሉ ውስጥ በርካታ የጎዳና ፈላጊ ኮርሶችን አጠናቅቋል።',
      criteriaEn: `Complete ${coursesTarget} Pathfinder Portal courses`,
      criteriaAm: `${coursesTarget} የትምህርት ፖርታል ኮርሶችን ማጠናቀቅ`,
      iconKey: 'compass',
      accentHex: '#0284C7',
      earned: courses.length >= coursesTarget,
      progressPct: Math.min(
        100,
        Math.round((courses.length / coursesTarget) * 100),
      ),
      progressLabelEn: `${Math.min(courses.length, coursesTarget)}/${coursesTarget} courses`,
      progressLabelAm: `${Math.min(courses.length, coursesTarget)}/${coursesTarget} ኮርሶች`,
      isPublicSafe: false,
    },
    {
      id: 'safety-guardian',
      titleEn: 'Safety & Respect Guardian',
      titleAm: 'የደህንነትና አክብሮት አርአያ',
      descriptionEn:
        'Trained in First Aid and Mandatory Rules for hiking, swimming, electricity, road crossing, and family respect.',
      descriptionAm:
        'የመጀመሪያ እርዳታን እና የእግር ጉዞ፣ የዋና፣ የኤሌክትሪክ፣ የመንገድና የቤተሰብ አክብሮት ሕጎችን አጠናቅቋል።',
      criteriaEn: 'Complete First Aid & Mandatory Safety Rules courses',
      criteriaAm: 'የመጀመሪያ እርዳታ እና የግዴታ ሕጎች ኮርሶችን ማጠናቀቅ',
      iconKey: 'shield',
      accentHex: '#15803D',
      earned: hasSafetyCourses,
      progressPct: Math.round((safetyCount / 2) * 100),
      progressLabelEn: `${safetyCount}/2 core courses`,
      progressLabelAm: `${safetyCount}/2 ዋና ኮርሶች`,
      isPublicSafe: false,
    },
    {
      id: 'trailblazer',
      titleEn: 'Menorah Trailblazer',
      titleAm: 'የሜኖራ ፈር ቀዳጅ',
      descriptionEn:
        'Stepped forward onto the Pathfinder trail by completing initial milestones.',
      descriptionAm: 'የመጀመሪያ የጎዳና ፈላጊ መስፈርቶችን በማጠናቀቅ ጉዞውን በብቃት ጀምሯል።',
      criteriaEn: 'Complete 1 class requirement and 1 honor or course',
      criteriaAm: '1 የክፍል መስፈርት እና 1 ባጅ ወይም ኮርስ ማጠናቀቅ',
      iconKey: 'star',
      accentHex: '#0F172A',
      earned: trailblazerDone === 2,
      progressPct: Math.round((trailblazerDone / 2) * 100),
      progressLabelEn: `${trailblazerDone}/2 steps`,
      progressLabelAm: `${trailblazerDone}/2 እርምጃዎች`,
      isPublicSafe: true,
    },
  ];
}

export function getPublicVirtualBadges(
  member: PublicMemberProgressCard,
): Array<{
  id: string;
  titleEn: string;
  titleAm: string;
  accentHex: string;
  iconKey: VirtualBadgeIconKey;
}> {
  const track = getClassTrack(member.assignedClass);
  const totalReqs = track.requirements.length || 1;
  const doneReqs = track.requirements.filter((r) =>
    member.completedRequirements.includes(r.id),
  ).length;
  const classCompleted =
    member.classStatus === 'Invested' ||
    member.classStatus === 'Ready for Investiture' ||
    doneReqs >= totalReqs;

  const badges: Array<{
    id: string;
    titleEn: string;
    titleAm: string;
    accentHex: string;
    iconKey: VirtualBadgeIconKey;
  }> = [];

  if (classCompleted) {
    badges.push({
      id: 'completed-class',
      titleEn: 'Completed Class',
      titleAm: 'ክፍሉን ያጠናቀቀ',
      accentHex: '#B45309',
      iconKey: 'trophy',
    });
  }
  if ((member.earnedHonors?.length ?? 0) >= 3) {
    badges.push({
      id: 'honor-achiever',
      titleEn: 'Honor Achiever',
      titleAm: 'የክህሎት ባጅ አሸናፊ',
      accentHex: '#7C3AED',
      iconKey: 'award',
    });
  }
  if (doneReqs >= 1 && (member.earnedHonors?.length ?? 0) >= 1) {
    badges.push({
      id: 'trailblazer',
      titleEn: 'Trailblazer',
      titleAm: 'ፈር ቀዳጅ',
      accentHex: '#0F172A',
      iconKey: 'star',
    });
  }

  return badges;
}
