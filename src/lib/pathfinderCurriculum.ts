import { ADVENTURER_CLASSES } from './adventurerCurriculum.ts';

export interface ClassRequirementItem {
  id: string;
  pillar: 'Spiritual' | 'Outdoor' | 'Service' | 'Leadership';
  titleEn: string;
  titleAm: string;
}

export interface PathfinderClassTrack {
  id: string;
  nameAm: string;
  ageRange: string;
  colorHex: string;
  focusEn: string;
  focusAm: string;
  requirements: ClassRequirementItem[];
}

export const PATHFINDER_CURRICULUM: PathfinderClassTrack[] = [
  {
    id: 'Friend',
    nameAm: 'ጓደኛ (Friend)',
    ageRange: '10',
    colorHex: '#1D4ED8',
    focusEn: 'Discovering friendship with Jesus, basic camp safety, and church heritage.',
    focusAm: 'ከኢየሱስ ጋር ወዳጅነት መመሥረት፣ መሠረታዊ የካምፕ ደህንነትና የቤተክርስቲያን ታሪክ።',
    requirements: [
      {
        id: 'friend-pledge-law',
        pillar: 'Spiritual',
        titleEn: 'Memorize and explain the Pathfinder Pledge and Law',
        titleAm: 'የጎዳና ፈላጊ ቃል ኪዳንንና ሕግን መሸምደድና ማብራራት',
      },
      {
        id: 'friend-bible-books',
        pillar: 'Spiritual',
        titleEn: 'Recite the Old Testament books and keep Morning Watch',
        titleAm: 'የብሉይ ኪዳን መጻሕፍትን በቅደም ተከተል መጥራትና የጠዋት ጥናት መጠበቅ',
      },
      {
        id: 'friend-knots-safety',
        pillar: 'Outdoor',
        titleEn: 'Demonstrate 6 basic Pathfinder knots and outdoor safety',
        titleAm: '6 መሠረታዊ የገመድ አስተሳሰሮችንና የጉዞ ደህንነት ማሳየት',
      },
      {
        id: 'friend-day-hike',
        pillar: 'Outdoor',
        titleEn: 'Complete a Durame day hike and nature observation log',
        titleAm: 'የአንድ ቀን የእግር ጉዞና የተፈጥሮ ምልከታ ማጠናቀቅ',
      },
      {
        id: 'friend-health-care',
        pillar: 'Service',
        titleEn: 'Practice daily health habits and home kindness project',
        titleAm: 'የዕለት ተዕለት የጤና ልምድና የቤት ውስጥ አገልግሎት መሥራት',
      },
    ],
  },
  {
    id: 'Companion',
    nameAm: 'ባልደረባ (Companion)',
    ageRange: '11',
    colorHex: '#DC2626',
    focusEn: 'Growing in Scripture habits, fire-building ethics, and neighborhood kindness.',
    focusAm: 'የመጽሐፍ ቅዱስ ንባብ ልምድ፣ የመጀመሪያ እርዳታና ለጎረቤት ደግነት ማሳየት።',
    requirements: [
      {
        id: 'companion-devotional',
        pillar: 'Spiritual',
        titleEn: 'Lead a Sabbath unit devotional reading and prayer',
        titleAm: 'ለቡድኑ የሰንበት መንፈሳዊ ንባብና ጸሎት መምራት',
      },
      {
        id: 'companion-gospels',
        pillar: 'Spiritual',
        titleEn: 'Trace Jesus’ parables and New Testament books',
        titleAm: 'የአዲስ ኪዳን መጻሕፍትንና የኢየሱስ ምሳሌዎችን ማጥናት',
      },
      {
        id: 'companion-first-aid',
        pillar: 'Outdoor',
        titleEn: 'Demonstrate emergency basic first aid & bandaging',
        titleAm: 'መሠረታዊ የመጀመሪያ እርዳታ አሰጣጥን ማሳየት',
      },
      {
        id: 'companion-fire-ethics',
        pillar: 'Outdoor',
        titleEn: 'Build a safe camp cooking fire and extinguish properly',
        titleAm: 'ደህንነቱ የተጠበቀ የካምፕ እሳት ማቀጣጠልና ማጥፋት',
      },
      {
        id: 'companion-community',
        pillar: 'Service',
        titleEn: 'Complete a Durame neighborhood service activity',
        titleAm: 'በዱራሜ የአካባቢ ማኅበረሰብ አገልግሎት መሳተፍ',
      },
    ],
  },
  {
    id: 'Explorer',
    nameAm: 'አሳሽ (Explorer)',
    ageRange: '12',
    colorHex: '#15803D',
    focusEn: 'Exploring God’s creation, map & compass navigation, and witnessing.',
    focusAm: 'የእግዚአብሔርን ፍጥረት ማጥናት፣ የካርታና ኮምፓስ አጠቃቀም እና ምስክርነት።',
    requirements: [
      {
        id: 'explorer-witness',
        pillar: 'Spiritual',
        titleEn: 'Prepare and share a personal faith testimony with peers',
        titleAm: 'የግል የእምነት ምስክርነትን ለእኩዮች ማቅረብ',
      },
      {
        id: 'explorer-compass',
        pillar: 'Outdoor',
        titleEn: 'Navigate an outdoor trail using compass and map bearings',
        titleAm: 'በኮምፓስና በካርታ የጉዞ አቅጣጫ መለየት',
      },
      {
        id: 'explorer-flora',
        pillar: 'Outdoor',
        titleEn: 'Identify 10 native Kembata trees and local birds',
        titleAm: '10 የከምባታ አካባቢ ዛፎችንና አዕዋፋትን መለየት',
      },
      {
        id: 'explorer-campout',
        pillar: 'Outdoor',
        titleEn: 'Complete an overnight campout with tent pitching craft',
        titleAm: 'ድንኳን በመትከል የአዳር ካምፕ ማሳለፍ',
      },
      {
        id: 'explorer-drill',
        pillar: 'Leadership',
        titleEn: 'Participate cleanly in Pathfinder marching & flag etiquette',
        titleAm: 'የጎዳና ፈላጊ ሰልፍና የባንዲራ ሥነ ሥርዓት መፈጸም',
      },
    ],
  },
  {
    id: 'Ranger',
    nameAm: 'ተጓዥ (Ranger)',
    ageRange: '13',
    colorHex: '#475569',
    focusEn: 'Developing self-discipline, advanced trail leadership, and healthy living.',
    focusAm: 'ራስን መግዛት፣ የጉዞ አመራር፣ የሰንደቅ ዓላማ ሥነ ሥርዓትና ጤናማ አኗኗር።',
    requirements: [
      {
        id: 'ranger-stewardship',
        pillar: 'Spiritual',
        titleEn: 'Study Christian stewardship, temperance, and health principles',
        titleAm: 'ስለ ክርስቲያናዊ መጋቢነትና ጤናማ አኗኗር ማጥናት',
      },
      {
        id: 'ranger-camp-meal',
        pillar: 'Outdoor',
        titleEn: 'Plan and cook a balanced camp meal for your unit',
        titleAm: 'ለቡድኑ በካምፕ ውስጥ ጤናማ ምግብ አቅዶ ማብሰል',
      },
      {
        id: 'ranger-drill-lead',
        pillar: 'Leadership',
        titleEn: 'Lead unit marching drill and Sabbath flag ceremony',
        titleAm: 'የቡድን ሰልፍና የሰንበት ባንዲራ ሥነ ሥርዓት መምራት',
      },
      {
        id: 'ranger-lashing',
        pillar: 'Outdoor',
        titleEn: 'Construct a functional camp gadget using pioneer lashing',
        titleAm: 'በገመድ አስተሳሰር የካምፕ መገልገያ መሥራት',
      },
      {
        id: 'ranger-visitation',
        pillar: 'Service',
        titleEn: 'Visit and assist church elders or neighbors in need',
        titleAm: 'አረጋውያንንና ድጋፍ የሚሹ ወገኖችን መጠየቅና መርዳት',
      },
    ],
  },
  {
    id: 'Voyager',
    nameAm: 'መንገደኛ (Voyager)',
    ageRange: '14',
    colorHex: '#991B1B',
    focusEn: 'Preparing for Christian leadership, mentoring younger units, and endurance.',
    focusAm: 'ለክርስቲያናዊ አመራር መዘጋጀት፣ ታናናሽ ቡድኖችን መርዳትና ጽናት።',
    requirements: [
      {
        id: 'voyager-bible-study',
        pillar: 'Spiritual',
        titleEn: 'Present a structured Bible study topic to youth peers',
        titleAm: 'ለወጣቶች የተደራጀ የመጽሐፍ ቅዱስ ጥናት ማቅረብ',
      },
      {
        id: 'voyager-mentor',
        pillar: 'Leadership',
        titleEn: 'Assist a counselor teaching Friend or Companion skills',
        titleAm: 'የጓደኛና ባልደረባ ክፍሎችን በማሠልጠን መርዳት',
      },
      {
        id: 'voyager-expedition',
        pillar: 'Outdoor',
        titleEn: 'Complete an extended highland hike and camp expedition',
        titleAm: 'ረዘም ያለ የተራራ የእግር ጉዞና ካምፕ ማጠናቀቅ',
      },
      {
        id: 'voyager-first-aid-std',
        pillar: 'Service',
        titleEn: 'Complete Standard First Aid emergency readiness check',
        titleAm: 'መካከለኛ የመጀመሪያ እርዳታ ብቃት ማረጋገጥ',
      },
      {
        id: 'voyager-heritage',
        pillar: 'Spiritual',
        titleEn: 'Present Adventist & Menorah Club history milestones',
        titleAm: 'የአድቬንቲስትና የሜኖራ ክለብን ታሪክ ማቅረብ',
      },
    ],
  },
  {
    id: 'Guide',
    nameAm: 'መሪ (Guide)',
    ageRange: '15+',
    colorHex: '#B45309',
    focusEn: 'Senior Pathfinder readiness, club coordination, and Master Guide preparation.',
    focusAm: 'የከፍተኛ ጎዳና ፈላጊ አመራር፣ የክለብ ማስተባበርና ለማስተር ጋይድ መዘጋጀት።',
    requirements: [
      {
        id: 'guide-sabbath-outreach',
        pillar: 'Service',
        titleEn: 'Coordinate a Sabbath afternoon church & community outreach',
        titleAm: 'የሰንበት ከሰዓት በኋላ የበጎ አድራጎት መርሐ ግብር ማስተባበር',
      },
      {
        id: 'guide-camp-logistics',
        pillar: 'Leadership',
        titleEn: 'Lead campout logistics, safety briefing, and inspection',
        titleAm: 'የካምፕ ደህንነትና አደረጃጀት መምራት',
      },
      {
        id: 'guide-doctrine',
        pillar: 'Spiritual',
        titleEn: 'Complete Adventist beliefs & spiritual gifts reflection',
        titleAm: 'ስለ እምነት መሠረቶችና መንፈሳዊ ስጦታዎች ጥናት ማጠናቀቅ',
      },
      {
        id: 'guide-honors-mentor',
        pillar: 'Leadership',
        titleEn: 'Teach at least one Pathfinder Honor to younger members',
        titleAm: 'ቢያንስ አንድ የክህሎት ባጅ ለታናናሽ አባላት ማስተማር',
      },
      {
        id: 'guide-master-prep',
        pillar: 'Leadership',
        titleEn: 'Complete Master Guide transition & leadership readiness review',
        titleAm: 'ለማስተር ጋይድ አመራር ሥልጠና ዝግጁነትን ማጠናቀቅ',
      },
    ],
  },
];

export const PATHFINDER_HONORS_CATALOG = [
  'Camping Skills I',
  'Camping Skills II',
  'Camping Skills III',
  'Camping Skills IV',
  'Backpacking',
  'Camp Craft',
  'Orienteering',
  'Fire Building',
  'Trees & Botany',
  'Bird Watching',
  'Stars & Astronomy',
  'Seeds & Conservation',
  'Basic First Aid',
  'Standard First Aid',
  'Nutrition',
  'Temperance',
  'Physical Fitness',
  'Drilling & Marching',
  'Flag Etiquette',
  'Pathfinder Flag Heritage',
  'Knot Tying',
  'Sticker Design',
  'Nature Sketching',
  'Leather & Rope Craft',
  'Choir & Music',
  'Christian Citizenship',
  'Community Assessment',
  'Tree Planting',
  'Elder Visitation',
] as const;

export interface HonorCategoryGroup {
  id: string;
  titleEn: string;
  titleAm: string;
  shortEn: string;
  shortAm: string;
  color: string;
  honors: string[];
}

export const HONOR_CATEGORY_GROUPS: HonorCategoryGroup[] = [
  {
    id: 'camping',
    titleEn: 'Outdoor & Camping',
    titleAm: 'የውጪ ጉዞና ካምፕ',
    shortEn: 'Camping',
    shortAm: 'ካምፕ',
    color: '#15803D',
    honors: [
      'Camping Skills I',
      'Camping Skills II',
      'Camping Skills III',
      'Camping Skills IV',
      'Backpacking',
      'Camp Craft',
      'Orienteering',
      'Fire Building',
    ],
  },
  {
    id: 'nature',
    titleEn: 'Nature Study',
    titleAm: 'የተፈጥሮ ጥናት',
    shortEn: 'Nature',
    shortAm: 'ተፈጥሮ',
    color: '#0284C7',
    honors: [
      'Trees & Botany',
      'Bird Watching',
      'Stars & Astronomy',
      'Seeds & Conservation',
    ],
  },
  {
    id: 'firstaid',
    titleEn: 'First Aid & Health',
    titleAm: 'እርዳታና ጤና',
    shortEn: 'Health',
    shortAm: 'ጤና',
    color: '#DC2626',
    honors: [
      'Basic First Aid',
      'Standard First Aid',
      'Nutrition',
      'Temperance',
      'Physical Fitness',
    ],
  },
  {
    id: 'drill',
    titleEn: 'Drill & Knots',
    titleAm: 'ሰልፍና ገመድ',
    shortEn: 'Drill',
    shortAm: 'ሰልፍ',
    color: '#0F172A',
    honors: [
      'Drilling & Marching',
      'Flag Etiquette',
      'Pathfinder Flag Heritage',
      'Knot Tying',
    ],
  },
  {
    id: 'arts',
    titleEn: 'Arts & Crafts',
    titleAm: 'ጥበብና እደ ጥበብ',
    shortEn: 'Arts',
    shortAm: 'ጥበብ',
    color: '#D97706',
    honors: [
      'Sticker Design',
      'Nature Sketching',
      'Leather & Rope Craft',
      'Choir & Music',
    ],
  },
  {
    id: 'service',
    titleEn: 'Community Service',
    titleAm: 'አገልግሎት',
    shortEn: 'Service',
    shortAm: 'አገልግሎት',
    color: '#7C3AED',
    honors: [
      'Christian Citizenship',
      'Community Assessment',
      'Tree Planting',
      'Elder Visitation',
    ],
  },
];

export function getClassTrack(className?: string | null): PathfinderClassTrack {
  const pf = PATHFINDER_CURRICULUM.find(
    (c) => c.id.toLowerCase() === (className || '').toLowerCase(),
  );
  if (pf) return pf;

  const adv = ADVENTURER_CLASSES.find(
    (c) => c.id.toLowerCase() === (className || '').toLowerCase(),
  );
  if (adv) {
    return {
      id: adv.id,
      nameAm: adv.nameAm,
      ageRange: adv.ageLabelEn.replace(/[^0-9]/g, '') || String(adv.suggestedAge),
      colorHex: adv.colorHex,
      focusEn: adv.descriptionEn,
      focusAm: adv.descriptionAm,
      requirements: adv.highlightsEn.map((enText, idx) => ({
        id: `${adv.id.toLowerCase().replace(/\s+/g, '-')}-req-${idx + 1}`,
        pillar: idx === 0 ? 'Spiritual' : idx === 1 ? 'Outdoor' : 'Service',
        titleEn: enText,
        titleAm: adv.highlightsAm[idx] || enText,
      })),
    };
  }

  return PATHFINDER_CURRICULUM[0];
}

export function getNextClassTrack(
  className?: string | null,
): PathfinderClassTrack | null {
  const idx = PATHFINDER_CURRICULUM.findIndex(
    (c) => c.id.toLowerCase() === (className || '').toLowerCase(),
  );
  if (idx === -1 || idx >= PATHFINDER_CURRICULUM.length - 1) return null;
  return PATHFINDER_CURRICULUM[idx + 1];
}
