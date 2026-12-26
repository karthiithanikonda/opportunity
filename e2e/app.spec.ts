import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// The list has fixed dates, so the browser clock is fixed too. The tests then pass in any year.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T12:00:00+05:30'));
  page.on('pageerror', (error) => {
    throw error;
  });
});

async function addProfile(page: Page) {
  await page.goto('./#/profile');
  await page.getByLabel('Name', { exact: true }).fill('Asha Rao');
  await page.getByLabel('Year of study').selectOption('3');
  await page.getByLabel('Skills', { exact: true }).fill('python, ML, git');
  await page.getByLabel('Skills', { exact: true }).press('Enter');
  await page.getByRole('button', { name: 'AI & Machine Learning' }).click();
}

/** A small valid PDF with one line of text for each entry. */
function makePdf(lines: string[]): Buffer {
  const stream = `BT /F1 11 Tf 14 TL 40 780 Td ${lines.map((line) => `(${line}) Tj T*`).join(' ')} ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let file = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const at = file.length;
    file += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const xref = file.length;
  file += `xref\n0 6\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('')}`;
  return Buffer.from(`${file}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
}

test('a student sets up a profile, finds a match and tracks it to the result', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Find the opportunities that fit you');
  await addProfile(page);
  await expect(page.getByRole('listitem').filter({ hasText: 'Machine Learning' }).first()).toBeVisible();

  await page.getByRole('link', { name: 'See my matches' }).click();
  await expect(page.locator('.opp').first()).toContainText('match');
  await page.getByRole('searchbox').fill('cern');
  await page.getByRole('link', { name: /CERN openlab/ }).click();
  await expect(page.getByText('26 days left')).toBeVisible();
  await expect(page.getByText('You already have 3 of 5 skills')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open the official page' })).toHaveAttribute('href', /careers\.cern/);

  await page.getByRole('button', { name: 'Save to tracker' }).click();
  await page.getByLabel('Read the rules on the official page').first().check();
  await page.getByLabel('Notes').fill('Ask Prof. Mehta for a letter');
  await page.getByRole('link', { name: 'Tracker' }).click();
  await expect(page.getByText('1 of 4 steps done')).toBeVisible();

  await page.locator('.card').dragTo(page.getByRole('region', { name: 'Preparing' }));
  await expect(page.getByRole('region', { name: 'Preparing' }).locator('.card')).toBeVisible();
  await page.getByLabel(/Stage of CERN/).selectOption('Applied');
  await page.reload();
  await expect(page.getByRole('region', { name: 'Applied' }).locator('.card')).toBeVisible();
  await page.getByRole('link', { name: /CERN/ }).click();
  await expect(page.getByLabel('Notes')).toHaveValue('Ask Prof. Mehta for a letter');

  await page.getByRole('button', { name: 'Remove from tracker' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByLabel('Notes')).toHaveValue('Ask Prof. Mehta for a letter');
});

test('the year of study decides what a student may apply to', async ({ page }) => {
  await addProfile(page);
  await page.getByLabel('Year of study').selectOption('1');
  await page.goto('./#/explore?q=cern');
  await expect(page.getByText('Not open to your year of study')).toBeVisible();
  await page.getByLabel('Open to my year').check();
  await expect(page.getByText('Nothing fits these filters')).toBeVisible();
  await page.getByRole('button', { name: 'Clear the filters' }).click();
  await expect(page.locator('.opp').first()).toBeVisible();
});

test('a résumé PDF gives skills, checks and a comparison', async ({ page }) => {
  await page.goto('./#/resume');
  await page.locator('#file').setInputFiles({
    name: 'resume.pdf',
    mimeType: 'application/pdf',
    buffer: makePdf(['Asha Rao asha@example.com', 'Education B.Tech', 'Skills: Python, React, SQL, Docker', 'Projects: Built an app used by 40 students']),
  });
  await expect(page.getByRole('heading', { name: /of 9 checks passed/ })).toBeVisible();
  await page.getByLabel('Role').selectOption('job');
  await page.getByLabel('Job description').fill('We need Python, Kubernetes and SQL.');
  await expect(page.getByText('Your résumé names 2 of 3 skills.')).toBeVisible();
  await page.getByRole('button', { name: 'Add 4 to my profile' }).click();
  await page.goto('./#/profile');
  await expect(page.getByRole('button', { name: 'Remove Docker' })).toBeVisible();

  await page.goto('./#/resume');
  await page.locator('#file').setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a pdf') });
  await expect(page.getByRole('alert')).toContainText('could not be read');
});

test('the skill plan, own opportunities, calendar and backup work', async ({ page }) => {
  await addProfile(page);
  await page.goto('./#/skills');
  const skill = (await page.locator('.gaps h2').first().textContent())!;
  await page.getByRole('button', { name: `I know ${skill} now` }).click();
  await expect(page.getByRole('heading', { name: skill, exact: true })).toHaveCount(0);

  await page.goto('./#/add');
  await page.getByLabel('Name', { exact: true }).fill('College project expo');
  await page.getByLabel('Link to the official page').fill('https://example.org/expo');
  await page.getByLabel('Last day to apply').fill('2027-01-05');
  await page.getByLabel('Description').fill('Show a React or Flutter project.');
  await page.getByRole('button', { name: 'Save to my tracker' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'College project expo' })).toBeVisible();
  await expect(page.locator('.tags .need')).toHaveCount(2);

  await page.goto('./#/deadlines');
  await page.getByRole('button', { name: 'Next month' }).click();
  await expect(page.locator('.day').getByRole('link', { name: 'College project expo' })).toBeVisible();
  const calendar = page.waitForEvent('download');
  await page.getByRole('button', { name: /to my calendar/ }).click();
  expect(await readFile(await (await calendar).path(), 'utf8')).toContain('DTSTART;VALUE=DATE:20270105');

  await page.goto('./#/profile');
  const backup = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a backup' }).click();
  const file = await (await backup).path();
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
  await page.locator('#backup').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: await readFile(file) });
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Asha Rao');
  await page.goto('./#/tracker');
  await expect(page.getByRole('link', { name: 'College project expo' })).toBeVisible();
});

for (const [name, options] of Object.entries({
  'light computer': { viewport: { width: 1280, height: 800 }, colorScheme: 'light' },
  'dark phone': { viewport: { width: 360, height: 740 }, colorScheme: 'dark' },
} as const)) {
  test.describe(name, () => {
    test.use(options);
    test('every page is accessible and fits the screen', async ({ page }) => {
      const pages = ['explore', 'opportunity/gsoc-2027', 'tracker', 'deadlines', 'skills', 'resume', 'profile', 'add', 'guide', 'nothing'];
      const look = async (path: string) => {
        await page.goto(`./#/${path}`);
        await expect(page.locator('main h1, main h2').first()).toBeVisible();
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(wide, `${path} is too wide`).toBeLessThanOrEqual(0);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
        expect(violations.map((v) => `${path}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([]);
        if (process.env.SHOTS) await page.screenshot({ fullPage: true, path: `${process.env.SHOTS}/${name}-${path.replace('/', '-') || 'home'}.png` });
      };
      await look('');
      await addProfile(page);
      await page.goto('./#/opportunity/gsoc-2027');
      await page.getByRole('button', { name: 'Save to tracker' }).click();
      for (const path of pages) await look(path);
      if (process.env.SHOTS) {
        await page.goto('./');
        await page.screenshot({ path: `${process.env.SHOTS}/${name}-dashboard.png` });
      }
    });
  });
}

test('a visitor tries the example student, shares a link and keeps the chosen theme', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await page.getByRole('button', { name: 'Try the site as this student' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Hello, Example' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Find the opportunities');

  await page.getByRole('link', { name: /^Hackathons/ }).click();
  await expect(page.getByRole('button', { name: /^Hackathon/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: /Quantumard/ }).click();
  await page.getByRole('button', { name: 'Share' }).click();
  await expect(page.getByText('Link copied.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('#/opportunity/quantumard-2027');

  await page.getByRole('button', { name: 'Use dark mode' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Use light mode' })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(16, 22, 31)');
});

test('a new student sets up a profile by tapping suggestions', async ({ page }) => {
  await page.goto('./#/profile');
  await page.getByRole('button', { name: 'Web Development' }).click();
  for (const skill of ['HTML', 'JavaScript', 'React'])
    await page.getByLabel('Suggested skills').getByRole('button', { name: skill, exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove React' })).toBeVisible();
  await expect(page.getByText('Next, add your year of study')).toBeVisible();
  await page.getByLabel('Year of study').selectOption('2');
  await expect(page.getByText('Next, add a project')).toBeVisible();
});

test('a student saves from the list and copies a message to a professor', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await addProfile(page);
  await page.goto('./#/explore?q=cern');
  const save = page.getByRole('button', { name: /^Save CERN/ });
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  await save.click();
  await page.getByRole('link', { name: /CERN openlab/ }).click();
  await page.getByRole('button', { name: 'Copy the message' }).click();
  await expect(page.getByText('Message copied.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('I am Asha Rao (3rd year');
  await page.getByLabel('Purpose').selectOption('followUp');
  await expect(page.getByLabel('Draft')).toHaveValue(/hear about the next step/);
});
