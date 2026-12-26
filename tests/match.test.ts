import { describe, expect, it } from 'vitest';
import { matchOpportunity, rank, skillGaps } from '../src/lib/match';
import { emptyProfile } from '../src/lib/storage';
import type { Opportunity, Profile } from '../src/lib/types';

const opp = (change: Partial<Opportunity> = {}): Opportunity => ({
  id: 'x', title: 'Health AI project', organiser: 'Lab', type: 'Internship', fields: ['AI & Machine Learning'], skills: ['Python', 'Machine Learning'],
  summary: 'Work on hospital data', eligibility: '', location: 'Pune', remote: false, url: 'https://example.org', source: 'official', ...change,
});
const person = (change: Partial<Profile> = {}): Profile => ({ ...emptyProfile(), skills: ['Python'], ...change });

describe('matchOpportunity', () => {
  it('gives 100 when everything fits', () => {
    const project = (id: string) => ({ id, title: `Project ${id}`, description: 'Made with Python' });
    const match = matchOpportunity(person({ skills: ['python3', 'ML'], fields: ['AI & Machine Learning'], interests: ['health'], projects: [project('1'), project('2')] }), opp());
    expect(match.score).toBe(100);
    expect(match.missing).toEqual([]);
  });
  it('gives half of the skill points for one of two unrelated skills', () => {
    expect(matchOpportunity(person(), opp({ skills: ['Python', 'CAD'] })).score).toBe(25);
  });
  it('counts a related skill in part, and still lists it as missing', () => {
    const match = matchOpportunity(person({ skills: ['PyTorch'] }), opp({ skills: ['TensorFlow'] }));
    expect(match.score).toBe(20);
    expect(match.missing).toEqual(['TensorFlow']);
    expect(match.related).toEqual([{ need: 'TensorFlow', via: 'PyTorch' }]);
  });
  it('does not take Java for JavaScript', () => {
    expect(matchOpportunity(person({ skills: ['Java'] }), opp({ skills: ['JavaScript'] })).score).toBe(0);
  });
  it('gives no score without skills on either side', () => {
    expect(matchOpportunity(person(), opp({ skills: [] })).score).toBeNull();
    expect(matchOpportunity(person({ skills: [] }), opp()).score).toBeNull();
  });
  it('puts opportunities for other years last', () => {
    const no = matchOpportunity(person({ year: 1, skills: ['Python', 'Machine Learning'] }), opp({ years: [4] }));
    const yes = matchOpportunity(person({ year: 4, skills: ['CAD'] }), opp({ years: [4] }));
    expect(no.yearFits).toBe(false);
    expect(rank(yes)).toBeGreaterThan(rank(no));
    expect(matchOpportunity(person(), opp({ years: [4] })).yearFits).toBeNull();
  });
  it('matches interests at the start of words only', () => {
    expect(matchOpportunity(person({ interests: ['art'] }), opp({ summary: 'Smart parts' })).parts?.interests).toBe(0);
    expect(matchOpportunity(person({ interests: ['c++ (basics)'] }), opp()).parts?.interests).toBe(0);
  });
});

describe('skillGaps', () => {
  it('puts the most requested skill first and leaves out other years', () => {
    const gaps = skillGaps(person({ year: 1 }), [opp({ id: 'a', skills: ['SQL', 'Git'] }), opp({ id: 'b', skills: ['Git'] }), opp({ id: 'c', skills: ['CAD'], years: [4] })]);
    expect(gaps.map((g) => [g.skill, g.count])).toEqual([['Git', 2], ['SQL', 1]]);
  });
});
