export interface EthiopianDateParts {
  year: number;
  month: number; // 1..13
  day: number; // 1..30
  monthNameEn: string;
  monthNameAm: string;
  formattedEn: string;
  formattedAm: string;
}

const ETHIOPIAN_MONTHS_EN = [
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Miyazya',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagumen',
];

const ETHIOPIAN_MONTHS_AM = [
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜን',
];

function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function toEthiopianDate(input: Date | string): EthiopianDateParts {
  const date = typeof input === 'string' ? new Date(input) : input;
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;

  const gYear = safeDate.getFullYear();
  const gMonth = safeDate.getMonth() + 1;
  const gDay = safeDate.getDate();

  const jdn = gregorianToJdn(gYear, gMonth, gDay);
  const era = 1723856; // Ethiopic calendar epoch JDN
  const r = (jdn - era) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);

  const year =
    4 * Math.floor((jdn - era) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460);
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;

  const monthIdx = Math.max(0, Math.min(12, month - 1));
  const monthNameEn = ETHIOPIAN_MONTHS_EN[monthIdx];
  const monthNameAm = ETHIOPIAN_MONTHS_AM[monthIdx];

  return {
    year,
    month,
    day,
    monthNameEn,
    monthNameAm,
    formattedEn: `${monthNameEn} ${day}, ${year} E.C.`,
    formattedAm: `${monthNameAm} ${day}፣ ${year} ዓ.ም`,
  };
}

export function formatGregorianDate(input: Date | string, locale: 'en' | 'am'): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale === 'am' ? 'en-US' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}
