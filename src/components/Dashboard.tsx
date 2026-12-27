import type { ReactNode } from 'react';
import {
  Award,
  Bookmark,
  Briefcase,
  Clock,
  Film,
  Flame,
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
} from '../lib/format';
import { useI18n } from '../lib/i18n';
import { MonthlyChart } from './MonthlyChart';
import {
  BarList,
  EmptyNote,
  Eyebrow,
  Panel,
  Pills,
  Poster,
  ScoreBadge,
  SegmentedControl,
  cn,
} from './Primitives';
import { ScoreHistogram } from './ScoreHistogram';

interface DashboardProps {
  analytics: WrapAnalytics;
  username: string;
  actorRole: ActorRoleMode;
  onActorRoleChange: (role: ActorRoleMode) => void;
}

function DashCard({
  eyebrow,
  title,
  icon,
  action,
  children,
  footer,
  className,
}: {
  eyebrow: string;
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <Panel className={cn('flex flex-col p-5 sm:p-6', className)} hover>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
            {icon ? <span className="text-ember">{icon}</span> : null}
            {eyebrow}
          </p>
          {title ? (
            <h2 className="mt-2 break-words font-display text-2xl leading-tight text-bone sm:text-[1.75rem]">
              {title}
            </h2>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="mt-4 flex-1">{children}</div>
      {footer ? (
        <div className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-mute/75">
          {footer}
        </div>
      ) : null}
    </Panel>
  );
}

function TitleSpotlight({ picks, emptyText }: { picks: TitlePick[]; emptyText: string }) {
  const top = picks[0];
  if (!top) return <EmptyNote>{emptyText}</EmptyNote>;
  return (
    <div>
      <div className="flex items-start gap-4">
        <Poster item={top.item} className="w-24 sm:w-28" />
        <div className="min-w-0">
          <p className="break-words font-display text-2xl leading-tight text-bone">
            {top.item.title}
          </p>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mute">
            {[top.item.year, top.item.type, top.item.country].filter(Boolean).join(' · ')}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <ScoreBadge score={top.score} />
            {top.globalScore != null ? (
              <span className="rounded-full border border-line bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-mute">
                MDL {formatRating(top.globalScore)}
              </span>
            ) : null}
            {top.timesRewatched > 0 ? (
              <span className="rounded-full border border-rose/25 bg-rose/10 px-2.5 py-1 font-mono text-[10px] text-rose">
                ↻ {top.timesRewatched}×
              </span>
            ) : null}
          </div>
          {top.item.genres.length ? (
            <p className="mt-2.5 line-clamp-2 text-xs text-mute">
              {top.item.genres.join(' · ')}
            </p>
          ) : null}
        </div>
      </div>

      {picks.length > 1 ? (
        <ul className="mt-4 divide-y divide-line border-t border-line">
          {picks.slice(1).map((pick, index) => (
            <li key={String(pick.item.id)} className="flex items-center gap-2.5 py-2">
              <span className="w-4 font-mono text-[10px] text-mute/60">{index + 2}</span>
              <Poster item={pick.item} className="w-8" showType={false} compact />
              <span className="min-w-0 flex-1 truncate text-xs font-medium text-bone/90">
                {pick.item.title}
              </span>
              <ScoreBadge score={pick.score} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function PersonTile({
  label,
  stat,
  icon,
  action,
}: {
  label: string;
  stat: FrequencyStat | null;
  icon: ReactNode;
  action?: ReactNode;
}) {
  const { t, tp } = useI18n();
  return (
    <div className="rounded-xl border border-line bg-black/20 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-mute">
          <span className="text-ember">{icon}</span>
          {label}
        </span>
      </div>
      {stat ? (
        <>
          <p className="mt-2 break-words font-display text-xl leading-tight text-bone">
            {stat.name}
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-mute">
            {stat.count} {tp(stat.count, 'title', 'titles')}
            {stat.avgScore != null
              ? ` · ${t('avg {score}', { score: formatRating(stat.avgScore) })}`
              : ''}
          </p>
        </>
      ) : (
        <p className="mt-2 text-xs text-mute">{t('No credits in this timeframe.')}</p>
      )}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

function HotTakeMini({ entry, kind }: { entry: HotTakeEntry | null; kind: 'gem' | 'unpopular' }) {
  const { t } = useI18n();
  const isGem = kind === 'gem';
  return (
    <div className="rounded-xl border border-line bg-black/20 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.13em]',
            isGem ? 'text-sage' : 'text-rose',
          )}
        >
          {isGem ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {isGem ? t('Hidden gem') : t('Unpopular opinion')}
        </span>
        {entry ? (
          <span
            className={cn(
              'font-mono text-[10px] font-semibold',
              isGem ? 'text-sage' : 'text-rose',
            )}
          >
            {formatSigned(entry.diff)}
          </span>
        ) : null}
      </div>
      {entry ? (
        <div className="mt-3 flex items-center gap-2.5">
          <Poster item={entry.item} className="w-10" showType={false} compact />
          <div className="min-w-0">
            <p className="text-xs font-medium leading-snug text-bone">{entry.item.title}</p>
            <p className="mt-1 font-mono text-[9px] text-mute">
              {t('You {mine} · MDL {global}', {
                mine: formatRating(entry.score),
                global: formatRating(entry.globalScore),
              })}
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-xs text-mute">{t('Needs both scores.')}</p>
      )}
    </div>
  );
}

export function Dashboard({ analytics: a, username, actorRole, onActorRoleChange }: DashboardProps) {
  const { t, tp } = useI18n();
  const actor = actorRole === 'main' ? a.favoriteActorMain : a.favoriteActorAll;
  const isEst = a.dataQuality.estimatedDurationCount > 0;
  const completionPct = a.completion.completionRate ?? 0;
  const displayPeriod = a.periodLabel === 'All-Time' ? t('All-Time') : a.periodLabel;
  const estCount = a.dataQuality.estimatedDurationCount;
  const otherCount = a.totals.otherInPeriod;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-14 pt-4 sm:px-6 sm:pt-8 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Eyebrow>{t('Overview grid · {period}', { period: displayPeriod })}</Eyebrow>
          <h1 className="mt-2 break-words font-display text-[2.1rem] leading-[0.95] tracking-tight text-bone sm:text-5xl">
            {t("@{username}'s full recap.", { username })}
          </h1>
          <p className="mt-2 text-sm text-mute">
            {t('All 12 core metrics and 10 bonus obsessions, in one place.')}
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
          <LayoutGrid size={13} className="text-ember" />
          {t('{n} completed titles', { n: formatInt(a.totals.totalWatched) })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Big picture */}
        <DashCard
          className="md:col-span-8"
          eyebrow={t('The big picture')}
          icon={<Film size={13} />}
          title={
            <>
              {t('You finished')}{' '}
              <span className="italic text-ember">
                {formatInt(a.totals.totalWatched)}{' '}
                {tp(a.totals.totalWatched, 'story', 'stories')}
              </span>
              .
            </>
          }
          footer={
            <>
              {otherCount > 0
                ? tp(
                    otherCount,
                    '{n} other title logged in this period (watching / dropped / on hold) is not counted as completed. ',
                    '{n} other titles logged in this period (watching / dropped / on hold) are not counted as completed. ',
                  )
                : t('Only completed titles count as watched. Movies count as titles, not episodes. ')}
              {isEst
                ? tp(
                    estCount,
                    'Runtime is estimated for {n} title using type-based fallbacks.',
                    'Runtime is estimated for {n} titles using type-based fallbacks.',
                  )
                : t('All titles in this timeframe had real runtimes.')}
            </>
          }
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {[
              {
                label: t('Titles watched'),
                value: formatInt(a.totals.totalWatched),
                sub: t('{movies} movies · {series} series', {
                  movies: a.totals.movies,
                  series: a.totals.series,
                }),
              },
              {
                label: t('Watch time'),
                value: `${isEst ? '≈' : ''}${formatHours(a.totals.totalHours)}h`,
                sub: formatRuntime(a.totals.totalMinutes),
              },
              {
                label: t('Episodes watched'),
                value: formatInt(a.totals.episodesWatched),
                sub:
                  a.totals.rewatchEpisodes > 0
                    ? t('incl. {n} rewatch eps', { n: formatInt(a.totals.rewatchEpisodes) })
                    : t('movies excluded'),
              },
              {
                label: t('Average rating'),
                value: formatRating(a.totals.avgRating),
                sub: t('{n} rated titles', { n: formatInt(a.totals.ratedCount) }),
              },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-line bg-black/20 p-3.5 sm:p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mute">
                  {stat.label}
                </p>
                <p className="mt-2 font-display text-4xl leading-none text-bone">{stat.value}</p>
                <p className="mt-2 font-mono text-[10px] text-mute/70">{stat.sub}</p>
              </div>
            ))}
          </div>

          {a.totals.byType.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {a.totals.byType.map((entry) => (
                <span
                  key={entry.type}
                  className="rounded-full border border-line bg-white/[0.035] px-2.5 py-1 font-mono text-[10px] text-mute"
                >
                  {entry.type} <span className="text-bone">{entry.count}</span>
                </span>
              ))}
            </div>
          ) : null}
        </DashCard>

        {/* Rating persona */}
        <DashCard
          className="md:col-span-4"
          eyebrow={t('Rating persona & distribution')}
          icon={<Star size={13} />}
          title={t(a.ratingPersona?.label ?? 'The Unrated Mystery')}
          footer={
            a.totals.ratedCount > 0
              ? t(
                  '{rated} of {total} finished titles rated ({pct}). Unrated titles are excluded.',
                  {
                    rated: a.totals.ratedCount,
                    total: a.totals.totalWatched,
                    pct: formatPct(a.totals.ratingCoverage),
                  },
                )
              : t('Unrated titles are excluded from averages, rankings and the histogram.')
          }
        >
          <p className="text-sm leading-relaxed text-mute">
            {a.ratingPersona ? t(a.ratingPersona.description) : null}
          </p>
          <div className="mt-5">
            <ScoreHistogram buckets={a.ratingDistribution} />
          </div>
        </DashCard>

        {/* Top genres */}
        <DashCard
          className="md:col-span-4"
          eyebrow={t('Top 5 genres')}
          icon={<Flame size={13} />}
          title={
            a.topGenres[0]
              ? t('Mostly {name}.', { name: a.topGenres[0].name })
              : t('Genres')
          }
        >
          <BarList items={a.topGenres} />
        </DashCard>

        {/* Favorite country */}
        <DashCard
          className="md:col-span-4"
          eyebrow={t('Favorite country')}
          icon={<Globe2 size={13} />}
          title={a.favoriteCountry ? a.favoriteCountry.name : t('Countries')}
          action={
            a.favoriteCountry ? (
              <span className="font-mono text-xs text-ember">
                {formatPct(a.favoriteCountry.share)}
              </span>
            ) : null
          }
          footer={t('Share of finished titles with country metadata.')}
        >
          <BarList items={a.countries.slice(0, 5)} compact />
        </DashCard>

        {/* Networks + tags */}
        <DashCard
          className="md:col-span-4"
          eyebrow={t('Networks & tropes')}
          icon={<Tv size={13} />}
          title={
            a.topNetworks[0]
              ? t('Mostly {name}.', { name: a.topNetworks[0].name })
              : t('Platforms')
          }
        >
          <BarList items={a.topNetworks} compact />
          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-3 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-mute">
              <Sparkles size={11} className="text-ember" />
              {t('Top tropes & tags')}
            </p>
            <Pills items={a.topTags} limit={12} />
          </div>
        </DashCard>

        {/* Movie of the Year */}
        <DashCard
          className="md:col-span-6"
          eyebrow={t('Movie of the Year')}
          icon={<Film size={13} />}
          footer={t('Highest user-rated movie. Tie-break: MDL score, rewatches, most recent finish.')}
        >
          <TitleSpotlight
            picks={a.moviesOfYear}
            emptyText={t('No rated movies in this timeframe.')}
          />
        </DashCard>

        {/* Series of the Year */}
        <DashCard
          className="md:col-span-6"
          eyebrow={t('Series of the Year')}
          icon={<Tv size={13} />}
          footer={t('Highest user-rated series or drama, plus the top-3 podium.')}
        >
          <TitleSpotlight
            picks={a.seriesOfYear}
            emptyText={t('No rated series in this timeframe.')}
          />
        </DashCard>

        {/* Most watched */}
        <DashCard
          className="md:col-span-4"
          eyebrow={
            a.mostWatched.mode === 'rewatch'
              ? t('Most watched title')
              : t('Longest binge · rewatch fallback')
          }
          icon={<Star size={13} />}
          footer={
            a.mostWatched.mode === 'binge'
              ? t('No rewatches logged, so this is the title with the biggest total runtime.')
              : a.mostWatched.episodes > 0
                ? t('Includes {episodes} episodes and {runtime} of runtime.', {
                    episodes: a.mostWatched.episodes,
                    runtime: formatRuntime(a.mostWatched.minutes),
                  })
                : t('Includes {runtime} of runtime.', {
                    runtime: formatRuntime(a.mostWatched.minutes),
                  })
          }
        >
          {a.mostWatched.item ? (
            <div className="flex items-start gap-4">
              <Poster item={a.mostWatched.item} className="w-20 sm:w-24" />
              <div className="min-w-0">
                {a.mostWatched.mode === 'rewatch' ? (
                  <p className="font-display text-4xl leading-none text-ember">
                    ×{a.mostWatched.timesRewatched}
                  </p>
                ) : (
                  <p className="font-display text-3xl leading-none text-ember">
                    {formatRuntime(a.mostWatched.minutes)}
                  </p>
                )}
                <p className="mt-2 break-words font-display text-xl leading-tight text-bone">
                  {a.mostWatched.item.title}
                </p>
                <p className="mt-1.5 font-mono text-[10px] text-mute">
                  {a.mostWatched.mode === 'rewatch' ? t('rewatches') : t('total runtime')}
                  {a.mostWatched.episodes > 0
                    ? ` · ${t('{n} eps', { n: a.mostWatched.episodes })}`
                    : ''}
                </p>
              </div>
            </div>
          ) : (
            <EmptyNote>{t('Finish a title to unlock this card.')}</EmptyNote>
          )}
        </DashCard>

        {/* Monthly activity */}
        <DashCard
          className="md:col-span-8"
          eyebrow={t('Monthly activity')}
          icon={<Clock size={13} />}
          title={
            a.mostActiveMonth
              ? t('{month} was your peak month.', { month: t(a.mostActiveMonth.fullLabel) })
              : t('Monthly pulse')
          }
          action={
            a.mostActiveMonth ? (
              <span className="rounded-full border border-ember/25 bg-ember/10 px-2.5 py-1 font-mono text-[10px] text-ember">
                {t('{titles} titles · {episodes} eps', {
                  titles: a.mostActiveMonth.titles,
                  episodes: formatInt(a.mostActiveMonth.episodes),
                })}
              </span>
            ) : null
          }
          footer={
            a.selection === 'all'
              ? t('All-Time view aggregates months across all years. Hover or tap a bar for details.')
              : t('Based on date_finish. Hover or tap a bar for titles, episodes and hours.')
          }
        >
          <MonthlyChart monthly={a.monthly} mostActiveMonth={a.mostActiveMonth} compact />
        </DashCard>

        {/* Hot takes */}
        <DashCard
          className="md:col-span-6"
          eyebrow={t('Hot take · You vs MDL')}
          icon={<Flame size={13} />}
          title={t('Your boldest opinions.')}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <HotTakeMini entry={a.hotTakes.hiddenGem} kind="gem" />
            <HotTakeMini entry={a.hotTakes.unpopularOpinion} kind="unpopular" />
          </div>
        </DashCard>

        {/* People */}
        <DashCard
          className="md:col-span-6"
          eyebrow={t('Favorite people')}
          icon={<Users size={13} />}
          title={t('Who kept showing up.')}
          footer={t(
            'Most frequent credits, tie-broken by average score. Supporting Actor MVP uses Support Role credits.',
          )}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <PersonTile
              label={t('Director')}
              stat={a.favoriteDirector}
              icon={<Award size={11} />}
            />
            <PersonTile
              label={t('Actor')}
              stat={actor}
              icon={<Star size={11} />}
              action={
                <SegmentedControl
                  ariaLabel={t('Actor role filter')}
                  value={actorRole}
                  onChange={onActorRoleChange}
                  options={[
                    { value: 'main', label: t('Main') },
                    { value: 'all', label: t('All') },
                  ]}
                />
              }
            />
            <PersonTile
              label={t('Supporting actor MVP')}
              stat={a.supportingActorMVP}
              icon={<Users size={11} />}
            />
            <PersonTile
              label={t('Screenwriter')}
              stat={a.favoriteScreenwriter}
              icon={<PenLine size={11} />}
            />
          </div>
        </DashCard>

        {/* Release era */}
        <DashCard
          className="md:col-span-6"
          eyebrow={t('Release era')}
          icon={<Clock size={13} />}
          title={t('Your watchlist travelled through time.')}
        >
          <div className="rounded-xl border border-line bg-black/20 p-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mute">
                {t('Release era · {year}', { year: a.releaseEra.eraYear })}
              </p>
              {a.releaseEra.oldestTitle ? (
                <p className="truncate text-[10px] text-mute/75">
                  {t('Oldest: {title} ({year})', {
                    title: a.releaseEra.oldestTitle.title,
                    year: a.releaseEra.oldestTitle.year,
                  })}
                </p>
              ) : null}
            </div>
            {a.releaseEra.totalWithYear > 0 ? (
              <>
                <div className="mt-3 flex items-baseline gap-4">
                  <p className="font-display text-3xl leading-none text-bone">
                    {formatPct(a.releaseEra.currentYearPct)}
                  </p>
                  <p className="text-xs text-mute">
                    {t('released in {year} · {older} older classics', {
                      year: a.releaseEra.eraYear,
                      older: formatPct(a.releaseEra.olderPct),
                    })}
                    {a.releaseEra.newerCount > 0
                      ? ` · ${t('{n} newer', { n: a.releaseEra.newerCount })}`
                      : ''}
                  </p>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-ember"
                    style={{ width: `${Math.max(2, a.releaseEra.currentYearPct)}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="mt-2 text-xs text-mute">{t('No release years available.')}</p>
            )}
          </div>
        </DashCard>

        {/* Completion */}
        <DashCard
          className="md:col-span-6"
          eyebrow={t('Completion rate & watchlist')}
          icon={<Bookmark size={13} />}
          title={
            a.completion.completionRate !== null
              ? t('{pct} completion rate.', { pct: formatPct(a.completion.completionRate) })
              : t('No finished-or-dropped titles yet.')
          }
          footer={t(
            'Completion rate compares completed vs dropped in this timeframe. Watchlist counts come from your full export.',
          )}
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              className="relative mx-auto flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
              style={{
                background:
                  a.completion.finishedTotal > 0
                    ? `conic-gradient(#8ee3c1 ${completionPct}%, rgba(255,107,107,0.85) ${completionPct}% 100%)`
                    : 'rgba(244,239,228,0.1)',
              }}
            >
              <div className="absolute inset-2.5 flex flex-col items-center justify-center rounded-full bg-[#0b0c10]">
                <span className="font-display text-3xl leading-none text-bone">
                  {a.completion.completionRate === null
                    ? '—'
                    : formatPct(a.completion.completionRate)}
                </span>
                <span className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-mute">
                  {t('completed')}
                </span>
              </div>
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5">
              {[
                { label: t('Completed'), value: a.completion.completed, tone: 'text-sage' },
                { label: t('Dropped'), value: a.completion.dropped, tone: 'text-rose' },
                {
                  label: t('TBW mountain'),
                  value: a.completion.watchlist.planToWatch,
                  tone: 'text-ember',
                },
                {
                  label: t('Watching now'),
                  value: a.completion.watchlist.watching,
                  tone: 'text-sky',
                },
                { label: t('On hold'), value: a.completion.watchlist.onHold, tone: 'text-bone' },
                {
                  label: t('Not interested'),
                  value: a.completion.watchlist.notInterested,
                  tone: 'text-mute',
                },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-line bg-black/20 px-3 py-2">
                  <p className={cn('font-display text-2xl leading-none', item.tone)}>
                    {formatInt(item.value)}
                  </p>
                  <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-mute">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </DashCard>

        {/* Fun comparisons */}
        <DashCard
          className="md:col-span-12"
          eyebrow={t('Fun watch-time comparisons')}
          icon={<Clock size={13} />}
          title={t('The hours, in perspective.')}
          footer={t(
            'Conversions use round numbers: 24-hour days, 7-hour Jakarta–Seoul flights, 40-hour work weeks, 2-hour feature films.',
          )}
        >
          {a.funComparisons.length ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
                  <div
                    key={comparison.key}
                    className="rounded-xl border border-line bg-black/20 p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mute">
                        {t(comparison.sublabel)}
                      </span>
                      <Icon size={14} className="text-ember" />
                    </div>
                    <p className="mt-3 font-display text-4xl leading-none text-bone sm:text-5xl">
                      {comparison.value}
                    </p>
                    <p className="mt-2 text-xs leading-snug text-mute">{t(comparison.label)}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyNote>{t('No watch time yet to compare.')}</EmptyNote>
          )}
        </DashCard>
      </div>
    </div>
  );
}
