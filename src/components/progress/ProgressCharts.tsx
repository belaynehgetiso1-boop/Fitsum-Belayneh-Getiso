import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, BookOpen, CheckCircle2, Shield } from 'lucide-react';
import {
  getClassTrack,
  HONOR_CATEGORY_GROUPS,
  PATHFINDER_HONORS_CATALOG,
} from '../../lib/pathfinderCurriculum.ts';
import { PATHFINDER_COURSES } from '../../lib/pathfinderCourses.ts';

interface ProgressChartsProps {
  assignedClass: string;
  earnedHonors: string[];
  completedRequirements: string[];
  completedCourses: string[];
  lang: 'en' | 'am';
  compact?: boolean;
}

const PILLARS: Array<{
  id: 'Spiritual' | 'Outdoor' | 'Service' | 'Leadership';
  labelEn: string;
  labelAm: string;
  color: string;
}> = [
  { id: 'Spiritual', labelEn: 'Spiritual', labelAm: 'መንፈሳዊ', color: '#B45309' },
  { id: 'Outdoor', labelEn: 'Outdoor', labelAm: 'የውጪ ጉዞ', color: '#15803D' },
  { id: 'Service', labelEn: 'Service', labelAm: 'አገልግሎት', color: '#1D4ED8' },
  { id: 'Leadership', labelEn: 'Leadership', labelAm: 'አመራር', color: '#7C3AED' },
];

export const ProgressCharts: React.FC<ProgressChartsProps> = ({
  assignedClass,
  earnedHonors,
  completedRequirements,
  completedCourses,
  lang,
  compact = false,
}) => {
  const isAm = lang === 'am';
  const track = useMemo(() => getClassTrack(assignedClass), [assignedClass]);

  const honorCategoryData = useMemo(() => {
    const earnedSet = new Set(earnedHonors.map((h) => h.trim().toLowerCase()));
    return HONOR_CATEGORY_GROUPS.map((group) => {
      const total = group.honors.length || 1;
      const earned = group.honors.filter((h) =>
        earnedSet.has(h.toLowerCase()),
      ).length;
      const pct = Math.round((earned / total) * 100);
      return {
        id: group.id,
        name: isAm ? group.shortAm : group.shortEn,
        fullTitle: isAm ? group.titleAm : group.titleEn,
        pct,
        earned,
        total,
        color: group.color,
      };
    });
  }, [earnedHonors, isAm]);

  const classPillarData = useMemo(() => {
    const reqSet = new Set(completedRequirements);
    return PILLARS.map((pillar) => {
      const items = track.requirements.filter((r) => r.pillar === pillar.id);
      const total = items.length;
      const done = items.filter((r) => reqSet.has(r.id)).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        id: pillar.id,
        name: isAm ? pillar.labelAm : pillar.labelEn,
        pct,
        done,
        total,
        color: pillar.color,
        hasItems: total > 0,
      };
    }).filter((item) => item.hasItems);
  }, [track, completedRequirements, isAm]);

  const overallClassPct = useMemo(() => {
    const total = track.requirements.length || 1;
    const done = track.requirements.filter((r) =>
      completedRequirements.includes(r.id),
    ).length;
    return Math.round((done / total) * 100);
  }, [track, completedRequirements]);

  const overallHonorsPct = useMemo(() => {
    const total = PATHFINDER_HONORS_CATALOG.length || 1;
    const catalogSet = new Set(
      PATHFINDER_HONORS_CATALOG.map((h) => h.toLowerCase()),
    );
    const matched = earnedHonors.filter((h) =>
      catalogSet.has(h.toLowerCase()),
    ).length;
    return Math.round((matched / total) * 100);
  }, [earnedHonors]);

  const overallCoursesPct = useMemo(() => {
    const total = PATHFINDER_COURSES.length || 1;
    const validIds = new Set(PATHFINDER_COURSES.map((c) => c.id));
    const done = completedCourses.filter((id) => validIds.has(id)).length;
    return Math.round((done / total) * 100);
  }, [completedCourses]);

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {isAm ? 'የክፍል መስፈርቶች' : `${track.id} Requirements`}
            </p>
            <p className="text-2xl font-extrabold font-mono-tabular text-[#0F172A] mt-0.5">
              {overallClassPct}%
            </p>
            <p className="text-[11px] text-slate-500 font-mono-tabular">
              {
                track.requirements.filter((r) =>
                  completedRequirements.includes(r.id),
                ).length
              }
              /{track.requirements.length} {isAm ? 'ተጠናቋል' : 'completed'}
            </p>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
        </div>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {isAm ? 'የክህሎት ባጆች' : 'Honor Categories'}
            </p>
            <p className="text-2xl font-extrabold font-mono-tabular text-[#B45309] mt-0.5">
              {overallHonorsPct}%
            </p>
            <p className="text-[11px] text-slate-500 font-mono-tabular">
              {earnedHonors.length}/{PATHFINDER_HONORS_CATALOG.length}{' '}
              {isAm ? 'ባጆች' : 'honors earned'}
            </p>
          </div>
          <Award className="w-7 h-7 text-[#B45309] shrink-0" />
        </div>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {isAm ? 'ልዩ ኮርሶች' : 'Portal Courses'}
            </p>
            <p className="text-2xl font-extrabold font-mono-tabular text-[#1D4ED8] mt-0.5">
              {overallCoursesPct}%
            </p>
            <p className="text-[11px] text-slate-500 font-mono-tabular">
              {completedCourses.length}/{PATHFINDER_COURSES.length}{' '}
              {isAm ? 'ርዕሶች' : 'modules done'}
            </p>
          </div>
          <BookOpen className="w-7 h-7 text-[#1D4ED8] shrink-0" />
        </div>
      </div>

      {/* Recharts Two-Column Analytics */}
      <div
        className={`grid grid-cols-1 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-2'} gap-5`}
      >
        {/* Chart 1: Honor Categories % */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-[#0F172A]">
                {isAm
                  ? 'በባጅ ዘርፎች የተገኘ ውጤት (%)'
                  : 'Completion by Honor Category (%)'}
              </h4>
              <p className="text-[11px] text-slate-500">
                {isAm
                  ? 'በ6 የጎዳና ፈላጊ ዘርፎች ያገኙት ባጅ'
                  : 'Progress across the 6 Pathfinder specialty disciplines'}
              </p>
            </div>
            <Shield className="w-4 h-4 text-[#B45309] shrink-0" />
          </div>

          <div className={compact ? 'h-52 w-full' : 'h-64 w-full'}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={honorCategoryData}
                margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#F8FAFC' }}
                  labelStyle={{ color: '#FBBF24', fontWeight: 700 }}
                  formatter={(value, _name, item) => {
                    const p = (
                      item as {
                        payload?: {
                          earned?: number;
                          total?: number;
                          fullTitle?: string;
                        };
                      }
                    )?.payload;
                    return [
                      `${value ?? 0}% (${p?.earned ?? 0}/${p?.total ?? 0})`,
                      p?.fullTitle || '',
                    ];
                  }}
                />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]} maxBarSize={42}>
                  {honorCategoryData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Class Requirements by Pillar % */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-[#0F172A]">
                {isAm
                  ? `የ${track.nameAm} ክፍል መስፈርቶች (%)`
                  : `${track.id} Class Requirements by Pillar (%)`}
              </h4>
              <p className="text-[11px] text-slate-500">
                {isAm
                  ? 'መንፈሳዊ፣ የውጪ ጉዞ፣ አገልግሎት እና የአመራር መስፈርቶች'
                  : 'Breakdown of Spiritual, Outdoor, Service & Leadership milestones'}
              </p>
            </div>
            <span
              className="px-2 py-0.5 text-[11px] font-bold text-white rounded-md"
              style={{ backgroundColor: track.colorHex }}
            >
              {track.id}
            </span>
          </div>

          <div className={compact ? 'h-52 w-full' : 'h-64 w-full'}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={classPillarData}
                layout="vertical"
                margin={{ top: 8, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={84}
                  tick={{ fontSize: 11, fill: '#0F172A', fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#F8FAFC' }}
                  labelStyle={{ color: '#FBBF24', fontWeight: 700 }}
                  formatter={(value, _name, item) => {
                    const p = (
                      item as {
                        payload?: {
                          done?: number;
                          total?: number;
                          name?: string;
                        };
                      }
                    )?.payload;
                    return [
                      `${value ?? 0}% (${p?.done ?? 0}/${p?.total ?? 0})`,
                      p?.name || '',
                    ];
                  }}
                />
                <Bar dataKey="pct" radius={[0, 6, 6, 0]} maxBarSize={28}>
                  {classPillarData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
