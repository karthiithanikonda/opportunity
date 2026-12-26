import { canonical, findSkills } from './skills';

export interface Check {
  id: string;
  label: string;
  pass: boolean;
  tip: string;
}

export interface ResumeReport {
  words: number;
  skills: string[];
  checks: Check[];
  passed: number;
}

const ACTION_VERBS =
  /\b(built|created|designed|developed|implemented|led|improved|reduced|increased|automated|deployed|launched|trained|analy[sz]ed|optimi[sz]ed|integrated|organi[sz]ed|published|won|tested|managed|wrote|solved)\b/gi;

/** Checks that a person can see for themselves. It does not guess how a company would rate the résumé. */
export function reviewResume(text: string): ResumeReport {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const verbs = new Set((text.match(ACTION_VERBS) ?? []).map((verb) => verb.toLowerCase()));
  // A result is a number with a meaning, such as 92%, 3x, 500+ or "200 users", not a year or a phone number.
  const results = text.match(/\b\d[\d,.]*\s?(?:%|x\b|\+|percent|users|students|members|images|records|requests|hours|teams|projects|ms\b|lakh)/gi) ?? [];
  const has = (pattern: RegExp) => pattern.test(text);
  const skills = findSkills(text);

  const checks: Check[] = [
    { id: 'email', label: 'Has an email address', pass: has(/[\w.+-]+@[\w-]+\.[\w.-]+/), tip: 'Put your email address at the top.' },
    { id: 'phone', label: 'Has a phone number', pass: has(/(?:\+?\d[\s()-]?){10,13}/), tip: 'Add a phone number with the country code, such as +91.' },
    { id: 'links', label: 'Links to GitHub, LinkedIn or a portfolio', pass: has(/github|linkedin|portfolio|https?:\/\//i), tip: 'Add your GitHub and LinkedIn links so people can see your work.' },
    { id: 'education', label: 'Has an education section', pass: has(/education|b\.?\s?tech|bachelor|university|college|institute/i), tip: 'Add your degree, college, years and CGPA.' },
    { id: 'projects', label: 'Has a projects section', pass: has(/\bprojects?\b/i), tip: 'Add two or three projects. For students they matter as much as work experience.' },
    { id: 'skills', label: 'Names at least 6 skills', pass: skills.length >= 6, tip: 'List the languages and tools that you can really use.' },
    { id: 'verbs', label: 'Starts points with action words', pass: verbs.size >= 4, tip: 'Begin each point with a word such as built, designed, tested or improved.' },
    { id: 'results', label: 'Shows results with numbers', pass: results.length >= 2, tip: 'Add true numbers, such as "92% accuracy on 5,000 images" or "used by 40 students".' },
    { id: 'length', label: 'Fits on about one page', pass: words >= 200 && words <= 700, tip: words < 200 ? 'It is short. Describe what you did in each project.' : 'It is long. Aim for one page, about 300 to 600 words.' },
  ];
  return { words, skills, checks, passed: checks.filter((check) => check.pass).length };
}

/** Compares the résumé with the skills that a job text or an opportunity asks for. */
export function compareSkills(resumeSkills: string[], needed: string[]): { have: string[]; missing: string[] } {
  const own = new Set(resumeSkills.map((skill) => canonical(skill).toLowerCase()));
  const unique = [...new Set(needed.map(canonical))];
  return {
    have: unique.filter((skill) => own.has(skill.toLowerCase())),
    missing: unique.filter((skill) => !own.has(skill.toLowerCase())),
  };
}

/** Reads the text of a PDF inside the browser. The file is never uploaded. */
export async function readPdf(file: File): Promise<string> {
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const pdf = await task.promise;
    const pages: string[] = [];
    for (let n = 1; n <= Math.min(pdf.numPages, 10); n++) {
      const content = await (await pdf.getPage(n)).getTextContent();
      pages.push(content.items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '')).join(''));
    }
    return pages.join('\n').replace(/[ \t]+/g, ' ').trim();
  } finally {
    await task.destroy();
  }
}
