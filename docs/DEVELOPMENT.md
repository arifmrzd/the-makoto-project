# Development

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install the dependencies |
| `npm run dev` | Development server |
| `npm run build` | Check the types, then build for production into `dist/` |
| `npm run preview` | Serve the build, including the service worker |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript without output |
| `npm test` | Unit and integration tests (Vitest, jsdom, fake-indexeddb) |
| `npm run test:e2e` | Build, then run the browser tests in the installed Google Chrome, at phone and desktop size |

You need Node 22.22 or newer.

## Working habits

- Tests come before the code for `utils`, `services`, and `db`.
- Components do not touch the database. Add a function to `services`, then a hook to `hooks`.
- Interface text always goes through `t(indonesian, english)`. Write both at the same time. How this works is in [ARCHITECTURE.md](ARCHITECTURE.md#languages).
- Code, comments, tests, documents, and commit messages are in English.
- Calendar dates are always `YYYY-MM-DD` strings from `src/utils/date.ts`. Do not use `toISOString()` for a calendar date, because the result is in UTC.

## Implementation plan

| Stage | Content | Done when |
| --- | --- | --- |
| 1. Inspection and plan | The first four documents | The decisions are written down |
| 2. Foundation | Vite, TypeScript, Tailwind, router, tokens, UI elements, Dexie, PWA | Lint, types, schema tests, and the build pass |
| 3. Core features | Onboarding, Home, Journey, Habits, day details | Data survives a reload |
| 4. Self-development | Journal, P.A.U.S.E, Personal Code, assessment | CRUD and validation are tested |
| 5. Analytics and data | Charts, export, import, settings, reset | A failed import does not damage data |
| 6. QA and release | Offline tests, installation, phone layout, README | Every acceptance criterion has evidence |
| 7. Version 1.1 | English as the second language | No Indonesian text is left in English, and nothing the user wrote changes |

## What is most likely to go wrong

Every item has a test.

1. The app stays open past midnight: today has to change by itself.
2. A habit is archived and then restored: streaks and old history do not change.
3. The tab closes while a journal entry is being written: the last words have to be saved.
4. A backup file is broken or comes from another app: the old data stays untouched.
5. The start date is in the future, or the 12 weeks are over: Home and Journey still make sense.
6. The browser cancels a write when the tab closes: its copy is restored the next time the app opens.
7. The browser cuts off the main script: the page tries once more, then explains.
8. A new version is published while a journal entry is being written: no text is lost.
9. The browser blocks storage: there is an explanation instead of a screen that loads forever.
10. `index.html` is opened with a double-click: the message explains what to do and does not blame the internet connection.
11. Another site shares the domain: the identity of the app and a click on a reminder are not mixed up.
12. The language changes after months of use: text that came with the app follows, and text that the user wrote stays.

## Tests that the specification asks for

| Item | Test |
| --- | --- |
| Completing habits, refusing duplicate logs | `habitService.test.ts`, `migrations.test.ts` |
| Daily progress, streaks | `habitStats.test.ts` |
| Assessment validation, average score | `assessmentService.test.ts`, `assessmentStats.test.ts` |
| Journey progress | `journeyStats.test.ts`, `journeyService.test.ts` |
| JSON export, import validation | `backupService.test.ts` |
| Database migration | `migrations.test.ts` |
| Install online, open again without a network | `e2e/offline.spec.ts` |
| Data survives a reload | `e2e/core.spec.ts`, `e2e/journal.spec.ts` |
| Phone layout | All tests in `e2e/` run twice, as a Pixel 7 and as a desktop. `e2e/offline.spec.ts` checks 15 addresses at widths from 320 to 1440 pixels |
| Empty states, invalid input | `e2e/analytics.spec.ts`, `e2e/journal.spec.ts`, `e2e/core.spec.ts` |
| Import and export | `e2e/backup.spec.ts` |

Added in version 1.1:

| Item | Test |
| --- | --- |
| Choosing a language, plural forms, dates | `language.test.ts`, `english.test.ts` |
| Built-in text is translated and user text is not | `english.test.ts`, `e2e/language.spec.ts` |
| No Indonesian text is left on any page in English | `e2e/offline.spec.ts` "every page fits the screen" (English) |

## Evidence for the acceptance criteria

Latest result, 28 December 2026: 215 unit tests and 106 browser tests passed. Types, lint, and the build are clean. Every button, link, and field was also clicked one by one, in both languages, both themes, and at phone and desktop size: 1,102 steps, and none failed. The details are in [QA.md](QA.md).

| Criterion | Evidence |
| --- | --- |
| Six main pages work | `offline.spec.ts` opens every page. Each main page also has a test of its own |
| Onboarding sets up the app | `core.spec.ts` "onboarding asks for a name", `onboardingService.test.ts` |
| 12 weeks have real content | `onboardingService.test.ts` "gives every week full content and both kinds of tasks" |
| 7 starter habits | `onboardingService.test.ts`, `core.spec.ts` "ticking habits" |
| Habit history survives | `core.spec.ts` "survives a reload", "past days can be filled in later" |
| Journal: create, read, edit, delete | `journal.spec.ts`, `journalService.test.ts` |
| P.A.U.S.E guide | `journal.spec.ts` "walks through five steps and keeps the notes" |
| Weekly assessment | `journal.spec.ts` "needs all seven scores and never replaces an earlier one" |
| Analytics uses real data | `analytics.spec.ts` "starts empty and then shows only what was recorded", `analytics.test.ts` |
| Export and import | `backup.spec.ts`, `backupService.test.ts` |
| Can be installed | `offline.spec.ts` "is installable": Chrome reports no obstacle at all. Installing on a real phone has not been tried |
| Core features work without a network | `offline.spec.ts`, including during the very first visit |
| Data survives a reload | `core.spec.ts`, `journal.spec.ts` "is not lost" |
| Phone and desktop layout | `offline.spec.ts` "every page fits the screen", in both themes and both languages |
| No TypeScript or build errors | `npm run typecheck`, `npm run lint`, `npm run build` |
| Complete README | [README.md](../README.md) |
