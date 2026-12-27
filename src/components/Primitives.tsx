import { useState, type ReactNode } from 'react';
import { Globe } from 'lucide-react';
import { useI18n, type Language } from '../lib/i18n';
import type { MdlItem } from '../lib/schema';
import type { FrequencyStat } from '../lib/analytics';
import { formatRating, initials, titleHue } from '../lib/format';
import { resolvePoster } from '../lib/posters';
import { usePosterOverrides } from '../lib/poster-context';

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  const options: Language[] = ['en', 'id'];
  const next: Language = lang === 'en' ? 'id' : 'en';
  return (
    <div className={cn('shrink-0', className)}>
      {/* Phones: one compact toggle button to save header space. */}
      <button
        type="button"
        onClick={() => setLang(next)}
        aria-label={`${t('Switch language')}: ${next.toUpperCase()}`}
        title={`${t('Switch language')}: ${next.toUpperCase()}`}
        className="inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full border border-line bg-black/25 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-bone transition-colors hover:border-line-strong active:scale-[0.97] sm:hidden"
      >
        <Globe size={13} className="text-mute" />
        {lang.toUpperCase()}
      </button>
      {/* Tablet and desktop: explicit EN / ID pill. */}
      <div
        role="group"
        aria-label={t('Language')}
        className="hidden h-9 items-center rounded-full border border-line bg-black/25 p-0.5 sm:inline-flex"
      >
        {options.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            className={cn(
              'inline-flex h-full min-w-10 items-center justify-center rounded-full px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors',
              lang === code ? 'bg-bone text-ink' : 'text-mute hover:text-bone',
            )}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-ember sm:text-[11px]',
        className,
      )}
    >
      {children}
    </p>
  );
}

export function Panel({
  children,
  className,
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div className={cn('glass-panel rounded-2xl', hover && 'glass-panel-hover', className)}>
      {children}
    </div>
  );
}

export function ScoreBadge({
  score,
  className,
  prefix = '★',
}: {
  score: number | null | undefined;
  className?: string;
  prefix?: string;
}) {
  const { t } = useI18n();
  if (score == null) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full border border-line bg-white/5 px-2.5 py-1 font-mono text-[11px] text-mute',
          className,
        )}
      >
        {t('Unrated')}
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-ember/25 bg-ember/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-ember',
        className,
      )}
    >
      <span aria-hidden="true">{prefix}</span>
      {formatRating(score)}
    </span>
  );
}

export function Poster({
  item,
  className,
  showType = true,
  compact = false,
}: {
  item: MdlItem;
  className?: string;
  showType?: boolean;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const overrides = usePosterOverrides();
  const src = resolvePoster(item, overrides);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hue = titleHue(item.title);
  const hasPoster = Boolean(src) && failedSrc !== src;

  return (
    <div
      className={cn(
        'relative aspect-[2/3] shrink-0 overflow-hidden rounded-xl border border-line bg-ink-2',
        className ?? 'w-full',
      )}
    >
      {hasPoster ? (
        <img
          src={src as string}
          alt={t('Poster for {title}', { title: item.title })}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={cn(
            'relative flex h-full w-full',
            compact ? 'items-center justify-center p-1' : 'flex-col justify-between p-3',
          )}
          style={{
            background: `linear-gradient(150deg, hsl(${hue} 42% 24%) 0%, hsl(${(hue + 38) % 360} 34% 13%) 55%, #0a0b0e 100%)`,
          }}
          aria-label={t('{title} poster fallback', { title: item.title })}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'repeating-linear-gradient(115deg, transparent 0 9px, rgba(255,255,255,0.16) 9px 10px)',
            }}
          />
          {compact ? (
            <span className="relative font-display text-base leading-none text-white/85">
              {initials(item.title)}
            </span>
          ) : (
            <>
              <div className="relative flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-white/55">
                <span>{item.year ?? '—'}</span>
                <span>
                  {item.country === 'South Korea'
                    ? 'KR'
                    : (item.country?.slice(0, 2).toUpperCase() ?? '')}
                </span>
              </div>
              <span className="relative font-display text-4xl leading-none text-white/85 sm:text-5xl">
                {initials(item.title)}
              </span>
              <div className="relative">
                {showType && item.type ? (
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/50">
                    {item.type}
                  </span>
                ) : null}
              </div>
            </>
          )}
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10" />
    </div>
  );
}

const BAR_COLORS = ['#ffb84d', '#ff6b6b', '#8ee3c1', '#7cc4ff', '#b9a4ff', '#f4efe4'];

export function BarList({
  items,
  showScore = false,
  compact = false,
}: {
  items: FrequencyStat[];
  showScore?: boolean;
  compact?: boolean;
}) {
  const { t, tp } = useI18n();
  if (!items.length) {
    return <EmptyNote>{t('Not enough metadata for this one yet.')}</EmptyNote>;
  }
  const max = Math.max(...items.map((item) => item.count), 1);

  return (
    <ul className={cn('space-y-3', compact && 'space-y-2.5')}>
      {items.map((item, index) => (
        <li key={item.name}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-2.5">
              <span className="font-mono text-[10px] text-mute/60">{String(index + 1).padStart(2, '0')}</span>
              <span className="truncate text-sm font-medium text-bone">{item.name}</span>
              {showScore && item.avgScore != null ? (
                <span className="hidden shrink-0 font-mono text-[10px] text-mute sm:inline">
                  {t('avg {score}', { score: formatRating(item.avgScore) })}
                </span>
              ) : null}
            </div>
            <span className="shrink-0 font-mono text-xs text-mute">
              {item.count}
              <span className="text-mute/50"> {tp(item.count, 'title', 'titles')}</span>
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${Math.max(8, (item.count / max) * 100)}%`,
                backgroundColor: BAR_COLORS[index % BAR_COLORS.length],
                opacity: 1 - index * 0.1,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Pills({ items, limit = 10 }: { items: FrequencyStat[]; limit?: number }) {
  const { t } = useI18n();
  if (!items.length) {
    return <EmptyNote>{t('No tags to show here yet.')}</EmptyNote>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.slice(0, limit).map((item, index) => (
        <span
          key={item.name}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs',
            index === 0
              ? 'border-ember/30 bg-ember/10 text-ember'
              : 'border-line bg-white/[0.035] text-bone/85',
          )}
        >
          {item.name}
          <span className="font-mono text-[10px] opacity-60">{item.count}</span>
        </span>
      ))}
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-relaxed text-mute">{children}</p>;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn('inline-flex rounded-full border border-line bg-black/25 p-0.5', className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex h-11 items-center justify-center rounded-full px-3.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors active:scale-[0.97] sm:h-auto sm:px-3 sm:py-1.5',
              active ? 'bg-bone text-ink' : 'text-mute hover:text-bone',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-line', className)} />;
}

export function Dot({ color = 'bg-ember' }: { color?: string }) {
  return <span className={cn('inline-block h-1.5 w-1.5 rounded-full', color)} aria-hidden="true" />;
}
