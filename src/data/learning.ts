/** Free places to learn each skill. Only well-known, official or long-running resources. */
export interface Resource {
  name: string;
  url: string;
}

const r = (name: string, url: string): Resource => ({ name, url });

const KAGGLE = 'https://www.kaggle.com/learn';

export const LEARNING: Record<string, Resource[]> = {
  Python: [r('Official Python tutorial', 'https://docs.python.org/3/tutorial/'), r('Kaggle: Python', `${KAGGLE}/python`)],
  Java: [r('Dev.java: learn Java', 'https://dev.java/learn/')],
  JavaScript: [r('MDN: JavaScript guide', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide'), r('javascript.info', 'https://javascript.info/')],
  TypeScript: [r('TypeScript handbook', 'https://www.typescriptlang.org/docs/handbook/intro.html')],
  'C++': [r('learncpp.com', 'https://www.learncpp.com/')],
  'C#': [r('Microsoft: C# documentation', 'https://learn.microsoft.com/en-us/dotnet/csharp/')],
  Go: [r('A Tour of Go', 'https://go.dev/tour/')],
  MATLAB: [r('MATLAB Onramp', 'https://matlabacademy.mathworks.com/details/matlab-onramp/gettingstarted')],
  React: [r('Official React tutorial', 'https://react.dev/learn')],
  'Node.js': [r('Official Node.js guide', 'https://nodejs.org/en/learn')],
  SQL: [r('SQLBolt lessons', 'https://sqlbolt.com/'), r('Kaggle: Intro to SQL', `${KAGGLE}/intro-to-sql`)],
  Git: [r('Pro Git book', 'https://git-scm.com/book/en/v2'), r('GitHub Skills', 'https://skills.github.com/')],
  Linux: [r('Linux Journey', 'https://linuxjourney.com/')],
  Docker: [r('Docker: get started', 'https://docs.docker.com/get-started/')],
  Kubernetes: [r('Kubernetes tutorials', 'https://kubernetes.io/docs/tutorials/')],
  AWS: [r('AWS Skill Builder', 'https://skillbuilder.aws/')],
  Azure: [r('Microsoft Learn: Azure', 'https://learn.microsoft.com/en-us/training/azure/')],
  'Machine Learning': [r('Google: Machine Learning Crash Course', 'https://developers.google.com/machine-learning/crash-course'), r('Kaggle: Intro to Machine Learning', `${KAGGLE}/intro-to-machine-learning`)],
  'Deep Learning': [r('fast.ai course', 'https://course.fast.ai/'), r('Kaggle: Intro to Deep Learning', `${KAGGLE}/intro-to-deep-learning`)],
  'LLMs & Agents': [r('Hugging Face courses', 'https://huggingface.co/learn')],
  'Computer Vision': [r('Kaggle: Computer Vision', `${KAGGLE}/computer-vision`)],
  'Data Analysis': [r('Kaggle: Pandas', `${KAGGLE}/pandas`)],
  'Data Visualization': [r('Kaggle: Data Visualization', `${KAGGLE}/data-visualization`)],
  Statistics: [r('Khan Academy: Statistics', 'https://www.khanacademy.org/math/statistics-probability')],
  'Data Structures & Algorithms': [r('CP-Algorithms', 'https://cp-algorithms.com/'), r('CSES problem set', 'https://cses.fi/problemset/')],
  'System Design': [r('System Design Primer', 'https://github.com/donnemartin/system-design-primer')],
  'UI/UX Design': [r('Figma: learn design', 'https://www.figma.com/resource-library/design-basics/')],
  'Embedded Systems': [r('Arduino documentation', 'https://docs.arduino.cc/learn/')],
  'Research Writing': [r('Google: Technical Writing', 'https://developers.google.com/tech-writing'), r('Learn LaTeX in 30 minutes', 'https://www.overleaf.com/learn/latex/Learn_LaTeX_in_30_minutes')],
  'Product Thinking': [r('Y Combinator Startup Library', 'https://www.ycombinator.com/library')],
};

export function resourcesFor(skill: string): Resource[] {
  return LEARNING[skill] ?? [r(`Search NPTEL and SWAYAM for ${skill}`, `https://swayam.gov.in/explorer?searchText=${encodeURIComponent(skill)}`)];
}
