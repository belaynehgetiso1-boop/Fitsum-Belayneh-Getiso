import type { PathfinderClassName } from '../types/models.ts';

export interface ClassVideoResource {
  id: string;
  titleEn: string;
  titleAm: string;
  topicEn: string;
  topicAm: string;
  durationLabel: string;
  sourceType: 'local' | 'external';
  url: string;
}

export interface ClassManualResource {
  classId: 'friend' | 'companion' | 'explorer' | 'ranger' | 'voyager' | 'guide';
  className: PathfinderClassName;
  classNameAm: string;
  ageLabelEn: string;
  ageLabelAm: string;
  colorHex: string;
  manualTitleEn: string;
  manualTitleAm: string;
  pageCount: number;
  fileSizeLabel: string;
  highlightsEn: string[];
  highlightsAm: string[];
  videos: ClassVideoResource[];
}

export const PATHFINDER_CLASS_MANUALS: ClassManualResource[] = [
  {
    classId: 'friend',
    className: 'Friend',
    classNameAm: 'ወዳጅ',
    ageLabelEn: 'Age 10 · Blue',
    ageLabelAm: 'ዕድሜ 10 · ሰማያዊ',
    colorHex: '#1D4ED8',
    manualTitleEn: 'Pathfinder Achievement Class Manual — Friend',
    manualTitleAm: 'የጎዳና ፈላጊ ወዳጅ (Friend) ክፍል ይፋዊ መመሪያ',
    pageCount: 72,
    fileSizeLabel: 'Official PDF · 72 Pages',
    highlightsEn: [
      'Pledge, Law, Pathfinder Song & Old Testament Books',
      'Temperance & Daniel 1 Nutrition Principles',
      '10 Essential Friend Knots, Campfire Cooking & Tent Care',
      'Trees, Birds, Dogs & Nature Conservation Study',
    ],
    highlightsAm: [
      'የጎዳና ፈላጊ ቃል ኪዳን፣ ሕግ፣ መዝሙርና የብሉይ ኪዳን መጻሕፍት',
      'ልከኝነትና የዳንኤል ምዕራፍ 1 የጤና መርሆዎች',
      '10 ዋና የወዳጅ ገመድ ቋጠሮዎች፣ የካምፕ ምግብና ድንኳን',
      'የዛፎች፣ የአእዋፍና የፍጥረት ጥበቃ ትምህርት',
    ],
    videos: [
      {
        id: 'vid-friend-knots',
        titleEn: 'Pathfinder Friend Knots Step-by-Step (Square, Bowline, Clove Hitch)',
        titleAm: 'የወዳጅ ክፍል የገመድ ቋጠሮዎች በተግባር (ስኩዌር፣ ቦውላይን፣ ክሎቭ ሂች)',
        topicEn: 'Knots & Lashing Lab',
        topicAm: 'የገመድ ቋጠሮ ልምምድ',
        durationLabel: '12 min · Video Guide',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Friend+Class+10+Basic+Knots+Tutorial',
      },
      {
        id: 'vid-friend-club-march',
        titleEn: 'Menorah Pathfinder Club Drill & Youth Fellowship Highlights',
        titleAm: 'የሜኖራ ጎዳና ፈላጊ ክለብ የሰልፍና የኅብረት ቪዲዮ',
        topicEn: 'Club Marching & Ideals',
        topicAm: 'የክለብ ሰልፍ እና መርሆዎች',
        durationLabel: 'Local Club Clip',
        sourceType: 'local',
        url: '/assets/aistudio/video_2026-11-24_07-12-18_96302e62.mp4',
      },
      {
        id: 'vid-friend-song',
        titleEn: 'Official Pathfinder Song & Pledge Memorization',
        titleAm: 'የጎዳና ፈላጊ ይፋዊ መዝሙርና ቃል ኪዳን መለማመጃ',
        topicEn: 'Aim, Motto & Song',
        topicAm: 'ዓላማ፣ መሪ ቃል እና መዝሙር',
        durationLabel: '5 min · Sing-Along',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Oh+We+Are+The+Pathfinders+Strong+Song+Official',
      },
    ],
  },
  {
    classId: 'companion',
    className: 'Companion',
    classNameAm: 'ባልንጀራ',
    ageLabelEn: 'Age 11 · Red',
    ageLabelAm: 'ዕድሜ 11 · ቀይ',
    colorHex: '#DC2626',
    manualTitleEn: 'Pathfinder Achievement Class Manual — Companion',
    manualTitleAm: 'የጎዳና ፈላጊ ባልንጀራ (Companion) ክፍል ይፋዊ መመሪያ',
    pageCount: 62,
    fileSizeLabel: 'Official PDF · 62 Pages',
    highlightsEn: [
      'New Testament Books & Jesus’ Ministry Study',
      '8 Laws of Health (Creation Health) & Alcohol/Tobacco Facts',
      'Fire Building, Camp Safety & 5 Companion Lashings',
      'First Aid Basics & Sabbath Afternoon Ministry',
    ],
    highlightsAm: [
      'የአዲስ ኪዳን መጻሕፍትና የኢየሱስ አገልግሎት ጥናት',
      'ስምንቱ የጤና ሕጎች እና ከጎጂ ልማዶች መራቅ',
      'የካምፕ እሳት አነዳድ፣ ደህንነትና የእንጨት አስተሳሰር (Lashing)',
      'የመጀመሪያ እርዳታ መሠረት እና የሰንበት አገልግሎት',
    ],
    videos: [
      {
        id: 'vid-comp-fire',
        titleEn: 'Companion Campout Fire Building & Outdoor Safety Types',
        titleAm: 'የባልንጀራ ክፍል የካምፕ እሳት አነዳድና ደህንነት',
        topicEn: 'Camp Fire & Safety',
        topicAm: 'የካምፕ እሳት አነዳድ',
        durationLabel: '10 min · Outdoor Demo',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Companion+Fire+Building+Types+Camp+Safety',
      },
      {
        id: 'vid-comp-lashing',
        titleEn: 'Square, Diagonal & Tripod Camp Lashing Techniques',
        titleAm: 'የካምፕ ጠረጴዛና ድንኳን እንጨት አስተሳሰር (Lashing)',
        topicEn: 'Pioneering & Lashing',
        topicAm: 'የካምፕ እንጨት አስተሳሰር',
        durationLabel: '9 min · Tutorial',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Square+Diagonal+Shear+Lashing+Tutorial',
      },
    ],
  },
  {
    classId: 'explorer',
    className: 'Explorer',
    classNameAm: 'መርማሪ',
    ageLabelEn: 'Age 12 · Green',
    ageLabelAm: 'ዕድሜ 12 · አረንጓዴ',
    colorHex: '#15803D',
    manualTitleEn: 'Pathfinder Achievement Class Manual — Explorer',
    manualTitleAm: 'የጎዳና ፈላጊ መርማሪ (Explorer) ክፍል ይፋዊ መመሪያ',
    pageCount: 64,
    fileSizeLabel: 'Official PDF · 64 Pages',
    highlightsEn: [
      'Using a Concordance & Matthew 5–7 Sermon on the Mount',
      'Compass Orienteering, 16-Point Rose & Map Navigation',
      'Astronomy Constellations & Insect/Amphibian Studies',
      'Community Service Project & Christian Citizenship',
    ],
    highlightsAm: [
      'የመጽሐፍ ቅዱስ ኮንኮርዳንስ አጠቃቀምና የተራራው ስብከት (ማቴ 5–7)',
      'ኮምፓስ መምራት፣ 16 አቅጣጫዎች እና የካርታ ንባብ',
      'የከዋክብት ሥርዓት (Astronomy) እና የነፍሳት ጥናት',
      'የማኅበረሰብ አገልግሎት ፕሮጀክት እና ክርስቲያናዊ ዜግነት',
    ],
    videos: [
      {
        id: 'vid-exp-compass',
        titleEn: 'How to Use a Baseplate Compass & Topographic Map (Explorer)',
        titleAm: 'የመርማሪ ክፍል ኮምፓስ እና ካርታ አጠቃቀም ሥልጠና',
        topicEn: 'Orienteering & Compass',
        topicAm: 'ኮምፓስ እና ካርታ',
        durationLabel: '14 min · Field Lesson',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Explorer+How+To+Use+Compass+and+Map+Orienteering',
      },
      {
        id: 'vid-exp-stars',
        titleEn: 'Astronomy & Night Sky Constellations for Pathfinders',
        titleAm: 'የከዋክብት ጥናት እና የምሽት ሰማይ ምልክቶች',
        topicEn: 'Stars & Creation',
        topicAm: 'የከዋክብት ጥናት',
        durationLabel: '11 min · Science Study',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Stars+Astronomy+Honor+Constellations',
      },
    ],
  },
  {
    classId: 'ranger',
    className: 'Ranger',
    classNameAm: 'ተጓዥ',
    ageLabelEn: 'Age 13 · Silver',
    ageLabelAm: 'ዕድሜ 13 · ብር',
    colorHex: '#475569',
    manualTitleEn: 'Pathfinder Achievement Class Manual — Ranger',
    manualTitleAm: 'የጎዳና ፈላጊ ተጓዥ (Ranger) ክፍል ይፋዊ መመሪያ',
    pageCount: 68,
    fileSizeLabel: 'Official PDF · 68 Pages',
    highlightsEn: [
      'Book of Revelation Overview & J.N. Andrews Pioneer Story',
      'Advanced First Aid, Rescue Carries & Bandaging',
      'Reflector Oven Baking, Hike Menu Planning & Backpacking',
      'Semaphore & Morse Code Signaling Techniques',
    ],
    highlightsAm: [
      'የራእይ መጽሐፍ መግቢያ እና የጄ.ኤን. አንድሪውስ ሚሲዮናዊ ታሪክ',
      'ከፍተኛ የመጀመሪያ እርዳታ፣ የአደጋ ጊዜ መሸከሚያና ፋሻ አስተሳሰር',
      'በካምፕ ምድጃ መጋገር፣ የተጓዥ ምግብ ዝግጅትና ቦርሳ አዘገጃጀት',
      'የሴማፎር እና የሞርስ ኮድ ምልክት መለዋወጥ',
    ],
    videos: [
      {
        id: 'vid-ran-firstaid',
        titleEn: 'Ranger First Aid: Splints, Slings & Emergency Rescue Carries',
        titleAm: 'የተጓዥ ክፍል የመጀመሪያ እርዳታና የነፍስ አድን ዘዴዎች',
        topicEn: 'First Aid & Rescue',
        topicAm: 'የመጀመሪያ እርዳታ',
        durationLabel: '15 min · Practical Lab',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+First+Aid+Honor+Bandaging+Splints+Carries',
      },
      {
        id: 'vid-ran-signaling',
        titleEn: 'Semaphore Flags & Morse Code Basics for Ranger Class',
        titleAm: 'የሴማፎር ባንዲራ እና የሞርስ ኮድ ምልክቶች',
        topicEn: 'Trail Signaling',
        topicAm: 'የምልክት ቋንቋ',
        durationLabel: '8 min · Skill Guide',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Semaphore+and+Morse+Code+Tutorial',
      },
    ],
  },
  {
    classId: 'voyager',
    className: 'Voyager',
    classNameAm: 'መንገደኛ',
    ageLabelEn: 'Age 14 · Burgundy',
    ageLabelAm: 'ዕድሜ 14 · ወይን ጠጅ',
    colorHex: '#800020',
    manualTitleEn: 'Pathfinder Achievement Class Manual — Voyager',
    manualTitleAm: 'የጎዳና ፈላጊ መንገደኛ (Voyager) ክፍል ይፋዊ መመሪያ',
    pageCount: 64,
    fileSizeLabel: 'Official PDF · 64 Pages',
    highlightsEn: [
      'Spiritual Gifts, SDA Church Heritage & 1844–1863 Timeline',
      'Highland Expedition Leadership & Wilderness First Aid',
      'Mentoring Junior Friend & Companion Pathfinders',
      'Personal Budgeting, Stewardship & Christian Lifestyle',
    ],
    highlightsAm: [
      'መንፈሳዊ ስጦታዎች እና የአድቬንቲስት ቤተክርስቲያን ታሪክ (1844–1863)',
      'የተራራ ጉዞ አመራር እና የዱር ውስጥ የመጀመሪያ እርዳታ',
      'ታናናሽ የወዳጅና የባልንጀራ አባላትን ማሠልጠን',
      'መጋቢነት፣ የገንዘብ አያያዝ እና ክርስቲያናዊ ሕይወት',
    ],
    videos: [
      {
        id: 'vid-voy-heritage',
        titleEn: 'Adventist Church Heritage Timeline: Pioneers & 1844–1950',
        titleAm: 'የአድቬንቲስት ቤተክርስቲያን እና የወጣቶች አገልግሎት ታሪክ',
        topicEn: 'Adventist Heritage',
        topicAm: 'የቤተክርስቲያን ታሪክ',
        durationLabel: '16 min · History',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Seventh+day+Adventist+Heritage+Pathfinder+Voyager+Class',
      },
      {
        id: 'vid-voy-expedition',
        titleEn: 'Highland Backpacking, Shelter Setup & Unit Mentoring',
        titleAm: 'የተራራ ጉዞ፣ የድንኳን አተካከልና የአሃድ አመራር',
        topicEn: 'Expedition Leadership',
        topicAm: 'የጉዞ አመራር',
        durationLabel: '13 min · Field Training',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Backpacking+Campout+Expedition+Skills',
      },
    ],
  },
  {
    classId: 'guide',
    className: 'Guide',
    classNameAm: 'መሪ',
    ageLabelEn: 'Age 15 · Gold',
    ageLabelAm: 'ዕድሜ 15 · ወርቅ',
    colorHex: '#B45309',
    manualTitleEn: 'Pathfinder Achievement Class Manual — Guide',
    manualTitleAm: 'የጎዳና ፈላጊ መሪ (Guide) ክፍል ይፋዊ መመሪያ',
    pageCount: 66,
    fileSizeLabel: 'Official PDF · 66 Pages',
    highlightsEn: [
      'Three Angels’ Messages, Sanctuary & Personal Evangelism',
      'Pathfinder Drill Commanding & Ceremonial Color Guard',
      'Leading Campouts, Devotionals & Outreach Campaigns',
      'Preparation for Master Guide Leadership Track',
    ],
    highlightsAm: [
      'የሦስቱ መላእክት መልእክት፣ መቅደስና የግል ወንጌል ስርጭት',
      'የጎዳና ፈላጊ ሰልፍ አመራር (Drill Commanding) እና ባንዲራ ሥርዓት',
      'የካምፕ መርሐ ግብሮችን፣ የማለዳ ጥበቃንና አገልግሎትን መምራት',
      'ለማስተር ጋይድ (Master Guide) አመራር መዘጋጀት',
    ],
    videos: [
      {
        id: 'vid-guide-drill',
        titleEn: 'Pathfinder Color Guard, Flag Ceremony & Drill Commanding',
        titleAm: 'የመሪ ክፍል የሰንደቅ ዓላማ ሥርዓት እና የሰልፍ አመራር',
        topicEn: 'Drill & Color Guard',
        topicAm: 'የሰልፍ አመራር',
        durationLabel: '12 min · Leadership',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Drill+and+Marching+Color+Guard+Commands',
      },
      {
        id: 'vid-guide-witness',
        titleEn: 'Youth Witnessing, Sabbath Outreach & Master Guide Prep',
        titleAm: 'የወጣቶች ወንጌል ምስክርነት እና የማስተር ጋይድ ዝግጅት',
        topicEn: 'Witnessing & Master Guide',
        topicAm: 'ወንጌል ምስክርነት',
        durationLabel: '11 min · Ministry',
        sourceType: 'external',
        url: 'https://www.youtube.com/results?search_query=Pathfinder+Guide+Class+Master+Guide+Leadership+Training',
      },
    ],
  },
];

export function getClassManualById(
  classIdOrName: string,
): ClassManualResource | undefined {
  const norm = classIdOrName.trim().toLowerCase();
  return PATHFINDER_CLASS_MANUALS.find(
    (item) => item.classId === norm || item.className.toLowerCase() === norm,
  );
}
