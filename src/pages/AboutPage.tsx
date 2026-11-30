import React from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

export const AboutPage: React.FC = () => {
  const { locale, t, navigate } = useRouter();

  return (
    <div className="bg-[#F8FAFC]">
      {/* Page Header */}
      <section className="bg-[#0F172A] text-white py-14 lg:py-18 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-wide text-amber-400">
              {t.brand.churchName} · {t.brand.meaningLabel}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              {t.about.pageTitle}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              {t.about.pageSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Section B: Local Menorah Club History (Featured Editorial Split) */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200">
                <SafeImage
                  src="/assets/aistudio/photo_2026-11-24_06-57-24_5463130a.jpg"
                  alt="Menorah Pathfinder Club members inside Durame SDA Church under the መቅረዝ Menorah banner"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center gap-4 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
                <img
                  src="/assets/aistudio/photo_2026-11-19_03-18-29__2__c11be86c.jpg"
                  alt="Menorah Pathfinder Club Official Crest"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#F59E0B] bg-white shrink-0"
                />
                <p className="text-xs text-slate-600 leading-relaxed">
                  {locale === 'am'
                    ? 'ምስል 1 — በዱራሜ ሰባተኛ ቀን አድቬንቲስት ቤተክርስቲያን «መቅረዝ» ከሚለው ባነር ሥር የተነሳ የሜኖራ ክለብ ፎቶና ይፋዊው አርማ።'
                    : 'Fig. 1 — Menorah Pathfinder Club gathered beneath the “መቅረዝ” (Menorah) sanctuary banner at Durame SDA Church, with our official club crest.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                  {t.about.localSectionTitle}
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">
                  {t.about.localSectionLead}
                </p>
              </div>

              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                {t.about.localMilestones.map((m, idx) => (
                  <div
                    key={m.dateEc}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6"
                  >
                    <div className="sm:col-span-4 space-y-1">
                      <span className="text-xs font-mono-tabular font-bold text-[#B45309] block">
                        0{idx + 1} · {m.dateEc}
                      </span>
                    </div>
                    <div className="sm:col-span-8 space-y-1.5">
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {m.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {m.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section A: Global Pathfinder Roots & Philosophy */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Global Heritage */}
          <div className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                {t.about.globalSectionTitle}
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                {t.about.globalSectionLead}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.about.globalTimeline.map((item) => (
                <article
                  key={item.year}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
                >
                  <div className="text-2xl font-extrabold font-mono-tabular text-[#DC2626]">
                    {item.year}
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Philosophy */}
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-8">
            <div className="max-w-3xl space-y-3 pb-6 border-b border-slate-200">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                {t.about.philosophyTitle}
              </h2>
              <p className="text-lg font-medium text-[#B45309]">
                {t.about.philosophyVerse}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {t.about.philosophyPillars.map((pillar, idx) => (
                <div key={pillar.title} className="space-y-2">
                  <div className="text-xs font-mono-tabular font-bold text-slate-400">
                    0{idx + 1}.
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => navigate('leadership')}
                className="px-5 py-2.5 text-sm font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {t.nav.leadership}
              </button>
              <button
                type="button"
                onClick={() => navigate('register')}
                className="px-5 py-2.5 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
              >
                {t.nav.join}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
