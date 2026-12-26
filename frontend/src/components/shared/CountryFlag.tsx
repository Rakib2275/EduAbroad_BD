'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

const COUNTRY_NAME_TO_ISO2: Record<string, string> = {
  'united states': 'us',
  'united states of america': 'us',
  usa: 'us',
  canada: 'ca',
  australia: 'au',
  'united kingdom': 'gb',
  'great britain': 'gb',
  uk: 'gb',
  germany: 'de',
  japan: 'jp',
  finland: 'fi',
  denmark: 'dk',
  malaysia: 'my',
  china: 'cn',
  france: 'fr',
  italy: 'it',
  spain: 'es',
  netherlands: 'nl',
  sweden: 'se',
  norway: 'no',
  switzerland: 'ch',
  ireland: 'ie',
  'new zealand': 'nz',
  'south korea': 'kr',
  singapore: 'sg',
  india: 'in',
  bangladesh: 'bd',
  turkey: 'tr',
  russia: 'ru',
  brazil: 'br',
  poland: 'pl',
  austria: 'at',
  belgium: 'be',
  portugal: 'pt',
  hungary: 'hu',
  'czech republic': 'cz',
  czechia: 'cz',
  afghanistan: 'af',
  albania: 'al',
  algeria: 'dz',
  andorra: 'ad',
  angola: 'ao',
  argentina: 'ar',
  armenia: 'am',
  azerbaijan: 'az',
  bahrain: 'bh',
  belarus: 'by',
  bhutan: 'bt',
  bolivia: 'bo',
  bosnia: 'ba',
  bulgaria: 'bg',
  cambodia: 'kh',
  chile: 'cl',
  colombia: 'co',
  croatia: 'hr',
  cyprus: 'cy',
  egypt: 'eg',
  estonia: 'ee',
  ethiopia: 'et',
  georgia: 'ge',
  ghana: 'gh',
  greece: 'gr',
  'hong kong': 'hk',
  iceland: 'is',
  indonesia: 'id',
  iran: 'ir',
  iraq: 'iq',
  israel: 'il',
  jordan: 'jo',
  kazakhstan: 'kz',
  kenya: 'ke',
  kuwait: 'kw',
  latvia: 'lv',
  lebanon: 'lb',
  lithuania: 'lt',
  luxembourg: 'lu',
  malta: 'mt',
  mexico: 'mx',
  morocco: 'ma',
  nepal: 'np',
  nigeria: 'ng',
  oman: 'om',
  pakistan: 'pk',
  peru: 'pe',
  philippines: 'ph',
  qatar: 'qa',
  romania: 'ro',
  'saudi arabia': 'sa',
  serbia: 'rs',
  slovakia: 'sk',
  slovenia: 'si',
  'south africa': 'za',
  'sri lanka': 'lk',
  taiwan: 'tw',
  thailand: 'th',
  tunisia: 'tn',
  ukraine: 'ua',
  'united arab emirates': 'ae',
  vietnam: 'vn',
};

function resolveIso2(name?: string | null, code?: string | null): string | null {
  const n = (name ?? '').trim().toLowerCase();
  if (n && COUNTRY_NAME_TO_ISO2[n]) {
    return COUNTRY_NAME_TO_ISO2[n];
  }
  const c = (code ?? '').trim().toLowerCase().replace(/\d+$/, '');
  if (c.length === 2) return c;
  if (c.length >= 2) return c.slice(0, 2);
  return null;
}

export function CountryFlag({
  name,
  code,
  flagUrl,
  size = 'md',
  className,
}: {
  name?: string | null;
  code?: string | null;
  flagUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const iso2 = resolveIso2(name, code);
  const src = flagUrl || (iso2 ? `https://flagcdn.com/w80/${iso2}.png` : null);

  const sizeClasses =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg text-xs'
      : size === 'lg'
      ? 'h-12 w-12 rounded-xl text-base'
      : 'h-10 w-10 rounded-xl text-sm';

  if (!src || failed) {
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center bg-[#EBF3FA] font-bold text-[#1E3A5F]',
          sizeClasses,
          className
        )}
      >
        {(code || name || 'CT').slice(0, 3).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name ? `${name} flag` : 'Country flag'}
      onError={() => setFailed(true)}
      className={cn(
        'shrink-0 border border-slate-200/80 bg-white object-cover shadow-xs',
        sizeClasses,
        className
      )}
    />
  );
}
