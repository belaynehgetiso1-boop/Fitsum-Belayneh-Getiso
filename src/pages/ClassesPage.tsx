import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useRouter } from '../context/RouterContext.tsx';
import { ClassManualsAndVideosSection } from '../components/courses/ClassManualsAndVideosSection.tsx';

export const ClassesPage: React.FC = () => {
  const { locale, t, navigate } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredHonors =
    selectedCategory === 'all'
      ? t.classes.honorCategories
      : t.classes.honorCategories.filter((c) => c.id === selectedCategory);

  return (
    <div className="bg-[#F8FAFC]">
      {/* Header */}
      <section className="bg-[#0F172A] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-semibold tracking-wide text-amber-400">
              {t.brand.fullName}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              {t.classes.pageTitle}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              {t.classes.pageSubtitle}
            </p>
          </div>
          <div className="lg:col-span-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-700">
              <img
                src="/assets/aistudio/photo_2026-11-24_07-05-03_57a31890.jpg"
                alt="Menorah Pathfinder Guide and unit leader in uniform"
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6 Progressive Classes Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.classes.items.map((cls, index) => (
              <article
                key={cls.id}
                className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                    <span className="text-xs font-mono-tabular font-semibold text-slate-500">
                      0{index + 1} · {t.classes.agePrefix} {cls.age}
                    </span>
                    <span
                      className="text-xs font-semibold flex items-center gap-1.5"
                      style={{ color: cls.hex }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm inline-block"
                        style={{ backgroundColor: cls.hex }}
                        aria-hidden="true"
                      />
                      {cls.colorName}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#0F172A]">
                    {cls.name}
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {cls.focus}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500">
                    {t.classes.requirementsLabel}
                  </p>
                  <ul className="space-y-2">
                    {cls.requirements.map((req) => (
                      <li
                        key={req}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                      >
                        <Check
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: cls.hex }}
                        />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Official Class PDF Manuals & Educational Videos */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ClassManualsAndVideosSection lang={locale} />
        </div>
      </section>

      {/* Specialty & Honor Categories */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                {t.classes.honorsTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                {t.classes.honorsSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-[#F8FAFC] border border-slate-200 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {t.classes.allCategories}
              </button>
              {t.classes.honorCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHonors.map((cat) => (
              <div
                key={cat.id}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-[#0F172A]">
                  {cat.title}
                </h3>
                <ul className="divide-y divide-slate-200/70">
                  {cat.honors.map((h) => (
                    <li
                      key={h}
                      className="py-2 text-sm text-slate-700 first:pt-0 last:pb-0"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('classroom')}
              className="px-6 py-3 text-sm font-bold bg-[#0F172A] text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {t.nav.classroom}
            </button>
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="px-6 py-3 text-sm font-bold bg-[#F59E0B] text-[#0F172A] rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
            >
              {t.nav.courses}
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="px-6 py-3 text-sm font-bold bg-white border border-slate-300 text-[#0F172A] rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t.hero.ctaPrimary}
            </button>
            <button
              type="button"
              onClick={() => navigate('progress')}
              className="px-6 py-3 text-sm font-bold bg-white border border-slate-300 text-[#0F172A] rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t.nav.progress}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
