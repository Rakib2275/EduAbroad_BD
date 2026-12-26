import Link from 'next/link';
import { MapPin, Star, Globe, ArrowRight } from 'lucide-react';
import { Agency } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrencyBdt } from '@/lib/utils';

export function AgencyCard({ agency }: { agency: Agency }) {
  return (
    <Card className="group flex flex-col justify-between transition-all hover:border-[#2E75B6]/50 hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FA] text-base font-bold text-[#1E3A5F]">
              {agency.logoUrl ? (
                <img
                  src={agency.logoUrl}
                  alt={agency.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
              ) : (
                agency.name.slice(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 group-hover:text-[#2E75B6]">
                {agency.name}
              </h3>
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {agency.city}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200/80">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {agency.averageRating.toFixed(1)}
            <span className="text-amber-600/80">({agency.totalReviews})</span>
          </div>
        </div>

        {agency.tagline && (
          <p className="mt-3 line-clamp-2 text-sm text-slate-600">{agency.tagline}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {agency.supportedCountries.slice(0, 4).map((c) => (
            <span
              key={c}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
            >
              <Globe className="h-3 w-3 text-[#2E75B6]" />
              {c}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
          <div>
            <span className="text-slate-400">Service fee from</span>
            <p className="font-semibold text-slate-800">
              {formatCurrencyBdt(agency.serviceFeeMinBdt)}
            </p>
          </div>
          <Link
            href={`/agencies/${agency.id}`}
            className="inline-flex items-center gap-1 font-semibold text-[#2E75B6] hover:text-[#1E3A5F]"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
