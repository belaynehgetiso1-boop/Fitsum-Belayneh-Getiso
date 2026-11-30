export type ResourceCategory = 'manuals' | 'songbooks' | 'study-guides';
export type ResourceLanguageEdition = 'en' | 'am' | 'bilingual';

export interface ResourceSectionBlock {
  headingEn: string;
  headingAm: string;
  bodyEn: string;
  bodyAm: string;
}

export interface PathfinderDownloadItem {
  id: string;
  category: ResourceCategory;
  code: string;
  titleEn: string;
  titleAm: string;
  subtitleEn: string;
  subtitleAm: string;
  targetClassEn: string;
  targetClassAm: string;
  pagesLabel: string;
  editionNoteEn: string;
  editionNoteAm: string;
  sections: ResourceSectionBlock[];
}

export const PATHFINDER_DOWNLOADS: PathfinderDownloadItem[] = [
  {
    id: 'pf-handbook-progressive',
    category: 'manuals',
    code: 'MAN-01',
    titleEn: 'Menorah Pathfinder Progressive Classes Manual (Friend – Guide)',
    titleAm: 'የሜኖራ ጎዳና ፈላጊ ተከታታይ ክፍሎች መመሪያ (ከወዳጅ እስከ መሪ)',
    subtitleEn:
      'Complete club manual covering uniform standards, Friend through Guide class milestones, pledge, law, and investiture preparation.',
    subtitleAm:
      'የዩኒፎርም መመሪያ፣ ከወዳጅ እስከ መሪ ያሉ የክፍል መስፈርቶችን፣ ቃል ኪዳንን፣ ሕግንና የምርቃት ዝግጅትን የያዘ ሙሉ መጽሐፍ።',
    targetClassEn: 'Friend · Companion · Explorer · Ranger · Voyager · Guide',
    targetClassAm: 'ወዳጅ · ባልንጀራ · መርማሪ · ተጓዥ · መንገደኛ · መሪ',
    pagesLabel: '48 Pages · Print-Ready',
    editionNoteEn: 'English + Amharic Official Club Edition',
    editionNoteAm: 'የእንግሊዝኛ እና የአማርኛ ይፋዊ እትም',
    sections: [
      {
        headingEn: '1. Pathfinder Aim, Motto, Pledge & Law',
        headingAm: '1. የጎዳና ፈላጊ ዓላማ፣ መሪ ቃል፣ ቃል ኪዳንና ሕግ',
        bodyEn:
          'Aim: The Advent Message to all the world in my generation.\nMotto: The love of Christ constrains me.\nPledge: By the grace of God, I will be pure, and kind, and true. I will keep the Pathfinder Law. I will be a servant of God and a friend to man.\nLaw: Keep the Morning Watch, Do my honest part, Care for my body, Keep a level eye, Be courteous and obedient, Walk softly in the sanctuary, Keep a song in my heart, Go on God’s errands.',
        bodyAm:
          'ዓላማ፡ የምጽዓቱን መልእክት በትውልዴ ለዓለም ሁሉ ማድረስ።\nመሪ ቃል፡ የክርስቶስ ፍቅር ግድ ይለኛል።\nቃል ኪዳን፡ በእግዚአብሔር ጸጋ ንጹሕ፣ ደግና እውነተኛ እሆናለሁ፤ የጎዳና ፈላጊ ሕግን እጠብቃለሁ፤ የእግዚአብሔር አገልጋይና የሰው ወዳጅ እሆናለሁ።\nሕግ፡ የማለዳ ጥበቃን ማክበር፣ ድርሻዬን በታማኝነት መወጣት፣ ሰውነቴን መጠበቅ፣ ቀጥተኛ እይታ መያዝ፣ ትሑትና ታዛዥ መሆን፣ በመቅደስ በጥንቃቄ መመላለስ፣ በልቤ መዝሙር መያዝ፣ በእግዚአብሔር መልእክት መሄድ።',
      },
      {
        headingEn: '2. Progressive Class Roadmap (Ages 10–15)',
        headingAm: '2. የተከታታይ ክፍሎች መርሐ ግብር (ዕድሜ 10–15)',
        bodyEn:
          'Friend (10) — Blue: Bible foundations, nature care, first campout.\nCompanion (11) — Red: Rescue basics, Sabbath leadership, fire & shelter.\nExplorer (12) — Green: Compass navigation, astronomy, peer service.\nRanger (13) — Silver: Balanced camp cooking, unit drill, temperance.\nVoyager (14) — Burgundy: Highland expedition, mentoring younger units.\nGuide (15) — Gold: Sabbath outreach coordination and Master Guide track.',
        bodyAm:
          'ወዳጅ (10) — ሰማያዊ፡ የመጽሐፍ ቅዱስ መሠረት፣ ተፈጥሮ ጥበቃ፣ የመጀመሪያ ካምፕ።\nባልንጀራ (11) — ቀይ፡ የነፍስ አድን መሠረት፣ የሰንበት አገልግሎት፣ እሳትና ድንኳን።\nመርማሪ (12) — አረንጓዴ፡ ኮምፓስ መምራት፣ ከዋክብት፣ የጓደኞች አገልግሎት።\nተጓዥ (13) — ብር፡ ሚዛናዊ ምግብ ማብሰል፣ የሰልፍ ሥርዓት፣ ልከኝነት።\nመንገደኛ (14) — ወይን ጠጅ፡ የተራራ ጉዞ፣ ታናናሾችን መምራት።\nመሪ (15) — ወርቅ፡ የሰንበት ወንጌል ስርጭትና የማስተር ጋይድ ዝግጅት።',
      },
      {
        headingEn: '3. Uniform, Scarf & Emblem Placement Guide',
        headingAm: '3. የዩኒፎርም፣ የስካርፍ እና የባጆች አቀማመጥ መመሪያ',
        bodyEn:
          'Wear khaki shirt and navy/black trousers or skirt cleanly pressed. Place the World Pathfinder globe on the upper left sleeve, Club Crest (Menorah — Durame SDA) on the right sleeve, and earned class pocket strip neatly centered above the left pocket. Always fold the yellow Pathfinder neckerchief evenly beneath the collar.',
        bodyAm:
          'ንጹሕና የተተኮሰ ካኪ ሸሚዝ እና ጥቁር ወይም ሰማያዊ ሱሪ/ቀሚስ ይልበሱ። የዓለም አቀፍ ጎዳና ፈላጊ ምልክት በግራ እጅጌ፣ የሜኖራ ክለብ ምልክት በቀኝ እጅጌ፣ እንዲሁም የተጠናቀቁ የክፍል ሪባኖች ከግራ ኪስ በላይ ይደረጋሉ። ቢጫው ስካርፍ በሥርዓት ታጥፎ ይታሰራል።',
      },
    ],
  },
  {
    id: 'pf-drill-ceremonies',
    category: 'manuals',
    code: 'MAN-02',
    titleEn: 'Pathfinder Marching Drill, Flag Etiquette & Camp Safety Manual',
    titleAm: 'የጎዳና ፈላጊ ሰልፍ (Drill)፣ የሰንደቅ ዓላማ ሥርዓት እና የካምፕ ደህንነት መመሪያ',
    subtitleEn:
      'Step-by-step unit drill commands, opening flag ceremonies, campfire rules, and emergency hike protocols.',
    subtitleAm:
      'የአሃድ ሰልፍ ትዕዛዞች፣ የሰንደቅ ዓላማ ሥርዓት፣ የካምፕ እሳት ደንቦች እና የእግር ጉዞ የአደጋ ጊዜ ጥንቃቄዎች።',
    targetClassEn: 'All Units & Captains',
    targetClassAm: 'ለሁሉም አሃዶችና አዛዦች',
    pagesLabel: '28 Pages · Field Pocket Guide',
    editionNoteEn: 'English + Amharic Commands',
    editionNoteAm: 'የእንግሊዝኛ እና የአማርኛ ትዕዛዞች',
    sections: [
      {
        headingEn: '1. Core Drill Commands (Bilingual Reference)',
        headingAm: '1. ዋና ዋና የሰልፍ ትዕዛዞች (በሁለት ቋንቋ)',
        bodyEn:
          'Fall In (በመስመር ቁሙ) · Attention (ተጠንቀቅ) · Stand At Ease (እረፍ) · Dress Right, Dress (ወደ ቀኝ አስተካክል) · Right Face (ወደ ቀኝ ዙር) · Left Face (ወደ ግራ ዙር) · About Face (ወደ ኋላ ዙር) · Pathfinder Salute (የጎዳና ፈላጊ ሰላምታ) · Forward March (ወደ ፊት ሂድ) · Club Halt (ክለብ ቁም).',
        bodyAm:
          'በመስመር ቁሙ (Fall In) · ተጠንቀቅ (Attention) · እረፍ (Stand At Ease) · ወደ ቀኝ አስተካክል (Dress Right) · ወደ ቀኝ ዙር (Right Face) · ወደ ግራ ዙር (Left Face) · ወደ ኋላ ዙር (About Face) · የጎዳና ፈላጊ ሰላምታ (Salute) · ወደ ፊት ሂድ (Forward March) · ክለብ ቁም (Club Halt)።',
      },
      {
        headingEn: '2. Hike & Overnight Camp Safety Checklist',
        headingAm: '2. የእግር ጉዞ እና የካምፕ ደህንነት ማረጋገጫ ዝርዝር',
        bodyEn:
          'Always walk with a front point leader and rear sweep counselor. Never leave the trail alone. Carry at least 1.5L drinking water, whistle, personal Bible, flashlight, poncho, and emergency parent contact card. Extinguish campfires with water and stir ashes cold before breaking camp.',
        bodyAm:
          'በእግር ጉዞ ጊዜ ሁልጊዜ ፊት ለፊት መሪና ከኋላ ተቆጣጣሪ አስተማሪ ይኑር። ማንም አባል ብቻውን ከመስመር አይውጣ። ቢያንስ 1.5 ሊትር ውኃ፣ ፊሽካ፣ መጽሐፍ ቅዱስ፣ ባትሪ እና የወላጅ ስልክ ካርድ ይያዙ። ካምፕ ከመነሳቱ በፊት እሳት በውኃ ሙሉ በሙሉ መጥፋቱን ያረጋግጡ።',
      },
    ],
  },
  {
    id: 'pf-heritage-remnant-menorah',
    category: 'manuals',
    code: 'MAN-03',
    titleEn: 'Durame SDA Club Heritage Handbook (Remnant to Menorah)',
    titleAm: 'የዱራሜ ቤተክርስቲያን ጎዳና ፈላጊ ታሪክ መጽሐፍ (ከሬምናንት ወደ ሜኖራ)',
    subtitleEn:
      'Preserving the local history from Kebena 2009 E.C. PAYM training and Remnant (ሬምናንት) founding to Menorah Pathfinder Club.',
    subtitleAm:
      'ከ2009 ዓ.ም የቀበና PAYM ሥልጠናና ከሬምናንት (Remnant) ምሥረታ እስከ ሜኖራ ጎዳና ፈላጊ ክለብ ያለው ታሪካዊ ሰነድ።',
    targetClassEn: 'Club History & New Members',
    targetClassAm: 'የክለብ ታሪክ እና አዲስ አባላት',
    pagesLabel: '22 Pages · Heritage Edition',
    editionNoteEn: 'Updated Remnant / ሬምናንት Edition',
    editionNoteAm: 'የተሻሻለው የሬምናንት / ሜኖራ እትም',
    sections: [
      {
        headingEn: '1. From Remnant (ሬምናንት) in 2009 E.C. to Menorah in 2018 E.C.',
        headingAm: '1. በ2009 ዓ.ም ከሬምናንት እስከ 2018 ዓ.ም ሜኖራ',
        bodyEn:
          'After PAYM leadership training at Kebena SDA Church (Yekatit 12–16, 2009 E.C.), Founding Director Mulugeta Tadiwos launched the Durame club in Miyazya 2009 E.C. Organized as Remnant Pathfinder Club (ሬምናንት ጎዳና ፈላጊ ክለብ), youth presented their first full Sabbath program on Tahsas 4, 2010 E.C. and completed their first hike on Hamle 27, 2010 E.C. On Miyazya 16, 2018 E.C., the club adopted the name Menorah (Golden Lampstand).',
        bodyAm:
          'በየካቲት 12–16፣ 2009 ዓ.ም በቀበና ቤተክርስቲያን ከተሰጠው የPAYM ሥልጠና በኋላ መሥራች ዳይሬክተር ሙሉጌታ ታዲዎስ በሚያዝያ 2009 ዓ.ም ክለቡን በዱራሜ መሠረቱ። ቀደም ሲል «ሬምናንት ጎዳና ፈላጊ ክለብ» (Remnant Pathfinder Club) በመባል ታኅሣሥ 4፣ 2010 ዓ.ም የመጀመሪያውን የሰንበት መርሐ ግብር አቀረበ፤ ሐምሌ 27፣ 2010 ዓ.ም የመጀመሪያውን የእግር ጉዞ አደረገ። ሚያዝያ 16፣ 2018 ዓ.ም «ሜኖራ» (መቅረዝ — ብርሃን) የሚለውን ስያሜ ተቀበለ።',
      },
    ],
  },
  {
    id: 'pf-official-songbook',
    category: 'songbooks',
    code: 'SNG-01',
    titleEn: 'Pathfinder & Adventist Youth Official Bilingual Songbook',
    titleAm: 'የጎዳና ፈላጊ እና የአድቬንቲስት ወጣቶች ይፋዊ መዝሙር መጽሐፍ',
    subtitleEn:
      'Includes the official Pathfinder Song in English & Amharic, Adventist Youth Anthem, campfire choruses, and Adventurer theme song.',
    subtitleAm:
      'የጎዳና ፈላጊ መዝሙር በአማርኛና በእንግሊዝኛ፣ የወጣቶች መዝሙር፣ የካምፕ እሳት መዝሙሮችና የአድቬንቸረርስ መዝሙር።',
    targetClassEn: 'All Pathfinders, Adventurers & Choirs',
    targetClassAm: 'ለሁሉም ጎዳና ፈላጊዎችና አድቬንቸረርስ',
    pagesLabel: '36 Hymns & Songs',
    editionNoteEn: 'Full Sing-Along Lyrics (EN + AM)',
    editionNoteAm: 'ሙሉ ግጥም (በአማርኛና በእንግሊዝኛ)',
    sections: [
      {
        headingEn: '1. The Pathfinder Song (Oh, We Are the Pathfinders Strong)',
        headingAm: '1. የጎዳና ፈላጊ መዝሙር (የእግዚአብሔር ታማኝ ጎዳና ፈላጊዎች ነን)',
        bodyEn:
          'Oh, we are the Pathfinders strong,\nThe servants of God are we.\nFaithful as we march along,\nIn kindness, truth, and purity.\nA message to tell to the world,\nA truth that will set us free:\nKing Jesus the Savior’s coming back\nFor you and me!',
        bodyAm:
          'ጠንካራ ጎዳና ፈላጊዎች ነን፣\nየእግዚአብሔር ታማኝ አገልጋዮች፣\nበእምነት፣ በፍቅር፣ በንጽሕና\nበደስታ የምንጓዝ ነን።\nለዓለም የምናበስረው መልእክት፣\nነጻ የሚያወጣ እውነት አለን፤\nንጉሡ ኢየሱስ አዳኛችን\nሊወስደን ይመጣል በቅርቡ!',
      },
      {
        headingEn: '2. Shining Like the Menorah (Durame Club March)',
        headingAm: '2. እንደ ሜኖራ መቅረዝ እናበራለን (የዱራሜ ክለብ መዝሙር)',
        bodyEn:
          'Seven golden lamps burning bright through the night,\nCarry God’s Word, walk in Jesus’ light.\nFrom Kembata hills to the ends of the earth,\nMenorah Pathfinders proclaim His worth!',
        bodyAm:
          'ሰባቱ የወርቅ መቅረዞች በብርሃን ሲነዱ፣\nየጌታን ቃል ይዘን በብርሃን እንሂድ።\nከከምባታ ተራሮች እስከ ምድር ዳርቻ፣\nየሜኖራ ወጣቶች ወንጌልን እናብራ!',
      },
      {
        headingEn: '3. Adventurer Song (We Are Adventurers)',
        headingAm: '3. የአድቬንቸረርስ መዝሙር (እኛ አድቬንቸረርስ ነን)',
        bodyEn:
          'We are Adventurers, at home, at school, at play;\nWe are Adventurers, we’re learning every day\nTo be honest, kind, and true, to be like Jesus through and through;\nWe are Adventurers!',
        bodyAm:
          'እኛ አድቬንቸረርስ ነን በቤት፣ በትምህርትና በጨዋታ፤\nእኛ አድቬንቸረርስ ነን ሁልጊዜ እንማራለን፣\nታማኝ፣ ደግና እውነተኛ ሆነን ኢየሱስን ለመምሰል፤\nእኛ አድቬንቸረርስ ነን!',
      },
    ],
  },
  {
    id: 'pf-sabbath-campfire-mezmur',
    category: 'songbooks',
    code: 'SNG-02',
    titleEn: 'Campfire & Sabbath Vespers Mezmur Collection',
    titleAm: 'የካምፕ እሳትና የሰንበት መግቢያ መዝሙሮች ስብስብ',
    subtitleEn:
      'Closing Sabbath choruses, scripture memory songs, and fellowship melodies used during Durame hikes and campouts.',
    subtitleAm:
      'በዱራሜ የእግር ጉዞዎችና ካምፖች ወቅት የሚዘመሩ የሰንበት መዝጊያ፣ የቃል ማስታወሻና የኅብረት መዝሙሮች።',
    targetClassEn: 'Fellowship & Vespers',
    targetClassAm: 'ለኅብረትና ለሰንበት መግቢያ',
    pagesLabel: '24 Songs · Camp Edition',
    editionNoteEn: 'EN + AM Parallel Lyrics',
    editionNoteAm: 'በአማርኛና በእንግሊዝኛ',
    sections: [
      {
        headingEn: '1. Thy Word Is a Lamp Unto My Feet (Psalm 119:105)',
        headingAm: '1. ሕግህ ለእግሬ መብራት ለመንገዴም ብርሃን ነው (መዝ. 119:105)',
        bodyEn:
          'Thy Word is a lamp unto my feet and a light unto my path.\nWhen I feel afraid, think I’ve lost my way,\nStill You’re there right beside me.\nNothing will I fear as long as You are near;\nPlease be near me to the end.',
        bodyAm:
          'ቃልህ ለእግሬ መብራት ለመንገዴም ብርሃን ነው።\nበጨለማና በተራራ መንገድ ስጓዝ\nአንተ ሁልጊዜ ከጎኔ ነህ።\nአንተ አብረኸኝ እስካለህ ምንም አልፈራም፤\nእስከ መጨረሻ ከእኔ ጋር ሁን።',
      },
      {
        headingEn: '2. Seeking First the Kingdom (Matthew 6:33)',
        headingAm: '2. አስቀድማችሁ የእግዚአብሔርን መንግሥት ፈልጉ (ማቴ. 6:33)',
        bodyEn:
          'Seek ye first the kingdom of God and His righteousness,\nAnd all these things shall be added unto you.\nHallelu, Hallelujah!',
        bodyAm:
          'አስቀድማችሁ የእግዚአብሔርን መንግሥትና ጽድቁን ፈልጉ፣\nይህም ሁሉ ይጨመርላችኋል።\nሃሌሉያ ለስሙ ምስጋና ይሁን!',
      },
    ],
  },
  {
    id: 'sg-class-study-workbook',
    category: 'study-guides',
    code: 'STG-01',
    titleEn: 'Progressive Class Bible & Mastery Study Guide',
    titleAm: 'የተከታታይ ክፍሎች የመጽሐፍ ቅዱስ እና የብቃት ማጥኛ መጽሐፍ',
    subtitleEn:
      'Review questions, Bible verse memory cards, Adventist heritage timelines, and quiz prep across all 11 Pathfinder courses.',
    subtitleAm:
      'ለሁሉም 11 የጎዳና ፈላጊ ኮርሶች የተዘጋጁ የመከለሻ ጥያቄዎች፣ የቃል ጥናት ካርዶች እና የፈተና መዘጋጃ ማብራሪያዎች።',
    targetClassEn: 'Course Learners & Investiture Candidates',
    targetClassAm: 'ለኮርስ ተማሪዎችና ለምርቃት ተዘጋጆች',
    pagesLabel: '32 Pages · Quiz Prep',
    editionNoteEn: 'Aligned with In-App Courses',
    editionNoteAm: 'ከድረ ገጹ ኮርሶች ጋር የተጣጣመ',
    sections: [
      {
        headingEn: '1. Essential Bible Memory Verses for Investiture',
        headingAm: '1. ለምርቃት የሚጠኑ ዋና የመጽሐፍ ቅዱስ ጥቅሶች',
        bodyEn:
          'Friend: Psalm 119:105 & John 3:16\nCompanion: Matthew 28:19–20 & Proverbs 3:5–6\nExplorer: 1 Timothy 4:12 & Isaiah 40:31\nRanger: 1 Corinthians 6:19–20 & Ecclesiastes 12:1\nVoyager: 2 Timothy 2:15 & Daniel 1:8\nGuide: Revelation 14:6–12 & Matthew 24:14',
        bodyAm:
          'ወዳጅ፡ መዝሙር 119:105 እና ዮሐንስ 3:16\nባልንጀራ፡ ማቴዎስ 28:19–20 እና ምሳሌ 3:5–6\nመርማሪ፡ 1ኛ ጢሞቴዎስ 4:12 እና ኢሳይያስ 40:31\nተጓዥ፡ 1ኛ ቆሮንቶስ 6:19–20 እና መክብብ 12:1\nመንገደኛ፡ 2ኛ ጢሞቴዎስ 2:15 እና ዳንኤል 1:8\nመሪ፡ ራእይ 14:6–12 እና ማቴዎስ 24:14',
      },
      {
        headingEn: '2. Quick Study Tips for Scoring 80%+ on Club Quizzes',
        headingAm: '2. በክለብ ፈተናዎች ከ80% በላይ ለማምጣት የጥናት ምክሮች',
        bodyEn:
          'Read each 22-page course slowly across 3–4 days using the Morning Watch habit. Take notes on dates (1844, 1863, 1950, 2009 E.C., 2018 E.C.), practice knots physically with rope while reading, and review the reflection takeaway at the bottom of every page.',
        bodyAm:
          'እያንዳንዱን ባለ 22 ገጽ ኮርስ በማለዳ ጥበቃ ሰዓት በ3–4 ቀናት ውስጥ በጥሞና ያንብቡ። ዋና ታሪካዊ ዓመታትን (1844፣ 1863፣ 1950፣ 2009 ዓ.ም፣ 2018 ዓ.ም) ያስታውሱ፤ የገመድ ቋጠሮዎችንም በተግባር ይለማመዱ።',
      },
    ],
  },
  {
    id: 'sg-knots-camping-honors',
    category: 'study-guides',
    code: 'STG-02',
    titleEn: 'Knots, Fire Building, Compass & First Aid Field Guide',
    titleAm: 'የገመድ ቋጠሮ፣ እሳት አነዳድ፣ ኮምፓስ እና የመጀመሪያ እርዳታ መመሪያ',
    subtitleEn:
      'Illustrated text guide to square, clove hitch, bowline, and timber hitch knots, plus field first aid and campfire types.',
    subtitleAm:
      'ስኩዌር ኖት፣ ክሎቭ ሂች፣ ቦውላይን እና ቲምበር ሂች አስተሳሰር፣ የካምፕ እሳት ዓይነቶች እና የመጀመሪያ እርዳታ ማጠቃለያ።',
    targetClassEn: 'Outdoor & Camping Honors',
    targetClassAm: 'ለተፈጥሮና የካምፕ ክህሎት ባጆች',
    pagesLabel: '26 Pages · Field Lab',
    editionNoteEn: 'Practical Outdoor Edition',
    editionNoteAm: 'የተግባር መስክ እትም',
    sections: [
      {
        headingEn: '1. Essential Pathfinder Knots & Uses',
        headingAm: '1. ዋና ዋና የጎዳና ፈላጊ ገመድ ቋጠሮዎችና ጥቅማቸው',
        bodyEn:
          'Square (Reef) Knot: Joining two ropes of equal thickness (never for heavy rescue loads).\nBowline: Non-slipping rescue loop ("The rabbit comes out of the hole, around the tree, and back down").\nClove Hitch: Quick start and finish for camp lashing on poles.\nTaut-Line Hitch: Adjustable tent guy-line loop.',
        bodyAm:
          'ስኩዌር (ሪፍ) ኖት፡ ተመሳሳይ ውፍረት ያላቸውን ሁለት ገመዶች ለማያያዝ (ለከባድ ማዳኛ አይውልም)።\nቦውላይን፡ የማይንሸራተት የነፍስ አድን ክብ ቋጠሮ።\nክሎቭ ሂች፡ የካምፕ እንጨቶችን ለማሰር መጀመሪያና መጨረሻ የሚሆን ቋጠሮ።\nቶት-ላይን ሂች፡ የድንኳን ገመድ ለመወጠርና ለማላላት የሚያገለግል።',
      },
    ],
  },
  {
    id: 'sg-morning-watch-onevoice',
    category: 'study-guides',
    code: 'STG-03',
    titleEn: 'Morning Watch, Creation Health & OneVoice27 Witnessing Guide',
    titleAm: 'የማለዳ ጥበቃ፣ የፍጥረት ጤና (NEWSTART) እና የወንጌል ምስክርነት (OneVoice27) መመሪያ',
    subtitleEn:
      'Daily devotional tracker, 8 Laws of Health study sheet, and Sabbath community service plan for Durame families.',
    subtitleAm:
      'የዕለት ተዕለት የጸሎትና ንባብ መከታተያ፣ 8 የጤና ሕጎች (NEWSTART) እና በዱራሜ ለሚደረግ የሰንበት አገልግሎት መምሪያ።',
    targetClassEn: 'Spiritual Growth & Outreach',
    targetClassAm: 'ለመንፈሳዊ ዕድገትና ምስክርነት',
    pagesLabel: '24 Pages · Devotional',
    editionNoteEn: 'Includes 30-Day Study Log',
    editionNoteAm: 'የ30 ቀን የጥናት መከታተያ አለው',
    sections: [
      {
        headingEn: '1. The 8 Laws of Creation Health (NEWSTART)',
        headingAm: '1. ስምንቱ የፍጥረት ጤና ሕጎች (NEWSTART)',
        bodyEn:
          'N — Nutrition (whole grains, fruits, vegetables)\nE — Exercise (daily outdoor movement)\nW — Water (pure water inside and out)\nS — Sunlight (morning vitamin D & joy)\nT — Temperance (avoiding harmful substances; balancing good habits)\nA — Air (deep fresh breathing in nature)\nR — Rest (adequate sleep and seventh-day Sabbath rest)\nT — Trust in Divine Power (peace through prayer).',
        bodyAm:
          'ምግብ (Nutrition) — ንጹሕ እህል፣ ፍራፍሬና አትክልት\nእንቅስቃሴ (Exercise) — የየዕለቱ የአካል ብቃት እንቅስቃሴ\nውኃ (Water) — በቂ ንጹሕ ውኃ መጠጣትና መታጠብ\nፀሐይ (Sunlight) — ተመጣጣኝ የማለዳ ፀሐይ ብርሃን\nልከኝነት (Temperance) — ጎጂ ነገሮችን መራቅ፣ በመልካም ነገር ልከኛ መሆን\nንጹሕ አየር (Air) — ንጹሕ አየር መተንፈስ\nእረፍት (Rest) — በቂ እንቅልፍና የሰንበት ቀን እረፍት\nበእግዚአብሔር መታመን (Trust in God) — ሰላምና ጸሎት።',
      },
    ],
  },
];

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildResourceTextContent(
  item: PathfinderDownloadItem,
  edition: ResourceLanguageEdition,
): string {
  const lines: string[] = [];
  lines.push('============================================================');
  lines.push('MENORAH PATHFINDER CLUB · DURAME SDA CHURCH');
  if (edition === 'en' || edition === 'bilingual') {
    lines.push(`${item.code} | ${item.titleEn}`);
  }
  if (edition === 'am' || edition === 'bilingual') {
    lines.push(`${item.code} | ${item.titleAm}`);
  }
  lines.push('============================================================');
  lines.push('');

  if (edition === 'en' || edition === 'bilingual') {
    lines.push(`Target: ${item.targetClassEn}`);
    lines.push(`Summary: ${item.subtitleEn}`);
    lines.push('');
  }
  if (edition === 'am' || edition === 'bilingual') {
    lines.push(`ክፍል: ${item.targetClassAm}`);
    lines.push(`መግለጫ: ${item.subtitleAm}`);
    lines.push('');
  }

  for (const sec of item.sections) {
    lines.push('------------------------------------------------------------');
    if (edition === 'en' || edition === 'bilingual') {
      lines.push(sec.headingEn);
      lines.push('');
      lines.push(sec.bodyEn);
      lines.push('');
    }
    if (edition === 'am' || edition === 'bilingual') {
      lines.push(sec.headingAm);
      lines.push('');
      lines.push(sec.bodyAm);
      lines.push('');
    }
  }

  lines.push('------------------------------------------------------------');
  lines.push(
    'Durame Seventh-day Adventist Church · Menorah Pathfinder & Adventurer Ministry',
  );
  return lines.join('\n');
}

export function buildResourceHtmlContent(
  item: PathfinderDownloadItem,
  edition: ResourceLanguageEdition,
): string {
  const title =
    edition === 'am'
      ? item.titleAm
      : edition === 'en'
        ? item.titleEn
        : `${item.titleEn} / ${item.titleAm}`;

  const sectionsHtml = item.sections
    .map((sec) => {
      const enBlock =
        edition === 'en' || edition === 'bilingual'
          ? `<h3>${escapeHtml(sec.headingEn)}</h3><p>${escapeHtml(sec.bodyEn).replace(/\n/g, '<br/>')}</p>`
          : '';
      const amBlock =
        edition === 'am' || edition === 'bilingual'
          ? `<h3 class="am">${escapeHtml(sec.headingAm)}</h3><p class="am">${escapeHtml(sec.bodyAm).replace(/\n/g, '<br/>')}</p>`
          : '';
      return `<section class="card">${enBlock}${amBlock}</section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="${edition === 'am' ? 'am' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Noto Sans Ethiopic', sans-serif; color: #0F172A; max-width: 820px; margin: 32px auto; padding: 0 20px; line-height: 1.65; }
    header { background: #0F172A; color: #FFFFFF; padding: 24px; border-radius: 12px; border-bottom: 4px solid #F59E0B; margin-bottom: 24px; }
    .eyebrow { color: #F59E0B; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 6px; }
    h1 { font-size: 22px; margin: 0 0 8px; }
    .meta { font-size: 13px; color: #CBD5E1; margin: 0; }
    .card { border: 1px solid #CBD5E1; border-radius: 10px; padding: 18px 20px; margin-bottom: 16px; background: #F8FAFC; page-break-inside: avoid; }
    h3 { font-size: 16px; margin: 0 0 8px; color: #0F172A; }
    h3.am { color: #92400E; margin-top: 12px; }
    p { margin: 0; font-size: 14px; color: #334155; }
    footer { text-align: center; font-size: 12px; color: #64748B; margin-top: 28px; padding-top: 14px; border-top: 1px solid #E2E8F0; }
    @media print { body { margin: 12px auto; } header { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <header>
    <div class="eyebrow">Menorah Pathfinder Club · Durame SDA Church · ${escapeHtml(item.code)}</div>
    <h1>${escapeHtml(title)}</h1>
    <p class="meta">${escapeHtml(edition === 'am' ? item.targetClassAm : item.targetClassEn)} · ${escapeHtml(item.pagesLabel)}</p>
  </header>
  ${sectionsHtml}
  <footer>Menorah Pathfinder Club · Durame Seventh-day Adventist Church · Bilingual Digital Library</footer>
</body>
</html>`;
}

export function triggerResourceDownload(
  item: PathfinderDownloadItem,
  edition: ResourceLanguageEdition,
  format: 'html' | 'txt' = 'html',
) {
  const content =
    format === 'txt'
      ? buildResourceTextContent(item, edition)
      : buildResourceHtmlContent(item, edition);
  const mime =
    format === 'txt' ? 'text/plain;charset=utf-8' : 'text/html;charset=utf-8';
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `menorah-${item.id}-${edition}.${format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
