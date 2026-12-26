import { parseDay, toDay } from './dates';
import type { Opportunity } from './types';

const compact = (day: string) => day.replaceAll('-', '');

function nextDay(day: string): string {
  const date = parseDay(day);
  date.setDate(date.getDate() + 1);
  return toDay(date);
}

const clean = (text: string) =>
  text.replaceAll('\\', '\\\\').replaceAll(';', '\\;').replaceAll(',', '\\,').replace(/\r?\n/g, '\\n');

/** Calendar files allow at most 75 bytes per line. Longer lines continue after a space. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const out: string[] = [];
  let current = '';
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 74) {
      out.push(current);
      current = ' ';
      size = 1;
    }
    current += char;
    size += bytes;
  }
  return [...out, current].join('\r\n');
}

/** Makes a calendar file with one all-day event per deadline and reminders 7 days and 1 day before. */
export function toIcs(opps: Opportunity[], now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OpportUnity//Deadlines//EN', 'CALSCALE:GREGORIAN'];
  for (const opp of opps) {
    if (!opp.deadline) continue;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${opp.id}@opportunity`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(opp.deadline)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(opp.deadline))}`,
      `SUMMARY:${clean(`Last day: ${opp.title}`)}`,
      `DESCRIPTION:${clean(`${opp.organiser}\n${opp.url}`)}`,
      `URL:${opp.url}`,
    );
    for (const days of [7, 1]) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${clean(`${opp.title} closes soon`)}`, `TRIGGER:-P${days}D`, 'END:VALARM');
    }
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function googleCalendarUrl(opp: Opportunity): string {
  const day = opp.deadline ?? '';
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Last day: ${opp.title}`,
    dates: `${compact(day)}/${compact(nextDay(day))}`,
    details: `${opp.organiser}\n${opp.url}`,
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}

export function download(name: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
