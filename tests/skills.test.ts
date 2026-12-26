import { describe, expect, it } from 'vitest';
import { compareSkills, reviewResume } from '../src/lib/resume';
import { canonical, findSkills, SKILLS, uniqueSkills } from '../src/lib/skills';

describe('skills', () => {
  it('knows other spellings', () => {
    expect(canonical(' js ')).toBe('JavaScript');
    expect(canonical('Pottery')).toBe('Pottery');
    expect(uniqueSkills(['JS', 'javascript', 'Pottery', 'pottery'])).toEqual(['JavaScript', 'Pottery']);
  });
  it('never uses one spelling for two skills', () => {
    const words = Object.entries(SKILLS).flatMap(([name, others]) => [name.toLowerCase(), ...others]);
    expect(words.filter((word, i) => words.indexOf(word) !== i)).toEqual([]);
  });
  it('separates C, C++ and C#', () => {
    expect(findSkills('I use C++ and C#.')).toEqual(['C++', 'C#']);
    expect(findSkills('Languages: C, Python')).toEqual(['Python', 'C']);
    expect(findSkills('C/C++')).toEqual(['C', 'C++']);
  });
  it('finds skills next to punctuation', () => {
    expect(findSkills('Node.js, React.js/TypeScript (Docker). SQL.').sort()).toEqual(['Docker', 'Node.js', 'React', 'SQL', 'TypeScript'].sort());
  });
  it('ignores ordinary words', () => {
    expect(findSkills('We go to the lab and react to rust. We excel in the spring. R&D is next, class C.a')).toEqual([]);
  });
});

describe('reviewResume', () => {
  const good = `Asha Rao asha@example.com +91 98765 43210 github.com/asha
    Education: B.Tech, Example College 2027
    Skills: Python, SQL, Git, React, Docker, Linux
    Projects: Built a detector with 92% accuracy. Designed an app used by 40 students. Tested and deployed it.`;
  it('passes the basics', () => {
    const report = reviewResume(good);
    expect(report.checks.filter((c) => !c.pass).map((c) => c.id)).toEqual(['length']);
  });
  it('does not count a year or phone number as a result', () => {
    expect(reviewResume('Built it in 2027. Call 9876543210').checks.find((c) => c.id === 'results')?.pass).toBe(false);
  });
  it('compares with a role', () => {
    expect(compareSkills(['Python'], ['python3', 'SQL'])).toEqual({ have: ['Python'], missing: ['SQL'] });
  });
});
