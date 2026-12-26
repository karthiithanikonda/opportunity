import { isDay } from './dates';
import { uniqueSkills } from './skills';
import { FIELDS, STAGES, TYPES, type AppData, type Field, type Opportunity, type Profile, type Project, type Tracked, type Year } from './types';

const KEY = 'opportunity.v2';

export const emptyProfile = (): Profile => ({ name: '', college: '', branch: '', year: null, skills: [], fields: [], interests: [], projects: [] });
export const emptyData = (): AppData => ({ version: 2, profile: emptyProfile(), tracked: [], own: [], learning: [] });

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

type Raw = Record<string, unknown>;
const isObject = (value: unknown): value is Raw => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown, max = 500) => (typeof value === 'string' ? value.slice(0, max) : '');
const texts = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string' && v.trim() !== '').map((v) => v.slice(0, 100)) : []);
const objects = (value: unknown) => (Array.isArray(value) ? value.filter(isObject) : []);

export function safeUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function readProfile(raw: unknown): Profile {
  if (!isObject(raw)) return emptyProfile();
  const year = Number(raw.year);
  return {
    name: text(raw.name, 100),
    college: text(raw.college, 150),
    branch: text(raw.branch, 100),
    year: [1, 2, 3, 4, 5].includes(year) ? (year as Year) : null,
    skills: uniqueSkills(texts(raw.skills)),
    fields: texts(raw.fields).filter((field): field is Field => (FIELDS as readonly string[]).includes(field)),
    interests: [...new Set(texts(raw.interests))],
    projects: objects(raw.projects)
      .map((p): Project => ({ id: text(p.id) || newId(), title: text(p.title, 150), description: text(p.description, 2000) }))
      .filter((p) => p.title),
  };
}

function readTracked(raw: Raw): Tracked | null {
  const stage = STAGES.find((s) => s === raw.stage);
  const oppId = text(raw.oppId);
  if (!stage || !oppId) return null;
  return {
    oppId,
    stage,
    notes: text(raw.notes, 5000),
    tasks: objects(raw.tasks).map((t) => ({ id: text(t.id) || newId(), text: text(t.text, 200), done: t.done === true })),
    outcome: raw.outcome === 'accepted' || raw.outcome === 'rejected' ? raw.outcome : undefined,
    updatedAt: text(raw.updatedAt) || new Date().toISOString(),
  };
}

function readOwn(raw: Raw): Opportunity | null {
  const type = TYPES.find((t) => t === raw.type);
  const url = safeUrl(text(raw.url, 2000));
  const title = text(raw.title, 200);
  if (!type || !url || !title) return null;
  return {
    id: text(raw.id) || `own-${newId()}`,
    title,
    organiser: text(raw.organiser, 200),
    type,
    fields: texts(raw.fields).filter((field): field is Field => (FIELDS as readonly string[]).includes(field)),
    skills: uniqueSkills(texts(raw.skills)),
    summary: text(raw.summary, 2000),
    eligibility: text(raw.eligibility, 1000),
    location: text(raw.location, 200),
    remote: raw.remote === true,
    reward: text(raw.reward, 200) || undefined,
    deadline: isDay(raw.deadline) ? raw.deadline : undefined,
    url,
    source: 'own',
  };
}

/** Accepts only data with the right shape. Broken entries are dropped, and a wrong file gives null. */
export function parseData(raw: unknown): AppData | null {
  if (!isObject(raw) || raw.version !== 2) return null;
  const tracked = new Map<string, Tracked>();
  for (const item of objects(raw.tracked)) {
    const entry = readTracked(item);
    if (entry) tracked.set(entry.oppId, entry);
  }
  return {
    version: 2,
    profile: readProfile(raw.profile),
    tracked: [...tracked.values()],
    own: objects(raw.own).map(readOwn).filter((opp) => opp !== null),
    learning: uniqueSkills(texts(raw.learning)),
  };
}

export function loadData(): AppData {
  try {
    const saved = localStorage.getItem(KEY);
    return (saved && parseData(JSON.parse(saved))) || emptyData();
  } catch {
    return emptyData();
  }
}

/** Returns false when the browser refuses to save, for example in a full or private window. */
export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearData(): void {
  localStorage.removeItem(KEY);
}
