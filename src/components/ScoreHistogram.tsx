import type { RatingBucket } from '../lib/analytics';
import { useI18n } from '../lib/i18n';
import { cn } from './Primitives';

export function ScoreHistogram({ buckets }: { buckets: RatingBucket[] }) {
  const { t } = useI18n();
  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);

  if (total === 0) {
    return <p className="text-sm text-mute">{t('No ratings yet — every score is still a blank page.')}</p>;
  }

  return (
    <div>
      <div className="flex h-36 items-end gap-1.5 sm:gap-2">
        {buckets.map((bucket) => {
          const isTop = bucket.count === max && bucket.count > 0;
          const heightPct = bucket.count > 0 ? Math.max(6, (bucket.count / max) * 100) : 2;
          return (
            <div key={bucket.score} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span
                className={cn(
                  'font-mono text-[9px] tabular',
                  bucket.count > 0 ? 'text-mute' : 'text-mute/30',
                )}
              >
                {bucket.count || ''}
              </span>
              <div
                className={cn(
                  'w-full max-w-[26px] rounded-t-[4px] transition-all duration-500',
                  isTop ? 'bg-ember' : bucket.count > 0 ? 'bg-bone/30' : 'bg-bone/10',
                )}
                style={{ height: `${heightPct}%` }}
              />
              <span className="font-mono text-[9px] text-mute/70">{bucket.score}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-mute/50">
        <span>{t('Harsh')}</span>
        <span>{t('Generous')}</span>
      </div>
    </div>
  );
}
