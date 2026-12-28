# Architecture

A static single-page app (SPA). There is no server. All data is in IndexedDB on the device.

## Layers

```
pages, components   the interface, without database access
      |
hooks               data subscriptions (useLiveQuery) and UI behavior
      |
services            Zod validation, transactions, write rules
      |
db                  Dexie schema, connection, starting data

utils               pure functions: dates, streaks, progress, filters, language
constants           the 12 weeks, habits, principles, P.A.U.S.E, in both languages
types               a Zod schema and an interface for every entity
stores              Zustand: toasts, sidebar, journal filters
```

Imports only go down. ESLint rejects imports of `dexie` and `@/db` from `app`, `pages`, `components`, `hooks`, and `stores`.

## Folders

```
src/
  app/          router, page shell, onboarding guard
  components/   ui/ for basic elements, the rest per feature
  pages/        one file per route
  db/ services/ hooks/ stores/ types/ utils/ constants/ styles/
```

Tests sit next to the code (`*.test.ts`). A test that covers several modules at once is in `src/test/`, and the browser tests are in `e2e/`.

## Data flow

1. A component calls a service, for example `setHabitCompletion(habitId, date, true)`.
2. The service validates the input and writes in a transaction.
3. Dexie notifies `useLiveQuery`. Every view that uses that data refreshes, including other tabs.
4. Derived numbers (percentages, streaks, averages) are always calculated from the original rows by `utils`. None of them is stored.

Controls that save right away use `useShownValue`: the choice changes at once, and goes back to the stored value if saving fails.

## Languages

Indonesian is the default, and English is the second language. `src/utils/language.ts` holds everything the two need.

- **Choice.** `makoto-language` in `localStorage`. A small script in `index.html` reads it and sets `<html lang>` before any module loads, so the first paint is already in the right language. Only `en` counts as English. Anything else is Indonesian.
- **Texts.** `t('Simpan', 'Save')` returns the text of the current language. The two sit side by side, so nobody changes one and forgets the other, and TypeScript rejects a text without its translation. `noun(count, 'hari', 'day', 'days')` picks the noun, because Indonesian has one form for every number.
- **Dates and numbers.** `locale` is `id-ID` or `en-GB`. British dates put the day first, like Indonesian ones. The texts themselves are in American English.
- **Switching.** `changeLanguage` stores the choice and reloads the page. The language is fixed until then, so constants, labels, and Zod messages can hold finished text.
- **Text in the database.** Weeks, tasks, phases, and starter habits are stored in Indonesian. `localize` (`src/db/seed.ts`) translates them when they are read, and only while the stored text still equals the built-in text in one of the two languages. A renamed habit therefore stays the way the user wrote it, and switching the language writes nothing.

`index.html` shows its own error message in both languages at once, because it has to work when the app does not load. The manifest and the page description are static files and stay in Indonesian.

## Routes

The router uses the hash (`/#/journey`).

| Route | Page |
| --- | --- |
| `/onboarding` | Onboarding |
| `/` | Home |
| `/journey`, `/journey/week/:number` | Journey, week details |
| `/habits`, `/habits/day/:date`, `/habits/:habitId` | Habits, day details, habit details |
| `/journal`, `/journal/:journalId`, `/journal/:journalId/edit` | Journal, entry, editor |
| `/journal/new` | Creates a new id, then moves to the editor |
| `/analytics`, `/analytics/assessment` | Analytics, weekly assessment |
| `/profile` | Profile |
| `/profile/code`, `/profile/pause` | Personal Code, P.A.U.S.E |
| `/profile/settings`, `/profile/data` | Settings, data and backup |
| `*` | Not found |

The app shell loads the profile and the settings once. Until onboarding is finished, every route redirects to `/onboarding`.

The router reads the settings before it shows any page. The reason is that Dexie's `liveQuery` stays silent when the database cannot be opened, and the screen would load forever. A plain read reports the error, so `ErrorPage` appears.

## Autosave

`useAutosave` saves 600 ms after the last keystroke. It also saves when the editor closes, when the tab is hidden, and when the page goes away.

A page that goes away needs special care. Chrome cancels every IndexedDB write that is still running at that moment, so the last words could get lost. This is what `putSafely` (`src/db/database.ts`) does about it:

1. Copy the row to `localStorage`, which is written at once, under the key `makoto-unsaved/<table>/<id>`.
2. Write to IndexedDB, then delete the copy.
3. If a copy is still there when the app opens again, put it into the database, unless the row there is newer.

A copy lives only for a moment and never leaves the device.

## PWA

- `vite-plugin-pwa` creates the manifest and the service worker (Workbox `generateSW`).
- Every build asset is precached, including code that loads later. After the first visit, all features work without a network.
- Any navigation falls back to `index.html` from the cache.
- User data never goes into the service worker cache.
- **Updates.** A new version downloads and then waits. `UpdatePrompt` offers to reload. After the user agrees, the new service worker takes over and the page reloads. Until then the old version keeps running.
- **Cut-off main script.** Now and then Chrome cuts off a script that the service worker is sending, and the screen stays empty. A small script in `index.html` reloads the page once. If that fails too, a message and a button appear. In a stress test, 7 of 9,782 loads were cut off, and all of them recovered on their own.
- **`index.html` opened with a double-click.** JavaScript modules do not run from `file://`. The same script notices this and explains what to do instead. There is no `file://` version on purpose, because its data would be separate from the installed app.

## Technical decisions

| Decision | Reason |
| --- | --- |
| Hash router and `base: './'` | Any static host works, including a GitHub Pages subfolder, without rewrite rules. Reloading an inner page never returns a 404 |
| TypeScript 6.0, not 7.1 | `typescript-eslint` 8 only supports TypeScript below 6.1 |
| Types derived from the Zod schemas | One definition for validation and types, so the two cannot differ |
| Active periods per habit | Archiving and restoring do not change the percentages of past days |
| Logs store `completed: false` instead of being deleted | This tells a day recorded as zero apart from a day without records |
| P.A.U.S.E notes are journal entries | Search, the calendar, and backups work for them without another table |
| Journal filters are kept in memory, not in the URL | Search words and moods do not end up in the browser history |
| A small `t()` instead of an i18n library | Two languages and a few hundred texts do not need one. If a third language comes, the texts should move to a catalog |
| Reload when the language changes | Otherwise every constant and label would have to become a function. Switching is rare |
| Built-in texts are translated when read, not in the database | No migration, the same backup format as before, and a backup works in both languages |
| The language is not detected from the device | The primary language is Indonesian, and the app does not change for people who already use it |
| Deleting all data keeps the language | The language says nothing about the user, and the welcome screen has to stay readable |
| GitHub Pages through GitHub Actions | It is free, has HTTPS, and needs no other account. A push to `main` runs the tests, builds, and publishes |
| Manifest without an `id` | In a subfolder, `./` would mean the root of the domain, and the app could be mixed up with another PWA there. Without an `id`, its identity is `start_url` |
| Service worker in `prompt` mode | An update does not reload the page while the user is writing |
| `clientsClaim: true` | Without it, the first visit is not ready for offline use until the page is reloaded |
| The Analytics page loads separately | Recharts is a third of all code and is used only there |
| Vite's "chunk larger than 500 kB" warning is left alone | The file is downloaded once and then always read from the device |
| The theme is mirrored to `localStorage` | IndexedDB is asynchronous. Without the mirror, the screen flashes when the app opens |
| Reminders only while the app is alive | Scheduled notifications need a push server, and V1 has no backend |
| Toasts are also mounted inside dialogs | Outside a modal dialog, a message is dimmed, cannot be pressed, and is not read out by a screen reader |
| Bundled fonts (Latin subset) | No network request goes to a third party |
| Tailwind scans only `src/` and `index.html` | By default it reads the documents as well. Words such as "static" turned into CSS, and editing a document would have published an update of the app |

## Design

Reading this as: a personal daily practice app for one person, in the visual language of a night almanac. ENERGY 1, RHYTHM 2, MOTION 1.

The motif is the phase of the moon, and it carries data. The lit part of a moon is exactly the share that is done. It fills from below because a young crescent near the equator really does look like it is lying on its back. A dashed ring means no record, and a dark disc means zero.

| Choice | Reason |
| --- | --- |
| Night as the default theme | It is the identity of the product, and people reflect before they sleep. The day theme is there for use outdoors |
| Blue `#8BA9D6` only for actions and focus | With a single accent, anything that can be pressed stands out right away |
| The large moon on Home has no card | One focal point per screen. Cards are for supporting content |
| More space between sections than inside them | Empty space shows what belongs together, without extra lines |
| Flat cards without shadows | The difference in surface color separates them well enough. Shadows are for things that really float: dialogs, toasts, and the update message |
| Radius of 16px for cards, 10px for controls | The shape alone tells a container from a control |
| Space Grotesk, Inter, Geist Mono | Set by the specification. Mono is only for numbers |
| Lucide icons | Set by the specification. They appear in the navigation and on action buttons, not as card decoration |
| Bento layout on Home | Set by the specification. Card sizes follow how often their content is used |
| Charts use the moon colors (`--moon-lit`, `--moon-past`) | The same language as Home and the calendars: bright means done. The assessment used for comparison is drawn dimmer, and the difference was checked for color blindness in both themes |
| The dimension card uses a container query | Its width also changes when the sidebar collapses, not only with the screen |
| One movement: the moon on Home grows to its value in 0.9 seconds | The eye goes to today's result, and then the screen is still. All movement stops when the device asks for reduced motion |

The color tokens for both themes are in `src/styles/index.css`. Every text and background pair passes WCAG AA in both themes.
