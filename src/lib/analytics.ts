import type { MdlExport, MdlItem, WatchStatus } from './schema';

export type PeriodSelection = 'all' | number;
export type ActorRoleMode = 'main' | 'all';

export interface RuntimeInfo {
  baseUnits: number;
  rewatchUnits: number;
  totalUnits: number;
  durationMin: number;
  isEstimated: boolean;
  minutes: number;
  baseEpisodes: number;
  rewatchEpisodes: number;
  totalEpisodes: number;
}

export interface FrequencyStat {
  name: string;
  count: number;
  avgScore: number | null;
  ratedCount: number;
  titles: string[];
}

export interface CountryStat extends FrequencyStat {
  share: number;
}

export interface TypeStat {
  type: string;
  count: number;
}

export interface MonthStat {
  month: number;
  label: string;
  fullLabel: string;
  titles: number;
  episodes: number;
  minutes: number;
  hours: number;
  items: MdlItem[];
}

export interface TitlePick {
  item: MdlItem;
  score: number;
  globalScore: number | null;
  timesRewatched: number;
  dateFinish: string | null;
}

export interface MostWatchedResult {
  mode: 'rewatch' | 'binge';
  item: MdlItem | null;
  timesRewatched: number;
  minutes: number;
  episodes: number;
  note: string | null;
}

export interface HotTakeEntry {
  item: MdlItem;
  score: number;
  globalScore: number;
  diff: number;
}

export interface BingeSpeedEntry {
  item: MdlItem;
  days: number;
  episodes: number;
}

export interface RatingBucket {
  score: number;
  count: number;
}

export interface RatingPersona {
  label: string;
  description: string;
}

export interface ReleaseEra {
  eraYear: number;
  totalWithYear: number;
  currentYearCount: number;
  olderCount: number;
  newerCount: number;
  currentYearPct: number;
  olderPct: number;
  oldestTitle: { title: string; year: number } | null;
}

export interface CompletionStats {
  scopeStatusCounts: Record<WatchStatus, number>;
  allStatusCounts: Record<WatchStatus, number>;
  completed: number;
  dropped: number;
  watching: number;
  onHold: number;
  completionRate: number | null;
  finishedTotal: number;
  watchlist: {
    planToWatch: number;
    onHold: number;
    watching: number;
    notInterested: number;
  };
}

export interface FunComparison {
  key: string;
  label: string;
  value: string;
  sublabel: string;
}

export interface DataQuality {
  errorsCount: number;
  undatedWatchedCount: number;
  missingDurationCount: number;
  estimatedDurationCount: number;
  missingMetadataCount: number;
  isEstimatedRuntime: boolean;
}

export interface FeaturedTitle {
  item: MdlItem;
  label: string;
}

export interface WrapAnalytics {
  selection: PeriodSelection;
  periodLabel: string;
  yearOptions: number[];
  dataQuality: DataQuality;
  totals: {
    totalWatched: number;
    movies: number;
    series: number;
    byType: TypeStat[];
    byStatus: Record<WatchStatus, number>;
    otherInPeriod: number;
    episodesWatched: number;
    baseEpisodes: number;
    rewatchEpisodes: number;
    totalMinutes: number;
    totalHours: number;
    avgRating: number | null;
    ratedCount: number;
    ratingCoverage: number;
  };
  topGenres: FrequencyStat[];
  favoriteDirector: FrequencyStat | null;
  favoriteActorMain: FrequencyStat | null;
  favoriteActorAll: FrequencyStat | null;
  supportingActorMVP: FrequencyStat | null;
  favoriteScreenwriter: FrequencyStat | null;
  countries: CountryStat[];
  favoriteCountry: CountryStat | null;
  moviesOfYear: TitlePick[];
  seriesOfYear: TitlePick[];
  mostWatched: MostWatchedResult;
  monthly: MonthStat[];
  mostActiveMonth: MonthStat | null;
  hotTakes: {
    hiddenGem: HotTakeEntry | null;
    unpopularOpinion: HotTakeEntry | null;
  };
  topTags: FrequencyStat[];
  topNetworks: FrequencyStat[];
  fastestBinge: BingeSpeedEntry | null;
  slowestBurn: BingeSpeedEntry | null;
  ratingDistribution: RatingBucket[];
  ratingPersona: RatingPersona | null;
  releaseEra: ReleaseEra;
  completion: CompletionStats;
  funComparisons: FunComparison[];
  scopeItemCount: number;
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WATCHED_STATUSES: WatchStatus[] = ['completed', 'watching', 'dropped', 'on_hold'];

function emptyStatusCounts(): Record<WatchStatus, number> {
  return {
    watching: 0,
    completed: 0,
    on_hold: 0,
    dropped: 0,
    plan_to_watch: 0,
    not_interested: 0,
  };
}

function isWatchedStatus(status: WatchStatus): boolean {
  return WATCHED_STATUSES.includes(status);
}

/** Mirrors the documented fallbacks from the MDLWrap handoff. */
export function fallbackDuration(type?: string | null): number {
  if (type === 'Movie') return 110;
  if (type === 'Drama Special' || type === 'Special') return 45;
  return 60;
}

export function getRuntime(item: MdlItem): RuntimeInfo {
  const isMovie = item.type === 'Movie';
  const seen = Math.max(0, item.episodes_seen ?? 0);
  const total = item.episodes_total && item.episodes_total > 0 ? item.episodes_total : null;
  const rewatchCount = Math.max(0, item.times_rewatched ?? 0);

  const baseUnits = isMovie ? 1 : seen > 0 ? seen : item.status === 'completed' && total ? total : 0;
  const rewatchUnits = rewatchCount * (isMovie ? 1 : (total ?? baseUnits));
  const totalUnits = baseUnits + rewatchUnits;

  const hasDuration = typeof item.duration_min === 'number' && item.duration_min > 0;
  const durationMin = hasDuration ? (item.duration_min as number) : fallbackDuration(item.type);

  return {
    baseUnits,
    rewatchUnits,
    totalUnits,
    durationMin,
    isEstimated: !hasDuration,
    minutes: totalUnits * durationMin,
    baseEpisodes: isMovie ? 0 : baseUnits,
    rewatchEpisodes: isMovie ? 0 : rewatchUnits,
    totalEpisodes: isMovie ? 0 : totalUnits,
  };
}

export function getAvailableYears(data: MdlExport): number[] {
  const years = new Set<number>();
  for (const item of data.items) {
    const year = yearFromDate(item.date_finish);
    if (year !== null) years.add(year);
  }
  return [...years].sort((a, b) => b - a);
}

export function yearFromDate(value?: string | null): number | null {
  if (!value) return null;
  const match = /^(\d{4})/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  return Number.isFinite(year) && year > 1900 ? year : null;
}

export function selectItems(data: MdlExport, selection: PeriodSelection): MdlItem[] {
  if (selection === 'all') {
    return data.items.filter(
      (item) => item.status !== 'plan_to_watch' && item.status !== 'not_interested',
    );
  }
  const year = String(selection);
  return data.items.filter((item) => yearFromDate(item.date_finish) === Number(year));
}

export function monthFromDate(value?: string | null): number | null {
  if (!value) return null;
  const match = /^\d{4}-(\d{2})/.exec(value);
  if (!match) return null;
  const month = Number(match[1]) - 1;
  return month >= 0 && month <= 11 ? month : null;
}

function parseDateMs(value?: string | null): number | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const ms = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isFinite(ms) ? ms : null;
}

function collectFrequency(
  items: MdlItem[],
  getLabels: (item: MdlItem) => string[],
  totalForShare?: number,
): FrequencyStat[] {
  const map = new Map<
    string,
    { name: string; count: number; scoreSum: number; ratedCount: number; titles: string[] }
  >();

  for (const item of items) {
    const labels = new Set(
      getLabels(item)
        .map((label) => label.trim())
        .filter(Boolean),
    );
    const score = item.score != null && item.score > 0 ? item.score : null;

    for (const label of labels) {
      let entry = map.get(label);
      if (!entry) {
        entry = { name: label, count: 0, scoreSum: 0, ratedCount: 0, titles: [] };
        map.set(label, entry);
      }
      entry.count += 1;
      entry.titles.push(item.title);
      if (score !== null) {
        entry.scoreSum += score;
        entry.ratedCount += 1;
      }
    }
  }

  const stats: FrequencyStat[] = [...map.values()].map((entry) => ({
    name: entry.name,
    count: entry.count,
    avgScore: entry.ratedCount ? entry.scoreSum / entry.ratedCount : null,
    ratedCount: entry.ratedCount,
    titles: entry.titles,
    ...(totalForShare !== undefined
      ? { share: totalForShare > 0 ? (entry.count / totalForShare) * 100 : 0 }
      : {}),
  }));

  stats.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    const aScore = a.avgScore ?? -1;
    const bScore = b.avgScore ?? -1;
    if (bScore !== aScore) return bScore - aScore;
    return a.name.localeCompare(b.name);
  });

  return stats;
}

function compareTitlePick(a: MdlItem, b: MdlItem): number {
  const scoreDiff = (b.score ?? -1) - (a.score ?? -1);
  if (scoreDiff !== 0) return scoreDiff;
  const globalDiff = (b.global_score ?? -1) - (a.global_score ?? -1);
  if (globalDiff !== 0) return globalDiff;
  const rewatchDiff = (b.times_rewatched ?? 0) - (a.times_rewatched ?? 0);
  if (rewatchDiff !== 0) return rewatchDiff;
  const finishDiff = (b.date_finish ?? '').localeCompare(a.date_finish ?? '');
  if (finishDiff !== 0) return finishDiff;
  return a.title.localeCompare(b.title);
}

function toTitlePick(item: MdlItem): TitlePick {
  return {
    item,
    score: item.score ?? 0,
    globalScore: item.global_score ?? null,
    timesRewatched: item.times_rewatched ?? 0,
    dateFinish: item.date_finish ?? null,
  };
}

function pickTitles(items: MdlItem[], predicate: (item: MdlItem) => boolean, limit = 3): TitlePick[] {
  return items
    .filter((item) => predicate(item) && item.score != null && item.score > 0)
    .sort(compareTitlePick)
    .slice(0, limit)
    .map(toTitlePick);
}

/**
 * Titles whose posters are actually displayed in the wrap UI: the Movie and
 * Series of the Year podiums (top 3 each), Most Watched / Longest Binge, and
 * the two Hot Takes. Deduplicated in display order.
 */
export function getFeaturedItems(analytics: WrapAnalytics): FeaturedTitle[] {
  const result: FeaturedTitle[] = [];
  const seen = new Set<string>();
  const add = (item: MdlItem | null | undefined, label: string) => {
    if (!item) return;
    const key = String(item.id);
    if (seen.has(key)) return;
    seen.add(key);
    result.push({ item, label });
  };

  analytics.moviesOfYear.forEach((pick, index) => {
    add(pick.item, index === 0 ? 'Movie of the Year' : `Movie of the Year · #${index + 1}`);
  });
  analytics.seriesOfYear.forEach((pick, index) => {
    add(pick.item, index === 0 ? 'Series of the Year' : `Series of the Year · #${index + 1}`);
  });
  add(
    analytics.mostWatched.item,
    analytics.mostWatched.mode === 'rewatch' ? 'Most watched title' : 'Longest binge',
  );
  add(analytics.hotTakes.hiddenGem?.item, 'Biggest hidden gem');
  add(analytics.hotTakes.unpopularOpinion?.item, 'Biggest unpopular opinion');
  return result;
}

function buildPersona(avgRating: number | null, ratedCount: number): RatingPersona | null {
  if (avgRating === null || ratedCount === 0) {
    return {
      label: 'The Unrated Mystery',
      description: 'You watch for the plot — ratings are optional. Add a few scores to reveal your persona.',
    };
  }
  if (avgRating >= 8.5) {
    return {
      label: 'Soft-Hearted Superfan',
      description: 'You fall in love easily and hand out high scores like confetti.',
    };
  }
  if (avgRating >= 7.5) {
    return {
      label: 'Warm Enthusiast',
      description: 'You are generous with praise, but you still save your top marks for the truly great.',
    };
  }
  if (avgRating >= 6.5) {
    return {
      label: 'Balanced Critic',
      description: 'You call it like you see it — warm enough to enjoy, strict enough to mean it.',
    };
  }
  return {
    label: 'Tough Judge',
    description: 'Your stars are hard-earned. A high score from you is a genuine badge of honour.',
  };
}

function formatComparisonValue(value: number): string {
  if (value >= 100) return Math.round(value).toLocaleString('en-US');
  if (value >= 10) return value.toFixed(0);
  return value.toFixed(1).replace(/\.0$/, '');
}

export function buildWrapAnalytics(
  data: MdlExport,
  selection: PeriodSelection,
  options: { referenceYear?: number } = {},
): WrapAnalytics {
  const yearOptions = getAvailableYears(data);
  const scopeItems = selectItems(data, selection);
  const watchedItems = scopeItems.filter((item) => item.status === 'completed');
  const otherInPeriod = scopeItems.length - watchedItems.length;

  const byTypeMap = new Map<string, number>();
  for (const item of watchedItems) {
    const type = item.type?.trim() || 'Unknown';
    byTypeMap.set(type, (byTypeMap.get(type) ?? 0) + 1);
  }
  const byType = [...byTypeMap.entries()]
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));

  const byStatus = emptyStatusCounts();
  for (const item of scopeItems) byStatus[item.status] += 1;

  const allStatusCounts = emptyStatusCounts();
  for (const item of data.items) allStatusCounts[item.status] += 1;

  let totalMinutes = 0;
  let baseEpisodes = 0;
  let rewatchEpisodes = 0;
  let missingDurationCount = 0;
  let estimatedDurationCount = 0;
  let scoreSum = 0;
  let ratedCount = 0;

  for (const item of watchedItems) {
    const runtime = getRuntime(item);
    totalMinutes += runtime.minutes;
    baseEpisodes += runtime.baseEpisodes;
    rewatchEpisodes += runtime.rewatchEpisodes;
    if (runtime.isEstimated) {
      estimatedDurationCount += 1;
      missingDurationCount += 1;
    }
    if (item.score != null && item.score > 0) {
      scoreSum += item.score;
      ratedCount += 1;
    }
  }

  const totalHours = totalMinutes / 60;
  const avgRating = ratedCount ? scoreSum / ratedCount : null;
  const movieCount = watchedItems.filter((item) => item.type === 'Movie').length;
  const seriesCount = watchedItems.length - movieCount;

  const topGenres = collectFrequency(watchedItems, (item) => item.genres).slice(0, 5);
  const topTags = collectFrequency(watchedItems, (item) => item.tags).slice(0, 10);
  const topNetworks = collectFrequency(watchedItems, (item) => item.networks).slice(0, 5);

  const countries = collectFrequency(
    watchedItems.filter((item) => item.country),
    (item) => [item.country as string],
    watchedItems.length,
  ) as CountryStat[];
  const favoriteCountry = countries[0] ?? null;

  const directorStats = collectFrequency(watchedItems, (item) =>
    item.directors.map((person) => person.name),
  );
  const screenwriterStats = collectFrequency(watchedItems, (item) =>
    item.screenwriters.map((person) => person.name),
  );
  const actorMainStats = collectFrequency(
    watchedItems,
    (item) =>
      item.cast
        .filter((member) => member.role_group === 'Main Role')
        .map((member) => member.name),
  );
  const actorAllStats = collectFrequency(watchedItems, (item) =>
    item.cast.map((member) => member.name),
  );
  const actorSupportStats = collectFrequency(
    watchedItems,
    (item) =>
      item.cast
        .filter((member) => member.role_group === 'Support Role')
        .map((member) => member.name),
  );

  const moviesOfYear = pickTitles(watchedItems, (item) => item.type === 'Movie', 3);
  const seriesOfYear = pickTitles(watchedItems, (item) => item.type !== 'Movie', 3);

  // Most watched: rewatches first, otherwise the longest binge.
  const rewatchCandidates = [...watchedItems].sort((a, b) => {
    const diff = (b.times_rewatched ?? 0) - (a.times_rewatched ?? 0);
    if (diff !== 0) return diff;
    const scoreDiff = (b.score ?? -1) - (a.score ?? -1);
    if (scoreDiff !== 0) return scoreDiff;
    return a.title.localeCompare(b.title);
  });
  const rewatchLeader = rewatchCandidates[0] ?? null;
  const maxRewatch = rewatchLeader?.times_rewatched ?? 0;

  let mostWatched: MostWatchedResult;
  if (rewatchLeader && maxRewatch > 0) {
    const runtime = getRuntime(rewatchLeader);
    mostWatched = {
      mode: 'rewatch',
      item: rewatchLeader,
      timesRewatched: maxRewatch,
      minutes: runtime.minutes,
      episodes: runtime.totalEpisodes,
      note: null,
    };
  } else {
    const bingeLeader = [...watchedItems].sort((a, b) => {
      const aRuntime = getRuntime(a);
      const bRuntime = getRuntime(b);
      if (bRuntime.minutes !== aRuntime.minutes) return bRuntime.minutes - aRuntime.minutes;
      if (bRuntime.totalUnits !== aRuntime.totalUnits) return bRuntime.totalUnits - aRuntime.totalUnits;
      const scoreDiff = (b.score ?? -1) - (a.score ?? -1);
      if (scoreDiff !== 0) return scoreDiff;
      return a.title.localeCompare(b.title);
    })[0] ?? null;
    const runtime = bingeLeader ? getRuntime(bingeLeader) : null;
    mostWatched = {
      mode: 'binge',
      item: bingeLeader,
      timesRewatched: 0,
      minutes: runtime?.minutes ?? 0,
      episodes: runtime?.totalEpisodes ?? 0,
      note: bingeLeader ? 'No rewatches logged — longest binge instead.' : null,
    };
  }

  const monthly: MonthStat[] = MONTH_SHORT.map((label, month) => ({
    month,
    label,
    fullLabel: MONTH_FULL[month],
    titles: 0,
    episodes: 0,
    minutes: 0,
    hours: 0,
    items: [],
  }));

  for (const item of watchedItems) {
    if (!item.date_finish) continue;
    const month = monthFromDate(item.date_finish);
    if (month === null) continue;
    const year = yearFromDate(item.date_finish);
    if (selection !== 'all' && year !== selection) continue;
    const bucket = monthly[month];
    const runtime = getRuntime(item);
    bucket.titles += 1;
    bucket.episodes += runtime.totalEpisodes;
    bucket.minutes += runtime.minutes;
    bucket.items.push(item);
  }
  for (const bucket of monthly) bucket.hours = bucket.minutes / 60;

  let mostActiveMonth: MonthStat | null = null;
  for (const bucket of monthly) {
    if (bucket.titles === 0) continue;
    if (
      !mostActiveMonth ||
      bucket.titles > mostActiveMonth.titles ||
      (bucket.titles === mostActiveMonth.titles && bucket.episodes > mostActiveMonth.episodes) ||
      (bucket.titles === mostActiveMonth.titles &&
        bucket.episodes === mostActiveMonth.episodes &&
        bucket.month < mostActiveMonth.month)
    ) {
      mostActiveMonth = bucket;
    }
  }

  // Hot takes: compare personal score against the MDL community score.
  const scoredBoth = watchedItems.filter(
    (item) => item.score != null && item.score > 0 && item.global_score != null && item.global_score > 0,
  );
  const hotTakeEntries: HotTakeEntry[] = scoredBoth.map((item) => {
    const score = item.score as number;
    const globalScore = item.global_score as number;
    return { item, score, globalScore, diff: Math.round((score - globalScore) * 10) / 10 };
  });
  const sortedByDiff = [...hotTakeEntries].sort((a, b) => {
    if (b.diff !== a.diff) return b.diff - a.diff;
    return a.item.title.localeCompare(b.item.title);
  });
  const hiddenGem = sortedByDiff[0] ?? null;
  const unpopularOpinion = sortedByDiff.length
    ? [...sortedByDiff].reverse().sort((a, b) => a.diff - b.diff || a.item.title.localeCompare(b.item.title))[0]
    : null;

  // Binge speed.
  const speedEntries: BingeSpeedEntry[] = [];
  for (const item of watchedItems) {
    if (item.status !== 'completed') continue;
    const start = parseDateMs(item.date_start);
    const finish = parseDateMs(item.date_finish);
    if (start === null || finish === null || finish < start) continue;
    speedEntries.push({
      item,
      days: Math.round((finish - start) / 86_400_000),
      episodes: getRuntime(item).totalEpisodes,
    });
  }
  const fastestBinge =
    [...speedEntries].sort(
      (a, b) =>
        a.days - b.days ||
        b.episodes - a.episodes ||
        a.item.title.localeCompare(b.item.title),
    )[0] ?? null;
  const slowestBurn =
    [...speedEntries].sort(
      (a, b) =>
        b.days - a.days ||
        b.episodes - a.episodes ||
        a.item.title.localeCompare(b.item.title),
    )[0] ?? null;

  // Rating distribution and persona.
  const ratingDistribution: RatingBucket[] = Array.from({ length: 10 }, (_, index) => ({
    score: index + 1,
    count: 0,
  }));
  for (const item of watchedItems) {
    if (item.score == null || item.score <= 0) continue;
    const bucket = Math.min(10, Math.max(1, Math.round(item.score)));
    ratingDistribution[bucket - 1].count += 1;
  }
  const ratingPersona = buildPersona(avgRating, ratedCount);

  // Release era.
  const referenceYear = options.referenceYear ?? new Date().getFullYear();
  const eraYear = selection === 'all' ? referenceYear : selection;
  const withYear = watchedItems.filter((item) => item.year != null && item.year > 1900);
  const currentYearCount = withYear.filter((item) => item.year === eraYear).length;
  const olderCount = withYear.filter((item) => (item.year as number) < eraYear).length;
  const newerCount = withYear.filter((item) => (item.year as number) > eraYear).length;
  const oldest = [...withYear].sort(
    (a, b) => (a.year as number) - (b.year as number) || a.title.localeCompare(b.title),
  )[0];
  const releaseEra: ReleaseEra = {
    eraYear,
    totalWithYear: withYear.length,
    currentYearCount,
    olderCount,
    newerCount,
    currentYearPct: withYear.length ? (currentYearCount / withYear.length) * 100 : 0,
    olderPct: withYear.length ? (olderCount / withYear.length) * 100 : 0,
    oldestTitle: oldest ? { title: oldest.title, year: oldest.year as number } : null,
  };

  // Completion + watchlist.
  const completed = byStatus.completed;
  const dropped = byStatus.dropped;
  const finishedTotal = completed + dropped;
  const completion: CompletionStats = {
    scopeStatusCounts: byStatus,
    allStatusCounts,
    completed,
    dropped,
    watching: byStatus.watching,
    onHold: byStatus.on_hold,
    completionRate: finishedTotal > 0 ? (completed / finishedTotal) * 100 : null,
    finishedTotal,
    watchlist: {
      planToWatch: allStatusCounts.plan_to_watch,
      onHold: allStatusCounts.on_hold,
      watching: allStatusCounts.watching,
      notInterested: allStatusCounts.not_interested,
    },
  };

  // Fun comparisons.
  const funComparisons: FunComparison[] = totalHours > 0
    ? [
        {
          key: 'days',
          label: 'Nonstop days in front of the screen',
          value: formatComparisonValue(totalHours / 24),
          sublabel: 'days',
        },
        {
          key: 'flights',
          label: 'Flights from Jakarta to Seoul',
          value: formatComparisonValue(totalHours / 7),
          sublabel: '7-hour flights',
        },
        {
          key: 'workweeks',
          label: 'Full-time work weeks',
          value: formatComparisonValue(totalHours / 40),
          sublabel: 'at 40 hours a week',
        },
        {
          key: 'movies',
          label: 'Feature films worth of runtime',
          value: formatComparisonValue(totalHours / 2),
          sublabel: 'at 2 hours each',
        },
      ]
    : [];

  // Data quality.
  const undatedWatchedCount = data.items.filter(
    (item) => isWatchedStatus(item.status) && !item.date_finish,
  ).length;
  const missingMetadataCount = data.items.filter((item) => item.meta_fetched === false).length;

  const dataQuality: DataQuality = {
    errorsCount: data.errors.length,
    undatedWatchedCount,
    missingDurationCount,
    estimatedDurationCount,
    missingMetadataCount,
    isEstimatedRuntime: estimatedDurationCount > 0,
  };

  const periodLabel = selection === 'all' ? 'All-Time' : String(selection);

  return {
    selection,
    periodLabel,
    yearOptions,
    dataQuality,
    totals: {
      totalWatched: watchedItems.length,
      movies: movieCount,
      series: seriesCount,
      byType,
      byStatus,
      otherInPeriod,
      episodesWatched: baseEpisodes + rewatchEpisodes,
      baseEpisodes,
      rewatchEpisodes,
      totalMinutes,
      totalHours,
      avgRating,
      ratedCount,
      ratingCoverage: watchedItems.length ? (ratedCount / watchedItems.length) * 100 : 0,
    },
    topGenres,
    favoriteDirector: directorStats[0] ?? null,
    favoriteActorMain: actorMainStats[0] ?? null,
    favoriteActorAll: actorAllStats[0] ?? null,
    supportingActorMVP: actorSupportStats[0] ?? null,
    favoriteScreenwriter: screenwriterStats[0] ?? null,
    countries,
    favoriteCountry,
    moviesOfYear,
    seriesOfYear,
    mostWatched,
    monthly,
    mostActiveMonth,
    hotTakes: {
      hiddenGem,
      unpopularOpinion,
    },
    topTags,
    topNetworks,
    fastestBinge,
    slowestBurn,
    ratingDistribution,
    ratingPersona,
    releaseEra,
    completion,
    funComparisons,
    scopeItemCount: scopeItems.length,
  };
}
