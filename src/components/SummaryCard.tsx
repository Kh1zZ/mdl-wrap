import { forwardRef } from 'react';
import { Film } from 'lucide-react';
import type { WrapAnalytics } from '../lib/analytics';
import { formatHours, formatInt, formatRating } from '../lib/format';
import { cn } from './Primitives';

export interface SummaryCardProps {
  analytics: WrapAnalytics;
  username: string;
  actorRole: 'main' | 'all';
  className?: string;
}

export const SummaryCard = forwardRef<HTMLDivElement, SummaryCardProps>(function SummaryCard(
  { analytics, username, actorRole, className },
  ref,
) {
  const a = analytics;
  const actor = actorRole === 'main' ? a.favoriteActorMain : a.favoriteActorAll;
  const topMovie = a.moviesOfYear[0];
  const topSeries = a.seriesOfYear[0];
  const maxMonth = Math.max(1, ...a.monthly.map((month) => month.titles));
  const isEstimate = a.dataQuality.estimatedDurationCount > 0;

  const highlights = [
    { label: 'Top genre', value: a.topGenres[0]?.name ?? '—' },
    { label: 'Favorite actor', value: actor?.name ?? '—' },
    { label: 'Movie of the year', value: topMovie?.item.title ?? '—' },
    { label: 'Series of the year', value: topSeries?.item.title ?? '—' },
  ];

  return (
    <div
      ref={ref}
      className={cn(
        'relative flex w-[340px] shrink-0 flex-col overflow-hidden rounded-[1.75rem] border border-line-strong bg-[#08090c] p-6 pb-5 text-bone',
        className,
      )}
      style={{
        backgroundImage:
          'radial-gradient(ellipse 85% 55% at 88% 0%, rgba(255,184,77,0.2), transparent 62%), radial-gradient(ellipse 70% 45% at 0% 100%, rgba(255,107,107,0.12), transparent 64%)',
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(115deg, transparent 0 18px, rgba(255,255,255,0.5) 18px 19px)',
        }}
      />

      <div className="relative flex items-center justify-between">
        <span className="flex items-center gap-2 font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-bone">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-ember text-ink">
            <Film size={12} strokeWidth={2.4} />
          </span>
          MDL/Wrap
        </span>
        <span className="rounded-full border border-ember/30 bg-ember/10 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-ember">
          {a.periodLabel} recap
        </span>
      </div>

      <div className="relative mt-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-mute">@{username}</p>
        <p className="mt-1 font-display text-[3.4rem] leading-[0.85] tracking-[-0.02em] sm:text-[3.8rem]">
          {a.periodLabel === 'All-Time' ? (
            <>
              All-Time
              <br />
              <span className="italic text-ember">in feelings.</span>
            </>
          ) : (
            <>
              {a.periodLabel}
              <br />
              <span className="italic text-ember">in feelings.</span>
            </>
          )}
        </p>
      </div>

      <div className="relative mt-5 grid grid-cols-3 gap-2 border-y border-line py-3.5">
        <div>
          <p className="font-display text-3xl leading-none">{formatInt(a.totals.totalWatched)}</p>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-mute">
            titles watched
          </p>
        </div>
        <div>
          <p className="font-display text-3xl leading-none">
            {isEstimate ? '≈' : ''}
            {formatHours(a.totals.totalHours)}
          </p>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-mute">hours</p>
        </div>
        <div>
          <p className="font-display text-3xl leading-none">{formatRating(a.totals.avgRating)}</p>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-mute">
            avg. score
          </p>
        </div>
      </div>

      <div className="relative mt-4 grid flex-1 grid-cols-2 gap-x-4 gap-y-3">
        {highlights.map((highlight) => (
          <div key={highlight.label} className="min-w-0">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mute/70">
              {highlight.label}
            </p>
            <p className="mt-0.5 truncate font-display text-xl leading-tight text-bone">
              {highlight.value}
            </p>
          </div>
        ))}
      </div>

      <div className="relative mt-3">
        <div className="flex items-end justify-between gap-2">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mute/70">
            Monthly pulse
          </p>
          <p className="max-w-[60%] truncate text-right font-mono text-[8px] text-mute">
            {a.mostActiveMonth ? `peak: ${a.mostActiveMonth.fullLabel}` : 'no dated titles'}
          </p>
        </div>
        <div className="mt-1.5 flex h-9 items-end gap-1">
          {a.monthly.map((month) => (
            <div
              key={month.month}
              className={cn(
                'flex-1 rounded-t-[2px]',
                month.month === a.mostActiveMonth?.month && month.titles > 0
                  ? 'bg-ember'
                  : month.titles > 0
                    ? 'bg-bone/30'
                    : 'bg-bone/10',
              )}
              style={{
                height: month.titles > 0 ? `${Math.max(10, (month.titles / maxMonth) * 100)}%` : '2px',
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-3 whitespace-nowrap border-t border-line pt-3 font-mono text-[8px] uppercase tracking-[0.14em] text-mute/70">
        <span>100% client-side · stays on your device</span>
        <span className="text-ember">mdlwrap</span>
      </div>
    </div>
  );
});
