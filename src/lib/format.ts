export function formatInt(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

export function formatDecimal(value: number, digits = 1): string {
  return value.toFixed(digits);
}

export function formatHours(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return '0';
  if (hours >= 1000) return Math.round(hours).toLocaleString('en-US');
  if (hours >= 100) return Math.round(hours).toString();
  if (hours >= 10) {
    const rounded = hours.toFixed(1);
    return rounded.endsWith('.0') ? rounded.slice(0, -2) : rounded;
  }
  return hours.toFixed(1).replace(/\.0$/, '');
}

/** 1450 -> "1d 0h", 90 -> "1h 30m", 45 -> "45m" */
export function formatRuntime(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const days = Math.floor(total / 1440);
  const hours = Math.floor((total % 1440) / 60);
  const mins = total % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function formatPct(value: number): string {
  if (!Number.isFinite(value)) return '0%';
  if (value > 0 && value < 1) return '<1%';
  return `${Math.round(value)}%`;
}

export function formatRating(score: number | null | undefined): string {
  if (score == null) return '—';
  return Number.isInteger(score) ? score.toFixed(1) : score.toFixed(1);
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

export function formatSigned(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}`;
}

export function initials(title: string): string {
  const words = title
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function titleHue(title: string): number {
  let hash = 0;
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 31 + title.charCodeAt(i)) % 360;
  }
  return hash;
}

export function percentOf(part: number, total: number): number {
  if (!total) return 0;
  return (part / total) * 100;
}
