import { canonical, findSkills, similarity } from './skills';
import type { Opportunity, Profile } from './types';

export const WEIGHTS = { skills: 50, field: 20, projects: 20, interests: 10 } as const;
export type Part = keyof typeof WEIGHTS;

export interface Match {
  /** 0 to 100, or null when the opportunity asks for no skills and a score would mean nothing. */
  score: number | null;
  /** Each part from 0 to 1. */
  parts: Record<Part, number> | null;
  have: string[];
  related: { need: string; via: string }[];
  missing: string[];
  projects: string[];
  /** null when the student's year is unknown. */
  yearFits: boolean | null;
  reasons: string[];
}

export function profileReady(profile: Profile): boolean {
  return profile.skills.length > 0;
}

/** Every skill the student can show: the ones they list and the ones their projects mention. */
export function matchOpportunity(profile: Profile, opp: Opportunity): Match {
  const yearFits = profile.year === null ? null : !opp.years || opp.years.includes(profile.year);
  const have: string[] = [];
  const related: Match['related'] = [];
  const missing: string[] = [];
  let skillPoints = 0;

  for (const need of opp.skills.map(canonical)) {
    let best = 0;
    let via = '';
    for (const skill of profile.skills) {
      const value = similarity(skill, need);
      if (value > best) {
        best = value;
        via = skill;
      }
    }
    skillPoints += best;
    if (best === 1) have.push(need);
    else {
      missing.push(need);
      if (best > 0) related.push({ need, via });
    }
  }

  const projects = profile.projects
    .filter((project) => {
      const shown = findSkills(`${project.title}\n${project.description}`);
      return opp.skills.some((need) => shown.includes(canonical(need)));
    })
    .map((project) => project.title);

  const fieldFit = opp.fields.length === 0 || opp.fields.some((field) => profile.fields.includes(field));
  const text = `${opp.title} ${opp.summary} ${opp.fields.join(' ')} ${opp.skills.join(' ')}`.toLowerCase();
  const interests = profile.interests.filter((interest) => mentions(text, interest));

  const reasons: string[] = [];
  if (have.length) reasons.push(`You already have ${have.length} of ${opp.skills.length} skills: ${list(have)}.`);
  if (related.length) {
    const first = related[0]!;
    reasons.push(`${first.via} is close to ${first.need}, so you have a head start there.`);
  }
  if (projects.length) reasons.push(`${list(projects.slice(0, 2))} ${projects.length === 1 ? 'shows' : 'show'} the skills it asks for.`);
  const sharedFields = opp.fields.filter((field) => profile.fields.includes(field));
  if (sharedFields.length) reasons.push(`It is in ${list(sharedFields)}, which you chose.`);
  if (interests.length) reasons.push(`It matches your interest in ${list(interests)}.`);

  if (opp.skills.length === 0 || !profileReady(profile)) {
    return { score: null, parts: null, have, related, missing, projects, yearFits, reasons };
  }

  const parts: Record<Part, number> = {
    skills: skillPoints / opp.skills.length,
    field: fieldFit ? 1 : 0,
    // Two fitting projects are enough for full points.
    projects: Math.min(projects.length / 2, 1),
    interests: interests.length ? 1 : 0,
  };
  const score = Math.round((Object.keys(WEIGHTS) as Part[]).reduce((sum, part) => sum + parts[part] * WEIGHTS[part], 0));
  return { score, parts, have, related, missing, projects, yearFits, reasons };
}

function mentions(text: string, phrase: string): boolean {
  const words = phrase.toLowerCase().split(/[^\p{L}\p{N}+#]+/u).filter((word) => word.length > 2 || word === 'ai');
  return words.length > 0 && words.every((word) => new RegExp(`(?<![\\p{L}\\p{N}])${word.replace(/[+#]/g, '\\$&')}`, 'u').test(text));
}

export function list(items: string[]): string {
  if (items.length < 2) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/** Puts the best use of the student's time first: they may apply, and it fits. */
export function rank(match: Match): number {
  // Opportunities without a score sit in the middle, below good matches and above poor ones.
  return (match.score ?? 45) - (match.yearFits === false ? 100 : 0);
}

export interface Gap {
  skill: string;
  count: number;
  opportunities: Opportunity[];
}

/** The missing skills that would help with the most opportunities. */
export function skillGaps(profile: Profile, opps: Opportunity[]): Gap[] {
  const gaps = new Map<string, Opportunity[]>();
  for (const opp of opps) {
    const match = matchOpportunity(profile, opp);
    if (match.yearFits === false) continue;
    for (const skill of match.missing) gaps.set(skill, [...(gaps.get(skill) ?? []), opp]);
  }
  return [...gaps.entries()]
    .map(([skill, opportunities]) => ({ skill, count: opportunities.length, opportunities }))
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill));
}
