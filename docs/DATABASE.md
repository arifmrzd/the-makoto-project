# Database

IndexedDB through Dexie. Database name: `makoto_project_db`. Schema version: 1.

Where the code defines it:

- Shape and validation of the data: `src/types/entities.ts` (Zod schemas, from which the TypeScript interfaces are derived).
- Tables, indexes, and migrations: `src/db/schema.ts`.
- Connection: `src/db/database.ts`.
- Starting data: `src/db/seed.ts`, with content from `src/constants/`.

## General rules

- Primary keys are UUIDs. The id of a `dailyNotes` row is made from its date, so that two saves at the same moment meet in one row.
- `createdAt`, `updatedAt`, and `completedAt` are ISO 8601 timestamps (UTC).
- `date` and `startDate` are local dates, `YYYY-MM-DD`.
- The UI never touches Dexie. ESLint rejects imports of `dexie` or `@/db` from `app`, `pages`, `components`, `hooks`, and `stores`.
- A service validates all input with Zod before it writes.
- An operation that touches more than one row or table runs in a single `rw` transaction.

## Tables

| Table | Content | Indexes |
| --- | --- | --- |
| `userProfile` | Name, motto, start date. One row | `id` |
| `phases` | 4 phases | `id`, `&number` |
| `weeks` | 12 weeks: content, reflection, completion | `id`, `&number`, `phaseId` |
| `tasks` | The tasks of each week and the dates they were done | `id`, `weekId` |
| `habits` | Habits and their active periods | `id`, `order` |
| `habitLogs` | One row per habit per date | `id`, `&[habitId+date]`, `date` |
| `journals` | Free entries, daily reflections, P.A.U.S.E notes | `id`, `date`, `template` |
| `assessments` | Scores for the 7 dimensions, one row per assessment | `id`, `date` |
| `dailyNotes` | Focus and note per date | `id`, `&date` |
| `appSettings` | Theme, threshold, reminder, onboarding status. One row | `id` |

`&` means unique. The unique index `[habitId+date]` makes the database itself refuse a duplicate log, not only the code.

## Relations

```
phases 1 -- 3 weeks 1 -- n tasks
habits 1 -- n habitLogs
```

`journals`, `assessments`, and `dailyNotes` stand on their own and are linked by date.

## Starting data

Phases, weeks, tasks, and starter habits have fixed UUIDs (`src/db/seed.ts`). Seeding only adds rows that are missing, so it is safe to run again and never overwrites progress.

`userProfile` and `appSettings` each use one fixed UUID, so there is never more than one row.

The built-in texts are stored in Indonesian, whatever the language of the interface. `localize` translates them when they are read. After an edit in English, a row can hold English text, and that is translated as well while it equals the built-in text. See [ARCHITECTURE.md](ARCHITECTURE.md#languages).

## Versions and migrations

The list of versions is `MIGRATIONS` in `src/db/schema.ts`. The rules:

1. Never change a version that has been released.
2. A change to a table, an index, or the shape of the data adds an entry with the next number. Fill in `upgrade` if old rows have to change.
3. Dexie runs all missed versions in order, in one transaction. If one fails, the database stays at the old version.
4. Every migration needs a test in `src/db/migrations.test.ts`: fill a database of the old version, open it with the new one, and check the data.
5. Extend the handling of old backups in `src/services/backupService.ts` as well.
6. If the shape of a row changes, also convert the `makoto-unsaved/` copies that an old version may have left behind (see below).

Example:

```ts
{
  version: 2,
  stores: { journals: 'id, date, template, mood' },
  upgrade: (tx) => tx.table('journals').toCollection().modify((row) => { row.mood ??= null }),
}
```

A new wording of a built-in text needs a migration too. Without one, `localize` no longer recognizes the old wording in existing databases and shows it unchanged.

## Outside IndexedDB

`localStorage` is only for things that have to be read or written at once:

| Key | Content |
| --- | --- |
| `makoto-language` | `en` for English. Read before the first paint |
| `makoto-theme` | A mirror of the theme. Read before the first paint |
| `makoto-ui` | Whether the sidebar is collapsed |
| `makoto-unsaved/<table>/<id>` | A copy of one row that was being written when the page closed. It is deleted after the write, or restored the next time the app opens. The reason is in [ARCHITECTURE.md](ARCHITECTURE.md#autosave) |

A reset deletes all of these keys except `makoto-language`. `sessionStorage` only holds `makoto-retried`, a mark that the page has already tried to reload once.

## Backup format

```json
{
  "app": "the-makoto-project",
  "schemaVersion": 1,
  "exportedAt": "2027-01-05T13:00:00.000Z",
  "data": { "userProfile": [], "phases": [], "weeks": [], "tasks": [], "habits": [],
            "habitLogs": [], "journals": [], "assessments": [], "dailyNotes": [], "appSettings": [] }
}
```

The language is not part of a backup. The device decides how a backup is shown.

An import checks for valid JSON, the identity of the app, the schema version, the shape of every row, duplicate ids, duplicate logs, and broken relations. Only then does the preview appear. The data is replaced in one transaction, so a failure halfway changes nothing.

## Risks

A browser can delete the storage of a site: when the user clears data, when space runs out, or in private mode. The app asks for persistent storage (`navigator.storage.persist`) during onboarding, and again through a button on the Data and backup page. That permission is not guaranteed. Regular JSON backups are the only reliable protection.
