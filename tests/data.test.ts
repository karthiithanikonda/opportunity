import { describe, expect, it } from 'vitest';
import { LEARNING } from '../src/data/learning';
import { DATA_CHECKED_ON, OPPORTUNITIES } from '../src/data/opportunities';
import { googleCalendarUrl, toIcs } from '../src/lib/calendar';
import { daysUntil, isDay, timing } from '../src/lib/dates';
import { SKILLS } from '../src/lib/skills';
import { emptyData, parseData } from '../src/lib/storage';

describe('opportunity list', () => {
  it('has unique ids', () => {
    expect(new Set(OPPORTUNITIES.map((o) => o.id)).size).toBe(OPPORTUNITIES.length);
  });
  it.each(OPPORTUNITIES.map((o) => [o.id, o] as const))('%s is complete', (_, o) => {
    expect(o.url).toMatch(/^https:\/\//);
    expect(o.summary && o.eligibility && o.location && o.organiser).toBeTruthy();
    expect(o.skills.filter((s) => !(s in SKILLS))).toEqual([]);
    expect(o.deadline ?? o.dateNote).toBeTruthy();
    if (o.deadline) expect(isDay(o.deadline)).toBe(true);
    if (o.opens) expect(isDay(o.opens) && o.opens < o.deadline!).toBe(true);
    if (o.source === 'listing') expect(o.dateNote || o.deadline).toBeTruthy();
  });
  it('has a check date', () => expect(isDay(DATA_CHECKED_ON)).toBe(true));
  it('offers courses for known skills only', () => expect(Object.keys(LEARNING).filter((s) => !(s in SKILLS))).toEqual([]));
});

describe('dates', () => {
  const now = new Date(2026, 11, 26, 23, 59);
  it('counts whole days', () => {
    expect(daysUntil('2026-12-26', now)).toBe(0);
    expect(daysUntil('2027-01-01', now)).toBe(6);
  });
  it('names each state', () => {
    expect(timing({ deadline: '2026-12-25' }, now).state).toBe('closed');
    expect(timing({ deadline: '2026-12-26' }, now).label).toBe('Last day today');
    expect(timing({ deadline: '2026-12-27' }, now).label).toBe('1 day left');
    expect(timing({ deadline: '2027-01-10' }, now).state).toBe('soon');
    expect(timing({ opens: '2027-03-15', deadline: '2027-03-30' }, now).state).toBe('upcoming');
    expect(timing({}, now).state).toBe('always');
  });
  it('rejects days that do not exist', () => {
    expect(isDay('2027-02-30')).toBe(false);
    expect(isDay('soon')).toBe(false);
  });
});

describe('calendar file', () => {
  const opp = { ...OPPORTUNITIES[0]!, title: 'A, B; ₹ '.repeat(20), deadline: '2026-12-31' };
  const ics = toIcs([opp]);
  it('ends on the next day and escapes text', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231\r\n');
    expect(ics).toContain('DTEND;VALUE=DATE:20270101\r\n');
    expect(ics).toContain('A\\, B\\; ');
    expect(ics.match(/TRIGGER/g)).toHaveLength(2);
  });
  it('keeps lines within 75 bytes', () => {
    expect(Math.max(...ics.split('\r\n').map((l) => new TextEncoder().encode(l).length))).toBeLessThanOrEqual(75);
  });
  it('makes a Google Calendar link', () => expect(googleCalendarUrl(opp)).toContain('dates=20261231%2F20270101'));
});

describe('backup files', () => {
  it('reads its own output', () => expect(parseData(JSON.parse(JSON.stringify(emptyData())))).toEqual(emptyData()));
  it('refuses other files', () => {
    for (const bad of [null, [], 'x', {}, { version: 1 }]) expect(parseData(bad)).toBeNull();
  });
  it('drops broken and unsafe entries', () => {
    const data = parseData({
      version: 2,
      profile: { name: 5, year: 9, skills: ['js', 3], fields: ['Nonsense'], projects: [{}] },
      tracked: [{ oppId: 'a', stage: 'Nowhere' }, { oppId: 'b', stage: 'Applied', tasks: 'x' }],
      own: [{ title: 'Bad', type: 'Internship', url: 'javascript:alert(1)' }, { title: 'Good', type: 'Internship', url: 'https://example.org', deadline: '2027-02-30' }],
    })!;
    expect(data.profile).toMatchObject({ name: '', year: null, skills: ['JavaScript'], fields: [], projects: [] });
    expect(data.tracked.map((t) => t.oppId)).toEqual(['b']);
    expect(data.own.map((o) => [o.title, o.deadline])).toEqual([['Good', undefined]]);
  });
});
