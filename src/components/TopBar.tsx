import {
  CalendarDays,
  ChevronDown,
  Download,
  Film,
  ImagePlus,
  LayoutGrid,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { PeriodSelection } from '../lib/analytics';
import { useI18n } from '../lib/i18n';
import { LanguageToggle, cn } from './Primitives';

type ViewMode = 'story' | 'dashboard';

export function TopBar({
  username,
  isSample,
  selection,
  years,
  view,
  onSelectionChange,
  onViewChange,
  onShare,
  onNewFile,
  onHome,
  onOpenPosters,
  missingPosters,
}: {
  username: string;
  isSample: boolean;
  selection: PeriodSelection;
  years: number[];
  view: ViewMode;
  onSelectionChange: (value: PeriodSelection) => void;
  onViewChange: (view: ViewMode) => void;
  onShare: () => void;
  onNewFile: () => void;
  onHome: () => void;
  onOpenPosters: () => void;
  missingPosters: number;
}) {
  const { t, tp } = useI18n();
  const selectValue = selection === 'all' ? 'all' : String(selection);
  const postersLabel =
    missingPosters > 0
      ? tp(
          missingPosters,
          'Open poster studio — {n} missing poster',
          'Open poster studio — {n} missing posters',
        )
      : t('Open poster studio');

  const shareButton = (mobile: boolean) => (
    <button
      type="button"
      onClick={onShare}
      title={t('Share summary card')}
      aria-label={t('Share summary card')}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full bg-ember font-semibold text-ink transition-all hover:bg-[#ffc66b] active:scale-[0.97]',
        mobile ? 'h-11 w-11' : 'hidden h-9 px-3.5 text-xs sm:inline-flex',
      )}
    >
      <Download size={14} />
      <span className="hidden sm:inline">{t('Share card')}</span>
    </button>
  );

  const postersButton = (mobile: boolean) => (
    <button
      type="button"
      onClick={onOpenPosters}
      title={postersLabel}
      aria-label={postersLabel}
      className={cn(
        'relative items-center justify-center gap-1.5 rounded-full border border-line text-mute transition-colors hover:border-line-strong hover:text-bone active:scale-[0.97]',
        mobile ? 'inline-flex h-11 w-11' : 'hidden h-9 px-3 text-xs sm:inline-flex lg:w-auto',
      )}
    >
      <ImagePlus size={15} className={mobile ? '' : 'lg:size-[13px]'} />
      {!mobile ? <span className="hidden lg:inline">{t('Posters')}</span> : null}
      {missingPosters > 0 ? (
        <span
          className={cn(
            'items-center justify-center rounded-full bg-ember font-mono font-semibold text-ink',
            mobile
              ? 'absolute -right-0.5 -top-0.5 flex h-4 min-w-4 px-1 text-[9px]'
              : 'hidden h-4 min-w-4 px-1 text-[9px] lg:inline-flex',
          )}
        >
          {missingPosters > 99 ? '99+' : missingPosters}
        </span>
      ) : null}
    </button>
  );

  const newFileButton = (mobile: boolean) => (
    <button
      type="button"
      onClick={onNewFile}
      title={t('Upload a new export')}
      aria-label={t('Upload a new export')}
      className={cn(
        'items-center justify-center gap-1.5 rounded-full border border-line text-mute transition-colors hover:border-line-strong hover:text-bone active:scale-[0.97]',
        mobile
          ? 'inline-flex h-11 w-11'
          : 'hidden h-9 px-3 text-xs sm:inline-flex lg:w-auto',
      )}
    >
      <RotateCcw size={15} className={mobile ? '' : 'lg:size-[13px]'} />
      {!mobile ? <span className="hidden lg:inline">{t('New file')}</span> : null}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-2.5 sm:px-6 sm:py-3 lg:px-8">
        {/* Row 1 on phones: brand, account, actions. Same row on desktop. */}
        <div className="flex min-w-0 items-center gap-2 sm:mr-auto sm:gap-3">
          <button
            type="button"
            onClick={onHome}
            className="inline-flex h-11 min-w-11 shrink-0 items-center gap-2 rounded-full text-left sm:h-9"
            aria-label={t('Back to MDLWrap landing')}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ember text-ink sm:h-8 sm:w-8">
              <Film size={16} strokeWidth={2.2} />
            </span>
            <span className="hidden font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-bone sm:inline">
              MDL<span className="text-ember">/</span>Wrap
            </span>
          </button>

          <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />

          <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
            <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-white/[0.05] font-mono text-[10px] uppercase text-bone/80 sm:flex">
              {username.slice(0, 1)}
            </span>
            <span className="truncate font-mono text-[11px] text-mute">@{username}</span>
            {isSample ? (
              <span className="hidden items-center gap-1 rounded-full border border-ember/25 bg-ember/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ember md:inline-flex">
                <Sparkles size={9} />
                {t('Sample')}
              </span>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
            {postersButton(true)}
            {shareButton(true)}
            {newFileButton(true)}
          </div>
        </div>

        {/* Row 2 on phones: timeframe + view toggle + language. Inline on desktop. */}
        <div className="flex min-w-0 items-center gap-2 sm:flex-none sm:gap-2.5">
          <div className="relative flex min-w-0 flex-1 items-center sm:flex-none">
            <CalendarDays
              size={14}
              className="pointer-events-none absolute left-2.5 text-mute sm:left-3 sm:size-[13px]"
              aria-hidden="true"
            />
            <select
              aria-label={t('Select recap timeframe')}
              value={selectValue}
              onChange={(event) => {
                const value = event.target.value;
                onSelectionChange(value === 'all' ? 'all' : Number(value));
              }}
              className="h-12 w-full min-w-0 appearance-none rounded-full border border-line bg-white/[0.04] pl-7 pr-7 font-mono text-base font-medium text-bone transition-colors hover:border-line-strong focus-visible:outline-offset-2 sm:h-9 sm:w-auto sm:pl-8 sm:pr-8 sm:text-[11px]"
            >
              <option value="all">{t('All-Time')}</option>
              {years.map((year) => (
                <option key={year} value={String(year)}>
                  {year}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 text-mute sm:right-3 sm:size-[13px]"
              aria-hidden="true"
            />
          </div>

          <div
            className="inline-flex h-12 min-w-0 flex-1 items-center rounded-full border border-line bg-black/30 p-0 sm:h-9 sm:flex-none sm:p-0.5"
            role="group"
            aria-label={t('View mode')}
          >
            <button
              type="button"
              onClick={() => onViewChange('story')}
              aria-pressed={view === 'story'}
              className={cn(
                'inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-full px-1.5 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors sm:flex-none sm:px-3 sm:tracking-[0.1em]',
                view === 'story' ? 'bg-bone text-ink' : 'text-mute hover:text-bone',
              )}
            >
              <Film size={12} className="hidden sm:block" />
              {t('Story')}
            </button>
            <button
              type="button"
              onClick={() => onViewChange('dashboard')}
              aria-pressed={view === 'dashboard'}
              className={cn(
                'inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-full px-1.5 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors sm:flex-none sm:px-3 sm:tracking-[0.1em]',
                view === 'dashboard' ? 'bg-bone text-ink' : 'text-mute hover:text-bone',
              )}
            >
              <LayoutGrid size={12} className="hidden sm:block" />
              {t('Overview')}
            </button>
          </div>

          <LanguageToggle />

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            {postersButton(false)}
            {shareButton(false)}
            {newFileButton(false)}
          </div>
        </div>
      </div>
    </header>
  );
}
