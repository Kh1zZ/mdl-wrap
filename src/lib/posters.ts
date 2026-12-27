import type { MdlItem } from './schema';

export const POSTER_OVERRIDES_KEY = 'mdlwrap:poster-overrides:v1';
export const KURYANA_CACHE_KEY = 'mdlwrap:kuryana-cache:v1';
export const KURYANA_BASE = 'https://kuryana.tbdh.app';
export const KURYANA_MISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type PosterOverrides = Record<string, string>;

export interface KuryanaCacheEntry {
  poster: string | null;
  at: number;
}

export type KuryanaCache = Record<string, KuryanaCacheEntry>;

export interface PosterPack {
  app: 'mdlwrap';
  version: 1;
  exported_at: string;
  posters: PosterOverrides;
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function itemKey(item: Pick<MdlItem, 'id'>): string {
  return String(item.id);
}

/** Accepts http(s) URLs and inline image data URLs. Everything else is rejected. */
export function isAcceptablePosterUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(trimmed)) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizePosterUrl(value: string): string | null {
  const trimmed = value.trim();
  return isAcceptablePosterUrl(trimmed) ? trimmed : null;
}

/** Manual override wins over the poster URL that came with the export. */
export function resolvePoster(
  item: Pick<MdlItem, 'id' | 'poster'>,
  overrides: PosterOverrides,
): string | null {
  const override = overrides[itemKey(item)];
  if (override) return override;
  return item.poster ?? null;
}

export function countMissingPosters(
  items: Array<Pick<MdlItem, 'id' | 'poster'>>,
  overrides: PosterOverrides,
): number {
  let missing = 0;
  for (const item of items) {
    if (!resolvePoster(item, overrides)) missing += 1;
  }
  return missing;
}

/**
 * Kuryana takes MyDramaList slugs like `18452-goblin`. Prefer the slug/url from
 * the export and fall back to `<id>-<title-slug>` when they are missing.
 */
export function kuryanaSlug(
  item: Pick<MdlItem, 'id' | 'slug' | 'url' | 'title'>,
): string {
  for (const candidate of [item.slug, item.url]) {
    if (!candidate) continue;
    let path = candidate;
    if (/^https?:\/\//i.test(candidate)) {
      try {
        path = new URL(candidate).pathname;
      } catch {
        continue;
      }
    }
    const last = path.replace(/^\/+|\/+$/g, '').split('/').pop() ?? '';
    if (/^\d+-[a-z0-9-]+$/i.test(last)) return last.toLowerCase();
  }
  const titleSlug = item.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${item.id}-${titleSlug}`;
}

export function loadPosterOverrides(storage: StorageLike | null = defaultStorage()): PosterOverrides {
  if (!storage) return {};
  try {
    const raw = storage.getItem(POSTER_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: PosterOverrides = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value !== 'string') continue;
      const url = normalizePosterUrl(value);
      if (url) result[key] = url;
    }
    return result;
  } catch {
    return {};
  }
}

export function savePosterOverrides(
  overrides: PosterOverrides,
  storage: StorageLike | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(POSTER_OVERRIDES_KEY, JSON.stringify(overrides));
    return true;
  } catch {
    return false;
  }
}

export function loadKuryanaCache(storage: StorageLike | null = defaultStorage()): KuryanaCache {
  if (!storage) return {};
  try {
    const raw = storage.getItem(KURYANA_CACHE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: KuryanaCache = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== 'object') continue;
      const entry = value as { poster?: unknown; at?: unknown };
      if (typeof entry.at !== 'number' || !Number.isFinite(entry.at)) continue;
      const poster =
        typeof entry.poster === 'string' ? normalizePosterUrl(entry.poster) : null;
      result[key] = { poster, at: entry.at };
    }
    return result;
  } catch {
    return {};
  }
}

export function saveKuryanaCache(
  cache: KuryanaCache,
  storage: StorageLike | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(KURYANA_CACHE_KEY, JSON.stringify(cache));
    return true;
  } catch {
    return false;
  }
}

export function serializePosterPack(overrides: PosterOverrides): string {
  const pack: PosterPack = {
    app: 'mdlwrap',
    version: 1,
    exported_at: new Date().toISOString(),
    posters: overrides,
  };
  return JSON.stringify(pack, null, 2);
}

export function parsePosterPack(text: string): PosterOverrides | null {
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    const source = record.posters;
    if (!source || typeof source !== 'object' || Array.isArray(source)) return null;
    const result: PosterOverrides = {};
    for (const [key, value] of Object.entries(source as Record<string, unknown>)) {
      if (typeof value !== 'string') continue;
      const url = normalizePosterUrl(value);
      if (url) result[key] = url;
    }
    return result;
  } catch {
    return null;
  }
}

export interface KuryanaResult {
  poster: string | null;
  status: 'ok' | 'missing' | 'error';
  message?: string;
}

export async function fetchKuryanaPoster(
  slug: string,
  fetchImpl: typeof fetch = fetch,
): Promise<KuryanaResult> {
  try {
    const response = await fetchImpl(`${KURYANA_BASE}/v2/dramas/${encodeURIComponent(slug)}`);
    if (response.status === 404) return { poster: null, status: 'missing' };
    if (!response.ok) {
      return {
        poster: null,
        status: 'error',
        message: `Kuryana responded with ${response.status}`,
      };
    }
    const json = (await response.json()) as {
      success?: boolean;
      data?: { poster?: string | null } | null;
    };
    const poster = json?.data?.poster;
    if (typeof poster === 'string') {
      const normalized = normalizePosterUrl(poster);
      if (normalized) return { poster: normalized, status: 'ok' };
    }
    return { poster: null, status: 'missing' };
  } catch (error) {
    return {
      poster: null,
      status: 'error',
      message: error instanceof Error ? error.message : 'Network error',
    };
  }
}

export interface EnrichProgress {
  done: number;
  total: number;
  found: number;
  failed: number;
}

export interface EnrichOptions {
  signal?: AbortSignal;
  concurrency?: number;
  delayMs?: number;
  onProgress?: (progress: EnrichProgress) => void;
  onFound?: (key: string, poster: string) => void;
  fetchImpl?: typeof fetch;
  now?: () => number;
}

export interface EnrichResult {
  cache: KuryanaCache;
  found: number;
  failed: number;
  skipped: number;
  aborted: boolean;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetches posters for every item that still has no poster (neither from the
 * export nor from manual overrides). Cached hits are applied without a request,
 * cached misses are skipped until they expire. Runs only when called.
 */
export async function enrichMissingPosters(
  items: Array<Pick<MdlItem, 'id' | 'slug' | 'url' | 'title' | 'poster'>>,
  overrides: PosterOverrides,
  cache: KuryanaCache,
  options: EnrichOptions = {},
): Promise<EnrichResult> {
  const now = options.now ?? (() => Date.now());
  const fetchImpl = options.fetchImpl ?? fetch;
  const concurrency = Math.max(1, options.concurrency ?? 3);
  const delayMs = options.delayMs ?? 120;
  const nextCache: KuryanaCache = { ...cache };

  const queue: Array<Pick<MdlItem, 'id' | 'slug' | 'url' | 'title' | 'poster'>> = [];
  let found = 0;
  let failed = 0;
  let skipped = 0;

  for (const item of items) {
    if (resolvePoster(item, overrides)) continue;
    const key = itemKey(item);
    const cached = nextCache[key];
    if (cached) {
      if (cached.poster) {
        found += 1;
        options.onFound?.(key, cached.poster);
        continue;
      }
      if (now() - cached.at < KURYANA_MISS_TTL_MS) {
        skipped += 1;
        continue;
      }
    }
    queue.push(item);
  }

  const total = queue.length;
  let done = 0;
  let cursor = 0;
  let aborted = false;
  options.onProgress?.({ done, total, found, failed });

  async function worker() {
    while (cursor < queue.length) {
      if (options.signal?.aborted) {
        aborted = true;
        return;
      }
      const item = queue[cursor];
      cursor += 1;
      const key = itemKey(item);
      const result = await fetchKuryanaPoster(kuryanaSlug(item), fetchImpl);
      if (options.signal?.aborted) {
        aborted = true;
        return;
      }
      if (result.status === 'ok' && result.poster) {
        nextCache[key] = { poster: result.poster, at: now() };
        found += 1;
        options.onFound?.(key, result.poster);
      } else if (result.status === 'missing') {
        nextCache[key] = { poster: null, at: now() };
        skipped += 1;
      } else {
        failed += 1;
      }
      done += 1;
      options.onProgress?.({ done, total, found, failed });
      if (delayMs > 0 && cursor < queue.length) await sleep(delayMs);
    }
  }

  const workers = Math.min(concurrency, Math.max(queue.length, 1));
  await Promise.all(Array.from({ length: workers }, () => worker()));

  return { cache: nextCache, found, failed, skipped, aborted };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not read that image file.'));
    image.src = src;
  });
}

/**
 * Reads a local image file, downscales it and returns a compact JPEG data URL
 * that fits comfortably in localStorage.
 */
export async function fileToPosterDataUrl(file: File, maxWidth = 480): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, WebP or GIF).');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('That image is over 12 MB. Try a smaller one.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const naturalWidth = image.naturalWidth || maxWidth;
    const naturalHeight = image.naturalHeight || Math.round(maxWidth * 1.5);
    const scale = Math.min(1, maxWidth / naturalWidth);
    const width = Math.max(1, Math.round(naturalWidth * scale));
    const height = Math.max(1, Math.round(naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not process that image.');
    context.drawImage(image, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    if (!dataUrl.startsWith('data:image/')) {
      throw new Error('Could not process that image.');
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Converts a poster URL into a data URL so the share card can be exported as a
 * PNG without external image/CORS issues. Inline data URLs pass straight
 * through; returns null when the image cannot be fetched (caller shows a
 * stylised fallback poster instead).
 */
export async function loadPosterDataUrl(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  if (/^data:image\//i.test(url)) return url;
  try {
    const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!response.ok) return null;
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) return null;
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}
