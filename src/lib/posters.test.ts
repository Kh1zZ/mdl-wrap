import { describe, expect, it, vi } from 'vitest';
import {
  KURYANA_CACHE_KEY,
  POSTER_OVERRIDES_KEY,
  countMissingPosters,
  enrichMissingPosters,
  fetchKuryanaPoster,
  kuryanaSlug,
  loadKuryanaCache,
  loadPosterOverrides,
  normalizePosterUrl,
  parsePosterPack,
  resolvePoster,
  saveKuryanaCache,
  savePosterOverrides,
  serializePosterPack,
  type KuryanaCache,
  type PosterOverrides,
} from './posters';

type MemoryStorage = Pick<Storage, 'getItem' | 'setItem'> & { data: Map<string, string> };

function memoryStorage(): MemoryStorage {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

function makeItem(overrides: Partial<{
  id: number;
  slug: string | null;
  url: string | null;
  title: string;
  poster: string | null;
}> = {}) {
  return {
    id: overrides.id ?? 1,
    slug: overrides.slug === undefined ? '1-test-drama' : overrides.slug,
    url: overrides.url === undefined ? 'https://mydramalist.com/1-test-drama' : overrides.url,
    title: overrides.title ?? 'Test Drama',
    poster: overrides.poster === undefined ? null : overrides.poster,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('poster URL validation', () => {
  it('accepts http(s) and inline image data URLs', () => {
    expect(normalizePosterUrl(' https://i.mydramalist.com/abc.jpg?v=1 ')).toBe(
      'https://i.mydramalist.com/abc.jpg?v=1',
    );
    expect(normalizePosterUrl('http://example.com/poster.png')).toBe(
      'http://example.com/poster.png',
    );
    expect(normalizePosterUrl('data:image/jpeg;base64,AAAA')).toBe(
      'data:image/jpeg;base64,AAAA',
    );
  });

  it('rejects empty, relative and unsafe URLs', () => {
    expect(normalizePosterUrl('')).toBeNull();
    expect(normalizePosterUrl('   ')).toBeNull();
    expect(normalizePosterUrl('/poster.jpg')).toBeNull();
    expect(normalizePosterUrl('javascript:alert(1)')).toBeNull();
    expect(normalizePosterUrl('ftp://example.com/poster.jpg')).toBeNull();
    expect(normalizePosterUrl('data:text/html;base64,AAAA')).toBeNull();
  });
});

describe('poster resolution', () => {
  it('prefers a manual override over the export poster', () => {
    const item = makeItem({ id: 10, poster: 'https://cdn.example/export.jpg' });
    expect(resolvePoster(item, {})).toBe('https://cdn.example/export.jpg');
    expect(resolvePoster(item, { '10': 'https://cdn.example/custom.jpg' })).toBe(
      'https://cdn.example/custom.jpg',
    );
  });

  it('returns null when neither override nor export poster exists', () => {
    expect(resolvePoster(makeItem({ id: 11 }), {})).toBeNull();
  });

  it('counts missing posters after overrides', () => {
    const items = [
      makeItem({ id: 1, poster: 'https://cdn.example/1.jpg' }),
      makeItem({ id: 2 }),
      makeItem({ id: 3 }),
    ];
    expect(countMissingPosters(items, {})).toBe(2);
    expect(countMissingPosters(items, { '2': 'https://cdn.example/2.jpg' })).toBe(1);
    expect(
      countMissingPosters(items, {
        '2': 'https://cdn.example/2.jpg',
        '3': 'https://cdn.example/3.jpg',
      }),
    ).toBe(0);
  });
});

describe('kuryanaSlug', () => {
  it('uses the export slug when present', () => {
    expect(kuryanaSlug(makeItem({ slug: '18452-goblin' }))).toBe('18452-goblin');
  });

  it('derives the slug from the MDL URL when slug is missing', () => {
    expect(
      kuryanaSlug(
        makeItem({ slug: null, url: 'https://mydramalist.com/50717-365-one-year-against-destiny' }),
      ),
    ).toBe('50717-365-one-year-against-destiny');
  });

  it('falls back to id plus a title slug', () => {
    expect(
      kuryanaSlug(
        makeItem({ id: 42, slug: null, url: null, title: '  Hello, World!  ' }),
      ),
    ).toBe('42-hello-world');
  });
});

describe('poster persistence', () => {
  it('round-trips overrides through storage and drops invalid entries', () => {
    const storage = memoryStorage();
    const overrides: PosterOverrides = {
      '1': 'https://cdn.example/1.jpg',
      '2': 'data:image/jpeg;base64,AAAA',
    };
    expect(savePosterOverrides(overrides, storage)).toBe(true);
    expect(loadPosterOverrides(storage)).toEqual(overrides);

    storage.data.set(
      POSTER_OVERRIDES_KEY,
      JSON.stringify({ '1': 'https://cdn.example/1.jpg', '2': 'javascript:alert(1)', '3': 5 }),
    );
    expect(loadPosterOverrides(storage)).toEqual({ '1': 'https://cdn.example/1.jpg' });
  });

  it('handles corrupt or unavailable storage gracefully', () => {
    const storage = memoryStorage();
    storage.data.set(POSTER_OVERRIDES_KEY, '{broken');
    expect(loadPosterOverrides(storage)).toEqual({});
    expect(loadPosterOverrides(null)).toEqual({});
    expect(savePosterOverrides({}, null)).toBe(false);

    const failing: Pick<Storage, 'getItem' | 'setItem'> = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(savePosterOverrides({ '1': 'https://cdn.example/1.jpg' }, failing)).toBe(false);
  });

  it('round-trips the Kuryana cache and sanitizes entries', () => {
    const storage = memoryStorage();
    const cache: KuryanaCache = {
      '1': { poster: 'https://cdn.example/1.jpg', at: 1000 },
      '2': { poster: null, at: 2000 },
    };
    expect(saveKuryanaCache(cache, storage)).toBe(true);
    expect(loadKuryanaCache(storage)).toEqual(cache);

    storage.data.set(
      KURYANA_CACHE_KEY,
      JSON.stringify({
        '1': { poster: 'javascript:alert(1)', at: 10 },
        '2': { poster: 'https://cdn.example/2.jpg', at: 'nope' },
        '3': { poster: 'https://cdn.example/3.jpg', at: 30 },
      }),
    );
    expect(loadKuryanaCache(storage)).toEqual({
      '1': { poster: null, at: 10 },
      '3': { poster: 'https://cdn.example/3.jpg', at: 30 },
    });
  });
});

describe('poster packs', () => {
  it('serializes and parses a poster pack', () => {
    const overrides: PosterOverrides = { '1': 'https://cdn.example/1.jpg' };
    const text = serializePosterPack(overrides);
    expect(JSON.parse(text)).toMatchObject({ app: 'mdlwrap', version: 1, posters: overrides });
    expect(parsePosterPack(text)).toEqual(overrides);
  });

  it('rejects malformed packs and filters unsafe URLs', () => {
    expect(parsePosterPack('{nope')).toBeNull();
    expect(parsePosterPack('[]')).toBeNull();
    expect(parsePosterPack(JSON.stringify({ posters: 'nope' }))).toBeNull();
    expect(
      parsePosterPack(
        JSON.stringify({
          posters: { '1': 'https://cdn.example/1.jpg', '2': 'javascript:alert(1)' },
        }),
      ),
    ).toEqual({ '1': 'https://cdn.example/1.jpg' });
  });
});

describe('Kuryana client', () => {
  it('returns the poster URL on success', async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({
        success: true,
        data: { poster: 'https://i.mydramalist.com/JkD8Xc.jpg?v=1' },
      }),
    ) as unknown as typeof fetch;
    const result = await fetchKuryanaPoster('18452-goblin', fetchImpl);
    expect(result).toEqual({
      poster: 'https://i.mydramalist.com/JkD8Xc.jpg?v=1',
      status: 'ok',
    });
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://kuryana.tbdh.app/v2/dramas/18452-goblin',
    );
  });

  it('reports missing posters, HTTP errors and network failures', async () => {
    const missing = await fetchKuryanaPoster(
      '1-x',
      (async () => jsonResponse({ success: false }, 404)) as unknown as typeof fetch,
    );
    expect(missing).toEqual({ poster: null, status: 'missing' });

    const noPoster = await fetchKuryanaPoster(
      '1-x',
      (async () => jsonResponse({ success: true, data: { poster: null } })) as unknown as typeof fetch,
    );
    expect(noPoster).toEqual({ poster: null, status: 'missing' });

    const httpError = await fetchKuryanaPoster(
      '1-x',
      (async () => jsonResponse({ success: false }, 503)) as unknown as typeof fetch,
    );
    expect(httpError.status).toBe('error');
    expect(httpError.message).toContain('503');

    const networkError = await fetchKuryanaPoster(
      '1-x',
      (async () => {
        throw new Error('offline');
      }) as unknown as typeof fetch,
    );
    expect(networkError).toEqual({ poster: null, status: 'error', message: 'offline' });
  });

  it('enriches only missing posters, reuses cache and reports progress', async () => {
    const items = [
      makeItem({ id: 1, slug: '1-has-poster', poster: 'https://cdn.example/1.jpg' }),
      makeItem({ id: 2, slug: '2-override' }),
      makeItem({ id: 3, slug: '3-cached-hit' }),
      makeItem({ id: 4, slug: '4-cached-miss' }),
      makeItem({ id: 5, slug: '5-fetch-ok' }),
      makeItem({ id: 6, slug: '6-fetch-miss' }),
      makeItem({ id: 7, slug: '7-fetch-error' }),
    ];
    const overrides: PosterOverrides = { '2': 'https://cdn.example/2.jpg' };
    const cache: KuryanaCache = {
      '3': { poster: 'https://cdn.example/3.jpg', at: 1000 },
      '4': { poster: null, at: 1000 },
    };
    const responses: Record<string, Response> = {
      '5-fetch-ok': jsonResponse({ success: true, data: { poster: 'https://cdn.example/5.jpg' } }),
      '6-fetch-miss': jsonResponse({ success: false }, 404),
      '7-fetch-error': jsonResponse({ success: false }, 503),
    };
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const slug = String(input).split('/').pop() ?? '';
      return responses[slug] ?? jsonResponse({ success: false }, 404);
    }) as unknown as typeof fetch;

    const found: Array<[string, string]> = [];
    const progress: Array<{ done: number; total: number; found: number; failed: number }> = [];
    const result = await enrichMissingPosters(items, overrides, cache, {
      fetchImpl,
      concurrency: 2,
      delayMs: 0,
      now: () => 5000,
      onFound: (key, poster) => found.push([key, poster]),
      onProgress: (p) => progress.push(p),
    });

    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(found).toEqual([
      ['3', 'https://cdn.example/3.jpg'],
      ['5', 'https://cdn.example/5.jpg'],
    ]);
    expect(result.found).toBe(2);
    expect(result.skipped).toBe(2);
    expect(result.failed).toBe(1);
    expect(result.aborted).toBe(false);
    expect(result.cache['5']).toEqual({ poster: 'https://cdn.example/5.jpg', at: 5000 });
    expect(result.cache['6']).toEqual({ poster: null, at: 5000 });
    expect(result.cache['7']).toBeUndefined();
    expect(progress[0]).toEqual({ done: 0, total: 3, found: 1, failed: 0 });
    expect(progress[progress.length - 1]).toEqual({ done: 3, total: 3, found: 2, failed: 1 });
  });

  it('stops early when aborted', async () => {
    const controller = new AbortController();
    const items = [
      makeItem({ id: 1, slug: '1-a' }),
      makeItem({ id: 2, slug: '2-b' }),
      makeItem({ id: 3, slug: '3-c' }),
    ];
    const fetchImpl = vi.fn(async () => {
      controller.abort();
      return jsonResponse({ success: true, data: { poster: 'https://cdn.example/x.jpg' } });
    }) as unknown as typeof fetch;

    const result = await enrichMissingPosters(items, {}, {}, {
      fetchImpl,
      signal: controller.signal,
      concurrency: 1,
      delayMs: 0,
    });
    expect(result.aborted).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(result.found).toBe(0);
  });
});
