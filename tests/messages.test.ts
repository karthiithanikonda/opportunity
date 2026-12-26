import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES } from '../src/data/opportunities';
import { matchOpportunity } from '../src/lib/match';
import { MESSAGE_KINDS, writeMessage, type MessageKind } from '../src/lib/messages';
import { emptyProfile } from '../src/lib/storage';

const cern = OPPORTUNITIES.find((o) => o.id === 'cern-openlab-2027')!;

describe('writeMessage', () => {
  it('uses the details of the student and the last day', () => {
    const profile = { ...emptyProfile(), name: 'Asha Rao', year: 3 as const, branch: 'CSE', college: 'Example College', skills: ['Python', 'Git'] };
    const text = writeMessage('letter', profile, cern, matchOpportunity(profile, cern));
    expect(text).toContain('I am Asha Rao (3rd year, CSE, Example College).');
    expect(text).toContain('Python and Git');
    expect(text).toContain(`21 Jan 2027`);
  });
  it.each(Object.keys(MESSAGE_KINDS) as MessageKind[])('marks missing details in the %s message', (kind) => {
    const text = writeMessage(kind, emptyProfile(), cern, matchOpportunity(emptyProfile(), cern));
    expect(text).toContain('[your name]');
    expect(text).toContain('[your college]');
    expect(text).not.toMatch(/undefined|null/);
  });
});
