# OpportUnity

A web page that helps students find internships, hackathons and career events that match their skills.

## What it does

- **Match score:** compares your profile with each opportunity and sorts the best matches first.
- **Reasons:** explains in words why an opportunity fits.
- **Skill gaps:** shows which required skills are missing from your profile.
- **Deadlines:** shows how many days are left.
- **Pages:** profile, matches, analytics and administration.

## How the score is made

| Part | Weight |
| --- | --- |
| Skills | 50% |
| Preferred field | 20% |
| Past projects | 20% |
| Interests | 10% |

The score comes from fixed rules that compare words and groups of related skills. No trained model is used.

## Run it

Download `opportunity.html` and open it in a browser. An internet connection is needed, because React is loaded from the web.

## Limits

This is a prototype. The opportunities are written into the page, and your data is saved only in your own browser.

## Built with

React 18, JavaScript, HTML and CSS
