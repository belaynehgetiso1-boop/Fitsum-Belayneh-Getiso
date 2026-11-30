import React from 'react';
import { formatGregorianDate, toEthiopianDate } from '../lib/ethiopianDate.ts';
import type { Locale } from '../i18n/translations.ts';

interface DualCalendarLineProps {
  isoDate: string | Date;
  ethiopianLabel?: string | null;
  locale: Locale;
  dark?: boolean;
}

export const DualCalendarLine: React.FC<DualCalendarLineProps> = ({
  isoDate,
  ethiopianLabel,
  locale,
  dark = false,
}) => {
  const gregorian = formatGregorianDate(isoDate, locale);
  const computedEc = toEthiopianDate(isoDate);
  const ecDisplay =
    ethiopianLabel ||
    (locale === 'am' ? computedEc.formattedAm : computedEc.formattedEn);

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono-tabular ${
        dark ? 'text-amber-300' : 'text-slate-600'
      }`}
    >
      <span className="font-medium">{gregorian}</span>
      <span aria-hidden="true" className={dark ? 'text-slate-500' : 'text-slate-400'}>
        ·
      </span>
      <span className={dark ? 'text-slate-200' : 'text-[#0F172A] font-medium'}>
        {ecDisplay}
      </span>
    </div>
  );
};
