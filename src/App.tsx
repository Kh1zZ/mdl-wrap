import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, CalendarClock, ExternalLink } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { Landing } from './components/Landing';
import { PosterManager } from './components/PosterManager';
import { ShareModal } from './components/ShareModal';
import { StoryMode } from './components/StoryMode';
import { TopBar } from './components/TopBar';
import {
  buildWrapAnalytics,
  getAvailableYears,
  getFeaturedItems,
  selectItems,
  type ActorRoleMode,
  type PeriodSelection,
  type WrapAnalytics,
} from './lib/analytics';
import { useI18n } from './lib/i18n';
import { PosterContext } from './lib/poster-context';
import {
  countMissingPosters,
  itemKey,
  loadPosterOverrides,
  savePosterOverrides,
  type PosterOverrides,
} from './lib/posters';
import type { MdlExport } from './lib/schema';

type ViewMode = 'landing' | 'story' | 'dashboard';

function DataNotices({
  analytics,
  selection,
  onAllTime,
}: {
  analytics: WrapAnalytics;
  selection: PeriodSelection;
  onAllTime: () => void;
}) {
  const { t, tp } = useI18n();
  const showUndated = selection !== 'all' && analytics.dataQuality.undatedWatchedCount > 0;
  const showErrors = analytics.dataQuality.errorsCount > 0;
  if (!showUndated && !showErrors) return null;
  const periodText = selection === 'all' ? t('All-Time') : String(selection);
  const undated = analytics.dataQuality.undatedWatchedCount;
  const errors = analytics.dataQuality.errorsCount;

  return (
    <div className="space-y-2">
      {showUndated ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-ember/20 bg-ember/[0.06] pl-3.5 pr-1 text-xs leading-snug text-bone/80 sm:justify-between sm:gap-3 sm:px-4 sm:py-3 sm:text-[13px] sm:leading-relaxed">
          <span className="flex min-w-0 items-center gap-2.5 sm:items-start">
            <CalendarClock size={14} className="shrink-0 text-ember sm:mt-0.5" />
            <span className="min-w-0 py-2.5 sm:py-0">
              <span className="hidden sm:inline">
                <span className="text-bone">
                  {tp(undated, '{n} title has', '{n} titles have')}
                </span>{' '}
                {tp(
                  undated,
                  'no finish date and is excluded from the {period} view.',
                  'no finish date and are excluded from the {period} view.',
                  { period: periodText },
                )}
              </span>
              <span className="sm:hidden">
                <span className="text-bone">
                  {tp(undated, '{n} undated title', '{n} undated titles')}
                </span>{' '}
                {t('excluded from {period}.', { period: periodText })}
              </span>
            </span>
          </span>
          <button
            type="button"
            onClick={onAllTime}
            className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full px-3 font-mono text-[10px] uppercase tracking-[0.08em] text-ember transition-colors active:bg-ember/15 sm:h-auto sm:border sm:border-ember/30 sm:bg-ember/10 sm:px-3 sm:py-1.5 sm:tracking-[0.1em] sm:hover:bg-ember/20"
          >
            <span className="sm:hidden">{t('View all-time')}</span>
            <span className="hidden sm:inline">{t('Switch to All-Time')}</span>
          </button>
        </div>
      ) : null}
      {showErrors ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose/20 bg-rose/[0.06] px-4 py-3 text-xs leading-relaxed text-bone/80">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-rose" />
          <span>
            <span className="text-bone">{tp(errors, '{n} item failed', '{n} items failed')}</span>{' '}
            {t(
              'to fetch during export and may have missing metadata or dates. Your stats are computed from what was saved.',
            )}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  const { t } = useI18n();
  const [data, setData] = useState<MdlExport | null>(null);
  const [isSample, setIsSample] = useState(false);
  const [selection, setSelection] = useState<PeriodSelection>('all');
  const [view, setView] = useState<ViewMode>('landing');
  const [lastMainView, setLastMainView] = useState<'story' | 'dashboard'>('story');
  const [actorRole, setActorRole] = useState<ActorRoleMode>('main');
  const [shareOpen, setShareOpen] = useState(false);
  const [posterOverrides, setPosterOverrides] = useState<PosterOverrides>(() =>
    loadPosterOverrides(),
  );
  const posterOverridesRef = useRef(posterOverrides);
  const [posterManagerOpen, setPosterManagerOpen] = useState(false);
  const [posterStorageError, setPosterStorageError] = useState<string | null>(null);

  const analytics = useMemo(() => {
    if (!data) return null;
    return buildWrapAnalytics(data, selection, {
      referenceYear: new Date().getFullYear(),
    });
  }, [data, selection]);

  // Poster studio only edits the titles whose posters actually appear in the
  // current wrap: Movie/Series of the Year podiums, Most Watched and Hot Takes.
  // The rest of the wrap is shown there as a plain list, not as poster slots.
  const featuredTitles = useMemo(
    () => (analytics ? getFeaturedItems(analytics) : []),
    [analytics],
  );

  const otherWrapItems = useMemo(() => {
    if (!data) return [];
    const featuredKeys = new Set(featuredTitles.map((entry) => itemKey(entry.item)));
    return selectItems(data, selection).filter((item) => !featuredKeys.has(itemKey(item)));
  }, [data, selection, featuredTitles]);

  const missingPosterCount = useMemo(
    () =>
      countMissingPosters(
        featuredTitles.map((entry) => entry.item),
        posterOverrides,
      ),
    [featuredTitles, posterOverrides],
  );

  const posterContextValue = useMemo(() => ({ overrides: posterOverrides }), [posterOverrides]);

  function applyPosterOverrides(next: PosterOverrides) {
    posterOverridesRef.current = next;
    setPosterOverrides(next);
    const saved = savePosterOverrides(next);
    setPosterStorageError(
      saved
        ? null
        : 'Browser storage is full, so this poster only lasts for this session. Export a poster pack to keep your changes.',
    );
  }

  function handleSetPoster(key: string, url: string) {
    applyPosterOverrides({ ...posterOverridesRef.current, [key]: url });
  }

  function handleRemovePoster(key: string) {
    const next = { ...posterOverridesRef.current };
    delete next[key];
    applyPosterOverrides(next);
  }

  function handleImportPosters(posters: PosterOverrides) {
    applyPosterOverrides({ ...posterOverridesRef.current, ...posters });
  }

  function handleData(next: MdlExport, sample: boolean) {
    const years = getAvailableYears(next);
    setData(next);
    setIsSample(sample);
    setSelection(years[0] ?? 'all');
    setActorRole('main');
    setShareOpen(false);
    setPosterManagerOpen(false);
    setLastMainView('story');
    setView('story');
  }

  function handleViewChange(mode: 'story' | 'dashboard') {
    setView(mode);
    setLastMainView(mode);
  }

  const hasMainView = data !== null && analytics !== null && view !== 'landing';

  return (
    <div className="grain min-h-screen bg-ink text-bone">
      {!hasMainView ? (
        <Landing
          onData={handleData}
          hasData={data !== null}
          onResume={() => setView(lastMainView)}
        />
      ) : (
        <PosterContext.Provider value={posterContextValue}>
          <TopBar
            username={data!.profile.username}
            isSample={isSample}
            selection={selection}
            years={analytics!.yearOptions}
            view={view as 'story' | 'dashboard'}
            onSelectionChange={(value) => setSelection(value)}
            onViewChange={handleViewChange}
            onShare={() => setShareOpen(true)}
            onNewFile={() => {
              setShareOpen(false);
              setPosterManagerOpen(false);
              setView('landing');
            }}
            onHome={() => {
              setShareOpen(false);
              setPosterManagerOpen(false);
              setView('landing');
            }}
            onOpenPosters={() => setPosterManagerOpen(true)}
            missingPosters={missingPosterCount}
          />

          <div
            className={
              view === 'story'
                ? 'mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8'
                : 'mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-8'
            }
          >
            <DataNotices
              analytics={analytics!}
              selection={selection}
              onAllTime={() => setSelection('all')}
            />
          </div>

          {view === 'story' ? (
            <StoryMode
              analytics={analytics!}
              username={data!.profile.username}
              actorRole={actorRole}
              onActorRoleChange={setActorRole}
              onShare={() => setShareOpen(true)}
              onOpenDashboard={() => handleViewChange('dashboard')}
            />
          ) : (
            <Dashboard
              analytics={analytics!}
              username={data!.profile.username}
              actorRole={actorRole}
              onActorRoleChange={setActorRole}
            />
          )}

          <footer className="mx-auto max-w-[1440px] border-t border-line px-4 py-6 text-[11px] text-mute/60 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <p>{t('MDLWrap · computed 100% in your browser. Nothing was uploaded.')}</p>
              <p>{t('Not affiliated with MyDramaList. Data from your MDL Exporter JSON.')}</p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line/60 pt-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute/50">
                {t('Credits')}
              </span>
              <a
                href="https://github.com/Kh1zZ"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-bone/75 underline decoration-ember/40 underline-offset-4 transition-colors hover:text-ember"
              >
                GitHub · @Kh1zZ
                <ExternalLink size={10} />
              </a>
              <a
                href="https://github.com/Kh1zZ/mdl-wrap"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-bone/75 underline decoration-ember/40 underline-offset-4 transition-colors hover:text-ember"
              >
                {t('MDLWrap source')}
                <ExternalLink size={10} />
              </a>
              <a
                href="https://github.com/Kh1zZ/mdl-exporter"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-bone/75 underline decoration-ember/40 underline-offset-4 transition-colors hover:text-ember"
              >
                MDL Exporter
                <ExternalLink size={10} />
              </a>
              <a
                href="https://kuryana.tbdh.app"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-bone/75 underline decoration-ember/40 underline-offset-4 transition-colors hover:text-ember"
              >
                Kuryana {t('(poster enrichment)')}
                <ExternalLink size={10} />
              </a>
            </div>
          </footer>

          <ShareModal
            open={shareOpen}
            onClose={() => setShareOpen(false)}
            analytics={analytics!}
            username={data!.profile.username}
            actorRole={actorRole}
          />

          <PosterManager
            open={posterManagerOpen}
            onClose={() => setPosterManagerOpen(false)}
            featured={featuredTitles}
            otherItems={otherWrapItems}
            periodLabel={analytics!.periodLabel}
            overrides={posterOverrides}
            onSetPoster={handleSetPoster}
            onRemovePoster={handleRemovePoster}
            onImportPosters={handleImportPosters}
            storageError={posterStorageError}
          />
        </PosterContext.Provider>
      )}
    </div>
  );
}
