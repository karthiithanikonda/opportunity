import { formatDay } from './dates';
import type { Match } from './match';
import { list } from './match';
import { YEARS, type Opportunity, type Profile } from './types';

export const MESSAGE_KINDS = {
  letter: 'Ask for a recommendation letter',
  question: 'Ask the organiser a question',
  followUp: 'Follow up after applying',
} as const;
export type MessageKind = keyof typeof MESSAGE_KINDS;

/** Writes a first draft from the student's own details. Square brackets mark what they still have to fill in. */
export function writeMessage(kind: MessageKind, profile: Profile, opp: Opportunity, match: Match): string {
  const name = profile.name.trim() || '[your name]';
  const year = YEARS.find((y) => y.value === profile.year)?.label.toLowerCase() ?? '[your year]';
  const study = `${year}, ${profile.branch.trim() || '[your branch]'}, ${profile.college.trim() || '[your college]'}`;
  const about = `I am ${name} (${study}).`;
  const skills = match.have.length ? ` I have worked with ${list(match.have)}.` : '';
  const project = match.projects[0] ? ` My project "${match.projects[0]}" is related to it.` : '';
  const from = opp.organiser ? ` by ${opp.organiser}` : '';
  const end = `\n\nThank you for your time.\n\nRegards,\n${name}`;

  if (kind === 'letter') {
    const due = opp.deadline ? ` The last day to apply is ${formatDay(opp.deadline)}.` : '';
    return `Subject: Request for a recommendation letter\n\nDear Professor [name],\n\n${about} I attended your course [course] and would like to apply for ${opp.title}${from}.${due}\n\nWould you be willing to write a recommendation letter for me?${skills}${project} I can send you my résumé, my transcript and the details of the programme: ${opp.url}${end}`;
  }
  if (kind === 'question') {
    return `Subject: Question about ${opp.title}\n\nHello,\n\n${about} I would like to apply for ${opp.title}.${skills}${project}\n\nI read the official page and could not find the answer to this question: [your question]${end}`;
  }
  return `Subject: My application for ${opp.title}\n\nHello,\n\n${about} I applied for ${opp.title} on [date] and I am still very interested.${skills}${project}\n\nCould you tell me when applicants will hear about the next step?${end}`;
}
