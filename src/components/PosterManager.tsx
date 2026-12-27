import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  ImagePlus,
  Link2,
  List,
  Loader2,
  Sparkles,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { FeaturedTitle } from '../lib/analytics';
import { useI18n } from '../lib/i18n';
import type { MdlItem, WatchStatus } from '../lib/schema';
import {
  countMissingPosters,
  enrichMissingPosters,
  fetchKuryanaPoster,
  fileToPosterDataUrl,
  itemKey,
  kuryanaSlug,
  loadKuryanaCache,
  normalizePosterUrl,
  parsePosterPack,
  resolvePoster,
  saveKuryanaCache,
  serializePosterPack,
  type EnrichProgress,
  type KuryanaCache,
  type PosterOverrides,
} from '../lib/posters';
import { Poster, cn } from './Primitives';

const STATUS_LABELS: Record<WatchStatus, string> = {
  completed: 'Completed',
  watching: 'Watching',
  on_hold: 'On hold',
  dropped: 'Dropped',
  plan_to_watch: 'Plan to watch',
  not_interested: 'Not interested',
};

interface PosterManagerProps {
  open: boolean;
  onClose: () => void;
  /** Titles whose posters actually appear in the wrap (top picks, most watched, hot takes). */
  featured: FeaturedTitle[];
  /** The rest of the wrap's titles, shown as a plain reference list. */
  otherItems: MdlItem[];
  periodLabel: string;
  overrides: PosterOverrides;
  onSetPoster: (key: string, url: string) => void;
  onRemovePoster: (key: string) => void;
  onImportPosters: (posters: PosterOverrides) => void;
  storageError: string | null;
}

interface EnrichSummary {
  aborted: boolean;
  found: number;
  skipped: number;
  failed: number;
}

export function PosterManager({
  open,
  onClose,
  featured,
  otherItems,
  periodLabel,
  overrides,
  onSetPoster,
  onRemovePoster,
  onImportPosters,
  storageError,
}: PosterManagerProps) {
  const { t, tp } = useI18n();
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [rowError, setRowError] = useState<string | null>(null);
  const [rowBusy, setRowBusy] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [progress, setProgress] = useState<EnrichProgress | null>(null);
  const [enrichSummary, setEnrichSummary] = useState<EnrichSummary | null>(null);
  const [enrichError, setEnrichError] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<number | null>(null);

  const cacheRef = useRef<KuryanaCache>({});
  const abortRef = useRef<AbortController | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const featuredItems = useMemo(() => featured.map((entry) => entry.item), [featured]);
  const missingCount = useMemo(
    () => countMissingPosters(featuredItems, overrides),
    [featuredItems, overrides],
  );
  const customCount = useMemo(
    () => featuredItems.filter((item) => Boolean(overrides[itemKey(item)])).length,
    [featuredItems, overrides],
  );
  const displayPeriod = periodLabel === 'All-Time' ? t('All-Time') : periodLabel;

  useEffect(() => {
    if (!open) return;
    cacheRef.current = loadKuryanaCache();
    setEditingKey(null);
    setUrlDraft('');
    setRowError(null);
    setRowBusy(false);
    setEnrichSummary(null);
    setEnrichError(null);
    setImportError(null);
    setImportNotice(null);
    setProgress(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        abortRef.current?.abort();
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      abortRef.current?.abort();
    };
  }, [open, onClose]);

  function closeDialog() {
    abortRef.current?.abort();
    onClose();
  }

  function startEditing(item: MdlItem) {
    const key = itemKey(item);
    if (editingKey === key) {
      setEditingKey(null);
      setRowError(null);
      return;
    }
    setEditingKey(key);
    setUrlDraft(overrides[key] && !overrides[key].startsWith('data:') ? overrides[key] : '');
    setRowError(null);
  }

  function handleSaveUrl(item: MdlItem) {
    const url = normalizePosterUrl(urlDraft);
    if (!url) {
      setRowError(t('Paste a direct image URL starting with https:// — or upload an image file.'));
      return;
    }
    onSetPoster(itemKey(item), url);
    setEditingKey(null);
    setUrlDraft('');
    setRowError(null);
  }

  async function handleUpload(item: MdlItem, file: File | undefined) {
    if (!file) return;
    setRowBusy(true);
    setRowError(null);
    try {
      const dataUrl = await fileToPosterDataUrl(file);
      onSetPoster(itemKey(item), dataUrl);
      setEditingKey(null);
    } catch (error) {
      setRowError(
        error instanceof Error ? t(error.message) : t('Could not read that image.'),
      );
    } finally {
      setRowBusy(false);
    }
  }

  async function handleRowFetch(item: MdlItem) {
    setRowBusy(true);
    setRowError(null);
    const key = itemKey(item);
    const result = await fetchKuryanaPoster(kuryanaSlug(item));
    if (result.status === 'ok' && result.poster) {
      cacheRef.current = {
        ...cacheRef.current,
        [key]: { poster: result.poster, at: Date.now() },
      };
      saveKuryanaCache(cacheRef.current);
      onSetPoster(key, result.poster);
      setEditingKey(null);
    } else if (result.status === 'missing') {
      setRowError(
        t('Kuryana has no poster for this title. Try pasting an image URL or uploading a file.'),
      );
    } else {
      const errorMessage = result.message?.startsWith('Kuryana responded with ')
        ? t('Kuryana responded with {status}', {
            status: result.message.replace('Kuryana responded with ', ''),
          })
        : result.message
          ? t(result.message)
          : t('Could not reach Kuryana. Try again in a moment.');
      setRowError(errorMessage);
    }
    setRowBusy(false);
  }

  async function handleEnrich() {
    if (enriching) return;
    setEnrichError(null);
    setEnrichSummary(null);
    setEnriching(true);
    const controller = new AbortController();
    abortRef.current = controller;
    setProgress({ done: 0, total: 0, found: 0, failed: 0 });
    try {
      const result = await enrichMissingPosters(featuredItems, overrides, cacheRef.current, {
        signal: controller.signal,
        onProgress: (next) => setProgress(next),
        onFound: (key, poster) => onSetPoster(key, poster),
      });
      cacheRef.current = result.cache;
      saveKuryanaCache(result.cache);
      setEnrichSummary({
        aborted: result.aborted,
        found: result.found,
        skipped: result.skipped,
        failed: result.failed,
      });
    } catch (error) {
      setEnrichError(
        error instanceof Error && error.message !== 'The operation was aborted.'
          ? t(error.message)
          : t('Could not reach Kuryana.'),
      );
    } finally {
      setEnriching(false);
      abortRef.current = null;
    }
  }

  function handleStopEnrich() {
    abortRef.current?.abort();
  }

  function handleExportPack() {
    const blob = new Blob([serializePosterPack(overrides)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'mdlwrap-posters.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleImportPack(file: File | undefined) {
    if (!file) return;
    setImportError(null);
    setImportNotice(null);
    try {
      const text = await file.text();
      const parsed = parsePosterPack(text);
      if (!parsed) {
        setImportError(t('That file is not an MDLWrap poster pack.'));
        return;
      }
      const count = Object.keys(parsed).length;
      if (!count) {
        setImportError(t('That poster pack has no usable poster URLs.'));
        return;
      }
      onImportPosters(parsed);
      setImportNotice(count);
    } catch {
      setImportError(t('Could not read that file.'));
    }
  }

  const summaryText = enrichSummary
    ? `${enrichSummary.aborted ? `${t('Stopped early.')} ` : ''}${tp(
        enrichSummary.found,
        'Found {n} poster',
        'Found {n} posters',
      )}${enrichSummary.skipped ? ` · ${t('{n} not found', { n: enrichSummary.skipped })}` : ''}${
        enrichSummary.failed ? ` · ${t('{n} failed', { n: enrichSummary.failed })}` : ''
      }.`
    : '';

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="poster-manager-title"
            className="glass-panel flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border-line bg-panel sm:max-h-[86dvh] sm:rounded-3xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ember">
                  <ImagePlus size={12} />
                  {t('Poster studio')}
                  <span className="text-mute/70">· {displayPeriod}</span>
                </p>
                <h2
                  id="poster-manager-title"
                  className="mt-0.5 font-display text-xl leading-tight text-bone sm:mt-1 sm:text-3xl"
                >
                  {t('Make the featured posters look right.')}
                </h2>
                <p className="mt-1 hidden text-xs leading-relaxed text-mute sm:block">
                  {t(
                    'Only titles that show a poster in your {period} wrap — top picks, most watched, and hot takes. The rest of the wrap is listed at the bottom.',
                    { period: displayPeriod },
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDialog}
                aria-label={t('Close poster studio')}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-mute transition-colors hover:border-line-strong hover:text-bone active:scale-[0.96] sm:h-9 sm:w-9"
              >
                <X size={17} className="sm:size-4" />
              </button>
            </div>

            {/* Toolbar */}
            <div className="space-y-2.5 border-b border-line px-4 py-2.5 sm:space-y-3 sm:px-6 sm:py-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {enriching ? (
                    <button
                      type="button"
                      onClick={handleStopEnrich}
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-rose/40 bg-rose/10 px-4 text-xs font-medium text-rose transition-colors hover:bg-rose/15 sm:h-9"
                    >
                      <Square size={12} />
                      {t('Stop fetching')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleEnrich()}
                      disabled={missingCount === 0}
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-ember/35 bg-ember/10 px-4 text-xs font-medium text-ember transition-colors hover:bg-ember/15 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:h-9"
                    >
                      <Sparkles size={13} />
                      {t('Fetch missing via Kuryana')}
                    </button>
                  )}
                  <span className="text-[11px] text-mute">
                    {missingCount === 0
                      ? featured.length === 0
                        ? t('Nothing featured in this wrap.')
                        : t('Every featured poster is set.')
                      : t('{missing} of {total} featured {posters} missing', {
                          missing: missingCount,
                          total: featured.length,
                          posters: tp(featured.length, 'poster', 'posters'),
                        })}
                  </span>
                </div>
              </div>

              {enriching || progress ? (
                <div className="space-y-1.5" aria-live="polite">
                  <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.1em] text-mute">
                    <span>
                      {enriching
                        ? progress && progress.total > 0
                          ? t('Fetching {done}/{total}…', {
                              done: progress.done,
                              total: progress.total,
                            })
                          : t('Checking cache…')
                        : t('Last fetch')}
                    </span>
                    {progress ? (
                      <span className="tabular">
                        {t('{n} found', { n: progress.found })}
                        {progress.failed
                          ? ` · ${t('{n} failed', { n: progress.failed })}`
                          : ''}
                      </span>
                    ) : null}
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-ember transition-all duration-300"
                      style={{
                        width:
                          progress && progress.total > 0
                            ? `${Math.min(100, (progress.done / progress.total) * 100)}%`
                            : enriching
                              ? '12%'
                              : '100%',
                      }}
                    />
                  </div>
                </div>
              ) : null}

              <p className="text-[10px] leading-relaxed text-mute/70">
                {t('Unofficial MDL scraper at')}{' '}
                <span className="font-mono text-mute">kuryana.tbdh.app</span>{' '}
                {t("— sends only missing featured titles' slugs, only when you tap fetch.")}
              </p>

              {summaryText ? (
                <p className="flex items-start gap-2 rounded-xl border border-sage/20 bg-sage/[0.06] px-3 py-2 text-xs leading-relaxed text-sage">
                  <Check size={14} className="mt-0.5 shrink-0" />
                  <span>{summaryText}</span>
                </p>
              ) : null}
              {enrichError ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose/25 bg-rose/[0.08] px-3 py-2 text-xs leading-relaxed text-rose"
                >
                  <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                  <span>{enrichError}</span>
                </p>
              ) : null}
              {storageError ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose/25 bg-rose/[0.08] px-3 py-2 text-xs leading-relaxed text-rose"
                >
                  <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                  <span>{t(storageError)}</span>
                </p>
              ) : null}
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 sm:px-6">
              {featured.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-4 py-8 text-center sm:py-10">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-white/[0.03] text-mute">
                    <ImagePlus size={20} />
                  </span>
                  <p className="mt-3 text-sm font-medium text-bone">
                    {t('No featured posters in this wrap')}
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-mute">
                    {t(
                      'Titles only get a poster here when they appear as a top pick, most watched, or hot take in your {period} wrap.',
                      { period: displayPeriod },
                    )}
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {featured.map((entry, index) => {
                    const item = entry.item;
                    const key = itemKey(item);
                    const override = overrides[key];
                    const poster = resolvePoster(item, overrides);
                    const editing = editingKey === key;
                    const meta = [item.year ?? null, item.type, t(STATUS_LABELS[item.status])]
                      .filter(Boolean)
                      .join(' · ');
                    return (
                      <li
                        key={key}
                        className={cn(
                          'rounded-xl border bg-black/20 transition-colors',
                          editing ? 'border-ember/35' : 'border-line',
                        )}
                      >
                        <div className="flex items-start gap-3 p-3">
                          <div className="relative shrink-0">
                            <Poster item={item} className="w-12" showType={false} compact />
                            <span className="absolute -left-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 font-mono text-[9px] font-semibold text-ember ring-1 ring-ember/40">
                              {index + 1}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-medium leading-snug text-bone">
                              {item.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ember/90">
                              {t(entry.label)}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-mute">
                              {meta}
                            </p>
                            <p
                              className={cn(
                                'mt-1.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em]',
                                override
                                  ? 'border-ember/30 bg-ember/10 text-ember'
                                  : poster
                                    ? 'border-sage/20 bg-sage/[0.06] text-sage'
                                    : 'border-line bg-white/[0.03] text-mute',
                              )}
                            >
                              {override
                                ? t('Custom poster')
                                : poster
                                  ? t('From export')
                                  : t('Missing poster')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => startEditing(item)}
                            aria-expanded={editing}
                            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-medium text-bone/90 transition-colors hover:border-ember/40 hover:text-bone active:scale-[0.97] sm:h-9"
                          >
                            <ImagePlus size={13} />
                            {override ? t('Edit') : t('Add')}
                          </button>
                        </div>

                        {editing ? (
                          <div className="space-y-3 border-t border-line px-3 py-3">
                            <div className="flex flex-col gap-2 sm:flex-row">
                              <div className="relative min-w-0 flex-1">
                                <Link2
                                  size={14}
                                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute"
                                  aria-hidden="true"
                                />
                                <input
                                  type="url"
                                  inputMode="url"
                                  value={urlDraft}
                                  onChange={(event) => setUrlDraft(event.target.value)}
                                  onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                      event.preventDefault();
                                      handleSaveUrl(item);
                                    }
                                  }}
                                  placeholder="https://…/poster.jpg"
                                  aria-label={t('Poster image URL for {title}', {
                                    title: item.title,
                                  })}
                                  className="h-12 w-full rounded-xl border border-line bg-black/30 pl-9 pr-3 text-base text-bone placeholder:text-mute/60 focus-visible:outline-offset-2 sm:h-10 sm:text-sm"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => handleSaveUrl(item)}
                                disabled={rowBusy}
                                className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-bone px-4 text-sm font-semibold text-ink transition-colors hover:bg-white active:scale-[0.98] disabled:opacity-50 sm:h-10 sm:text-xs"
                              >
                                {t('Save URL')}
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <label
                                className={cn(
                                  'inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-medium text-bone/90 transition-colors hover:border-ember/40 hover:text-bone sm:h-9',
                                  rowBusy && 'pointer-events-none opacity-50',
                                )}
                              >
                                {rowBusy ? (
                                  <Loader2 size={13} className="animate-spin" />
                                ) : (
                                  <Upload size={13} />
                                )}
                                {t('Upload image')}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="sr-only"
                                  onChange={(event) => {
                                    const file = event.target.files?.[0];
                                    void handleUpload(item, file);
                                    event.target.value = '';
                                  }}
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() => void handleRowFetch(item)}
                                disabled={rowBusy}
                                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-medium text-bone/90 transition-colors hover:border-ember/40 hover:text-bone active:scale-[0.97] disabled:opacity-50 sm:h-9"
                              >
                                <Sparkles size={13} className="text-ember" />
                                {t('Fetch via Kuryana')}
                              </button>

                              {item.url ? (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-medium text-bone/90 transition-colors hover:border-ember/40 hover:text-bone sm:h-9"
                                >
                                  {t('Open on MDL')}
                                  <ExternalLink size={12} />
                                </a>
                              ) : null}

                              {override ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onRemovePoster(key);
                                    setEditingKey(null);
                                    setRowError(null);
                                  }}
                                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-rose/25 px-3.5 text-xs font-medium text-rose transition-colors hover:bg-rose/10 active:scale-[0.97] sm:h-9"
                                >
                                  <Trash2 size={13} />
                                  {t('Remove custom')}
                                </button>
                              ) : null}
                            </div>

                            {rowError ? (
                              <p
                                role="alert"
                                className="flex items-start gap-2 rounded-lg border border-rose/25 bg-rose/[0.08] px-3 py-2 text-xs leading-relaxed text-rose"
                              >
                                <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                                <span>{rowError}</span>
                              </p>
                            ) : (
                              <p className="text-[10px] leading-relaxed text-mute/70">
                                {t(
                                  'Tip: on MyDramaList, right-click a poster and choose “Copy image address” to paste its URL here. Uploaded images are resized and stored in this browser.',
                                )}
                              </p>
                            )}
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Everything else in the wrap stays a plain list */}
              <div className="mt-4 border-t border-line pt-3">
                <details className="group rounded-xl border border-line bg-black/15">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-bone/90 transition-colors hover:bg-white/[0.03] active:bg-white/[0.04] sm:min-h-0 sm:py-2 [&::-webkit-details-marker]:hidden">
                    <span className="flex min-w-0 items-center gap-2">
                      <List size={14} className="shrink-0 text-mute" />
                      <span className="truncate">{t('Other titles in this wrap')}</span>
                      <span className="shrink-0 font-mono text-[10px] text-mute">
                        ({otherItems.length})
                      </span>
                    </span>
                    <ChevronDown
                      size={14}
                      className="shrink-0 text-mute transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <div className="border-t border-line px-3 py-3">
                    <p className="mb-2.5 text-[10px] leading-relaxed text-mute/70">
                      {t(
                        "These titles don't display a poster in your {period} wrap, so they're just listed here for reference.",
                        { period: displayPeriod },
                      )}
                    </p>
                    {otherItems.length ? (
                      <ul className="grid gap-x-5 gap-y-1.5 text-xs text-mute sm:grid-cols-2">
                        {otherItems.map((item) => (
                          <li
                            key={itemKey(item)}
                            className="flex items-baseline justify-between gap-3 border-b border-line/40 pb-1.5"
                          >
                            <span className="min-w-0 break-words text-bone/80">{item.title}</span>
                            <span className="shrink-0 font-mono text-[10px] text-mute/60">
                              {item.year ?? item.type ?? ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-mute">
                        {t('Every title in your {period} wrap is already featured.', {
                          period: displayPeriod,
                        })}
                      </p>
                    )}
                  </div>
                </details>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col gap-2 border-t border-line px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-mute">
                {t('{custom} custom · {missing} missing', {
                  custom: customCount,
                  missing: missingCount,
                })}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={handleExportPack}
                  disabled={customCount === 0}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-medium text-bone/90 transition-colors hover:border-ember/40 hover:text-bone active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:px-3.5"
                >
                  <Download size={13} />
                  <span className="sm:hidden">{t('Export pack')}</span>
                  <span className="hidden sm:inline">{t('Export poster pack')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-medium text-bone/90 transition-colors hover:border-ember/40 hover:text-bone active:scale-[0.97] sm:h-9 sm:px-3.5"
                >
                  <Upload size={13} />
                  <span className="sm:hidden">{t('Import pack')}</span>
                  <span className="hidden sm:inline">{t('Import poster pack')}</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="sr-only"
                  aria-label={t('Import poster pack JSON')}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    void handleImportPack(file);
                    event.target.value = '';
                  }}
                />
              </div>
              {importError ? (
                <p role="alert" className="w-full text-xs text-rose sm:order-last">
                  {importError}
                </p>
              ) : null}
              {importNotice !== null ? (
                <p className="w-full text-xs text-sage sm:order-last">
                  {tp(importNotice, 'Imported {n} poster.', 'Imported {n} posters.')}
                </p>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
