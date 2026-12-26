/**
 * Skill names, the other ways people write them, and groups of related skills.
 * Everything that compares skills goes through this file, so "JS" and
 * "JavaScript" are the same skill, while "Java" and "JavaScript" are not.
 */

/** Skill name -> other spellings. Spellings are matched as whole words. */
export const SKILLS: Record<string, string[]> = {
  Python: ['python3'],
  Java: [],
  JavaScript: ['js', 'ecmascript', 'es6'],
  TypeScript: ['ts'],
  C: ['c language', 'c programming', 'embedded c'],
  'C++': ['cpp', 'c plus plus'],
  'C#': ['csharp', 'c sharp', '.net'],
  Go: ['golang'],
  Rust: [],
  Kotlin: [],
  Dart: [],
  PHP: [],
  R: ['r programming', 'rstudio'],
  MATLAB: ['simulink'],
  HTML: ['html5'],
  CSS: ['css3', 'tailwind', 'bootstrap'],
  React: ['reactjs', 'react.js', 'next.js', 'nextjs'],
  Angular: ['angularjs'],
  'Node.js': ['node', 'nodejs', 'express', 'express.js'],
  Django: [],
  Flask: [],
  FastAPI: [],
  'Spring Boot': ['spring'],
  'REST APIs': ['rest api', 'restful', 'api development', 'apis', 'api'],
  GraphQL: [],
  'Mobile Development': ['android', 'ios', 'android development', 'app development'],
  Flutter: [],
  SQL: ['mysql', 'postgresql', 'postgres', 'sqlite', 'dbms'],
  MongoDB: ['nosql'],
  Git: ['github', 'gitlab', 'version control'],
  Linux: ['unix', 'ubuntu', 'bash', 'shell scripting'],
  Docker: ['containers'],
  Kubernetes: ['k8s'],
  AWS: ['amazon web services'],
  Azure: ['microsoft azure'],
  'Google Cloud': ['gcp'],
  'CI/CD': ['github actions', 'jenkins'],
  'Machine Learning': ['ml', 'scikit-learn', 'sklearn', 'xgboost'],
  'Deep Learning': ['neural networks', 'neural network', 'cnn', 'keras'],
  TensorFlow: [],
  PyTorch: [],
  NLP: ['natural language processing', 'text mining'],
  'LLMs & Agents': ['llm', 'llms', 'langchain', 'rag', 'generative ai', 'genai', 'prompt engineering', 'ai agents'],
  'Computer Vision': ['opencv', 'image processing'],
  'Data Analysis': ['pandas', 'numpy', 'data analytics'],
  'Data Visualization': ['matplotlib', 'power bi', 'powerbi', 'tableau', 'data visualisation'],
  Excel: ['spreadsheets', 'ms excel'],
  Statistics: ['probability', 'statistical analysis'],
  'Data Structures & Algorithms': ['dsa', 'data structures', 'algorithms', 'competitive programming', 'leetcode'],
  'System Design': ['distributed systems'],
  Networking: ['computer networks', 'tcp/ip'],
  'Network Security': ['cybersecurity', 'cyber security', 'information security'],
  'Ethical Hacking': ['penetration testing', 'pentesting', 'ctf', 'kali linux'],
  Cryptography: [],
  Blockchain: ['solidity', 'web3', 'ethereum'],
  Robotics: ['ros', 'ros2'],
  'Embedded Systems': ['arduino', 'raspberry pi', 'microcontrollers', 'esp32'],
  IoT: ['internet of things'],
  Electronics: ['circuit design', 'pcb design', 'vlsi', 'verilog'],
  CAD: ['autocad', 'solidworks', 'catia', 'fusion 360'],
  'UI/UX Design': ['figma', 'ui design', 'ux design', 'ui/ux'],
  'Game Development': ['unity', 'unreal engine'],
  'AR/VR': ['augmented reality', 'virtual reality'],
  'Research Writing': ['latex', 'technical writing', 'academic writing'],
  'Lab Skills': ['laboratory', 'wet lab'],
  Communication: ['public speaking', 'presentation'],
  Leadership: ['team lead', 'team management'],
  'Product Thinking': ['product management', 'entrepreneurship', 'business plan'],
};

export const SKILL_NAMES = Object.keys(SKILLS);

/** A skill in the same group counts as part of the way there. */
const GROUPS: string[][] = [
  ['Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'NLP', 'Computer Vision', 'LLMs & Agents'],
  ['Data Analysis', 'Data Visualization', 'Statistics', 'Excel', 'SQL', 'R', 'Machine Learning'],
  ['JavaScript', 'TypeScript', 'React', 'Angular', 'HTML', 'CSS', 'Node.js'],
  ['Node.js', 'Django', 'Flask', 'FastAPI', 'Spring Boot', 'REST APIs', 'GraphQL'],
  ['Docker', 'Kubernetes', 'CI/CD', 'Linux', 'AWS', 'Azure', 'Google Cloud'],
  ['Networking', 'Network Security', 'Ethical Hacking', 'Cryptography', 'Linux'],
  ['Robotics', 'Embedded Systems', 'IoT', 'Electronics', 'C', 'MATLAB'],
  ['C', 'C++', 'Rust', 'Go'],
  ['Java', 'Kotlin', 'C#', 'Spring Boot'],
  ['Mobile Development', 'Flutter', 'Dart', 'Kotlin'],
  ['SQL', 'MongoDB'],
  ['Game Development', 'AR/VR', 'C#'],
  ['Leadership', 'Communication', 'Product Thinking'],
  ['Research Writing', 'Communication'],
];

const lookup = new Map<string, string>();
for (const [name, others] of Object.entries(SKILLS)) {
  lookup.set(name.toLowerCase(), name);
  for (const other of others) lookup.set(other, name);
}

/** Turns any spelling into the standard name. Unknown skills keep the student's wording. */
export function canonical(skill: string): string {
  const clean = skill.trim().replace(/\s+/g, ' ');
  return lookup.get(clean.toLowerCase()) ?? clean;
}

export function uniqueSkills(skills: string[]): string[] {
  const seen = new Map<string, string>();
  for (const skill of skills) {
    const name = canonical(skill);
    if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
  }
  return [...seen.values()];
}

/** 1 for the same skill, 0.4 for a related one, 0 for no link. */
export function similarity(have: string, need: string): number {
  const a = canonical(have);
  const b = canonical(need);
  if (a.toLowerCase() === b.toLowerCase()) return 1;
  return GROUPS.some((group) => group.includes(a) && group.includes(b)) ? 0.4 : 0;
}

/** Spellings that are ordinary English words, or single letters, and need more proof in running text. */
const CASE_SENSITIVE = new Set(['C', 'R', 'Go', 'Rust', 'Dart', 'Excel', 'React', 'Flask', 'Spring', 'Express', 'Unity', 'Node']);
const TOO_VAGUE = new Set(['containers', 'presentation', 'api', 'apis', 'spring', 'express', 'node', 'unity', 'laboratory', 'probability', 'rest api', 'ts', 'algorithms']);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const patterns = SKILL_NAMES.map((name) => {
  const words = [name, ...(SKILLS[name] ?? []).filter((word) => !TOO_VAGUE.has(word))];
  const strict = CASE_SENSITIVE.has(name);
  // Letters, digits and the signs in C++ and C# may not touch the match, so "C" is not found in "C++".
  const build = (list: string[], flags: string) =>
    new RegExp(`(?<![\\p{L}\\p{N}+#.&-])(?:${list.map(escape).join('|')})(?![\\p{L}\\p{N}+#&-]|\\.\\p{L})`, flags);
  const tests = strict
    ? [build([name], 'u'), ...(words.length > 1 ? [build(words.slice(1), 'iu')] : [])]
    : [build(words, 'iu')];
  return { name, tests };
});

/** Finds the known skills that a text mentions. */
export function findSkills(text: string): string[] {
  return patterns.filter(({ tests }) => tests.some((test) => test.test(text))).map(({ name }) => name);
}
