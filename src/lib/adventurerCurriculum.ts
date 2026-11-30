export type AdventurerClassId =
  | 'Little Lamb'
  | 'Eager Beaver'
  | 'Busy Bee'
  | 'Sunbeam'
  | 'Builder'
  | 'Helping Hand';

export interface AdventurerClassInfo {
  id: AdventurerClassId;
  nameEn: string;
  nameAm: string;
  ageLabelEn: string;
  ageLabelAm: string;
  gradeEn: string;
  gradeAm: string;
  suggestedAge: number;
  colorHex: string;
  accentBg: string;
  badgeTypeEn: string;
  badgeTypeAm: string;
  descriptionEn: string;
  descriptionAm: string;
  highlightsEn: string[];
  highlightsAm: string[];
}

export const ADVENTURER_CLASSES: AdventurerClassInfo[] = [
  {
    id: 'Little Lamb',
    nameEn: 'Little Lamb',
    nameAm: 'ትንሹ በግ (Little Lamb)',
    ageLabelEn: 'Age 4',
    ageLabelAm: '4 ዓመት',
    gradeEn: 'Pre-K',
    gradeAm: 'ቅድመ-መዋዕለ ሕፃናት',
    suggestedAge: 4,
    colorHex: '#0284C7',
    accentBg: '#E0F2FE',
    badgeTypeEn: 'Little Lamb Chips',
    badgeTypeAm: 'የትንሹ በግ ቺፖች',
    descriptionEn:
      'Welcomes our youngest four-year-olds to know Jesus as their Good Shepherd through songs, story circles, family hugs, and joyful Sabbath crafts.',
    descriptionAm:
      'የ4 ዓመት ሕፃናት ኢየሱስን እንደ መልካም እረኛቸው በመዝሙር፣ በታሪክ፣ በቤተሰብ ፍቅርና በቀላል የእጅ ሥራ እንዲያውቁ የሚያግዝ ደረጃ።',
    highlightsEn: [
      'Earns colorful Little Lamb Activity Chips',
      'Learns Bible stories of Creation and Jesus blessing children',
      'Practices sharing, praying at bedtime, and helping parents',
    ],
    highlightsAm: [
      'ደማቅ የትንሹ በግ ቺፖችን (Chips) ያገኛሉ',
      'የፍጥረትንና ኢየሱስ ሕፃናትን የባረከበትን ታሪክ ይማራሉ',
      'መጋራትን፣ መጸለይንና ወላጆችን መርዳትን ይለማመዳሉ',
    ],
  },
  {
    id: 'Eager Beaver',
    nameEn: 'Eager Beaver',
    nameAm: 'ንቁ ቢቨር (Eager Beaver)',
    ageLabelEn: 'Age 5',
    ageLabelAm: '5 ዓመት',
    gradeEn: 'Kindergarten',
    gradeAm: 'ኪንደርጋርተን (KG)',
    suggestedAge: 5,
    colorHex: '#0D9488',
    accentBg: '#CCFBF1',
    badgeTypeEn: 'Eager Beaver Chips',
    badgeTypeAm: 'የንቁ ቢቨር ቺፖች',
    descriptionEn:
      'Encourages curious kindergarteners to build joyful habits in prayer, nature discovery, teamwork at home, and gentle kindness.',
    descriptionAm:
      'የ5 ዓመት ሕፃናት በጸሎት፣ ተፈጥሮን በመመልከት፣ በቤት ውስጥ በትብብርና በደግነት እንዲያድጉ የሚያበረታታ ደረጃ።',
    highlightsEn: [
      'Earns hands-on Eager Beaver Chips',
      'Discovers animals, seeds, and sunshine as God’s gifts',
      'Learns the Adventurer Pledge and helpful family routines',
    ],
    highlightsAm: [
      'የተግባር የንቁ ቢቨር ቺፖችን ያገኛሉ',
      'እንስሳትን፣ ዘሮችንና ፀሐይን የእግዚአብሔር ስጦታ አድርገው ይማራሉ',
      'የአድቬንቸረር ቃል ኪዳንንና የቤተሰብ ሥርዓትን ይለማመዳሉ',
    ],
  },
  {
    id: 'Busy Bee',
    nameEn: 'Busy Bee',
    nameAm: 'ታታሪ ንብ (Busy Bee)',
    ageLabelEn: 'Age 6',
    ageLabelAm: '6 ዓመት',
    gradeEn: '1st Grade',
    gradeAm: '1ኛ ክፍል',
    suggestedAge: 6,
    colorHex: '#D97706',
    accentBg: '#FEF3C7',
    badgeTypeEn: 'Busy Bee Stars & Awards',
    badgeTypeAm: 'የታታሪ ንብ ኮከቦችና ባጆች',
    descriptionEn:
      'Invites first graders into the full Adventurer uniform, teaching them to work happily like busy bees for Jesus, family, and friends.',
    descriptionAm:
      'የ1ኛ ክፍል ልጆች ሙሉ የአድቬንቸረር ዩኒፎርም በመልበስ እንደ ታታሪ ንብ ለኢየሱስ፣ ለቤተሰብና ለጓደኞቻቸው በደስታ እንዲሠሩ ያዘጋጃል።',
    highlightsEn: [
      'Receives the Burgundy Adventurer Scarf & Busy Bee Pin',
      'Earns triangular awards like Friend of Animals & Safety',
      'Participates in Sabbath family worship and craft circles',
    ],
    highlightsAm: [
      'የወይን ጠጅ ስካርፍና የታታሪ ንብ ማዕረግ ይቀበላሉ',
      'ባለሦስት ማዕዘን ባጆችን (የእንስሳት ወዳጅ፣ ደህንነት) ያገኛሉ',
      'በሰንበት የቤተሰብ አምልኮና በእደ ጥበብ ይሳተፋሉ',
    ],
  },
  {
    id: 'Sunbeam',
    nameEn: 'Sunbeam',
    nameAm: 'የፀሐይ ጨረር (Sunbeam)',
    ageLabelEn: 'Age 7',
    ageLabelAm: '7 ዓመት',
    gradeEn: '2nd Grade',
    gradeAm: '2ኛ ክፍል',
    suggestedAge: 7,
    colorHex: '#EA580C',
    accentBg: '#FFEDD5',
    badgeTypeEn: 'Sunbeam Stars & Awards',
    badgeTypeAm: 'የፀሐይ ጨረር ኮከቦችና ባጆች',
    descriptionEn:
      'Helps seven-year-olds shine bright with courtesy, gratitude, healthy food choices, and Bible memory verses.',
    descriptionAm:
      'የ7 ዓመት ልጆች በጨዋነት፣ በምስጋና፣ በጤናማ አመጋገብና በመጽሐፍ ቅዱስ ጥቅሶች እንደ ፀሐይ ጨረር እንዲያበሩ ይረዳል።',
    highlightsEn: [
      'Practices Courtesy, Friend of Jesus, and Health Specialist awards',
      'Learns Bible heroes like Samuel and young Miriam',
      'Serves neighbors with cheerful smiles and handmade cards',
    ],
    highlightsAm: [
      'ጨዋነት፣ የኢየሱስ ወዳጅና የጤና ባጆችን ይለማመዳሉ',
      'የሳሙኤልንና የማርያምን የልጅነት የመጽሐፍ ቅዱስ ታሪክ ይማራሉ',
      'ለጎረቤቶች በፈገግታና በእጅ በተሠሩ ካርዶች ያገለግላሉ',
    ],
  },
  {
    id: 'Builder',
    nameEn: 'Builder',
    nameAm: 'ገንቢ (Builder)',
    ageLabelEn: 'Age 8',
    ageLabelAm: '8 ዓመት',
    gradeEn: '3rd Grade',
    gradeAm: '3ኛ ክፍል',
    suggestedAge: 8,
    colorHex: '#2563EB',
    accentBg: '#DBEAFE',
    badgeTypeEn: 'Builder Stars & Awards',
    badgeTypeAm: 'የገንቢ ኮከቦችና ባጆች',
    descriptionEn:
      'Equips third graders to build strong Christian character, honest friendships, basic knots, outdoor skills, and home responsibility.',
    descriptionAm:
      'የ3ኛ ክፍል ልጆች ጠንካራ ክርስቲያናዊ ባሕርይ፣ ታማኝ ጓደኝነት፣ የገመድ አስተሳሰርና የቤት ውስጥ ኃላፊነት እንዲገነቡ ያዘጋጃል።',
    highlightsEn: [
      'Builds skills in Wise Steward, Reporter, and Beginning Knots',
      'Explores God’s nature trails in Durame highlands',
      'Memorizes all 10 points of the Adventurer Law with confidence',
    ],
    highlightsAm: [
      'ብልህ መጋቢ፣ ጋዜጠኛና መሠረታዊ የገመድ ባጆችን ይሠራሉ',
      'በዱራሜ ተፈጥሮ ውስጥ የእግዚአብሔርን ፍጥረት ይጎበኛሉ',
      'አሥሩን የአድቬንቸረር ሕግጋት በልበ ሙሉነት ይሸመድዳሉ',
    ],
  },
  {
    id: 'Helping Hand',
    nameEn: 'Helping Hand',
    nameAm: 'ረዳት እጅ (Helping Hand)',
    ageLabelEn: 'Age 9',
    ageLabelAm: '9 ዓመት',
    gradeEn: '4th Grade',
    gradeAm: '4ኛ ክፍል',
    suggestedAge: 9,
    colorHex: '#800020',
    accentBg: '#FCE7F3',
    badgeTypeEn: 'Helping Hand Stars & Bridge to Pathfinder',
    badgeTypeAm: 'የረዳት እጅ ኮከቦችና ወደ ጎዳና ፈላጊ መሸጋገሪያ',
    descriptionEn:
      'Prepares our nine-year-old leaders to serve church and community with helping hands while getting ready for Friend class in Pathfinders.',
    descriptionAm:
      'የ9 ዓመት ታዳጊዎች በረዳት እጆቻቸው ቤተክርስቲያንንና ማኅበረሰቡን እያገለገሉ ወደ ጎዳና ፈላጊ (Friend) ክፍል እንዲሸጋገሩ ያዘጋጃል።',
    highlightsEn: [
      'Leads younger Little Lamb & Busy Bee buddies in club worship',
      'Earns Caring Friend, Country Fun, and Environmentalist awards',
      'Completes bridge activities to enter Pathfinder Friend class at age 10',
    ],
    highlightsAm: [
      'ታናናሽ ሕፃናትን በአምልኮና በጨዋታ በመምራት ምሳሌ ይሆናሉ',
      'ተንከባካቢ ወዳጅና የአካባቢ ጥበቃ ባጆችን ያገኛሉ',
      'በ10 ዓመት ወደ ጎዳና ፈላጊ ጓደኛ ክፍል ለመግባት ይዘጋጃሉ',
    ],
  },
];

export const ADVENTURER_IDEALS = {
  mottoEn: 'Because Jesus loves me, I will always do my best.',
  mottoAm: 'ኢየሱስ ስለሚወደኝ ሁልጊዜ ምርጡን አደርጋለሁ።',
  pledgeEn: 'Because Jesus loves me, I will always do my best.',
  pledgeAm: 'ኢየሱስ ስለሚወደኝ ሁልጊዜ ምርጡን አደርጋለሁ።',
  lawIntroEn: 'Jesus can help me to:',
  lawIntroAm: 'ኢየሱስ እኔን ሊረዳኝ ይችላል፦',
  lawPoints: [
    { en: 'Be obedient', am: 'ታዛዥ እንድሆን' },
    { en: 'Be pure', am: 'ንጹሕ እንድሆን' },
    { en: 'Be true', am: 'እውነተኛ እንድሆን' },
    { en: 'Be kind', am: 'ደግ እንድሆን' },
    { en: 'Be respectful', am: 'አክባሪ እንድሆን' },
    { en: 'Be attentive', am: 'ትኩረት ሰጪ እንድሆን' },
    { en: 'Be helpful', am: 'ረዳት እንድሆን' },
    { en: 'Be cheerful', am: 'ደስተኛ እንድሆን' },
    { en: 'Be thoughtful', am: 'አሳቢ እንድሆን' },
    { en: 'Be reverent', am: 'ፈሪሃ እግዚአብሔር ያለኝ እንድሆን' },
  ],
};

export interface AdventurerAwardGroup {
  id: 'chips' | 'stars' | 'awards';
  titleEn: string;
  titleAm: string;
  subtitleEn: string;
  subtitleAm: string;
  itemsEn: string[];
  itemsAm: string[];
}

export const ADVENTURER_AWARD_GROUPS: AdventurerAwardGroup[] = [
  {
    id: 'chips',
    titleEn: 'Little Lamb & Eager Beaver Chips',
    titleAm: 'የትንሹ በግ እና ንቁ ቢቨር ቺፖች',
    subtitleEn: 'Playful activity chips for ages 4–5 celebrating early Bible, home, and nature discoveries.',
    subtitleAm: 'ዕድሜያቸው 4–5 ለሆኑ ሕፃናት የመጽሐፍ ቅዱስ፣ የቤተሰብና የተፈጥሮ ግኝቶችን የሚያበረታቱ ቺፖች።',
    itemsEn: [
      'Woolly Lamb',
      'Alphabet Fun',
      'God’s World',
      'Helpful Hands',
      'Healthy Me',
      'Crayon Box',
    ],
    itemsAm: [
      'ትንሹ በግ',
      'ፊደልና ንባብ',
      'የእግዚአብሔር ዓለም',
      'ረዳት እጆች',
      'ጤናማው እኔ',
      'የሥዕል ደስታ',
    ],
  },
  {
    id: 'stars',
    titleEn: 'Progressive Class Stars & Track Pins',
    titleAm: 'የተከታታይ ክፍል ኮከቦችና ማዕረጎች',
    subtitleEn: 'Earned at yearly Investiture across My God, My Self, My Family, and My World tracks.',
    subtitleAm: 'በየዓመቱ በእኔና እግዚአብሔር፣ በእኔና ራሴ፣ በቤተሰቤና በዓለሜ መስፈርቶች የሚሰጡ ኮከቦች።',
    itemsEn: [
      'Busy Bee Blue & Gold Track',
      'Sunbeam Bright Light Track',
      'Builder Foundation Track',
      'Helping Hand Service Track',
      'Bible Memory Star',
      'Family Network Star',
    ],
    itemsAm: [
      'የታታሪ ንብ ኮከብ',
      'የፀሐይ ጨረር ኮከብ',
      'የገንቢ መሠረት ኮከብ',
      'የረዳት እጅ አገልግሎት ኮከብ',
      'የመጽሐፍ ቅዱስ ጥቅስ ኮከብ',
      'የቤተሰብ ኔትወርክ ኮከብ',
    ],
  },
  {
    id: 'awards',
    titleEn: 'Triangular Adventurer Award Patches',
    titleAm: 'ባለሦስት ማዕዘን የአድቬንቸረር የክህሎት ባጆች',
    subtitleEn: 'Burgundy-bordered triangular sash awards earned through fun crafts, songs, and outdoor discovery.',
    subtitleAm: 'በወይን ጠጅ ጠርዝ የተጌጡ ባለሦስት ማዕዘን የክህሎት ባጆች — በእደ ጥበብ፣ በመዝሙርና በተፈጥሮ ጉዞ የሚገኙ።',
    itemsEn: [
      'Friend of Jesus',
      'Friend of Animals',
      'Trees & Leaves',
      'Music Maker',
      'Wise Steward',
      'Safety Specialist',
      'Caring Friend',
      'Bible I & II',
    ],
    itemsAm: [
      'የኢየሱስ ወዳጅ',
      'የእንስሳት ወዳጅ',
      'ዛፎችና ቅጠሎች',
      'የመዝሙር ወዳጅ',
      'ብልህ መጋቢ',
      'የደህንነት ባለሙያ',
      'ተንከባካቢ ወዳጅ',
      'መጽሐፍ ቅዱስ I እና II',
    ],
  },
];

export interface MelodyNote {
  freq: number; // Hz (0 for rest)
  beats: number;
}

export interface ChildrenSpiritualSong {
  id: string;
  titleEn: string;
  titleAm: string;
  themeEn: string;
  themeAm: string;
  tempoBpm: number;
  lyricsEn: string[];
  lyricsAm: string[];
  notes: MelodyNote[];
}

// Gentle cheerful children's melodies playable offline via Web Audio API
export const CHILDREN_SPIRITUAL_SONGS: ChildrenSpiritualSong[] = [
  {
    id: 'jesus-loves-me',
    titleEn: 'Jesus Loves Me, This I Know',
    titleAm: 'ኢየሱስ ይወደኛል (ይህን አውቃለሁ)',
    themeEn: 'God’s Love · Motto Song',
    themeAm: 'የእግዚአብሔር ፍቅር · የክለብ መዝሙር',
    tempoBpm: 112,
    lyricsEn: [
      'Jesus loves me! This I know, for the Bible tells me so.',
      'Little ones to Him belong; they are weak, but He is strong.',
      'Yes, Jesus loves me! Yes, Jesus loves me!',
      'Yes, Jesus loves me! The Bible tells me so.',
    ],
    lyricsAm: [
      'ኢየሱስ ይወደኛል፣ ቅዱስ መጽሐፍ ይነግረኛል፤',
      'ሕፃናት የርሱ ናቸው፣ እኛ ደካማ እርሱ ብርቱ ነው።',
      'አዎ ኢየሱስ ይወደኛል! አዎ ኢየሱስ ይወደኛል!',
      'አዎ ኢየሱስ ይወደኛል፣ መጽሐፉ ይነግረኛል።',
    ],
    notes: [
      { freq: 392, beats: 1 }, // G4
      { freq: 329.63, beats: 1 }, // E4
      { freq: 329.63, beats: 1 }, // E4
      { freq: 293.66, beats: 1 }, // D4
      { freq: 329.63, beats: 1 }, // E4
      { freq: 392, beats: 1 }, // G4
      { freq: 392, beats: 2 }, // G4
      { freq: 440, beats: 1 }, // A4
      { freq: 440, beats: 1 }, // A4
      { freq: 523.25, beats: 1 }, // C5
      { freq: 440, beats: 1 }, // A4
      { freq: 440, beats: 1 }, // A4
      { freq: 392, beats: 3 }, // G4
      { freq: 392, beats: 1 }, // G4
      { freq: 329.63, beats: 1 }, // E4
      { freq: 261.63, beats: 1 }, // C4
      { freq: 293.66, beats: 1 }, // D4
      { freq: 329.63, beats: 2 }, // E4
      { freq: 293.66, beats: 1 }, // D4
      { freq: 261.63, beats: 3 }, // C4
    ],
  },
  {
    id: 'this-little-light',
    titleEn: 'This Little Light of Mine',
    titleAm: 'ይህች ትንሽ ብርሃኔ (ታበራለች)',
    themeEn: 'Menorah Light & Witness',
    themeAm: 'የሜኖራ ብርሃንና ምስክርነት',
    tempoBpm: 120,
    lyricsEn: [
      'This little light of mine, I’m gonna let it shine!',
      'Everywhere I go, I’m gonna let it shine!',
      'Jesus gave it to me, I’m gonna let it shine!',
      'Let it shine, let it shine, let it shine!',
    ],
    lyricsAm: [
      'ይህች ትንሽ ብርሃኔ፣ ሁልጊዜ ታበራለች!',
      'በምሄድበት ሁሉ፣ ብርሃኔ ታበራለች!',
      'ኢየሱስ የሰጠኝ ናት፣ ሁልጊዜ ታበራለች!',
      'ታበራለች፣ ታበራለች፣ ሁልጊዜ ታበራለች!',
    ],
    notes: [
      { freq: 261.63, beats: 0.75 },
      { freq: 293.66, beats: 0.75 },
      { freq: 329.63, beats: 1 },
      { freq: 329.63, beats: 1 },
      { freq: 329.63, beats: 1.5 },
      { freq: 293.66, beats: 0.75 },
      { freq: 261.63, beats: 0.75 },
      { freq: 329.63, beats: 1 },
      { freq: 392, beats: 1 },
      { freq: 440, beats: 2 },
      { freq: 392, beats: 1 },
      { freq: 329.63, beats: 1 },
      { freq: 293.66, beats: 1 },
      { freq: 261.63, beats: 2 },
    ],
  },
  {
    id: 'jesus-loves-children',
    titleEn: 'Jesus Loves the Little Children',
    titleAm: 'ኢየሱስ የዓለምን ሕፃናት ሁሉ ይወዳል',
    themeEn: 'Kindness & Global Family',
    themeAm: 'ፍቅርና የዓለም ቤተሰብነት',
    tempoBpm: 108,
    lyricsEn: [
      'Jesus loves the little children, all the children of the world.',
      'Every color, every land, held safely in His hand;',
      'Jesus loves the little children of the world.',
    ],
    lyricsAm: [
      'ኢየሱስ ሕፃናትን ይወዳል፣ የዓለምን ልጆች ሁሉ፤',
      'በእርሱ እጅ የተያዙ፣ ሁሉም በፍቅሩ የከበሩ፤',
      'ኢየሱስ የዓለምን ሕፃናት ይወዳል።',
    ],
    notes: [
      { freq: 329.63, beats: 1 },
      { freq: 349.23, beats: 1 },
      { freq: 392, beats: 1.5 },
      { freq: 329.63, beats: 0.5 },
      { freq: 293.66, beats: 1 },
      { freq: 261.63, beats: 1 },
      { freq: 293.66, beats: 2 },
      { freq: 293.66, beats: 1 },
      { freq: 329.63, beats: 1 },
      { freq: 349.23, beats: 1.5 },
      { freq: 329.63, beats: 0.5 },
      { freq: 293.66, beats: 1 },
      { freq: 392, beats: 1 },
      { freq: 329.63, beats: 2 },
    ],
  },
  {
    id: 'b-i-b-l-e',
    titleEn: 'The B-I-B-L-E',
    titleAm: 'ቅዱስ መጽሐፍ — የእግዚአብሔር ቃል',
    themeEn: 'Scripture Discovery',
    themeAm: 'የመጽሐፍ ቅዱስ ጥናት',
    tempoBpm: 118,
    lyricsEn: [
      'The B-I-B-L-E, yes that’s the book for me!',
      'I stand alone on the Word of God — the B-I-B-L-E!',
    ],
    lyricsAm: [
      'ቅዱስ መጽሐፍ ነው፣ የእኔ መመሪያዬ!',
      'በእግዚአብሔር ቃል ላይ እቆማለሁ — በቅዱስ መጽሐፍ ላይ!',
    ],
    notes: [
      { freq: 261.63, beats: 0.75 },
      { freq: 329.63, beats: 0.75 },
      { freq: 392, beats: 1 },
      { freq: 392, beats: 1 },
      { freq: 440, beats: 1 },
      { freq: 392, beats: 2 },
      { freq: 349.23, beats: 1 },
      { freq: 329.63, beats: 1 },
      { freq: 293.66, beats: 1 },
      { freq: 261.63, beats: 2 },
    ],
  },
];

export interface ChildrenBibleStory {
  id: string;
  titleEn: string;
  titleAm: string;
  scriptureRef: string;
  durationLabel: string;
  coverImage: string;
  summaryEn: string;
  summaryAm: string;
  takeawayEn: string;
  takeawayAm: string;
  scenes: {
    stepEn: string;
    stepAm: string;
  }[];
}

export const CHILDREN_BIBLE_STORIES: ChildrenBibleStory[] = [
  {
    id: 'good-shepherd',
    titleEn: 'Jesus Blesses the Little Children',
    titleAm: 'ኢየሱስ ሕፃናትን እንደባረከ',
    scriptureRef: 'Mark 10:13–16',
    durationLabel: '3 min story',
    coverImage: '/assets/adventurers/adventurer_hero.jpg',
    summaryEn:
      'Parents brought their small boys and girls to meet Jesus. Jesus smiled, welcomed every child into His arms, and blessed them joyfully.',
    summaryAm:
      'ወላጆች ትናንሽ ልጆቻቸውን ወደ ኢየሱስ አመጡ። ኢየሱስም በደስታ ተቀበላቸው፣ አቀፋቸውና ባረካቸው።',
    takeawayEn: 'Just like our motto says: Jesus loves me very much!',
    takeawayAm: 'ልክ መሪ ቃላችን እንደሚለው፡ ኢየሱስ እኔን በጣም ይወደኛል!',
    scenes: [
      {
        stepEn: '1. Moms and dads walk eagerly through the sunny village to see Jesus.',
        stepAm: '1. እናቶችና አባቶች ልጆቻቸውን ይዘው ወደ ኢየሱስ በደስታ ሄዱ።',
      },
      {
        stepEn: '2. Jesus says: “Let the little children come to Me, and do not stop them!”',
        stepAm: '2. ኢየሱስ «ሕፃናት ወደ እኔ ይምጡ አትከልክሏቸው» አለ።',
      },
      {
        stepEn: '3. Every child smiles knowing they are treasured by their Heavenly Father.',
        stepAm: '3. እያንዳንዱ ልጅ በሰማይ አባቱ የተወደደ መሆኑን አወቀ።',
      },
    ],
  },
  {
    id: 'creation-wonder',
    titleEn: 'God Made Trees, Birds & Sunbeams',
    titleAm: 'እግዚአብሔር የፈጠራቸው ዛፎች፣ ወፎችና ፀሐይ',
    scriptureRef: 'Genesis 1:1–31',
    durationLabel: '4 min nature walk',
    coverImage: '/assets/adventurers/adventurer_family_camp.jpg',
    summaryEn:
      'From bright morning sunbeams to colorful highland birds and tall acacia trees, everything in nature reminds Adventurers of our Creator.',
    summaryAm:
      'ከማለዳዋ የፀሐይ ጨረር እስከ ውብ ወፎችና ዛፎች ድረስ በተፈጥሮ ያለው ሁሉ ስለ ፈጣሪያችን ይናገራል።',
    takeawayEn: 'Care gently for animals, plants, and our Durame community.',
    takeawayAm: 'እንስሳትን፣ ዕፅዋትንና አካባቢያችንን በጥንቃቄ እንንከባከባለን።',
    scenes: [
      {
        stepEn: '1. Day 1–3: Light shines bright, oceans gather, and green leaves sprout.',
        stepAm: '1. ቀን 1–3፡ ብርሃን በራ፣ ውኆች ተሰበሰቡ፣ ለምለም ዕፅዋት በቀሉ።',
      },
      {
        stepEn: '2. Day 4–6: Sun, moon, playful animals, and Adam & Eve rejoice together.',
        stepAm: '2. ቀን 4–6፡ ፀሐይና ጨረቃ፣ እንስሳትና የሰው ልጅ በደስታ ተፈጠሩ።',
      },
      {
        stepEn: '3. Day 7: God blesses the happy Sabbath day of rest and worship.',
        stepAm: '3. ቀን 7፡ እግዚአብሔር የተባረከውን የሰንበት ቀን ለእረፍትና ለአምልኮ ሰጠ።',
      },
    ],
  },
  {
    id: 'samuel-listens',
    titleEn: 'Little Samuel Says “Here I Am!”',
    titleAm: 'ትንሹ ሳሙኤል «እነሆኝ» አለ',
    scriptureRef: '1 Samuel 3:1–10',
    durationLabel: '3 min story',
    coverImage: '/assets/adventurers/adventurer_investiture.jpg',
    summaryEn:
      'Even as a young child serving in the sanctuary, Samuel listened attentively and obeyed quickly when God called his name.',
    summaryAm:
      'ሳሙኤል ገና ትንሽ ልጅ ሳለ በቤተ መቅደስ በማገልገል እግዚአብሔር ሲጠራው «እነሆኝ» ብሎ በትኩረት ታዘዘ።',
    takeawayEn: 'Adventurers practice being attentive, reverent, and helpful.',
    takeawayAm: 'አድቬንቸረሮች ትኩረት ሰጪ፣ አክባሪና ረዳት መሆንን ይማራሉ።',
    scenes: [
      {
        stepEn: '1. Samuel helps keep the golden sanctuary lamp burning brightly.',
        stepAm: '1. ሳሙኤል የቤተ መቅደሱ መብራት እንዲበራ በታማኝነት ያገለግል ነበር።',
      },
      {
        stepEn: '2. Hearing his name in the quiet night, Samuel runs respectfully to Eli.',
        stepAm: '2. በሌሊት ስሙን ሲሰማ በትህትና ወደ ኤሊ ሮጠ።',
      },
      {
        stepEn: '3. Samuel prays, “Speak, Lord, for Your servant is listening.”',
        stepAm: '3. «ባሪያህ ይሰማልና ተናገር» ብሎ ለእግዚአብሔር መለሰ።',
      },
    ],
  },
];

export function suggestAdventurerClassForAge(age: number): AdventurerClassId {
  if (age <= 4) return 'Little Lamb';
  if (age === 5) return 'Eager Beaver';
  if (age === 6) return 'Busy Bee';
  if (age === 7) return 'Sunbeam';
  if (age === 8) return 'Builder';
  return 'Helping Hand';
}

export function getAdventurerClassInfo(
  className?: string | null,
): AdventurerClassInfo | null {
  if (!className) return null;
  return (
    ADVENTURER_CLASSES.find(
      (c) => c.id.toLowerCase() === className.toLowerCase(),
    ) || null
  );
}
