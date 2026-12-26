// Opens every link in the data files and lists the ones that do not answer.
// Some sites refuse scripts, so open a reported link by hand before you change it.
import { readFile } from 'node:fs/promises';

const files = ['src/data/opportunities.ts', 'src/data/learning.ts'];
const text = (await Promise.all(files.map((file) => readFile(new URL(`../${file}`, import.meta.url), 'utf8')))).join('\n')
  .replaceAll('${KAGGLE}', 'https://www.kaggle.com/learn');
const links = [...new Set(text.match(/https:\/\/[^\s'"`$]+/g))];

const results = await Promise.all(
  links.map(async (link) => {
    try {
      const { status } = await fetch(link, { signal: AbortSignal.timeout(25_000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      return { link, status };
    } catch (error) {
      return { link, status: error.cause?.code ?? error.name };
    }
  }),
);
const gone = results.filter(({ status }) => status === 404 || status === 410);
const unclear = results.filter(({ status }) => typeof status !== 'number' || (status >= 400 && status !== 404 && status !== 410));
for (const { link, status } of gone) console.log(`GONE     ${status}  ${link}`);
for (const { link, status } of unclear) console.log(`UNCLEAR  ${status}  ${link}`);
console.log(`${links.length} links, ${gone.length} gone, ${unclear.length} unclear.`);
process.exitCode = gone.length ? 1 : 0;
