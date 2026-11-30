import React from 'react';
import { ExternalLink, Mail, Phone, Send, ShieldCheck } from 'lucide-react';
import { useRouter } from '../context/RouterContext.tsx';
import type { LeaderEntry, SiteSettings } from '../types/models.ts';

interface LeadershipPageProps {
  leaders?: LeaderEntry[];
  siteSettings?: SiteSettings | null;
}

const FALLBACK_CURRENT = [
  {
    id: 'fallback-1',
    leaderType: 'current' as const,
    roleOrTermEn: 'Club Director',
    roleOrTermAm: 'የክለብ ዳይሬክተር',
    nameEn: 'Mulugeta Tadiwos',
    nameAm: 'ሙሉጌታ ታዲዎስ',
    phoneDisplay: '+251 928 886 400',
    noteEn: null,
    noteAm: null,
    sortOrder: 1,
    createdAt: '',
  },
  {
    id: 'fallback-2',
    leaderType: 'current' as const,
    roleOrTermEn: 'Club Secretary',
    roleOrTermAm: 'የክለብ ጸሐፊ',
    nameEn: 'Fitsum Belayneh',
    nameAm: 'ፍጹም በላይነህ',
    phoneDisplay: '+251 978 711 046',
    noteEn: null,
    noteAm: null,
    sortOrder: 2,
    createdAt: '',
  },
  {
    id: 'fallback-3',
    leaderType: 'current' as const,
    roleOrTermEn: 'Club Treasurer',
    roleOrTermAm: 'የክለብ ገንዘብ ያዥ',
    nameEn: 'Tamirat Tadesse',
    nameAm: 'ታምራት ታደሰ',
    phoneDisplay: '+251 916 405 440',
    noteEn: null,
    noteAm: null,
    sortOrder: 3,
    createdAt: '',
  },
  {
    id: 'fallback-4',
    leaderType: 'current' as const,
    roleOrTermEn: 'Church Pastor',
    roleOrTermAm: 'የቤተክርስቲያን ፓስተር',
    nameEn: 'Pastor Asaminew Anshebo',
    nameAm: 'ፓስተር አሳምነው አንሼቦ',
    phoneDisplay: '+251 910 504 583',
    noteEn: null,
    noteAm: null,
    sortOrder: 4,
    createdAt: '',
  },
  {
    id: 'fallback-5',
    leaderType: 'current' as const,
    roleOrTermEn: 'Church Elder',
    roleOrTermAm: 'የቤተክርስቲያን ሽማግሌ',
    nameEn: 'Elder Handamo Desta',
    nameAm: 'ሽማግሌ ሃንዳሞ ደስታ',
    phoneDisplay: '+251 913 451 833',
    noteEn: null,
    noteAm: null,
    sortOrder: 5,
    createdAt: '',
  },
];

const FALLBACK_HISTORICAL = [
  {
    id: 'hist-1',
    leaderType: 'historical' as const,
    roleOrTermEn: '2009 – 2012 E.C.',
    roleOrTermAm: '2009 – 2012 ዓ.ም',
    nameEn: 'Mulugeta Tadiwos',
    nameAm: 'ሙሉጌታ ታዲዎስ',
    phoneDisplay: '0928 886 400',
    noteEn:
      'Founding Club Director · Established local program at Durame SDA Church',
    noteAm: 'መሥራች ዳይሬክተር · በዱራሜ ቤተክርስቲያን የመጀመሪያውን ክለብ አቋቋሙ',
    sortOrder: 1,
    createdAt: '',
  },
  {
    id: 'hist-2',
    leaderType: 'historical' as const,
    roleOrTermEn: '2012 – 2014 E.C.',
    roleOrTermAm: '2012 – 2014 ዓ.ም',
    nameEn: 'Dr. Alazar Daniel',
    nameAm: 'ዶ/ር አላዛር ዳንኤል',
    phoneDisplay: '0909 411 185',
    noteEn:
      'Expanded youth classes, practical outdoor workshops, and community fellowship',
    noteAm: 'የክፍል ትምህርቶችንና የውጪ ሥልጠናዎችን አስፋፉ',
    sortOrder: 2,
    createdAt: '',
  },
  {
    id: 'hist-3',
    leaderType: 'historical' as const,
    roleOrTermEn: '2014 – 2016 E.C.',
    roleOrTermAm: '2014 – 2016 ዓ.ም',
    nameEn: 'Tamirat Tadesse',
    nameAm: 'ታምራት ታደሰ',
    phoneDisplay: '0916 405 440',
    noteEn:
      'Led regional hikes, sticker uniform drives, and stewardship initiatives',
    noteAm: 'የእግር ጉዞዎችንና የዩኒፎርም ማሟያ እንቅስቃሴዎችን መሩ',
    sortOrder: 3,
    createdAt: '',
  },
];

function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    return `tel:+251${cleaned.slice(1)}`;
  }
  return `tel:${cleaned}`;
}

export const LeadershipPage: React.FC<LeadershipPageProps> = ({
  leaders = [],
  siteSettings,
}) => {
  const { locale, t, navigate } = useRouter();

  const currentLeaders =
    leaders.filter((l) => l.leaderType === 'current').length > 0
      ? leaders.filter((l) => l.leaderType === 'current')
      : FALLBACK_CURRENT;

  const historicalDirectors =
    leaders.filter((l) => l.leaderType === 'historical').length > 0
      ? leaders.filter((l) => l.leaderType === 'historical')
      : FALLBACK_HISTORICAL;

  const clubPhone = siteSettings?.clubPhone || '+251 954 274 584';
  const clubEmail = siteSettings?.clubEmail || 'menorahpathfinders@gmail.com';
  const telegramHandle = siteSettings?.telegramHandle || '@brightmenorah';
  const tiktokHandle = siteSettings?.tiktokHandle || '@brightmenorah';
  const telegramSlug = telegramHandle.replace(/^@/, '');
  const tiktokSlug = tiktokHandle.replace(/^@/, '');

  return (
    <div className="bg-[#F8FAFC]">
      {/* Header */}
      <section className="bg-[#0F172A] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-wide text-amber-400">
              {t.brand.churchName}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              {t.leadership.pageTitle}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              {t.leadership.pageSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-slate-800 text-amber-300 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer shrink-0 self-start lg:self-auto"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t.footer.adminPortal}</span>
          </button>
        </div>
      </section>

      {/* Current Leadership Directory */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              {t.leadership.currentHeading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              {t.leadership.currentSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentLeaders.map((leader) => (
              <article
                key={leader.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#B45309]">
                    {locale === 'am' ? leader.roleOrTermAm : leader.roleOrTermEn}
                  </p>
                  <h3 className="text-xl font-bold text-[#0F172A]">
                    {locale === 'am' ? leader.nameAm : leader.nameEn}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {locale === 'am' ? leader.nameEn : leader.nameAm}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-sm font-mono-tabular font-medium text-slate-700">
                    {leader.phoneDisplay}
                  </span>
                  <a
                    href={toTelHref(leader.phoneDisplay)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t.leadership.callAction}</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Historical Hall of Service */}
      <section className="py-16 bg-white border-t border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              {t.leadership.historyHeading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              {t.leadership.historySubheading}
            </p>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-[#F8FAFC]">
            {historicalDirectors.map((dir) => (
              <div
                key={dir.id}
                className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
              >
                <div className="md:col-span-3">
                  <span className="text-sm font-mono-tabular font-bold text-[#DC2626]">
                    {locale === 'am' ? dir.roleOrTermAm : dir.roleOrTermEn}
                  </span>
                </div>
                <div className="md:col-span-6 space-y-1">
                  <h3 className="text-base font-bold text-[#0F172A]">
                    {locale === 'am' ? dir.nameAm : dir.nameEn}
                  </h3>
                  {(dir.noteEn || dir.noteAm) && (
                    <p className="text-xs sm:text-sm text-slate-600">
                      {locale === 'am' ? dir.noteAm : dir.noteEn}
                    </p>
                  )}
                </div>
                <div className="md:col-span-3 md:text-right">
                  <a
                    href={toTelHref(dir.phoneDisplay)}
                    className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold text-[#0F172A] hover:text-[#B45309]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{dir.phoneDisplay}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Official Club Contact Channels */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              {t.leadership.channelsHeading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              {t.leadership.channelsSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <a
              href={toTelHref(clubPhone)}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:border-[#F59E0B] transition-colors space-y-2"
            >
              <Phone className="w-5 h-5 text-[#B45309]" />
              <div className="text-xs font-semibold text-slate-500">
                {t.leadership.phoneLabel}
              </div>
              <div className="text-sm font-bold font-mono-tabular text-[#0F172A]">
                {clubPhone}
              </div>
            </a>

            <a
              href={`mailto:${clubEmail}`}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:border-[#F59E0B] transition-colors space-y-2"
            >
              <Mail className="w-5 h-5 text-[#B45309]" />
              <div className="text-xs font-semibold text-slate-500">
                {t.leadership.emailLabel}
              </div>
              <div className="text-sm font-bold text-[#0F172A] break-all">
                {clubEmail}
              </div>
            </a>

            <a
              href={`https://t.me/${telegramSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white border border-slate-200 rounded-xl p-6 hover:border-[#F59E0B] transition-colors space-y-2"
            >
              <Send className="w-5 h-5 text-[#B45309]" />
              <div className="text-xs font-semibold text-slate-500">
                {t.leadership.telegramLabel}
              </div>
              <div className="text-sm font-bold text-[#0F172A]">
                @{telegramSlug}
              </div>
            </a>

            <a
              href={`https://tiktok.com/@${tiktokSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white border border-slate-200 rounded-xl p-6 hover:border-[#F59E0B] transition-colors space-y-2"
            >
              <ExternalLink className="w-5 h-5 text-[#B45309]" />
              <div className="text-xs font-semibold text-slate-500">
                {t.leadership.tiktokLabel}
              </div>
              <div className="text-sm font-bold text-[#0F172A]">
                tiktok.com/@{tiktokSlug}
              </div>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
