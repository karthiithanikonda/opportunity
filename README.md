# OpportUnity

A website that helps students in India find internships, research programmes, hackathons, competitions and scholarships that fit their skills, and finish each application on time.

**Open the website: https://karthiithanikonda.github.io/opportunity/**

![The home page with the best matches, next steps and the most useful skill to learn](docs/dashboard.png)

## What it does

| Page | What a student gets |
| --- | --- |
| Home | Best matches, the next step of each application and the most useful skill to learn |
| Explore | Search and filters for type, field, year of study and online work |
| Opportunity | The match score with reasons, missing skills, rules, dates and the official link |
| Tracker | A board from Saved to Result, with steps and notes for each application |
| Messages | A first draft to ask for a recommendation letter, ask a question or follow up |
| Deadlines | A month calendar, and a calendar file with reminders 7 days and 1 day before |
| Skills | The missing skills that help with the most opportunities, with free courses |
| Résumé | Nine basic checks, the skills found in a PDF, and a comparison with a role or job description |
| Profile | Skills, projects, fields and interests, and a backup file to move to another device |

Students can also add opportunities they found themselves. The site works on phones, by keyboard, and in light and dark mode. Visitors can try it as an example student before they enter their own details.

## The match score

| Part | Points | Rule |
| --- | --- | --- |
| Skills | 50 | The share of the requested skills that the student has. A closely related skill counts 40%. |
| Field | 20 | It is in a field that the student chose. |
| Projects | 20 | The student's projects mention the requested skills. Two projects give all points. |
| Interests | 10 | The description mentions one of the student's interests. |

These are fixed rules. No trained model is used, and the score does not predict who will be selected.

## Privacy

There is no account and no server. The profile and the tracker stay in the browser. A résumé is read on the student's own computer and is never uploaded.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 20.19 or newer.

```
npm install
npm run dev
```

Then open http://localhost:5180.

| Command | What it does |
| --- | --- |
| `npm test` | Tests the score, skills, dates, calendar file, backup file and every entry in the list |
| `npm run build` | Checks the types and builds the site into `dist` |
| `npm run e2e` | Tests the built site in a real browser, including accessibility on two screen sizes |
| `npm run lint` | Checks the code style |
| `npm run check:links` | Opens every official link and reports the ones that are gone |

GitHub Actions runs the tests after each upload and publishes the site only if they pass.

## Update the opportunities

The list is in [`src/data/opportunities.ts`](src/data/opportunities.ts). Copy an entry, change it, set `DATA_CHECKED_ON` to today and run `npm test`.

## Limits

- The list does not update by itself. Dates were checked on 26 December 2026. Where a date came from another website, the page says so.
- Some skill lists are suggestions, because the organiser does not name exact skills.
- The résumé check finds only the skills in its own list, and cannot read scanned pictures.
- Reminders come from the student's calendar app. The site does not send email.

## Built with

React 19, TypeScript, Vite, React Router, PDF.js, Vitest and Playwright.

The first version was a single page with invented example listings. It is still in the Git history.
