import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { AlertTriangle, Download, ImageDown, X } from 'lucide-react';
import { getShareCardPicks, type ActorRoleMode, type WrapAnalytics } from '../lib/analytics';
import { useI18n } from '../lib/i18n';
import { usePosterOverrides } from '../lib/poster-context';
import { itemKey, loadPosterDataUrl, resolvePoster } from '../lib/posters';
import { SummaryCard } from './SummaryCard';

// The summary card is laid out at a fixed design width so the exported PNG
// matches the preview on every device. On narrow phones the preview is scaled down.
const CARD_WIDTH = 360;

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  analytics: WrapAnalytics;
  username: string;
  actorRole: ActorRoleMode;
}

export function ShareModal({ open, onClose, analytics, username, actorRole }: ShareModalProps) {
  const { t } = useI18n();
  const overrides = usePosterOverrides();
  const cardRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [cardHeight, setCardHeight] = useState(600);
  const [posterUrls, setPosterUrls] = useState<Record<string, string | null> | null>(null);
  const [postersLoading, setPostersLoading] = useState(false);

  // Inline the featured posters as data URLs before rendering / exporting, so
  // html-to-image never has to fetch a remote image while drawing the canvas.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const picks = getShareCardPicks(analytics);
    setPostersLoading(true);
    setPosterUrls(null);
    void (async () => {
      const entries = await Promise.all(
        picks.map(async ({ item }) => {
          const source = resolvePoster(item, overrides);
          const dataUrl = await loadPosterDataUrl(source);
          return [itemKey(item), dataUrl] as const;
        }),
      );
      if (cancelled) return;
      setPosterUrls(Object.fromEntries(entries));
      setPostersLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, analytics, overrides]);

  useLayoutEffect(() => {
    const preview = previewRef.current;
    const card = cardRef.current;
    if (!open || !preview || !card) return;
    const measure = () => {
      const available = preview.clientWidth;
      if (available > 0) setScale(Math.min(1, available / CARD_WIDTH));
      const height = card.offsetHeight;
      if (height > 0) setCardHeight(height);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(preview);
    observer.observe(card);
    window.addEventListener('orientationchange', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('orientationchange', measure);
    };
  }, [open, posterUrls]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  const safePeriod = useMemo(
    () => analytics.periodLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    [analytics.periodLabel],
  );

  async function handleDownload() {
    const node = cardRef.current;
    if (!node) return;
    setExporting(true);
    setError(null);
    const safeUser = username.replace(/[^a-zA-Z0-9_-]+/g, '-') || 'mdlwrap';

    try {
      let dataUrl: string;
      try {
        dataUrl = await toPng(node, {
          pixelRatio: 2,
          cacheBust: false,
          skipFonts: true,
          backgroundColor: '#08090c',
        });
      } catch {
        // Retry once at a lower density — some browsers refuse large canvas exports.
        dataUrl = await toPng(node, {
          pixelRatio: 1,
          cacheBust: false,
          skipFonts: true,
          backgroundColor: '#08090c',
        });
      }
      const link = document.createElement('a');
      link.download = `mdlwrap-${safeUser}-${safePeriod}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setError(t('Could not render the PNG. Try again, or switch to Overview and retry.'));
    } finally {
      setExporting(false);
    }
  }

  const busy = exporting || postersLoading;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-black/80 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('Shareable summary card')}
            className="glass-panel card-glow relative my-auto w-full max-w-[460px] rounded-3xl p-3.5 sm:p-5"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ember">
                  <ImageDown size={12} />
                  {t('Share card')}
                </p>
                <p className="mt-0.5 text-xs text-mute">
                  @{username} ·{' '}
                  {analytics.periodLabel === 'All-Time' ? t('All-Time') : analytics.periodLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('Close share card')}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-mute transition-colors hover:border-line-strong hover:text-bone active:scale-[0.96] sm:h-8 sm:w-8"
              >
                <X size={17} className="sm:size-4" />
              </button>
            </div>

            <div className="rounded-[1.5rem] bg-black/25 p-2">
              <div ref={previewRef} className="mx-auto w-full max-w-[360px]">
                <div
                  className="mx-auto overflow-hidden"
                  style={{ width: CARD_WIDTH * scale, height: cardHeight * scale, maxWidth: '100%' }}
                >
                  <div
                    style={{
                      width: CARD_WIDTH,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    <div ref={cardRef}>
                      <SummaryCard
                        analytics={analytics}
                        username={username}
                        actorRole={actorRole}
                        posterUrls={posterUrls ?? undefined}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-rose/25 bg-rose/[0.08] p-3 text-xs leading-relaxed text-rose"
              >
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => void handleDownload()}
                disabled={busy}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ember px-5 text-sm font-semibold text-ink transition-all hover:bg-[#ffc66b] active:scale-[0.99] disabled:opacity-60 sm:h-11"
              >
                {busy ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/25 border-t-ink" />
                ) : (
                  <Download size={15} />
                )}
                {postersLoading
                  ? t('Preparing posters…')
                  : exporting
                    ? t('Rendering PNG…')
                    : t('Download PNG')}
              </button>
              <p className="text-center text-[10px] leading-relaxed text-mute/65">
                {t('Posters are inlined before export so the PNG matches the preview. Nothing leaves your device.')}
              </p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
