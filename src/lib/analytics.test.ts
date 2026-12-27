import { describe, expect, it } from 'vitest';
import { sampleExport } from '../data/sample';
import {
  buildWrapAnalytics,
  fallbackDuration,
  getAvailableYears,
  getFeaturedItems,
  getRuntime,
  selectItems,
  type PeriodSelection,
} from './analytics';
import { parseMdlExport, parseMdlExportJson, SchemaValidationError } from './schema';

describe('schema parsing', () => {
  it('parses the rich sample export', () => {
    const parsed = parseMdlExport(sampleExport);
    expect(parsed.schema_version).toBe('1.0.0');
    expect(parsed.items.length).toBe(sampleExport.items.length);
    expect(parsed.profile.username).toBe('sample_watcher');
  });

  it('treats exporter_version and speed_preset as optional', () => {
    const raw = structuredClone(sampleExport) as unknown as Record<string, unknown>;
    delete (raw.options as Record<string, unknown>).exporter_version;
    delete (raw.options as Record<string, unknown>).speed_preset;
    const parsed = parseMdlExport(raw);
    expect(parsed.options.exporter_version).toBeUndefined();
    expect(parsed.options.speed_preset).toBeUndefined();
  });

  it('rejects malformed JSON and wrong schema versions', () => {
    expect(() => parseMdlExportJson('{not json')).toThrow(SchemaValidationError);
    const wrongVersion = { ...sampleExport, schema_version: '2.0.0' };
    expect(() => parseMdlExport(wrongVersion)).toThrow(SchemaValidationError);
  });

  it('fills optional arrays with sensible defaults', () => {
    const raw = structuredClone(sampleExport);
    const item = raw.items[0] as unknown as Record<string, unknown>;
    delete item.genres;
    delete item.tags;
    delete item.cast;
    const parsed = parseMdlExport(raw);
    expect(parsed.items[0].genres).toEqual([]);
    expect(parsed.items[0].tags).toEqual([]);
    expect(parsed.items[0].cast).toEqual([]);
  });
});

describe('runtime and fallback estimates', () => {
  it('uses documented fallbacks by type', () => {
    expect(fallbackDuration('Movie')).toBe(110);
    expect(fallbackDuration('Drama Special')).toBe(45);
    expect(fallbackDuration('Special')).toBe(45);
    expect(fallbackDuration('Drama')).toBe(60);
    expect(fallbackDuration('TV Show')).toBe(60);
    expect(fallbackDuration(null)).toBe(60);
  });

  it('counts episodes and rewatches, excluding movies from episode totals', () => {
    const drama = sampleExport.items.find((item) => item.id === 10001)!;
    const runtime = getRuntime(drama);
    expect(runtime.baseEpisodes).toBe(16);
    expect(runtime.rewatchEpisodes).toBe(16);
    expect(runtime.totalEpisodes).toBe(32);
    expect(runtime.minutes).toBe(32 * 70);
    expect(runtime.isEstimated).toBe(false);

    const movie = sampleExport.items.find((item) => item.id === 10015)!;
    const movieRuntime = getRuntime(movie);
    expect(movieRuntime.totalEpisodes).toBe(0);
    expect(movieRuntime.minutes).toBe(132);
  });

  it('marks missing durations as estimated', () => {
    const item = sampleExport.items.find((entry) => entry.id === 10040)!;
    expect(item.duration_min).toBeNull();
    const runtime = getRuntime(item);
    expect(runtime.isEstimated).toBe(true);
    expect(runtime.durationMin).toBe(60);
    expect(runtime.minutes).toBe(21 * 60);
  });
});

describe('timeframe selection', () => {
  it('finds available finish years descending', () => {
    expect(getAvailableYears(sampleExport)).toEqual([2026, 2025, 2024]);
  });

  it('selects year items by date_finish, including dropped with a finish date', () => {
    const items2026 = selectItems(sampleExport, 2026);
    expect(items2026).toHaveLength(19);
    expect(items2026.some((item) => item.id === 10047)).toBe(true);
    expect(items2026.some((item) => item.id === 10046)).toBe(false);
  });

  it('includes undated completed titles in All-Time but excludes plan_to_watch / not_interested', () => {
    const all = selectItems(sampleExport, 'all');
    expect(all.some((item) => item.id === 10044)).toBe(true);
    expect(all.some((item) => item.id === 10050)).toBe(false);
    expect(all.some((item) => item.id === 10058)).toBe(false);
  });
});

describe('yearly analytics (2026)', () => {
  const a = buildWrapAnalytics(sampleExport, 2026, { referenceYear: 2026 });

  it('computes totals, movies and series', () => {
    expect(a.totals.totalWatched).toBe(18);
    expect(a.totals.movies).toBe(4);
    expect(a.totals.series).toBe(14);
    expect(a.totals.otherInPeriod).toBe(1);
    expect(a.totals.byStatus.dropped).toBe(1);
    expect(a.totals.byType.find((entry) => entry.type === 'Movie')?.count).toBe(4);
  });

  it('computes watch time and episodes with rewatches', () => {
    expect(a.totals.episodesWatched).toBeGreaterThan(200);
    expect(a.totals.rewatchEpisodes).toBe(16);
    expect(a.totals.totalMinutes).toBeGreaterThan(a.totals.episodesWatched * 50);
    expect(a.totals.totalHours).toBeCloseTo(a.totals.totalMinutes / 60, 5);
    expect(a.dataQuality.estimatedDurationCount).toBe(0);
  });

  it('computes average rating excluding null scores', () => {
    expect(a.totals.ratedCount).toBe(18);
    expect(a.totals.avgRating).toBeCloseTo(8.61, 2);
  });

  it('ranks top genres and people with score tie-breaks', () => {
    expect(a.topGenres.length).toBe(5);
    expect(a.topGenres[0]?.name).toBe('Romance');
    expect(a.favoriteCountry?.name).toBe('South Korea');
    expect(a.favoriteCountry?.share).toBeCloseTo((16 / 18) * 100, 1);
    expect(a.favoriteDirector?.name).toBe('Kim Won Seok');
    expect(a.favoriteActorMain?.name).toBe('IU');
    expect(a.favoriteActorAll?.name).toBe('Lee Do Hyun');
    expect(a.supportingActorMVP).not.toBeNull();
    expect(a.favoriteScreenwriter).not.toBeNull();
  });

  it('picks Movie and Series of the Year with tie-breakers', () => {
    expect(a.moviesOfYear[0]?.item.title).toBe('Parasite');
    expect(a.moviesOfYear[0]?.score).toBe(9.5);
    expect(a.moviesOfYear[1]?.item.title).toBe('Past Lives');
    expect(a.seriesOfYear[0]?.item.title).toBe('My Mister');
    expect(a.seriesOfYear[0]?.score).toBe(10);
    expect(a.seriesOfYear).toHaveLength(3);
  });

  it('uses rewatch leader for Most Watched', () => {
    expect(a.mostWatched.mode).toBe('rewatch');
    expect(a.mostWatched.item?.title).toBe('Lovely Runner');
    expect(a.mostWatched.timesRewatched).toBe(1);
    expect(a.mostWatched.note).toBeNull();
  });

  it('builds monthly activity and finds the most active month', () => {
    expect(a.monthly).toHaveLength(12);
    const totalTitles = a.monthly.reduce((sum, month) => sum + month.titles, 0);
    expect(totalTitles).toBe(18);
    expect(a.monthly[0].titles).toBe(2);
    expect(a.monthly[1].titles).toBe(3);
    expect(a.mostActiveMonth?.fullLabel).toBe('February');
    expect(a.mostActiveMonth?.items.length).toBe(3);
    expect(a.monthly[1].episodes).toBeGreaterThan(0);
  });

  it('computes hot takes against global scores', () => {
    expect(a.hotTakes.hiddenGem?.diff).toBeCloseTo(0.9, 1);
    expect(a.hotTakes.hiddenGem?.item.title).toBe('Lovely Runner');
    expect(a.hotTakes.unpopularOpinion?.diff).toBeCloseTo(-0.5, 1);
  });

  it('computes fastest binge and slowest burn', () => {
    expect(a.fastestBinge?.item.title).toBe('Exhuma');
    expect(a.fastestBinge?.days).toBe(0);
    expect(a.slowestBurn?.item.title).toBe('Mr. Sunshine');
    expect(a.slowestBurn?.days).toBe(18);
  });

  it('builds score distribution, persona, release era, completion and comparisons', () => {
    expect(a.ratingDistribution.reduce((sum, bucket) => sum + bucket.count, 0)).toBe(18);
    expect(a.ratingDistribution[9].count).toBe(4);
    expect(a.ratingPersona?.label).toBe('Soft-Hearted Superfan');
    expect(a.releaseEra.eraYear).toBe(2026);
    expect(a.releaseEra.oldestTitle?.title).toBe('Reply 1988');
    expect(a.completion.completed).toBe(18);
    expect(a.completion.dropped).toBe(1);
    expect(a.completion.completionRate).toBeCloseTo((18 / 19) * 100, 1);
    expect(a.completion.watchlist.planToWatch).toBe(8);
    expect(a.funComparisons.length).toBe(4);
    expect(a.funComparisons[0].value).not.toBe('');
    expect(a.dataQuality.undatedWatchedCount).toBe(4);
  });
});

describe('2025 and 2024 edge cases', () => {
  it('handles rewatch leader in 2025 and unrated titles', () => {
    const a = buildWrapAnalytics(sampleExport, 2025, { referenceYear: 2026 });
    expect(a.mostWatched.mode).toBe('rewatch');
    expect(a.mostWatched.item?.title).toBe('Goblin');
    expect(a.mostWatched.timesRewatched).toBe(2);
    expect(a.totals.totalWatched).toBe(15);
    expect(a.totals.ratedCount).toBe(14);
    expect(a.completion.dropped).toBe(1);
    expect(a.dataQuality.estimatedDurationCount).toBe(0);
  });

  it('falls back to Longest Binge when no rewatches are logged', () => {
    const a = buildWrapAnalytics(sampleExport, 2024, { referenceYear: 2026 });
    expect(a.mostWatched.mode).toBe('binge');
    expect(a.mostWatched.item?.title).toBe('Sky Castle');
    expect(a.mostWatched.note).toContain('No rewatches logged');
    expect(a.dataQuality.estimatedDurationCount).toBe(1);
    expect(a.totals.totalMinutes).toBeGreaterThan(0);
  });
});

describe('All-Time analytics', () => {
  const a = buildWrapAnalytics(sampleExport, 'all', { referenceYear: 2026 });

  it('includes undated completed titles and aggregates monthly activity across years', () => {
    expect(a.totals.totalWatched).toBe(44);
    expect(a.totals.movies).toBe(11);
    expect(a.totals.series).toBe(33);
    expect(a.totals.ratedCount).toBe(43);
    expect(a.monthly.reduce((sum, month) => sum + month.titles, 0)).toBe(43);
  });

  it('computes completion statistics and current watchlist', () => {
    expect(a.completion.completed).toBe(44);
    expect(a.completion.dropped).toBe(2);
    expect(a.completion.watching).toBe(2);
    expect(a.completion.onHold).toBe(1);
    expect(a.completion.completionRate).toBeCloseTo((44 / 46) * 100, 1);
    expect(a.completion.watchlist.planToWatch).toBe(8);
    expect(a.completion.watchlist.notInterested).toBe(1);
  });

  it('uses the reference year for release era', () => {
    expect(a.releaseEra.eraYear).toBe(2026);
    expect(a.releaseEra.totalWithYear).toBe(44);
    expect(a.releaseEra.currentYearCount).toBe(0);
    expect(a.releaseEra.oldestTitle?.year).toBe(2013);
  });

  it('uses current year when reference year is omitted', () => {
    const result = buildWrapAnalytics(sampleExport, 'all');
    expect(result.releaseEra.eraYear).toBe(new Date().getFullYear());
  });
});

describe('empty and tiny datasets', () => {
  const emptyExport = {
    ...sampleExport,
    items: [],
    errors: [],
    summary: undefined,
  };

  it('does not crash with no items', () => {
    for (const selection of ['all', 2026] as PeriodSelection[]) {
      const a = buildWrapAnalytics(emptyExport, selection, { referenceYear: 2026 });
      expect(a.totals.totalWatched).toBe(0);
      expect(a.totals.avgRating).toBeNull();
      expect(a.mostWatched.item).toBeNull();
      expect(a.mostActiveMonth).toBeNull();
      expect(a.ratingPersona?.label).toBe('The Unrated Mystery');
      expect(a.releaseEra.oldestTitle).toBeNull();
      expect(a.completion.completionRate).toBeNull();
      expect(a.funComparisons).toEqual([]);
      expect(a.favoriteCountry).toBeNull();
      expect(a.moviesOfYear).toEqual([]);
    }
  });

  it('tie-breaks Movie of the Year by global_score, rewatches, then recency', () => {
    const base = sampleExport.items.find((item) => item.id === 10015)!;
    const make = (id: number, title: string, patch: Partial<typeof base>) => ({
      ...base,
      id,
      title,
      slug: `${id}-${title}`,
      ...patch,
    });
    const data = {
      ...sampleExport,
      items: [
        make(1, 'Alpha', { score: 8, global_score: 7.5, times_rewatched: 0, date_finish: '2026-01-01' }),
        make(2, 'Beta', { score: 8, global_score: 7.5, times_rewatched: 0, date_finish: '2026-02-01' }),
        make(3, 'Gamma', { score: 8, global_score: 7.5, times_rewatched: 1, date_finish: '2026-01-01' }),
        make(4, 'Delta', { score: 8, global_score: 7.6, times_rewatched: 0, date_finish: '2026-01-01' }),
      ],
    };
    const a = buildWrapAnalytics(data, 2026, { referenceYear: 2026 });
    expect(a.moviesOfYear[0]?.item.title).toBe('Delta');
    expect(a.moviesOfYear[1]?.item.title).toBe('Gamma');
    expect(a.moviesOfYear[2]?.item.title).toBe('Beta');
  });

  it('tie-breaks favorite director by average score then alphabetically', () => {
    const base = sampleExport.items.find((item) => item.id === 10001)!;
    const make = (id: number, title: string, director: string, score: number) => ({
      ...base,
      id,
      title,
      slug: `${id}-${title}`,
      score,
      directors: [{ name: director, slug: director, url: null, image: null }],
    });
    const data = {
      ...sampleExport,
      items: [
        make(1, 'One', 'Zed', 7),
        make(2, 'Two', 'Amy', 9),
        make(3, 'Three', 'Amy', 8),
      ],
    };
    const a = buildWrapAnalytics(data, 'all', { referenceYear: 2026 });
    expect(a.favoriteDirector?.name).toBe('Amy');
    expect(a.favoriteDirector?.count).toBe(2);
    expect(a.favoriteDirector?.avgScore).toBe(8.5);
  });

  it('lists only the titles that show posters in the wrap, deduplicated in order', () => {
    const year = getAvailableYears(sampleExport)[0];
    const a = buildWrapAnalytics(sampleExport, year, { referenceYear: 2026 });
    const featured = getFeaturedItems(a);
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.length).toBeLessThanOrEqual(9);
    expect(new Set(featured.map((entry) => entry.item.id)).size).toBe(featured.length);

    const scopeIds = new Set(selectItems(sampleExport, year).map((item) => item.id));
    for (const entry of featured) {
      expect(scopeIds.has(entry.item.id)).toBe(true);
    }

    if (a.moviesOfYear.length > 0) {
      expect(featured[0].item.id).toBe(a.moviesOfYear[0].item.id);
      expect(featured[0].label).toBe('Movie of the Year');
    }
    if (a.moviesOfYear.length > 1) {
      expect(featured[1].label).toBe('Movie of the Year · #2');
    }

    const base = sampleExport.items.find((item) => item.id === 10001)!;
    const make = (
      id: number,
      title: string,
      extra: { score: number; global_score: number; times_rewatched: number },
    ) => ({
      ...base,
      id,
      title,
      slug: `${id}-${title}`,
      type: 'Movie',
      status: 'completed' as const,
      date_finish: '2026-05-01',
      date_start: '2026-05-01',
      score: extra.score,
      global_score: extra.global_score,
      times_rewatched: extra.times_rewatched,
      genres: [],
      tags: [],
      cast: [],
      directors: [],
      screenwriters: [],
    });
    const data = {
      ...sampleExport,
      items: [
        make(1, 'Solo Movie', { score: 9, global_score: 8, times_rewatched: 2 }),
        make(2, 'Runner Up', { score: 8, global_score: 8.5, times_rewatched: 0 }),
      ],
    };
    const single = buildWrapAnalytics(data, 2026, { referenceYear: 2026 });
    const deduped = getFeaturedItems(single);
    expect(deduped.filter((entry) => entry.item.id === 1)).toHaveLength(1);
    expect(deduped[0].item.id).toBe(1);
    expect(deduped[0].label).toBe('Movie of the Year');
    expect(new Set(deduped.map((entry) => entry.item.id)).size).toBe(deduped.length);
    expect(single.mostWatched.mode).toBe('rewatch');
  });
});
