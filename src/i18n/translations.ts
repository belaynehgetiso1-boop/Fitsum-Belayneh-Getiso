export type Locale = 'en' | 'am';

export interface TranslationBundle {
  brand: {
    shortName: string;
    fullName: string;
    churchName: string;
    meaningLabel: string;
    meaningText: string;
  };
  nav: {
    home: string;
    about: string;
    classes: string;
    classroom: string;
    adventurers: string;
    courses: string;
    progress: string;
    events: string;
    gallery: string;
    leadership: string;
    join: string;
    admin: string;
    menu: string;
    close: string;
  };
  hero: {
    eyebrow: string;
    clubName: string;
    subtitle: string;
    tagline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    nextEventHeading: string;
    viewAllEvents: string;
    days: string;
    hours: string;
    mins: string;
    secs: string;
  };
  stats: {
    sectionTitle: string;
    sectionSubtitle: string;
    hikesCount: string;
    hikesLabel: string;
    hikesNote: string;
    programsCount: string;
    programsLabel: string;
    programsNote: string;
    workshopsCount: string;
    workshopsLabel: string;
    workshopsNote: string;
    foundedYear: string;
    foundedLabel: string;
    foundedNote: string;
  };
  ideals: {
    heading: string;
    subheading: string;
    aimTitle: string;
    aimText: string;
    mottoTitle: string;
    mottoText: string;
    pledgeTitle: string;
    pledgeText: string;
    lawTitle: string;
    lawItems: string[];
  };
  about: {
    pageTitle: string;
    pageSubtitle: string;
    globalSectionTitle: string;
    globalSectionLead: string;
    globalTimeline: { year: string; title: string; detail: string }[];
    philosophyTitle: string;
    philosophyVerse: string;
    philosophyPillars: { title: string; body: string }[];
    localSectionTitle: string;
    localSectionLead: string;
    localMilestones: { dateEc: string; title: string; detail: string }[];
  };
  classes: {
    pageTitle: string;
    pageSubtitle: string;
    agePrefix: string;
    focusLabel: string;
    requirementsLabel: string;
    honorsTitle: string;
    honorsSubtitle: string;
    allCategories: string;
    items: {
      id: string;
      name: string;
      age: string;
      colorName: string;
      hex: string;
      focus: string;
      requirements: string[];
    }[];
    honorCategories: {
      id: string;
      title: string;
      honors: string[];
    }[];
  };
  events: {
    pageTitle: string;
    pageSubtitle: string;
    converterTitle: string;
    converterSubtitle: string;
    pickDateLabel: string;
    gregorianLabel: string;
    ethiopianLabel: string;
    filterAll: string;
    categories: Record<'campout' | 'hike' | 'workshop' | 'sabbath' | 'outreach', string>;
    emptyState: string;
    loadingState: string;
    errorState: string;
  };
  gallery: {
    pageTitle: string;
    pageSubtitle: string;
    socialHeading: string;
    socialBody: string;
    openTelegram: string;
    openTikTok: string;
    allYears: string;
    emptyState: string;
  };
  leadership: {
    pageTitle: string;
    pageSubtitle: string;
    currentHeading: string;
    currentSubheading: string;
    historyHeading: string;
    historySubheading: string;
    channelsHeading: string;
    channelsSubheading: string;
    callAction: string;
    emailAction: string;
    telegramLabel: string;
    tiktokLabel: string;
    emailLabel: string;
    phoneLabel: string;
  };
  register: {
    pageTitle: string;
    pageSubtitle: string;
    fullName: string;
    age: string;
    gender: string;
    male: string;
    female: string;
    assignedClass: string;
    parentName: string;
    parentPhone: string;
    emergencyContact: string;
    uniformSize: string;
    hasUniform: string;
    medicalNotes: string;
    medicalPlaceholder: string;
    consentText: string;
    submitButton: string;
    submittingButton: string;
    successTitle: string;
    successBody: string;
    registerAnother: string;
    errorGeneric: string;
  };
  admin: {
    pageTitle: string;
    pageSubtitle: string;
    signInPrompt: string;
    signInButton: string;
    signOutButton: string;
    notAuthorizedTitle: string;
    notAuthorizedBody: string;
    tabs: {
      events: string;
      registrations: string;
      gallery: string;
    };
    exportCsv: string;
    approve: string;
    markPending: string;
    delete: string;
    createEventTitle: string;
    uploadPhotoTitle: string;
    dropzoneText: string;
    compressingLabel: string;
    compressionDone: string;
  };
  footer: {
    tagline: string;
    quickLinks: string;
    officialChannels: string;
    copyright: string;
    adminPortal: string;
  };
}

export const translations: Record<Locale, TranslationBundle> = {
  en: {
    brand: {
      shortName: 'Menorah Pathfinder',
      fullName: 'Menorah Pathfinder Club',
      churchName: 'Durame Seventh-day Adventist Church',
      meaningLabel: 'Menorah · Lampstand',
      meaningText: 'Shining the light of Christ in word, outdoor discipline, and service.',
    },
    nav: {
      home: 'Home',
      about: 'About',
      classes: 'Classes',
      classroom: 'Classroom',
      adventurers: 'Adventurers',
      courses: 'Courses',
      progress: 'Progress',
      events: 'Events',
      gallery: 'Gallery',
      leadership: 'Leadership',
      join: 'Join Club',
      admin: 'Admin',
      menu: 'Menu',
      close: 'Close',
    },
    hero: {
      eyebrow: 'Durame Seventh-day Adventist Church · Est. 2009 E.C.',
      clubName: 'Menorah Pathfinder Club',
      subtitle: 'የሜኖራ ጎዳና ፈላጊ ክለብ — Shining Light from Durame',
      tagline:
        'Training youth ages 10–15 in spirit, mind, and body through Scripture, outdoor adventure, practical honors, and community service.',
      ctaPrimary: 'Register Now',
      ctaSecondary: 'Explore Club History',
      nextEventHeading: 'Club Announcement · January Program',
      viewAllEvents: 'View Full Schedule',
      days: 'Days',
      hours: 'Hours',
      mins: 'Mins',
      secs: 'Secs',
    },
    stats: {
      sectionTitle: 'A Living Testimony in Durame',
      sectionSubtitle:
        'Rooted in global Adventist youth ministry and shaped by nearly a decade of local fellowship, hikes, and outreach in Kembata.',
      hikesCount: '6+',
      hikesLabel: 'Highland Hikes',
      hikesNote: 'Starting with our inaugural Hamle 27, 2010 E.C. expedition.',
      programsCount: '6+',
      programsLabel: 'Campouts & Programs',
      programsNote: 'Full Sabbath programs, campfires, and regional camporees.',
      workshopsCount: '2+',
      workshopsLabel: 'Major Workshops',
      workshopsNote: 'Hands-on training in first aid, knots, drill, and leadership.',
      foundedYear: '2009 E.C.',
      foundedLabel: 'Year Founded',
      foundedNote: 'Launched in Miyazya 2009 E.C. after Kebena PAYM training.',
    },
    ideals: {
      heading: 'The Pathfinder Ideals',
      subheading:
        'Every Menorah Pathfinder learns to live by the global Adventist Pathfinder Aim, Motto, Pledge, and eight-point Law.',
      aimTitle: 'Pathfinder Aim',
      aimText: 'The Advent Message to All the World in My Generation.',
      mottoTitle: 'Pathfinder Motto',
      mottoText: 'The Love of Christ Compels Us.',
      pledgeTitle: 'Pathfinder Pledge',
      pledgeText:
        'By the grace of God, I will be pure and kind and true. I will keep the Pathfinder Law. I will be a servant of God and a friend to man.',
      lawTitle: 'The Pathfinder Law is for me to:',
      lawItems: [
        'Keep the Morning Watch.',
        'Do my honest part.',
        'Care for my body.',
        'Keep a level eye.',
        'Be courteous and obedient.',
        'Walk softly in the sanctuary.',
        'Keep a song in my heart.',
        'Go on God’s errands.',
      ],
    },
    about: {
      pageTitle: 'Our Heritage & Philosophy',
      pageSubtitle:
        'From the 1879 Michigan youth society to the highlands of Durame — discover how global Pathfinder values take root in Menorah Pathfinder Club.',
      globalSectionTitle: 'Global Pathfinder Roots',
      globalSectionLead:
        'Pathfindering is a worldwide Seventh-day Adventist youth ministry anchored in Scripture, mentorship, and outdoor stewardship.',
      globalTimeline: [
        {
          year: '1879',
          title: 'First Adventist Youth Society',
          detail:
            'Teenagers Luther Warren and Harry Fenner began the earliest Adventist youth society in Hazelton, Michigan to encourage prayer, temperance, and missionary outreach.',
        },
        {
          year: '1909',
          title: 'Junior Missionary Volunteers (JMV)',
          detail:
            'The church organized dedicated Junior Missionary Volunteer societies for young people, introducing outdoor camps and progressive skill badges.',
        },
        {
          year: '1946',
          title: 'First Conference-Sponsored Club',
          detail:
            'Youth leader John Hancock launched the first official conference-sponsored Pathfinder Club in Riverside, California, designing the familiar triangular emblem.',
        },
        {
          year: '1950',
          title: 'General Conference World Authorization',
          detail:
            'The General Conference officially adopted the Pathfinder Club program for the global Seventh-day Adventist Church for youth ages 10–15.',
        },
      ],
      philosophyTitle: 'Pathfinder Philosophy (Luke 2:52)',
      philosophyVerse:
        '“And Jesus increased in wisdom and stature, and in favor with God and man.” — Luke 2:52',
      philosophyPillars: [
        {
          title: 'Church-Centered Discipleship',
          body: 'Anchored in the local Durame congregation so youth build lifelong friendship with Christ and their church family.',
        },
        {
          title: 'Learning by Example',
          body: 'Directors, counselors, and elders hike, camp, study Scripture, and serve side-by-side with Pathfinders.',
        },
        {
          title: 'Outdoor Stewardship',
          body: 'Camping, hiking, and nature study deepen appreciation for God’s creation and teach resilience away from screens.',
        },
        {
          title: 'Holistic Growth',
          body: 'Balanced mental, physical, social, and spiritual development tailored for ages 10 through 15.',
        },
      ],
      localSectionTitle: 'Menorah Club History — Durame SDA Church',
      localSectionLead:
        'Formerly known as “Remnant” Pathfinder Club («ሬምናንት»), our local ministry began in 2009 E.C. and continues shining brightly as Menorah.',
      localMilestones: [
        {
          dateEc: 'Yekatit 12–16, 2009 E.C.',
          title: 'PAYM Leadership Training at Kebena SDA Church',
          detail:
            'Following the February 12–16, 2009 E.C. Pathfinder & Adventist Youth Ministry (PAYM) training in Addis Ababa, leaders returned to Durame with a vision to launch a local club.',
        },
        {
          dateEc: 'Miyazya 2009 E.C.',
          title: 'Club Founding at Durame SDA Church',
          detail:
            'Under founding director Mulugeta Tadiwos, the club officially began gathering youth at Durame Seventh-day Adventist Church.',
        },
        {
          dateEc: 'Tahsas 4, 2010 E.C.',
          title: 'First Full Sabbath Program',
          detail:
            'Organized as “Remnant” Pathfinder Club (ሬምናንት ጎዳና ፈላጊ ክለብ), the club presented its first full church program on Tahsas 4, 2010 E.C.',
        },
        {
          dateEc: 'Hamle 27, 2010 E.C.',
          title: 'First Club Hike & Sticker Uniform Fundraiser',
          detail:
            'Members completed their inaugural hike on Hamle 27, 2010 E.C., and launched creative sticker fundraising campaigns to equip youth with official uniforms.',
        },
        {
          dateEc: 'Miyazya 16, 2018 E.C.',
          title: 'Adopted the Name “Menorah” (Lampstand)',
          detail:
            'On April 16, 2018 E.C., the club formally adopted the name Menorah Pathfinder Club (ሜኖራ ጎዳና ፈላጊ ክለብ) — symbolizing a golden lampstand bearing light to the community.',
        },
      ],
    },
    classes: {
      pageTitle: 'Progressive Classes & Honors',
      pageSubtitle:
        'A six-year developmental journey guiding youth from age 10 to 15 through Bible study, outdoor skills, leadership, and community care.',
      agePrefix: 'Age',
      focusLabel: 'Core Focus',
      requirementsLabel: 'Key Track Milestones',
      honorsTitle: 'Specialty Honors & Practical Skills',
      honorsSubtitle:
        'Earn embroidered honor patches across six practical disciplines taught by certified counselors in Durame.',
      allCategories: 'All Disciplines',
      items: [
        {
          id: 'friend',
          name: 'Friend (ጓደኛ)',
          age: '10',
          colorName: 'Pathfinder Blue',
          hex: '#1D4ED8',
          focus: 'Discovering friendship with Jesus, basic camp safety, and church heritage.',
          requirements: [
            'Memorize the Pathfinder Pledge and Law',
            'Complete Basic Knots & Outdoor Safety',
            'Participate in a day hike and nature walk',
          ],
        },
        {
          id: 'companion',
          name: 'Companion (ባልደረባ)',
          age: '11',
          colorName: 'Pathfinder Crimson',
          hex: '#DC2626',
          focus: 'Growing in Scripture habits, fire-building ethics, and neighborhood kindness.',
          requirements: [
            'Lead a devotional reading for the unit',
            'Demonstrate emergency first aid basics',
            'Complete a local community service project',
          ],
        },
        {
          id: 'explorer',
          name: 'Explorer (አሳሽ)',
          age: '12',
          colorName: 'Forest Green',
          hex: '#15803D',
          focus: 'Exploring God’s creation, map & compass navigation, and witnessing.',
          requirements: [
            'Navigate using a magnetic compass and map',
            'Identify native Kembata trees and birds',
            'Complete an overnight campout with tent craft',
          ],
        },
        {
          id: 'ranger',
          name: 'Ranger (ተጓዥ)',
          age: '13',
          colorName: 'Silver Slate',
          hex: '#475569',
          focus: 'Developing self-discipline, advanced trail leadership, and healthy living.',
          requirements: [
            'Plan and cook a balanced camp meal',
            'Lead unit marching drill and flag etiquette',
            'Study temperate living and personal stewardship',
          ],
        },
        {
          id: 'voyager',
          name: 'Voyager (መንገደኛ)',
          age: '14',
          colorName: 'Burgundy',
          hex: '#991B1B',
          focus: 'Preparing for Christian leadership, mentoring younger units, and endurance.',
          requirements: [
            'Assist a counselor in teaching Friend/Companion skills',
            'Complete an extended highland expedition',
            'Present a Bible study topic to peers',
          ],
        },
        {
          id: 'guide',
          name: 'Guide (መሪ)',
          age: '15',
          colorName: 'Pathfinder Gold',
          hex: '#B45309',
          focus: 'Senior Pathfinder readiness, club coordination, and Master Guide preparation.',
          requirements: [
            'Coordinate a Sabbath afternoon outreach program',
            'Lead campout logistics and safety checks',
            'Transition toward Master Guide leadership training',
          ],
        },
      ],
      honorCategories: [
        {
          id: 'camping',
          title: 'Outdoor & Camping',
          honors: ['Camping Skills I–IV', 'Backpacking', 'Camp Craft', 'Orienteering', 'Fire Building'],
        },
        {
          id: 'nature',
          title: 'Nature Study',
          honors: ['Trees & Botany', 'Bird Watching', 'Stars & Astronomy', 'Seeds & Conservation'],
        },
        {
          id: 'firstaid',
          title: 'First Aid & Health',
          honors: ['Basic First Aid', 'Standard First Aid', 'Nutrition', 'Temperance', 'Physical Fitness'],
        },
        {
          id: 'drill',
          title: 'Drill & Marching',
          honors: ['Drilling & Marching', 'Flag Etiquette', 'Pathfinder Flag Heritage', 'Knot Tying'],
        },
        {
          id: 'arts',
          title: 'Arts & Crafts',
          honors: ['Sticker Design', 'Nature Sketching', 'Leather & Rope Craft', 'Choir & Music'],
        },
        {
          id: 'service',
          title: 'Community Service',
          honors: ['Christian Citizenship', 'Community Assessment', 'Tree Planting', 'Elder Visitation'],
        },
      ],
    },
    events: {
      pageTitle: 'Events & Campout Calendar',
      pageSubtitle:
        'Stay synchronized with every Durame Sabbath program, hike, workshop, and regional camporee in both Gregorian and Ethiopian calendars.',
      converterTitle: 'Dual-Calendar Checker',
      converterSubtitle: 'Select any Gregorian date to view its Ethiopian Calendar (E.C.) equivalent.',
      pickDateLabel: 'Select Gregorian Date',
      gregorianLabel: 'Gregorian Date',
      ethiopianLabel: 'Ethiopian Calendar (E.C.)',
      filterAll: 'All Events',
      categories: {
        campout: 'Campout',
        hike: 'Hike',
        workshop: 'Workshop',
        sabbath: 'Sabbath Program',
        outreach: 'Outreach',
      },
      emptyState: 'No scheduled events match this category right now.',
      loadingState: 'Loading upcoming club events...',
      errorState: 'Could not load club events. Please refresh to try again.',
    },
    gallery: {
      pageTitle: 'Photo & Video Highlights',
      pageSubtitle:
        'Moments from Durame highland hikes, twilight campfires, practical workshops, and community service.',
      socialHeading: 'Follow Daily Club Updates',
      socialBody:
        'Watch short campout reels, drill highlights, and weekly Sabbath announcements on our official @brightmenorah channels.',
      openTelegram: 'Join Telegram @brightmenorah',
      openTikTok: 'Watch TikTok @brightmenorah',
      allYears: 'All Years',
      emptyState: 'No gallery highlights found for this filter.',
    },
    leadership: {
      pageTitle: 'Leadership & Heritage Directory',
      pageSubtitle:
        'Meet the dedicated club officers and Durame Seventh-day Adventist Church leaders guiding the Menorah Pathfinder ministry.',
      currentHeading: 'Current Club & Church Leadership',
      currentSubheading: 'Direct phone contact for parents, youth, and regional coordinators.',
      historyHeading: 'Hall of Service (Historical Directors)',
      historySubheading: 'Honoring the directors who shepherded the club since its 2009 E.C. founding.',
      channelsHeading: 'Official Club Contact Channels',
      channelsSubheading: 'Reach Menorah Pathfinder Club on phone, email, Telegram, or TikTok.',
      callAction: 'Call',
      emailAction: 'Email Club',
      telegramLabel: 'Telegram Channel',
      tiktokLabel: 'TikTok Highlights',
      emailLabel: 'Official Email',
      phoneLabel: 'Club Telephone',
    },
    register: {
      pageTitle: 'Join Menorah Pathfinder Club',
      pageSubtitle:
        'Complete this bilingual registration form for new Pathfinders and club members of any age at Durame Seventh-day Adventist Church.',
      fullName: 'Youth Full Name',
      age: 'Age',
      gender: 'Gender',
      male: 'Male',
      female: 'Female',
      assignedClass: 'Pathfinder Class',
      parentName: 'Parent / Guardian Full Name',
      parentPhone: 'Parent / Guardian Phone Number',
      emergencyContact: 'Secondary Emergency Contact (Optional)',
      uniformSize: 'Uniform Size',
      hasUniform: 'Youth already has an official Pathfinder scarf/uniform',
      medicalNotes: 'Medical, Allergy, or Dietary Notes',
      medicalPlaceholder: 'List any allergies, asthma, medications, or write "None".',
      consentText:
        'As parent/guardian, I consent to my child participating in Menorah Pathfinder Club Sabbath meetings, hikes, and supervised campouts.',
      submitButton: 'Submit Registration',
      submittingButton: 'Submitting Registration...',
      successTitle: 'Registration Received',
      successBody:
        'Thank you for registering with Menorah Pathfinder Club. Our Club Secretary or Director will contact the parent phone number shortly with Sabbath orientation details.',
      registerAnother: 'Register Another Youth',
      errorGeneric: 'Please verify all required fields and try again.',
    },
    admin: {
      pageTitle: 'Club Leadership Admin Portal',
      pageSubtitle:
        'Manage dual-calendar events, review member registrations, and publish WebP-compressed gallery photos.',
      signInPrompt: 'Sign in with an authorized club leadership Google account to access management tools.',
      signInButton: 'Sign in with Google',
      signOutButton: 'Sign Out',
      notAuthorizedTitle: 'Leadership Access Required',
      notAuthorizedBody:
        'Your signed-in account does not have club administrator privileges. Please sign in with an authorized director or secretary email.',
      tabs: {
        events: 'Manage Events',
        registrations: 'View Registrations',
        gallery: 'Upload Photos',
      },
      exportCsv: 'Export CSV',
      approve: 'Approve',
      markPending: 'Set Pending',
      delete: 'Delete',
      createEventTitle: 'Publish New Bilingual Event',
      uploadPhotoTitle: 'Upload Compressed Event Photo',
      dropzoneText: 'Drag & drop an event photo here, or click to browse (automatically compressed to WebP)',
      compressingLabel: 'Compressing image to lightweight WebP...',
      compressionDone: 'WebP ready',
    },
    footer: {
      tagline: 'Training youth in spirit, mind, and body to shine as light from Durame.',
      quickLinks: 'Navigation',
      officialChannels: 'Official Channels',
      copyright: 'Menorah Pathfinder Club · Durame Seventh-day Adventist Church',
      adminPortal: 'Leadership Admin',
    },
  },
  am: {
    brand: {
      shortName: 'ሜኖራ ጎዳና ፈላጊ',
      fullName: 'የሜኖራ ጎዳና ፈላጊ ክለብ',
      churchName: 'በዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን',
      meaningLabel: 'ሜኖራ · መቅረዝ — ብርሃን',
      meaningText: 'በቃል፣ በሥነ ምግባርና በአገልግሎት የክርስቶስን ብርሃን ማብራት።',
    },
    nav: {
      home: 'መነሻ',
      about: 'ስለ ክለቡ',
      classes: 'ክፍሎች',
      classroom: 'የክፍል ትምህርት',
      adventurers: 'አድቬንቸረርስ',
      courses: 'ኮርሶች',
      progress: 'ሂደት',
      events: 'መርሐ ግብሮች',
      gallery: 'ፎቶዎች',
      leadership: 'አመራሮች',
      join: 'አባል ይሁኑ',
      admin: 'አስተዳደር',
      menu: 'ምናሌ',
      close: 'ዝጋ',
    },
    hero: {
      eyebrow: 'በዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን · የተመሠረተው 2009 ዓ.ም',
      clubName: 'የሜኖራ ጎዳና ፈላጊ ክለብ',
      subtitle: 'Menorah Pathfinder Club — ከዱራሜ የሚያበራ ብርሃን',
      tagline:
        'ታዳጊ ወጣቶችን (ዕድሜ 10–15) በአእምሮ፣ በአካልና በመንፈሳዊ ሕይወት ብርሃን እንዲሆኑ በመጽሐፍ ቅዱስ፣ በተፈጥሮ ጉዞና በበጎ አድራጎት ማዘጋጀት።',
      ctaPrimary: 'አሁን ይመዝገቡ',
      ctaSecondary: 'የክለቡን ታሪክ ይመልከቱ',
      nextEventHeading: 'የክለብ ማስታወቂያ · የጥር ታላቅ መርሐ ግብር',
      viewAllEvents: 'ሁሉንም መርሐ ግብሮች ይመልከቱ',
      days: 'ቀናት',
      hours: 'ሰዓታት',
      mins: 'ደቂቃ',
      secs: 'ሰከንድ',
    },
    stats: {
      sectionTitle: 'በዱራሜ የሚያበራ ሕያው ምስክርነት',
      sectionSubtitle:
        'በዓለም አቀፉ የአድቬንቲስት ወጣቶች አገልግሎት ላይ የተመሠረተ እና በከምባታ ዞን በርካታ ጉዞዎችንና ካምፖችን ያሳለፈ ክለብ።',
      hikesCount: '6+',
      hikesLabel: 'የተራራ የእግር ጉዞዎች',
      hikesNote: 'ሐምሌ 27 ቀን 2010 ዓ.ም ከተካሄደው የመጀመሪያ ጉዞ ጀምሮ።',
      programsCount: '6+',
      programsLabel: 'ካምፖችና ልዩ መርሐ ግብሮች',
      programsNote: 'የሰንበት መርሐ ግብሮች፣ የምሽት ካምፕና የዞን ጉባኤዎች።',
      workshopsCount: '2+',
      workshopsLabel: 'ዋና ዋና ሥልጠናዎች',
      workshopsNote: 'የመጀመሪያ እርዳታ፣ የገመድ አስተሳሰርና የአመራር ክህሎት።',
      foundedYear: '2009 ዓ.ም',
      foundedLabel: 'የምሥረታ ዓመት',
      foundedNote: 'በቀበና ቤተክርስቲያን ሥልጠና በኋላ ሚያዝያ 2009 ዓ.ም ተመሠረተ።',
    },
    ideals: {
      heading: 'የጎዳና ፈላጊ መርሆዎች',
      subheading:
        'እያንዳንዱ የሜኖራ ጎዳና ፈላጊ አባል ዓለም አቀፉን የጎዳና ፈላጊ ዓላማ፣ መሪ ቃል፣ ቃል ኪዳንና ስምንቱን ሕግጋት ይማራል።',
      aimTitle: 'የጎዳና ፈላጊ ዓላማ',
      aimText: 'የዳግም ምጽዓትን መልእክት በትውልዴ ለዓለም ሁሉ ማድረስ።',
      mottoTitle: 'መሪ ቃል',
      mottoText: 'የክርስቶስ ፍቅር ግድ ይለናል።',
      pledgeTitle: 'የጎዳና ፈላጊ ቃል ኪዳን',
      pledgeText:
        'በእግዚአብሔር ጸጋ ንጹሕ፣ ደግና እውነተኛ እሆናለሁ። የጎዳና ፈላጊን ሕግ እጠብቃለሁ። የእግዚአብሔር አገልጋይና የሰው ሁሉ ወዳጅ እሆናለሁ።',
      lawTitle: 'የጎዳና ፈላጊ ሕግ፦',
      lawItems: [
        'የጠዋት ጸሎትና ጥናት መጠበቅ።',
        'የድርሻዬን በታማኝነት መወጣት።',
        'ሰውነቴን መንከባከብ።',
        'ቀና አመለካከት መያዝ።',
        'ጨዋና ታዛዥ መሆን።',
        'በቤተ መቅደስ በአክብሮት መመላለስ።',
        'በልቤ መዝሙርን መያዝ።',
        'ለእግዚአብሔር መልእክት መላክ።',
      ],
    },
    about: {
      pageTitle: 'ታሪካችንና መሠረታዊ ፍልስፍናችን',
      pageSubtitle:
        'እ.ኤ.አ በ1879 በሚሺጋን ከተጀመረው የወጣቶች ማኅበር እስከ ዱራሜ ተራሮች — ዓለም አቀፉ የጎዳና ፈላጊ ታሪክና የሜኖራ ክለብ ጉዞ።',
      globalSectionTitle: 'የዓለም አቀፉ ጎዳና ፈላጊ አመጣጥ',
      globalSectionLead:
        'ጎዳና ፈላጊ (Pathfinder) በመጽሐፍ ቅዱስ፣ በበጎ ሥነ ምግባርና በተፈጥሮ ጉዞ ላይ የተመሠረተ ዓለም አቀፍ የአድቬንቲስት ወጣቶች አገልግሎት ነው።',
      globalTimeline: [
        {
          year: '1879 እ.ኤ.አ',
          title: 'የመጀመሪያው የአድቬንቲስት ወጣቶች ማኅበር',
          detail:
            'ሉተር ዋረን እና ሃሪ ፌነር የተባሉ ወጣቶች በሄዝልተን ሚሺጋን የጸሎትና የወንጌል አገልግሎት ማኅበር ጀመሩ።',
        },
        {
          year: '1909 እ.ኤ.አ',
          title: 'የታዳጊ ወንጌላውያን ማኅበር (JMV)',
          detail:
            'ቤተክርስቲያኒቱ ለታዳጊ ወጣቶች የካምፕና የክህሎት ሥልጠና የሚሰጡ ማኅበራትን በይፋ አደራጀች።',
        },
        {
          year: '1946 እ.ኤ.አ',
          title: 'የመጀመሪያው ኦፊሴላዊ ጎዳና ፈላጊ ክለብ',
          detail:
            'ጆን ሃንኮክ በሪቨርሳይድ ካሊፎርኒያ የመጀመሪያውን ክለብ መሥርተው ባለሦስት ማዕዘኑን የጎዳና ፈላጊ ምልክት አዘጋጁ።',
        },
        {
          year: '1950 እ.ኤ.አ',
          title: 'ዓለም አቀፍ የጠቅላላ ጉባኤ ዕውቅና',
          detail:
            'የሰባተኛ ቀን አድቬንቲስት ጠቅላላ ጉባኤ የጎዳና ፈላጊ ክለብን ከ10–15 ዓመት ለሆኑ ወጣቶች በዓለም አቀፍ ደረጃ አጸደቀ።',
        },
      ],
      philosophyTitle: 'የጎዳና ፈላጊ ፍልስፍና (ሉቃስ 2፡52)',
      philosophyVerse:
        '«ኢየሱስም ደግሞ በጥበብና በቁመት በሞገስም በእግዚአብሔርና በሰው ፊት ያድግ ነበር።» — ሉቃስ 2፡52',
      philosophyPillars: [
        {
          title: 'ቤተክርስቲያን-ተኮር አገልግሎት',
          body: 'በዱራሜ ቤተክርስቲያን ውስጥ ታዳጊዎች ከክርስቶስና ከቤተክርስቲያን ቤተሰብ ጋር ዘላቂ ወዳጅነት እንዲመሠርቱ ያደርጋል።',
        },
        {
          title: 'በምሳሌነት ማስተማር',
          body: 'ዳይሬክተሮችና አስተማሪዎች ከወጣቶቹ ጋር አብረው በመጓዝ፣ በመጸለይና በማገልገል በተግባር ያስተምራሉ።',
        },
        {
          title: 'የተፈጥሮ ጥናትና ጥበቃ',
          body: 'የካምፕና የእግር ጉዞ መርሐ ግብሮች የእግዚአብሔርን ፍጥረት እንዲያደንቁና ጥንካሬ እንዲያገኙ ይረዳሉ።',
        },
        {
          title: 'ሁለንተናዊ ዕድገት',
          body: 'ከ10 እስከ 15 ዓመት ላሉ ወጣቶች የአእምሮ፣ የአካል፣ የማኅበራዊና የመንፈሳዊ ሕይወት ሚዛናዊ ሥልጠና።',
        },
      ],
      localSectionTitle: 'የሜኖራ ክለብ ታሪክ — ዱራሜ ቤተክርስቲያን',
      localSectionLead:
        'ቀደም ሲል «ሬምናንት ጎዳና ፈላጊ ክለብ» (Remnant Pathfinder Club) በመባል ይታወቅ የነበረው ክለባችን ከ2009 ዓ.ም ጀምሮ ብርሃን እያበራ ይገኛል።',
      localMilestones: [
        {
          dateEc: 'የካቲት 12–16፣ 2009 ዓ.ም',
          title: 'በቀበና ቤተክርስቲያን የተሰጠ የPAYM ሥልጠና',
          detail:
            'በአዲስ አበባ ቀበና አድቬንቲስት ቤተክርስቲያን በተካሄደው የወጣቶች አመራር ሥልጠና በኋላ በዱራሜ ክለብ የመመሥረት ራዕይ ተጀመረ።',
        },
        {
          dateEc: 'ሚያዝያ 2009 ዓ.ም',
          title: 'የክለቡ ምሥረታ በዱራሜ ቤተክርስቲያን',
          detail:
            'በመሥራች ዳይሬክተር ሙሉጌታ ታዲዎስ መሪነት በዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን ክለቡ በይፋ ተመሠረተ።',
        },
        {
          dateEc: 'ታኅሣሥ 4፣ 2010 ዓ.ም',
          title: 'የመጀመሪያው ሙሉ የሰንበት መርሐ ግብር',
          detail:
            '«ሬምናንት ጎዳና ፈላጊ ክለብ» (Remnant) በሚል ስያሜ የመጀመሪያውን ሙሉ የቤተክርስቲያን መርሐ ግብር አቀረበ።',
        },
        {
          dateEc: 'ሐምሌ 27፣ 2010 ዓ.ም',
          title: 'የመጀመሪያው የእግር ጉዞና የዩኒፎርም ገቢ ማሰባሰቢያ',
          detail:
            'የመጀመሪያውን የእግር ጉዞ በሐምሌ 27 ቀን 2010 ዓ.ም በማካሄድ፣ በስቲከር ሽያጭ ለአባላት ዩኒፎርም አዘጋጀ።',
        },
        {
          dateEc: 'ሚያዝያ 16፣ 2018 ዓ.ም',
          title: '«ሜኖራ ጎዳና ፈላጊ ክለብ» የሚል ስያሜ ተቀበለ',
          detail:
            'ሚያዝያ 16 ቀን 2018 ዓ.ም ክለቡ «ሜኖራ» (መቅረዝ — የሚያበራ ብርሃን) የሚለውን አዲስ ስያሜ በይፋ ተቀበለ።',
        },
      ],
    },
    classes: {
      pageTitle: 'ተከታታይ ክፍሎችና የክህሎት ባጆች',
      pageSubtitle:
        'ከ10 እስከ 15 ዓመት ያሉ ታዳጊ ወጣቶችን በየዓመቱ በመጽሐፍ ቅዱስ፣ በካምፕ ጥበብና በአመራር የሚያሳድግ ባለ 6 ደረጃ ሥርዓተ ትምህርት።',
      agePrefix: 'ዕድሜ',
      focusLabel: 'ዋና ትኩረት',
      requirementsLabel: 'ዋና ዋና የክፍል መስፈርቶች',
      honorsTitle: 'የክህሎት ባጆችና ተግባራዊ ሥልጠናዎች',
      honorsSubtitle:
        'በዱራሜ ክለብ አሠልጣኞች አማካኝነት በስድስት የክህሎት ዘርፎች የሚሰጡ ዓለም አቀፍ የጎዳና ፈላጊ ባጆች።',
      allCategories: 'ሁሉም ዘርፎች',
      items: [
        {
          id: 'friend',
          name: 'ጓደኛ (Friend)',
          age: '10',
          colorName: 'ሰማያዊ',
          hex: '#1D4ED8',
          focus: 'ከኢየሱስ ጋር ወዳጅነት መመሥረት፣ መሠረታዊ የካምፕ ደህንነትና የቤተክርስቲያን ታሪክ።',
          requirements: [
            'የጎዳና ፈላጊ ቃል ኪዳንንና ሕግን መሸምደድ',
            'መሠረታዊ የገመድ አስተሳሰርና የጉዞ ደህንነት',
            'በአንድ ቀን የእግር ጉዞና የተፈጥሮ ምልከታ መሳተፍ',
          ],
        },
        {
          id: 'companion',
          name: 'ባልደረባ (Companion)',
          age: '11',
          colorName: 'ቀይ',
          hex: '#DC2626',
          focus: 'የመጽሐፍ ቅዱስ ንባብ ልምድ፣ የመጀመሪያ እርዳታና ለጎረቤት ደግነት ማሳየት።',
          requirements: [
            'ለቡድኑ የጠዋት መንፈሳዊ ንባብ መምራት',
            'መሠረታዊ የመጀመሪያ እርዳታ አሰጣጥ ማሳየት',
            'በአካባቢ ማኅበረሰብ አገልግሎት መሳተፍ',
          ],
        },
        {
          id: 'explorer',
          name: 'አሳሽ (Explorer)',
          age: '12',
          colorName: 'አረንጓዴ',
          hex: '#15803D',
          focus: 'የእግዚአብሔርን ፍጥረት ማጥናት፣ የካርታና ኮምፓስ አጠቃቀም እና ምስክርነት።',
          requirements: [
            'በኮምፓስና በካርታ አቅጣጫ መለየት',
            'የአካባቢ ዛፎችንና አዕዋፋትን መለየት',
            'ድንኳን በመትከል የአዳር ካምፕ ማሳለፍ',
          ],
        },
        {
          id: 'ranger',
          name: 'ተጓዥ (Ranger)',
          age: '13',
          colorName: 'ብር',
          hex: '#475569',
          focus: 'ራስን መግዛት፣ የጉዞ አመራር፣ የሰንደቅ ዓላማ ሥነ ሥርዓትና ጤናማ አኗኗር።',
          requirements: [
            'በካምፕ ውስጥ ጤናማ ምግብ ማዘጋጀት',
            'የቡድን ሰልፍና የባንዲራ ሥነ ሥርዓት መምራት',
            'ስለ ጤናማ አኗኗርና ንጽሕና ማጥናት',
          ],
        },
        {
          id: 'voyager',
          name: 'መንገደኛ (Voyager)',
          age: '14',
          colorName: 'ወይን ጠጅ',
          hex: '#991B1B',
          focus: 'ለክርስቲያናዊ አመራር መዘጋጀት፣ ታናናሽ ቡድኖችን መርዳትና ጽናት።',
          requirements: [
            'የጓደኛና ባልደረባ ክፍሎችን በማሠልጠን መርዳት',
            'ረዘም ያለ የተራራ የእግር ጉዞ ማጠናቀቅ',
            'ለእኩዮች የመጽሐፍ ቅዱስ ጥናት ማቅረብ',
          ],
        },
        {
          id: 'guide',
          name: 'መሪ (Guide)',
          age: '15',
          colorName: 'ወርቃማ',
          hex: '#B45309',
          focus: 'የከፍተኛ ጎዳና ፈላጊ አመራር፣ የክለብ ማስተባበርና ለማስተር ጋይድ መዘጋጀት።',
          requirements: [
            'የሰንበት ከሰዓት በኋላ የበጎ አድራጎት መርሐ ግብር ማስተባበር',
            'የካምፕ ደህንነትና አደረጃጀት መምራት',
            'ለማስተር ጋይድ ሥልጠና መዘጋጀት',
          ],
        },
      ],
      honorCategories: [
        {
          id: 'camping',
          title: 'የውጪ ጉዞና ካምፕ',
          honors: ['የካምፕ ክህሎት I–IV', 'የጀርባ ቦርሳ ጉዞ', 'ድንኳን አተካከል', 'አቅጣጫ መለየት', 'እሳት አነዳድ'],
        },
        {
          id: 'nature',
          title: 'የተፈጥሮ ጥናት',
          honors: ['ዛፎችና ዕፅዋት', 'የአዕዋፍ ጥናት', 'ከዋክብትና ሥነ ፈለክ', 'አካባቢ ጥበቃ'],
        },
        {
          id: 'firstaid',
          title: 'የመጀመሪያ እርዳታና ጤና',
          honors: ['መሠረታዊ እርዳታ', 'መካከለኛ የሕክምና እርዳታ', 'ሥነ ምግብ', 'አካላዊ ብቃት'],
        },
        {
          id: 'drill',
          title: 'ሰልፍና ሥነ ሥርዓት',
          honors: ['የጎዳና ፈላጊ ሰልፍ', 'የባንዲራ ሥነ ሥርዓት', 'የገመድ አስተሳሰር'],
        },
        {
          id: 'arts',
          title: 'ጥበብና እደ ጥበብ',
          honors: ['ስቲከር ንድፍ', 'የተፈጥሮ ሥዕል', 'የገመድና ቆዳ ሥራ', 'መዝሙር'],
        },
        {
          id: 'service',
          title: 'የማኅበረሰብ አገልግሎት',
          honors: ['ክርስቲያናዊ ዜግነት', 'ችግኝ ተከላ', 'አረጋውያንን መጠየቅ', 'አካባቢ ማጽዳት'],
        },
      ],
    },
    events: {
      pageTitle: 'መርሐ ግብሮችና የካምፕ ቀን መቁጠሪያ',
      pageSubtitle:
        'የዱራሜ ቤተክርስቲያን የሰንበት መርሐ ግብሮችን፣ የእግር ጉዞዎችንና ካምፖችን በኢትዮጵያና በአውሮፓውያን ቀን አቆጣጠር ይከታተሉ።',
      converterTitle: 'የሁለት ቀን መቁጠሪያ መቀየሪያ',
      converterSubtitle: 'የፈለጉትን የአውሮፓውያን ቀን ሲመርጡ የኢትዮጵያን ቀን (ዓ.ም) ወዲያውኑ ያገኛሉ።',
      pickDateLabel: 'ቀን ይምረጡ',
      gregorianLabel: 'የአውሮፓውያን ቀን',
      ethiopianLabel: 'የኢትዮጵያ ቀን አቆጣጠር',
      filterAll: 'ሁሉም መርሐ ግብሮች',
      categories: {
        campout: 'ካምፕ',
        hike: 'የእግር ጉዞ',
        workshop: 'ሥልጠና',
        sabbath: 'የሰንበት መርሐ ግብር',
        outreach: 'በጎ አድራጎት',
      },
      emptyState: 'በዚህ ዘርፍ የተመዘገበ መርሐ ግብር የለም።',
      loadingState: 'መርሐ ግብሮች በመጫን ላይ ናቸው...',
      errorState: 'መርሐ ግብሮችን መጫን አልተቻለም። እባክዎ ደግመው ይሞክሩ።',
    },
    gallery: {
      pageTitle: 'የፎቶና ቪዲዮ ማኅደር',
      pageSubtitle:
        'ከዱራሜ ተራራ ጉዞዎች፣ የምሽት ካምፖች፣ የክህሎት ሥልጠናዎችና የማኅበረሰብ አገልግሎት የተወሰዱ ትውስታዎች።',
      socialHeading: 'ዕለታዊ የክለብ ዜናዎችን ይከታተሉ',
      socialBody:
        'የካምፕ ቪዲዮዎችን፣ የሰልፍ ትርኢቶችንና የሰንበት ማስታወቂያዎችን በ @brightmenorah ቻናሎቻችን ይመልከቱ።',
      openTelegram: 'ቴሌግራም @brightmenorah',
      openTikTok: 'ቲክቶክ @brightmenorah',
      allYears: 'ሁሉም ዓመታት',
      emptyState: 'በዚህ ምድብ የተገኘ ፎቶ የለም።',
    },
    leadership: {
      pageTitle: 'የአመራሮችና የግንኙነት ማውጫ',
      pageSubtitle:
        'የሜኖራ ጎዳና ፈላጊ ክለብንና የዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን ወጣቶችን የሚመሩ አገልጋዮች።',
      currentHeading: 'የወቅቱ የክለብና የቤተክርስቲያን አመራሮች',
      currentSubheading: 'ለወላጆች፣ ለወጣቶችና ለአስተባባሪዎች ቀጥታ የስልክ አድራሻ።',
      historyHeading: 'የቀድሞ ዳይሬክተሮች የአገልግሎት ታሪክ',
      historySubheading: 'ከ2009 ዓ.ም ምሥረታ ጀምሮ ክለቡን የመሩ አመራሮች።',
      channelsHeading: 'ይፋዊ የክለብ መገናኛ አድራሻዎች',
      channelsSubheading: 'ክለባችንን በስልክ፣ በኢሜይል፣ በቴሌግራም ወይም በቲክቶክ ያግኙን።',
      callAction: 'ደውል',
      emailAction: 'ኢሜይል ላክ',
      telegramLabel: 'የቴሌግራም ቻናል',
      tiktokLabel: 'የቲክቶክ ገጽ',
      emailLabel: 'ይፋዊ ኢሜይል',
      phoneLabel: 'የክለብ ስልክ',
    },
    register: {
      pageTitle: 'የሜኖራ ጎዳና ፈላጊ ክለብ አባልነት ምዝገባ',
      pageSubtitle:
        'በዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን ለአዲስ የሜኖራ ጎዳና ፈላጊ አባላት (ለሁሉም ዕድሜ) የተዘጋጀ የምዝገባ ቅጽ።',
      fullName: 'የወጣቱ ሙሉ ስም',
      age: 'ዕድሜ',
      gender: 'ጾታ',
      male: 'ወንድ',
      female: 'ሴት',
      assignedClass: 'የጎዳና ፈላጊ ክፍል',
      parentName: 'የወላጅ ወይም የአሳዳጊ ሙሉ ስም',
      parentPhone: 'የወላጅ ስልክ ቁጥር',
      emergencyContact: 'ተጨማሪ የአደጋ ጊዜ ስልክ (አማራጭ)',
      uniformSize: 'የዩኒፎርም መጠን',
      hasUniform: 'ወጣቱ የጎዳና ፈላጊ ስካርፍ ወይም ዩኒፎርም አለው',
      medicalNotes: 'የጤና፣ የአለርጂ ወይም የምግብ ማስታወሻ',
      medicalPlaceholder: 'አለርጂ ወይም ልዩ የጤና ሁኔታ ካለ ይጥቀሱ፤ ከሌለ «የለም» ይበሉ።',
      consentText:
        'እንደ ወላጅ/አሳዳጊ ልጄ በሜኖራ ጎዳና ፈላጊ ክለብ የሰንበት መርሐ ግብሮች፣ ጉዞዎችና ካምፖች እንዲሳተፍ ፈቃዴን እሰጣለሁ።',
      submitButton: 'ምዝገባውን አስገባ',
      submittingButton: 'በመላክ ላይ...',
      successTitle: 'ምዝገባው በተሳካ ሁኔታ ተልኳል',
      successBody:
        'ስለተመዘገቡ እናመሰግናለን። የክለቡ ጸሐፊ ወይም ዳይሬክተር በወላጅ ስልክ ቁጥር በቅርቡ ይደውላሉ።',
      registerAnother: 'ሌላ ወጣት ይመዝገቡ',
      errorGeneric: 'እባክዎ አስፈላጊ መረጃዎችን በትክክል መሙላትዎን ያረጋግጡ።',
    },
    admin: {
      pageTitle: 'የክለብ አመራር አስተዳደር ገጽ',
      pageSubtitle:
        'መርሐ ግብሮችን ያስተዳድሩ፣ የተመዘገቡ ወጣቶችን ይመልከቱ እና ፎቶዎችን በWebP ቅርጸት ይጫኑ።',
      signInPrompt: 'የአስተዳደር መሣሪያዎችን ለመጠቀም በተፈቀደለት የGoogle አካውንት ይግቡ።',
      signInButton: 'በGoogle ይግቡ',
      signOutButton: 'ውጣ',
      notAuthorizedTitle: 'የአመራር ፈቃድ ያስፈልጋል',
      notAuthorizedBody:
        'ይህ አካውንት የክለብ አስተዳደር ፈቃድ የለውም። እባክዎ በተፈቀደለት የዳይሬክተር ወይም ጸሐፊ ኢሜይል ይግቡ።',
      tabs: {
        events: 'መርሐ ግብሮች',
        registrations: 'ምዝገባዎች',
        gallery: 'ፎቶ መጫኛ',
      },
      exportCsv: 'CSV አውርድ',
      approve: 'አጽድቅ',
      markPending: 'በመጠባበቅ ላይ',
      delete: 'አጥፋ',
      createEventTitle: 'አዲስ መርሐ ግብር መዝግብ',
      uploadPhotoTitle: 'የተመጠነ ፎቶ ጫን',
      dropzoneText: 'ፎቶውን እዚህ ይጎትቱ ወይም ይምረጡ (በራስ-ሰር ወደ WebP ይቀየራል)',
      compressingLabel: 'ፎቶው ወደ WebP በመቀየር ላይ ነው...',
      compressionDone: 'WebP ዝግጁ ነው',
    },
    footer: {
      tagline: 'ታዳጊ ወጣቶችን በአእምሮ፣ በአካልና በመንፈሳዊ ሕይወት ብርሃን እንዲሆኑ ማዘጋጀት።',
      quickLinks: 'አቋራጭ ገጾች',
      officialChannels: 'ይፋዊ አድራሻዎች',
      copyright: 'የሜኖራ ጎዳና ፈላጊ ክለብ · ዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን',
      adminPortal: 'የአመራር ገጽ',
    },
  },
};
