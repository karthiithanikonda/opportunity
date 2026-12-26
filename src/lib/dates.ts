import type { Opportunity } from './types';

const DAY = 86_400_000;

/** Reads YYYY-MM-DD as a local date. `new Date('2027-01-10')` would read it as UTC. */
export function parseDay(day: string): Date {
  const [y = 0, m = 1, d = 1] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toDay(parseDay(value)) === value;
}

export function toDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function daysUntil(day: string, now = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Rounding absorbs the hour that daylight saving adds or removes.
  return Math.round((parseDay(day).getTime() - today.getTime()) / DAY);
}

export function formatDay(day: string): string {
  return parseDay(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export type Timing = { state: 'closed' | 'upcoming' | 'urgent' | 'soon' | 'open' | 'always'; label: string; days?: number };

export function timing(opp: Pick<Opportunity, 'deadline' | 'opens'>, now = new Date()): Timing {
  if (opp.opens) {
    const wait = daysUntil(opp.opens, now);
    if (wait > 0) return { state: 'upcoming', label: `Opens ${formatDay(opp.opens)}`, days: opp.deadline ? daysUntil(opp.deadline, now) : undefined };
  }
  if (!opp.deadline) return { state: 'always', label: 'No fixed deadline' };
  const days = daysUntil(opp.deadline, now);
  if (days < 0) return { state: 'closed', label: `Closed ${formatDay(opp.deadline)}`, days };
  if (days === 0) return { state: 'urgent', label: 'Last day today', days };
  if (days === 1) return { state: 'urgent', label: '1 day left', days };
  return { state: days <= 7 ? 'urgent' : days <= 21 ? 'soon' : 'open', label: `${days} days left`, days };
}
