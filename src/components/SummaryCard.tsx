import { forwardRef, useState } from 'react';
import { Film } from 'lucide-react';
import { getShareCardPicks, type WrapAnalytics } from '../lib/analytics';
import { formatHours, formatInt, formatRating, initials, titleHue } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { usePosterOverrides } from '../lib/poster-context';
import { itemKey, resolvePoster } from '../lib/posters';
import type { MdlItem } from '../lib/schema';
import { cn } from './Primitives';

export interface SummaryCardProps {
  analytics: WrapAnalytics;
  username: string;
  actorRole: 'main' | 'all';
  /**
   * Preloaded poster data URLs keyed by item id (used for PNG export so the
   * canvas never touches an external image). When omitted, live poster URLs /
   * saved overrides are used for the on-screen preview.
   */
  posterUrls?: Record<string, string | null>;
  className?: string;
}

function CardPoster({ item, src }: { item: MdlItem; src: string | null }) {
  const { t } = useI18n();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hue = titleHue(item.title);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-line bg-ink-2">
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          background: `linear-gradient(150deg, hsl(${hue} 42% 26%) 0%, hsl(${(hue + 38) % 360} 34% 13%) 55%, #0a0b0e 100%)`,
        }}
        aria-hidden="true"
      >
        <span className="font-display text-3xl leading-none text-white/85">
          {initials(item.title)}
        </span>
      </div>
      {showImage ? (
        <img
          src={src as string}
          alt={t('Poster for {title}', { title: item.title })}
          onError={() => setFailedSrc(src)}
          className="relative h-full w-full object-cover"
        />
      ) : null}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10" />
    </div>
  );
}

export const SummaryCard = forwardRef<HTMLDivElement, SummaryCardProps>(function SummaryCard(
  { analytics, username, actorRole, posterUrls, className },
  ref,
) {
  const { t, tp } = useI18n();
  const overrides = usePosterOverrides();
  const a = analytics;
  const actor = actorRole === 'main' ? a.favoriteActorMain : a.favoriteActorAll;
  const maxMonth = Math.max(1, ...a.monthly.map((month) => month.titles));
  const isEstimate = a.dataQuality.estimatedDurationCount > 0;
  const picks = getShareCardPicks(a);
  const displayPeriod = a.periodLabel === 'All-Time' ? t('All-Time') : a.periodLabel;
  const longPeriod = displayPeriod.length > 10;

  const posterFor = (item: MdlItem): string | null => {
    if (posterUrls) return posterUrls[itemKey(item)] ?? null;
    return resolvePoster(item, overrides);
  };

  const highlights = [
    { label: t('Top genre'), value: a.topGenres[0]?.name ?? '—' },
    { label: t('Favorite actor'), value: actor?.name ?? '—' },
    { label: t('Top country'), value: a.favoriteCountry?.name ?? '—' },
    {
      label: t('Peak month'),
      value: a.mostActiveMonth ? t(a.mostActiveMonth.fullLabel) : '—',
    },
  ];

  return (
    <div
      ref={ref}
      className={cn(
        'relative flex w-[360px] shrink-0 flex-col overflow-hidden rounded-[1.75rem] border border-line-strong bg-[#08090c] p-6 pb-5 text-bone',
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
          {t('{period} recap', { period: displayPeriod })}
        </span>
      </div>

      <div className="relative mt-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-mute">@{username}</p>
        <p
          className={cn(
            'mt-1 font-display tracking-[-0.02em]',
            longPeriod
              ? 'text-[2.3rem] leading-[0.95]'
              : 'text-[3.2rem] leading-[0.85] sm:text-[3.5rem]',
          )}
        >
          {displayPeriod}
          <br />
          <span className="italic text-ember">{t('in feelings.')}</span>
        </p>
      </div>

      {picks.length > 0 ? (
        <div className="relative mt-5">
          <div className="grid grid-cols-3 gap-2.5">
            {picks.map((pick) => (
              <div key={itemKey(pick.item)} className="min-w-0">
                <CardPoster item={pick.item} src={posterFor(pick.item)} />
                <p className="mt-1.5 truncate font-mono text-[7px] uppercase tracking-[0.14em] text-ember/90">
                  {t(pick.label)}
                </p>
                <p className="mt-0.5 break-words font-display text-[13px] leading-[1.1] text-bone">
                  {pick.item.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="relative mt-5 grid grid-cols-3 gap-2 border-y border-line py-3.5">
        <div>
          <p className="font-display text-3xl leading-none">{formatInt(a.totals.totalWatched)}</p>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-mute">
            {tp(a.totals.totalWatched, 'title watched', 'titles watched')}
          </p>
        </div>
        <div>
          <p className="font-display text-3xl leading-none">
            {isEstimate ? '≈' : ''}
            {formatHours(a.totals.totalHours)}
          </p>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-mute">
            {t('hours')}
          </p>
        </div>
        <div>
          <p className="font-display text-3xl leading-none">{formatRating(a.totals.avgRating)}</p>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-mute">
            {t('avg. score')}
          </p>
        </div>
      </div>

      <div className="relative mt-4 grid flex-1 grid-cols-2 gap-x-4 gap-y-3">
        {highlights.map((highlight) => (
          <div key={highlight.label} className="min-w-0">
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mute/70">
              {highlight.label}
            </p>
            <p className="mt-0.5 truncate font-display text-lg leading-tight text-bone">
              {highlight.value}
            </p>
          </div>
        ))}
      </div>

      <div className="relative mt-3">
        <div className="flex items-end justify-between gap-2">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mute/70">
            {t('Monthly pulse')}
          </p>
          <p className="max-w-[60%] truncate text-right font-mono text-[8px] text-mute">
            {a.mostActiveMonth
              ? t('peak: {month}', { month: t(a.mostActiveMonth.fullLabel) })
              : t('no dated titles')}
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
        <span>{t('100% client-side · stays on your device')}</span>
        <span className="text-ember">mdlwrap</span>
      </div>
    </div>
  );
});
