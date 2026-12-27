import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  Briefcase,
  Clock,
  Download,
  Film,
  Globe2,
  LayoutGrid,
  PenLine,
  Plane,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  Tv,
  Users,
} from 'lucide-react';
import type {
  ActorRoleMode,
  BingeSpeedEntry,
  FrequencyStat,
  HotTakeEntry,
  TitlePick,
  WrapAnalytics,
} from '../lib/analytics';
import {
  formatHours,
  formatInt,
  formatPct,
  formatRating,
  formatRuntime,
  formatSigned,
  pluralize,
} from '../lib/format';
import { MonthlyChart } from './MonthlyChart';
import {
  BarList,
  EmptyNote,
  Eyebrow,
  Pills,
  Poster,
  ScoreBadge,
  SegmentedControl,
  cn,
} from './Primitives';
import { ScoreHistogram } from './ScoreHistogram';
import { SummaryCard } from './SummaryCard';

interface StoryModeProps {
  analytics: WrapAnalytics;
  username: string;
  actorRole: ActorRoleMode;
  onActorRoleChange: (role: ActorRoleMode) => void;
  onShare: () => void;
  onOpenDashboard: () => void;
}

function SlideFrame({
  number,
  eyebrow,
  title,
  subtitle,
  children,
  footer,
  className,
}: {
  number: string;
  eyebrow: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'glass-panel card-glow relative flex min-h-[560px] flex-col overflow-hidden rounded-[1.5rem] p-5 sm:min-h-[620px] sm:rounded-[2rem] sm:p-10 lg:p-12',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 right-0 select-none font-display text-[7rem] leading-none text-bone/[0.04] sm:-top-1 sm:right-3 sm:text-[11rem]"
      >
        {number}
      </span>
      <div className="relative">
        <Eyebrow>{eyebrow}</Eyebrow>
        {title ? (
          <h2 className="mt-3 max-w-4xl text-balance font-display text-4xl leading-[0.98] tracking-[-0.015em] text-bone sm:text-5xl lg:text-[3.6rem]">
            {title}
          </h2>
        ) : null}
        {subtitle ? (
          <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-mute sm:text-[15px]">
            {subtitle}
          </p>
        ) : null}
      </div>
      <div className="relative mt-7 flex flex-1 flex-col">{children}</div>
      {footer ? (
        <div className="relative mt-6 border-t border-line pt-4 text-xs leading-relaxed text-mute">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

function MiniPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-2xl border border-line bg-black/20 p-4 sm:p-5', className)}>
      {children}
    </div>
  );
}

function CoverStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-black/20 p-3.5 sm:p-4">
      <p className="font-display text-2xl leading-none tracking-tight text-bone sm:text-3xl">
        {value}
      </p>
      <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-mute sm:text-[10px]">
        {label}
      </p>
    </div>
  );
}

function PersonCard({
  label,
  stat,
  icon,
  headerAction,
  hint,
}: {
  label: string;
  stat: FrequencyStat | null;
  icon: ReactNode;
  headerAction?: ReactNode;
  hint?: string;
}) {
  return (
    <MiniPanel className="flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
          <span className="text-ember">{icon}</span>
          {label}
        </span>
        {headerAction}
      </div>
      {stat ? (
        <>
          <p className="mt-3 break-words font-display text-2xl leading-tight text-bone sm:text-3xl">
            {stat.name}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-mute">
            <span>
              <span className="text-bone">{stat.count}</span> {pluralize(stat.count, 'title')}
            </span>
            {stat.avgScore != null ? (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ember">
                <Star size={10} fill="currentColor" />
                avg {formatRating(stat.avgScore)}
              </span>
            ) : null}
          </div>
          {stat.titles.length ? (
            <p className="mt-2 truncate text-[11px] text-mute/70">
              {stat.titles.slice(0, 2).join(' · ')}
              {stat.titles.length > 2 ? ' · …' : ''}
            </p>
          ) : null}
        </>
      ) : (
        <p className="mt-3 text-sm text-mute">Not enough credit metadata in this timeframe.</p>
      )}
      {hint ? <p className="mt-3 text-[11px] leading-relaxed text-mute/65">{hint}</p> : null}
    </MiniPanel>
  );
}

function PodiumList({ picks, startRank = 2 }: { picks: TitlePick[]; startRank?: number }) {
  if (picks.length === 0) return null;
  return (
    <ul className="mt-5 divide-y divide-line border-t border-line">
      {picks.map((pick, index) => (
        <li key={String(pick.item.id)} className="flex items-center gap-3 py-2.5">
          <span className="w-5 font-mono text-[11px] text-mute/60">{startRank + index}</span>
          <Poster item={pick.item} className="w-9" showType={false} compact />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-bone">{pick.item.title}</p>
            <p className="font-mono text-[10px] text-mute">
              {pick.item.year ?? '—'} · {pick.item.type ?? 'Title'}
            </p>
          </div>
          <ScoreBadge score={pick.score} />
        </li>
      ))}
    </ul>
  );
}

function TitleHero({ pick }: { pick: TitlePick }) {
  const item = pick.item;
  return (
    <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:gap-7">
      <Poster item={item} className="w-36 sm:w-48" />
      <div className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ember/25 bg-ember/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ember">
          #1 pick
        </span>
        <h3 className="mt-3 break-words font-display text-3xl leading-[1.02] text-bone sm:text-5xl">
          {item.title}
        </h3>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
          {[item.year, item.type, item.country].filter(Boolean).join(' · ')}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <ScoreBadge score={pick.score} />
          {pick.globalScore != null ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-mute">
              MDL {formatRating(pick.globalScore)}
            </span>
          ) : null}
          {pick.timesRewatched > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-rose/25 bg-rose/10 px-2.5 py-1 font-mono text-[10px] text-rose">
              ↻ {pick.timesRewatched}× rewatched
            </span>
          ) : null}
        </div>
        {item.genres.length ? (
          <p className="mt-4 text-sm leading-relaxed text-mute">
            {item.genres.join(' · ')}
          </p>
        ) : null}
        {pick.dateFinish ? (
          <p className="mt-1 font-mono text-[10px] text-mute/60">Finished {pick.dateFinish}</p>
        ) : null}
      </div>
    </div>
  );
}

function HotTakeCard({
  kind,
  entry,
}: {
  kind: 'gem' | 'unpopular';
  entry: HotTakeEntry | null;
}) {
  const isGem = kind === 'gem';
  return (
    <MiniPanel className="flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]',
            isGem ? 'text-sage' : 'text-rose',
          )}
        >
          {isGem ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {isGem ? 'Biggest hidden gem' : 'Biggest unpopular opinion'}
        </span>
        {entry ? (
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold',
              isGem
                ? 'border-sage/25 bg-sage/10 text-sage'
                : 'border-rose/25 bg-rose/10 text-rose',
            )}
          >
            {formatSigned(entry.diff)}
          </span>
        ) : null}
      </div>

      {entry ? (
        <div className="mt-4 flex items-center gap-3.5">
          <Poster item={entry.item} className="w-16 sm:w-20" showType={false} compact />
          <div className="min-w-0">
            <p className="break-words font-display text-2xl leading-tight text-bone">
              {entry.item.title}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-mute">
              You {formatRating(entry.score)} · MDL {formatRating(entry.globalScore)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-mute">
              {isGem
                ? `You rated this ${formatRating(entry.diff)} points above the crowd.`
                : `The crowd is ${formatRating(Math.abs(entry.diff))} points higher on this one than you.`}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <EmptyNote>
            Needs both a personal score and an MDL community score to calculate this take.
          </EmptyNote>
        </div>
      )}
    </MiniPanel>
  );
}

function BingeCard({
  label,
  entry,
  tone,
}: {
  label: string;
  entry: BingeSpeedEntry | null;
  tone: 'fast' | 'slow';
}) {
  return (
    <MiniPanel className="flex flex-col">
      <span
        className={cn(
          'font-mono text-[10px] uppercase tracking-[0.16em]',
          tone === 'fast' ? 'text-ember' : 'text-sky',
        )}
      >
        {label}
      </span>
      {entry ? (
        <>
          <p className="mt-3 line-clamp-2 font-display text-2xl leading-tight text-bone">
            {entry.item.title}
          </p>
          <p className="mt-2 font-display text-4xl leading-none text-bone">
            {entry.days === 0 ? 'Same day' : `${entry.days} ${pluralize(entry.days, 'day')}`}
          </p>
          <p className="mt-2 font-mono text-[10px] text-mute">
            {entry.episodes > 0 ? `${entry.episodes} episodes` : 'Movie night'} ·{' '}
            {entry.item.date_start} → {entry.item.date_finish}
          </p>
        </>
      ) : (
        <p className="mt-3 text-sm text-mute">
          Needs a completed title with valid start and finish dates.
        </p>
      )}
    </MiniPanel>
  );
}

export function StoryMode({
  analytics: a,
  username,
  actorRole,
  onActorRoleChange,
  onShare,
  onOpenDashboard,
}: StoryModeProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const slides = useMemo(() => {
    const actor = actorRole === 'main' ? a.favoriteActorMain : a.favoriteActorAll;
    const totalMonthsTitles = a.monthly.reduce((sum, month) => sum + month.titles, 0);
    const isEst = a.dataQuality.estimatedDurationCount > 0;
    const completionPct = a.completion.completionRate ?? 0;

    return [
      // 01 — Cover
      {
        id: 'cover',
        label: 'Cover',
        content: (
          <SlideFrame
            number="01"
            eyebrow={`MDLWrap presents · ${a.periodLabel}`}
            className="justify-between"
            footer="Use ← → on your keyboard, swipe, or tap the arrows to move through your story."
          >
            <div className="flex flex-1 flex-col justify-center">
              <h2 className="font-display text-[2.9rem] leading-[0.9] tracking-[-0.025em] text-bone sm:text-6xl lg:text-7xl">
                {a.periodLabel === 'All-Time' ? (
                  <>
                    Every era,
                    <br />
                    <span className="italic text-ember">in feelings.</span>
                  </>
                ) : (
                  <>
                    {a.periodLabel},
                    <br />
                    <span className="italic text-ember">in feelings.</span>
                  </>
                )}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-bone/70 sm:text-[15px]">
                A private look back at @{username}'s{' '}
                <span className="text-bone">{formatInt(a.totals.totalWatched)}</span>{' '}
                {pluralize(a.totals.totalWatched, 'finished title')} — the hours, the obsessions,
                and the opinions nobody asked for.
              </p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              <CoverStat value={formatInt(a.totals.totalWatched)} label="Titles watched" />
              <CoverStat
                value={`${isEst ? '≈' : ''}${formatHours(a.totals.totalHours)}`}
                label="Hours watched"
              />
              <CoverStat value={formatRating(a.totals.avgRating)} label="Average score" />
              <CoverStat value={a.topGenres[0]?.name ?? '—'} label="Top genre" />
            </div>
          </SlideFrame>
        ),
      },

      // 02 — Watch time
      {
        id: 'watch-time',
        label: 'Watch time',
        content: (
          <SlideFrame
            number="02"
            eyebrow="Core 01 · Total watch time"
            title={
              <>
                You spent{' '}
                <span className="italic text-ember">
                  {isEst ? '≈' : ''}
                  {formatHours(a.totals.totalHours)} hours
                </span>{' '}
                in other worlds.
              </>
            }
            subtitle={`That's ${formatRuntime(a.totals.totalMinutes)} of drama and film — calculated from episodes seen, movies, and every logged rewatch.`}
            footer={
              isEst
                ? `Estimated runtime: ${a.dataQuality.estimatedDurationCount} ${pluralize(a.dataQuality.estimatedDurationCount, 'title')} had no duration and used labeled fallbacks (Movie 110m, Drama / TV Show 60m, Special 45m).`
                : 'Every title in this timeframe had a real runtime — no fallback estimates needed.'
            }
          >
            <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
              <div className="flex flex-col justify-center rounded-2xl border border-line bg-black/20 p-5 sm:p-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                  Total watch time
                </p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-7xl leading-[0.82] tracking-tight text-bone sm:text-8xl lg:text-[7.5rem]">
                    {isEst ? '≈' : ''}
                    {formatHours(a.totals.totalHours)}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-[0.16em] text-ember">
                    hours
                  </span>
                </div>
                <p className="mt-4 font-mono text-[11px] text-mute">
                  {formatInt(a.totals.totalMinutes)} minutes · {formatRuntime(a.totals.totalMinutes)}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {a.totals.rewatchEpisodes > 0 ? (
                    <span className="rounded-full border border-rose/25 bg-rose/10 px-3 py-1 font-mono text-[10px] text-rose">
                      ↻ {formatInt(a.totals.rewatchEpisodes)} rewatch episodes included
                    </span>
                  ) : (
                    <span className="rounded-full border border-line bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-mute">
                      No rewatches logged
                    </span>
                  )}
                  <span className="rounded-full border border-line bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-mute">
                    Movies + series included
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {(a.funComparisons.length
                  ? a.funComparisons.slice(0, 3)
                  : [
                      { key: 'days', label: 'Nonstop days in front of the screen', value: '0', sublabel: 'days' },
                      { key: 'flights', label: 'Flights from Jakarta to Seoul', value: '0', sublabel: '7-hour flights' },
                      { key: 'workweeks', label: 'Full-time work weeks', value: '0', sublabel: 'at 40 hours a week' },
                    ]
                ).map((comparison) => (
                  <MiniPanel
                    key={comparison.key}
                    className={cn('flex flex-col justify-between', comparison.key === 'days' && 'col-span-2')}
                  >
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mute/70">
                      {comparison.sublabel}
                    </p>
                    <p className="mt-2 font-display text-4xl leading-none text-ember sm:text-5xl">
                      {comparison.value}
                    </p>
                    <p className="mt-2 text-xs leading-snug text-mute">{comparison.label}</p>
                  </MiniPanel>
                ))}
              </div>
            </div>
          </SlideFrame>
        ),
      },

      // 03 — Movies & Series + Episodes
      {
        id: 'titles-episodes',
        label: 'Movies, series & episodes',
        content: (
          <SlideFrame
            number="03"
            eyebrow="Core 02 & 03 · Titles and episodes"
            title={
              <>
                You finished{' '}
                <span className="italic text-ember">
                  {formatInt(a.totals.totalWatched)} {pluralize(a.totals.totalWatched, 'story', 'stories')}
                </span>
                .
              </>
            }
            subtitle="Completed titles in this timeframe, split between movies and series."
            footer={
              a.totals.otherInPeriod > 0
                ? `Also logged in this period but not counted as finished: ${a.totals.otherInPeriod} ${pluralize(a.totals.otherInPeriod, 'title')} (watching, dropped or on hold).`
                : 'Only completed titles are counted as watched. Movies count as one title, not as episodes.'
            }
          >
            <div className="grid gap-4 md:grid-cols-2">
              <MiniPanel className="relative overflow-hidden">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                  <Film size={13} className="text-ember" />
                  Movies
                </div>
                <p className="mt-4 font-display text-7xl leading-none text-bone sm:text-8xl">
                  {formatInt(a.totals.movies)}
                </p>
                <p className="mt-3 text-sm text-mute">
                  Feature-length stories — each counted as one watched title.
                </p>
              </MiniPanel>

              <MiniPanel className="relative overflow-hidden">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                  <Tv size={13} className="text-ember" />
                  Series
                </div>
                <p className="mt-4 font-display text-7xl leading-none text-bone sm:text-8xl">
                  {formatInt(a.totals.series)}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {a.totals.byType
                    .filter((entry) => entry.type !== 'Movie')
                    .slice(0, 5)
                    .map((entry) => (
                      <span
                        key={entry.type}
                        className="rounded-full border border-line bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-mute"
                      >
                        {entry.type} <span className="text-bone">{entry.count}</span>
                      </span>
                    ))}
                </div>
              </MiniPanel>
            </div>

            <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-ember/20 bg-ember/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember">
                  Total episodes watched
                </p>
                <p className="mt-1 font-display text-5xl leading-none text-bone sm:text-6xl">
                  {formatInt(a.totals.episodesWatched)}
                </p>
              </div>
              <div className="text-xs leading-relaxed text-mute sm:max-w-xs sm:text-right">
                <p>
                  {formatInt(a.totals.baseEpisodes)} episodes watched
                  {a.totals.rewatchEpisodes > 0
                    ? ` + ${formatInt(a.totals.rewatchEpisodes)} rewatch episodes.`
                    : '.'}
                </p>
                <p className="mt-1 text-mute/70">
                  Movies are excluded from episode counts and shown separately.
                </p>
              </div>
            </div>
          </SlideFrame>
        ),
      },

      // 04 — Average rating + persona + histogram
      {
        id: 'rating',
        label: 'Rating persona',
        content: (
          <SlideFrame
            number="04"
            eyebrow="Core 04 · Average rating"
            title={
              <>
                Your rating persona:{' '}
                <span className="italic text-ember">{a.ratingPersona?.label ?? 'The Unrated Mystery'}</span>.
              </>
            }
            subtitle="Unrated titles are excluded from the average and the histogram."
            footer={
              a.totals.ratedCount > 0
                ? `${formatInt(a.totals.ratedCount)} of ${formatInt(a.totals.totalWatched)} finished titles were rated (${formatPct(a.totals.ratingCoverage)}).`
                : 'No rated titles in this timeframe yet.'
            }
          >
            <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
              <div className="flex flex-col justify-center rounded-2xl border border-line bg-black/20 p-5 sm:p-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                  Average score
                </p>
                <div className="mt-2 flex items-end gap-2">
                  <span className="font-display text-8xl leading-[0.8] text-bone sm:text-9xl">
                    {formatRating(a.totals.avgRating)}
                  </span>
                  <span className="mb-1 font-mono text-sm text-mute">/ 10</span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-mute">
                  {a.ratingPersona?.description}
                </p>
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ember">
                  {formatInt(a.totals.ratedCount)} rated {pluralize(a.totals.ratedCount, 'title')}
                </p>
              </div>

              <div className="flex flex-col justify-center">
                <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                  Score distribution · 1–10
                </p>
                <ScoreHistogram buckets={a.ratingDistribution} />
              </div>
            </div>
          </SlideFrame>
        ),
      },

      // 05 — Top genres
      {
        id: 'genres',
        label: 'Top genres',
        content: (
          <SlideFrame
            number="05"
            eyebrow="Core 05 · Top genres"
            title="Your comfort zone has a name."
            subtitle="The genres that show up most often across the titles you finished."
          >
            {a.topGenres.length ? (
              <div className="grid flex-1 items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ember">
                    #1 genre
                  </p>
                  <p className="mt-3 break-words font-display text-6xl leading-[0.88] tracking-tight text-bone sm:text-7xl lg:text-8xl">
                    {a.topGenres[0].name}
                  </p>
                  <p className="mt-4 text-sm text-mute">
                    <span className="text-bone">{a.topGenres[0].count}</span>{' '}
                    {pluralize(a.topGenres[0].count, 'title')} carried this genre.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {a.topGenres.slice(1).map((genre) => (
                      <span
                        key={genre.name}
                        className="rounded-full border border-line bg-white/[0.035] px-3 py-1 text-xs text-bone/80"
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl border border-line bg-black/20 p-5 sm:p-6">
                  <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                    Top 5 breakdown
                  </p>
                  <BarList items={a.topGenres} />
                </div>
              </div>
            ) : (
              <EmptyNote>
                No genre metadata in this timeframe. Try All-Time or export again with metadata
                enabled.
              </EmptyNote>
            )}
          </SlideFrame>
        ),
      },

      // 06 — Favorite people
      {
        id: 'people',
        label: 'Favorite people',
        content: (
          <SlideFrame
            number="06"
            eyebrow="Core 06 & 07 · Favorite people"
            title="The faces behind your feelings."
            subtitle="Most frequent credits across finished titles. Ties go to the highest average score."
            footer="Favorite Actor defaults to Main Role so cameos and supporting veterans don't steal the crown. Use the toggle to see all roles."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <PersonCard
                label="Favorite director"
                stat={a.favoriteDirector}
                icon={<Award size={13} />}
                hint="Directors of the titles you finished."
              />
              <PersonCard
                label="Favorite actor"
                stat={actor}
                icon={<Star size={13} />}
                headerAction={
                  <SegmentedControl
                    ariaLabel="Actor role filter"
                    value={actorRole}
                    onChange={onActorRoleChange}
                    options={[
                      { value: 'main', label: 'Main' },
                      { value: 'all', label: 'All roles' },
                    ]}
                  />
                }
                hint={
                  actorRole === 'main'
                    ? 'Counted from Main Role credits only.'
                    : 'Counted from every credited role, including cameos.'
                }
              />
              <PersonCard
                label="Supporting actor MVP"
                stat={a.supportingActorMVP}
                icon={<Users size={13} />}
                hint="Most frequent Support Role credits."
              />
              <PersonCard
                label="Favorite screenwriter"
                stat={a.favoriteScreenwriter}
                icon={<PenLine size={13} />}
                hint="The writers behind your finished titles."
              />
            </div>
          </SlideFrame>
        ),
      },

      // 07 — Country, networks, tags
      {
        id: 'places-tropes',
        label: 'Places, platforms & tropes',
        content: (
          <SlideFrame
            number="07"
            eyebrow="Core 08 & Bonus · Places, platforms, tropes"
            title="Where your heart wandered."
            subtitle="Favorite country, top networks, and the tropes you keep coming back for."
          >
            <div className="grid gap-4 lg:grid-cols-3">
              <MiniPanel>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                    <Globe2 size={13} className="text-ember" />
                    Favorite country
                  </span>
                  {a.favoriteCountry ? (
                    <span className="font-mono text-[10px] text-ember">
                      {formatPct(a.favoriteCountry.share)}
                    </span>
                  ) : null}
                </div>
                {a.favoriteCountry ? (
                  <>
                    <p className="mt-3 break-words font-display text-3xl leading-none text-bone">
                      {a.favoriteCountry.name}
                    </p>
                    <p className="mt-2 text-xs text-mute">
                      {a.favoriteCountry.count} of {a.totals.totalWatched} finished titles
                    </p>
                    <div className="mt-5">
                      <BarList items={a.countries.slice(0, 5)} compact />
                    </div>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-mute">No country metadata yet.</p>
                )}
              </MiniPanel>

              <MiniPanel>
                <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                  <Tv size={13} className="text-ember" />
                  Top networks
                </span>
                <div className="mt-4">
                  <BarList items={a.topNetworks} compact />
                </div>
              </MiniPanel>

              <MiniPanel>
                <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                  <Sparkles size={13} className="text-ember" />
                  Top tropes &amp; tags
                </span>
                <div className="mt-4">
                  <Pills items={a.topTags} limit={12} />
                </div>
              </MiniPanel>
            </div>
          </SlideFrame>
        ),
      },

      // 08 — Movie of the Year
      {
        id: 'movie-of-year',
        label: 'Movie of the Year',
        content: (
          <SlideFrame
            number="08"
            eyebrow="Core 09 · Movie of the Year"
            title="The movie that stayed with you."
            subtitle="Highest user rating among finished movies. Ties break by MDL score, rewatches, then recency."
          >
            {a.moviesOfYear.length ? (
              <div>
                <TitleHero pick={a.moviesOfYear[0]} />
                <PodiumList picks={a.moviesOfYear.slice(1)} startRank={2} />
              </div>
            ) : (
              <EmptyNote>
                No rated movies in this timeframe. Rate a movie or switch the timeframe to All-Time
                to crown one.
              </EmptyNote>
            )}
          </SlideFrame>
        ),
      },

      // 09 — Series of the Year
      {
        id: 'series-of-year',
        label: 'Series of the Year',
        content: (
          <SlideFrame
            number="09"
            eyebrow="Bonus 01 · Series of the Year"
            title="Your series of the year."
            subtitle="Highest user-rated series or drama, with the podium behind it."
          >
            {a.seriesOfYear.length ? (
              <div>
                <TitleHero pick={a.seriesOfYear[0]} />
                <PodiumList picks={a.seriesOfYear.slice(1)} startRank={2} />
              </div>
            ) : (
              <EmptyNote>
                No rated series in this timeframe. Rate a drama or switch to All-Time to crown one.
              </EmptyNote>
            )}
          </SlideFrame>
        ),
      },

      // 10 — Most watched / Longest binge
      {
        id: 'most-watched',
        label: 'Most watched',
        content: (
          <SlideFrame
            number="10"
            eyebrow={
              a.mostWatched.mode === 'rewatch'
                ? 'Core 10 · Most watched title'
                : 'Core 10 · Longest binge (rewatch fallback)'
            }
            title={
              a.mostWatched.mode === 'rewatch'
                ? "The one you couldn't leave behind."
                : 'No rewatches logged — so here’s the longest binge.'
            }
            footer={
              a.mostWatched.mode === 'binge'
                ? 'No title in this timeframe has a rewatch count above zero, so the crown passes to the title with the most total runtime.'
                : undefined
            }
          >
            {a.mostWatched.item ? (
              <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr] sm:gap-8">
                <Poster item={a.mostWatched.item} className="w-36 sm:w-48" />
                <div className="min-w-0">
                  {a.mostWatched.mode === 'rewatch' ? (
                    <>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-7xl leading-none text-ember sm:text-8xl">
                          ×{a.mostWatched.timesRewatched}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
                          rewatches
                        </span>
                      </div>
                      <h3 className="mt-4 break-words font-display text-3xl leading-tight text-bone sm:text-5xl">
                        {a.mostWatched.item.title}
                      </h3>
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
                        {[a.mostWatched.item.year, a.mostWatched.item.type, a.mostWatched.item.country]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <ScoreBadge score={a.mostWatched.item.score} />
                        <span className="rounded-full border border-line bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-mute">
                          {formatRuntime(a.mostWatched.minutes)} total runtime
                        </span>
                        {a.mostWatched.episodes > 0 ? (
                          <span className="rounded-full border border-line bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-mute">
                            {formatInt(a.mostWatched.episodes)} episodes incl. rewatches
                          </span>
                        ) : null}
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-ember/25 bg-ember/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ember">
                        Longest binge
                      </span>
                      <h3 className="mt-3 break-words font-display text-3xl leading-tight text-bone sm:text-5xl">
                        {a.mostWatched.item.title}
                      </h3>
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
                        {[a.mostWatched.item.year, a.mostWatched.item.type, a.mostWatched.item.country]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <p className="mt-4 font-display text-5xl leading-none text-ember">
                        {formatRuntime(a.mostWatched.minutes)}
                      </p>
                      <p className="mt-2 text-xs text-mute">
                        {a.mostWatched.episodes > 0
                          ? `${a.mostWatched.episodes} episodes of total runtime`
                          : 'Feature film runtime'}
                        {a.mostWatched.item.score != null
                          ? ` · your score ${formatRating(a.mostWatched.item.score)}`
                          : ''}
                      </p>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <EmptyNote>Finish a title in this timeframe to unlock this card.</EmptyNote>
            )}
          </SlideFrame>
        ),
      },

      // 11 — Monthly activity
      {
        id: 'monthly',
        label: 'Monthly activity',
        content: (
          <SlideFrame
            number="11"
            eyebrow="Core 11 & 12 · Monthly activity"
            title="Your year had a rhythm."
            subtitle="Titles mapped by their finish date. Hover or tap a bar to see titles, episodes and hours."
            footer={
              totalMonthsTitles === 0
                ? 'No finish dates fall inside this timeframe.'
                : a.selection === 'all'
                  ? 'All-Time view aggregates every finished title by calendar month across all years.'
                  : `Most active month is derived from titles finished in ${a.periodLabel}.`
            }
          >
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <div className="inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-ember/25 bg-ember/[0.07] px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember">
                  Most active month
                </span>
                <span className="font-display text-2xl leading-none text-bone">
                  {a.mostActiveMonth?.fullLabel ?? '—'}
                </span>
                {a.mostActiveMonth ? (
                  <span className="font-mono text-[10px] text-mute">
                    {a.mostActiveMonth.titles} titles · {formatInt(a.mostActiveMonth.episodes)} eps ·{' '}
                    {formatHours(a.mostActiveMonth.hours)}h
                  </span>
                ) : null}
              </div>
            </div>
            <MonthlyChart monthly={a.monthly} mostActiveMonth={a.mostActiveMonth} />
          </SlideFrame>
        ),
      },

      // 12 — Hot takes
      {
        id: 'hot-takes',
        label: 'Hot takes',
        content: (
          <SlideFrame
            number="12"
            eyebrow="Bonus 02 · Hot take: you vs MDL"
            title="Your hottest takes."
            subtitle="Your score minus the MDL community score. The farther from zero, the bolder the opinion."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <HotTakeCard kind="gem" entry={a.hotTakes.hiddenGem} />
              <HotTakeCard kind="unpopular" entry={a.hotTakes.unpopularOpinion} />
            </div>
          </SlideFrame>
        ),
      },

      // 13 — Binge speed + release era
      {
        id: 'speed-era',
        label: 'Binge speed & release era',
        content: (
          <SlideFrame
            number="13"
            eyebrow="Bonus 05 & 07 · Binge speed & release era"
            title="Fast binges, slow burns, and time travel."
            subtitle="How quickly you tore through titles — and how far back in time your watchlist travelled."
          >
            <div className="grid gap-4 md:grid-cols-3">
              <BingeCard label="Fastest binge" entry={a.fastestBinge} tone="fast" />
              <BingeCard label="Slowest burn" entry={a.slowestBurn} tone="slow" />
              <MiniPanel className="flex flex-col">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                  Release era · {a.releaseEra.eraYear}
                </span>
                {a.releaseEra.totalWithYear > 0 ? (
                  <>
                    <p className="mt-3 font-display text-5xl leading-none text-bone">
                      {formatPct(a.releaseEra.currentYearPct)}
                    </p>
                    <p className="mt-1.5 text-xs text-mute">
                      released in {a.releaseEra.eraYear}
                    </p>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-ember"
                        style={{ width: `${Math.max(2, a.releaseEra.currentYearPct)}%` }}
                      />
                    </div>
                    <p className="mt-3 text-xs text-mute">
                      <span className="text-bone">{formatPct(a.releaseEra.olderPct)}</span> older
                      classics
                      {a.releaseEra.newerCount > 0 ? ` · ${a.releaseEra.newerCount} newer` : ''}
                    </p>
                    {a.releaseEra.oldestTitle ? (
                      <p className="mt-3 truncate text-[11px] text-mute/75">
                        Oldest watched: <span className="text-bone">{a.releaseEra.oldestTitle.title}</span>{' '}
                        ({a.releaseEra.oldestTitle.year})
                      </p>
                    ) : null}
                  </>
                ) : (
                  <p className="mt-3 text-sm text-mute">No release years available.</p>
                )}
              </MiniPanel>
            </div>
          </SlideFrame>
        ),
      },

      // 14 — Completion & watchlist
      {
        id: 'completion',
        label: 'Completion & watchlist',
        content: (
          <SlideFrame
            number="14"
            eyebrow="Bonus 08 · Completion rate & watchlist"
            title={
              a.completion.completionRate !== null && a.completion.completionRate >= 85
                ? 'You finish what you start. Mostly.'
                : 'Some stories are easier to leave.'
            }
            subtitle="Completed vs dropped in this timeframe — plus the current state of your watchlist across the whole export."
          >
            <div className="grid flex-1 items-center gap-6 md:grid-cols-[0.85fr_1.15fr] md:gap-8">
              <div className="flex flex-col items-center">
                <div
                  className="relative flex h-44 w-44 items-center justify-center rounded-full sm:h-52 sm:w-52"
                  style={{
                    background:
                      a.completion.finishedTotal > 0
                        ? `conic-gradient(#8ee3c1 ${completionPct}%, rgba(255,107,107,0.85) ${completionPct}% 100%)`
                        : 'rgba(244,239,228,0.1)',
                  }}
                >
                  <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-[#0b0c10]">
                    <span className="font-display text-5xl leading-none text-bone sm:text-6xl">
                      {a.completion.completionRate === null
                        ? '—'
                        : formatPct(a.completion.completionRate)}
                    </span>
                    <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
                      completion rate
                    </span>
                  </div>
                </div>
                <p className="mt-4 font-mono text-[10px] text-mute">
                  <span className="text-sage">{a.completion.completed} completed</span> ·{' '}
                  <span className="text-rose">{a.completion.dropped} dropped</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <MiniPanel className="col-span-2 flex items-center justify-between gap-3 border-ember/20 bg-ember/[0.05]">
                  <div>
                    <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ember">
                      <Bookmark size={12} />
                      TBW Mountain
                    </p>
                    <p className="mt-1 text-xs text-mute">
                      Titles waiting on your plan-to-watch pile
                    </p>
                  </div>
                  <p className="font-display text-5xl leading-none text-bone sm:text-6xl">
                    {formatInt(a.completion.watchlist.planToWatch)}
                  </p>
                </MiniPanel>
                {[
                  { label: 'Completed', value: a.completion.completed, tone: 'text-sage' },
                  { label: 'Dropped', value: a.completion.dropped, tone: 'text-rose' },
                  { label: 'Watching now', value: a.completion.watchlist.watching, tone: 'text-sky' },
                  { label: 'On hold', value: a.completion.watchlist.onHold, tone: 'text-ember' },
                ].map((item) => (
                  <MiniPanel key={item.label}>
                    <p className={cn('font-display text-4xl leading-none', item.tone)}>
                      {formatInt(item.value)}
                    </p>
                    <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-mute">
                      {item.label}
                    </p>
                  </MiniPanel>
                ))}
              </div>
            </div>
          </SlideFrame>
        ),
      },

      // 15 — Fun comparisons
      {
        id: 'fun-comparisons',
        label: 'Fun comparisons',
        content: (
          <SlideFrame
            number="15"
            eyebrow="Bonus 09 · Fun watch-time comparisons"
            title="The hours, in perspective."
            subtitle={
              a.totals.totalHours > 0
                ? `${formatHours(a.totals.totalHours)} hours is a lot of drama. Here is what else it could be.`
                : 'Finish a few titles to see your watch time translated into everyday adventures.'
            }
            footer={
              isEst
                ? 'Watch time is an estimate because some titles used fallback runtimes.'
                : 'Conversions use round numbers: 24-hour days, 7-hour flights, 40-hour work weeks, 2-hour films.'
            }
          >
            {a.funComparisons.length ? (
              <div className="grid flex-1 content-center gap-3 sm:grid-cols-2">
                {a.funComparisons.map((comparison) => {
                  const Icon =
                    comparison.key === 'days'
                      ? Clock
                      : comparison.key === 'flights'
                        ? Plane
                        : comparison.key === 'workweeks'
                          ? Briefcase
                          : Film;
                  return (
                    <MiniPanel key={comparison.key} className="flex flex-col justify-between p-5 sm:p-6">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                          {comparison.sublabel}
                        </span>
                        <Icon size={16} className="text-ember" />
                      </div>
                      <p className="mt-4 font-display text-6xl leading-none text-bone sm:text-7xl">
                        {comparison.value}
                      </p>
                      <p className="mt-3 text-sm leading-snug text-mute">{comparison.label}</p>
                    </MiniPanel>
                  );
                })}
              </div>
            ) : (
              <EmptyNote>No watch time yet to compare.</EmptyNote>
            )}
          </SlideFrame>
        ),
      },

      // 16 — Share / wrap up
      {
        id: 'outro',
        label: "That's a wrap",
        content: (
          <SlideFrame
            number="16"
            eyebrow="That's a wrap"
            title="You came. You watched. You have receipts."
            subtitle="Take the summary card with you — or dive into the full overview grid for every stat."
          >
            <div className="grid items-center gap-7 md:grid-cols-[minmax(0,290px)_1fr] lg:gap-10">
              <SummaryCard
                analytics={a}
                username={username}
                actorRole={actorRole}
                className="mx-auto w-full max-w-[280px] sm:max-w-[300px]"
              />
              <div>
                <ul className="space-y-3 text-sm text-mute">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                    <span>
                      <span className="text-bone">{formatInt(a.totals.totalWatched)} titles</span> ·{' '}
                      <span className="text-bone">
                        {isEst ? '≈' : ''}
                        {formatHours(a.totals.totalHours)} hours
                      </span>{' '}
                      ·{' '}
                      <span className="text-bone">
                        {formatInt(a.totals.episodesWatched)} episodes
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                    <span>
                      Favorite people:{' '}
                      <span className="text-bone">
                        {[a.favoriteDirector?.name, actor?.name].filter(Boolean).join(' & ') || '—'}
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                    <span>
                      Top genre: <span className="text-bone">{a.topGenres[0]?.name ?? '—'}</span> ·
                      Rating persona:{' '}
                      <span className="text-bone">{a.ratingPersona?.label ?? '—'}</span>
                    </span>
                  </li>
                </ul>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                  <button
                    type="button"
                    onClick={onShare}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-ember px-5 py-3 text-sm font-semibold text-ink transition-all hover:bg-[#ffc66b] active:scale-[0.98]"
                  >
                    <Download size={15} />
                    Download share card
                  </button>
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm font-medium text-bone transition-colors hover:border-ember/50"
                  >
                    <LayoutGrid size={15} />
                    Open overview grid
                  </button>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-mute/70">
                  Switch the timeframe in the top bar at any time to see another year or your
                  All-Time recap.
                </p>
              </div>
            </div>
          </SlideFrame>
        ),
      },
    ];
  }, [a, username, actorRole, onActorRoleChange, onShare, onOpenDashboard]);

  useEffect(() => {
    setIndex(0);
    setDirection(0);
  }, [a.selection]);

  const current = Math.min(index, slides.length - 1);
  const slide = slides[current];

  function go(delta: number) {
    setIndex((previous) => {
      const next = Math.min(slides.length - 1, Math.max(0, previous + delta));
      if (next !== previous) setDirection(delta);
      return next;
    });
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(target.tagName) &&
        event.key !== 'ArrowLeft' &&
        event.key !== 'ArrowRight'
      ) {
        return;
      }
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        setIndex((previous) => {
          const next = Math.min(slides.length - 1, previous + 1);
          if (next !== previous) setDirection(1);
          return next;
        });
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        setIndex((previous) => {
          const next = Math.max(0, previous - 1);
          if (next !== previous) setDirection(-1);
          return next;
        });
      } else if (event.key === 'Home') {
        setDirection(-1);
        setIndex(0);
      } else if (event.key === 'End') {
        setDirection(1);
        setIndex(slides.length - 1);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slides.length]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.scrollY > 120) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [current]);

  const variants = {
    enter: (dir: number) => ({
      x: dir === 0 ? 0 : dir > 0 ? 56 : -56,
      opacity: 0,
      filter: 'blur(6px)',
    }),
    center: {
      x: 0,
      opacity: 1,
      filter: 'blur(0px)',
      transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const },
    },
    exit: (dir: number) => ({
      x: dir === 0 ? 0 : dir > 0 ? -56 : 56,
      opacity: 0,
      filter: 'blur(6px)',
      transition: { duration: 0.2, ease: 'easeIn' as const },
    }),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-3 sm:px-6 sm:pt-6 lg:px-8">
      <div className="mb-3 flex items-center gap-2 sm:mb-4 sm:gap-3">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={current === 0}
          aria-label="Previous slide"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-black/20 text-xs font-medium text-bone transition-colors hover:border-line-strong active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-35 sm:h-9 sm:w-auto sm:px-3.5"
        >
          <ArrowLeft size={16} className="sm:size-3.5" />
          <span className="hidden sm:inline">Back</span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-mute sm:text-[9px] sm:tracking-[0.14em]">
            <span className="shrink-0">
              <span className="text-bone">{String(current + 1).padStart(2, '0')}</span> /{' '}
              {String(slides.length).padStart(2, '0')}
            </span>
            <span className="truncate text-mute/70">{slide.label}</span>
          </div>
          {/* Touch: a glanceable progress bar. From sm up: jump-to-slide targets. */}
          <div className="flex h-2 items-center gap-1 sm:hidden" aria-hidden="true">
            {slides.map((item, slideIndex) => (
              <span
                key={item.id}
                className={cn(
                  'h-1.5 flex-1 rounded-full transition-all duration-300',
                  slideIndex === current
                    ? 'bg-ember'
                    : slideIndex < current
                      ? 'bg-bone/35'
                      : 'bg-bone/10',
                )}
              />
            ))}
          </div>
          <div
            className="hidden items-center gap-1 sm:flex"
            role="navigation"
            aria-label="Story slides"
          >
            {slides.map((item, slideIndex) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Go to slide ${slideIndex + 1}: ${item.label}`}
                aria-current={slideIndex === current ? 'step' : undefined}
                onClick={() => {
                  setDirection(slideIndex > current ? 1 : -1);
                  setIndex(slideIndex);
                }}
                className="group flex h-6 flex-1 items-center"
              >
                <span
                  className={cn(
                    'h-1.5 w-full rounded-full transition-all duration-300',
                    slideIndex === current
                      ? 'bg-ember'
                      : slideIndex < current
                        ? 'bg-bone/35 group-hover:bg-bone/55'
                        : 'bg-bone/10 group-hover:bg-bone/25',
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        {current === slides.length - 1 ? (
          <button
            type="button"
            onClick={onShare}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-ember px-4 text-xs font-semibold text-ink transition-colors hover:bg-[#ffc66b] active:scale-[0.97] sm:h-9 sm:px-4"
          >
            <Download size={15} className="sm:size-3.5" />
            <span className="hidden sm:inline">Share PNG</span>
            <span className="sm:hidden">Share</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => go(1)}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-bone px-4 text-xs font-semibold text-ink transition-colors hover:bg-white active:scale-[0.97] sm:h-9 sm:px-4"
          >
            Next
            <ArrowRight size={15} className="sm:size-3.5" />
          </button>
        )}
      </div>

      <div className="relative">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={slide.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.06}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70) go(1);
              else if (info.offset.x > 70) go(-1);
            }}
          >
            {slide.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
