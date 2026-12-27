import { useState } from 'react';
import type { MonthStat } from '../lib/analytics';
import { formatHours, formatInt } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { cn } from './Primitives';

export function MonthlyChart({
  monthly,
  mostActiveMonth,
  compact = false,
}: {
  monthly: MonthStat[];
  mostActiveMonth: MonthStat | null;
  compact?: boolean;
}) {
  const { t, tp } = useI18n();
  const pinnedDefault = mostActiveMonth?.month ?? 0;
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number>(pinnedDefault);
  const max = Math.max(1, ...monthly.map((month) => month.titles));
  const activeIndex = hovered ?? pinned;
  const activeMonth = monthly[activeIndex] ?? monthly[0];
  const showTooltip = hovered !== null;

  return (
    <div>
      <div className={cn('relative', compact ? 'pt-12' : 'pt-14 sm:pt-16')}>
        <div
          className={cn('flex items-end gap-2', compact ? 'h-36' : 'h-48 sm:h-52')}
          role="group"
          aria-label={t('Monthly activity chart')}
        >
          {monthly.map((month, index) => {
            const isActive = index === activeIndex;
            const isPeak = mostActiveMonth?.month === month.month && month.titles > 0;
            const heightPct = month.titles > 0 ? Math.max(8, (month.titles / max) * 100) : 2.5;
            const tooltipAlign =
              index <= 1 ? 'left-0' : index >= 10 ? 'right-0' : 'left-1/2 -translate-x-1/2';

            return (
              <button
                key={month.month}
                type="button"
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
                onClick={() => setPinned(index)}
                aria-label={t(
                  '{month}: {titles} titles, {episodes} episodes, {hours} hours',
                  {
                    month: t(month.fullLabel),
                    titles: month.titles,
                    episodes: formatInt(month.episodes),
                    hours: formatHours(month.hours),
                  },
                )}
                aria-pressed={pinned === index}
                className="group relative flex h-full min-w-0 flex-1 flex-col justify-end rounded-t-md focus-visible:outline-offset-4"
              >
                {showTooltip && index === activeIndex ? (
                  <div
                    className={cn(
                      'pointer-events-none absolute bottom-full z-30 mb-2 w-52 rounded-xl border border-line-strong bg-[#12141a] p-3 text-left shadow-2xl shadow-black/60',
                      tooltipAlign,
                    )}
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember">
                      {t(month.fullLabel)}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-bone">
                      {month.titles} {tp(month.titles, 'title', 'titles')}
                    </p>
                    <p className="font-mono text-[10px] text-mute">
                      {t('{episodes} eps · {hours}h', {
                        episodes: formatInt(month.episodes),
                        hours: formatHours(month.hours),
                      })}
                    </p>
                    {month.items.length > 0 ? (
                      <ul className="mt-2 space-y-1 border-t border-line pt-2">
                        {month.items.slice(0, 3).map((item) => (
                          <li key={String(item.id)} className="truncate text-[11px] text-bone/75">
                            {item.title}
                          </li>
                        ))}
                        {month.items.length > 3 ? (
                          <li className="text-[10px] text-mute">
                            {t('+{n} more', { n: month.items.length - 3 })}
                          </li>
                        ) : null}
                      </ul>
                    ) : null}
                  </div>
                ) : null}

                <div className="relative flex h-full w-full items-end justify-center">
                  <div
                    className={cn(
                      'w-full max-w-[28px] rounded-t-[5px] transition-all duration-500 ease-out',
                      isActive
                        ? 'bg-ember shadow-[0_0_24px_rgba(255,184,77,0.28)]'
                        : isPeak
                          ? 'bg-ember/70'
                          : month.titles > 0
                            ? 'bg-bone/25 group-hover:bg-bone/45'
                            : 'bg-bone/10',
                    )}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={cn(
                    'mt-2 block font-mono text-[9px] uppercase tracking-wide transition-colors sm:text-[10px]',
                    isActive ? 'text-ember' : 'text-mute/70',
                  )}
                >
                  {t(month.label)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-line bg-black/20 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl text-bone">{t(activeMonth.fullLabel)}</span>
          {mostActiveMonth?.month === activeMonth.month ? (
            <span className="rounded-full border border-ember/25 bg-ember/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ember">
              {t('Peak month')}
            </span>
          ) : null}
        </div>
        <p className="font-mono text-[11px] text-mute">
          <span className="text-bone">{activeMonth.titles}</span> {t('titles')} ·{' '}
          <span className="text-bone">{formatInt(activeMonth.episodes)}</span> {t('eps')} ·{' '}
          <span className="text-bone">{formatHours(activeMonth.hours)}</span> {t('hours')}
        </p>
      </div>
      {activeMonth.items.length > 0 ? (
        <p className="mt-2.5 truncate text-xs text-mute">
          {activeMonth.items
            .slice(0, 4)
            .map((item) => item.title)
            .join(' · ')}
          {activeMonth.items.length > 4
            ? ` · ${t('+{n} more', { n: activeMonth.items.length - 4 })}`
            : ''}
        </p>
      ) : null}
    </div>
  );
}
